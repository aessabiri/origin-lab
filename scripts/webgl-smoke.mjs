import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WebSocket = require('ws');

const PREVIEW_PORT = 4173;
const CDP_PORT = 9222;
const APP_URL = `http://127.0.0.1:${PREVIEW_PORT}/`;

function findChromiumBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      })
      .on('error', reject);
  });
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await httpGetJson(url);
      if (res.status && res.status >= 200 && res.status < 400) return res;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function runSmoke() {
  const chromeBin = findChromiumBinary();
  if (!chromeBin) {
    if (process.env.CI === 'true') {
      console.error('❌ No Chromium binary found in CI environment.');
      process.exit(1);
    }
    console.warn('⚠️  No local Chromium binary found; skipping headless WebGL smoke test.');
    process.exit(0);
  }

  let previewProc = null;
  let chromeProc = null;
  let ws = null;

  try {
    // 1. Start Vite preview server for dist/
    previewProc = spawn('npx', ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'], {
      stdio: 'ignore',
    });
    await waitForHttp(APP_URL, 15000);

    // 2. Launch Headless Chromium with SwiftShader WebGL + CDP
    chromeProc = spawn(
      chromeBin,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        `--remote-debugging-port=${CDP_PORT}`,
        'about:blank',
      ],
      { stdio: 'ignore' }
    );

    const targetsRes = await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`, 15000);
    const pageTarget = Array.isArray(targetsRes.body)
      ? targetsRes.body.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
      : null;

    if (!pageTarget) {
      throw new Error('Could not find Chromium CDP page target.');
    }

    // 3. Connect CDP over WebSocket
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.once('open', resolve);
      ws.once('error', reject);
    });

    let msgId = 1;
    const pending = new Map();
    const uncaughtErrors = [];
    const shaderErrors = [];

    ws.on('message', (raw) => {
      const msg = JSON.parse(String(raw));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const desc =
          msg.params?.exceptionDetails?.exception?.description ||
          msg.params?.exceptionDetails?.text ||
          'Unknown runtime exception';
        uncaughtErrors.push(desc);
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        const text = (msg.params.args || []).map((a) => a.value || a.description || '').join(' ');
        if (/Shader Error|WebGLProgram|GL_INVALID|ReferenceError|TypeError|Uncaught/i.test(text)) {
          shaderErrors.push(text);
        }
      }
    });

    const sendCdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('Page.navigate', { url: APP_URL });

    // Wait for React + Three.js Cosmos stage boot
    await new Promise((r) => setTimeout(r, 2200));

    // Exercise all 6 core labs across both 1280x720 (Classroom Laptop) & 1024x768 (Tablet) viewports
    const viewports = [
      { label: '1280x720-laptop', width: 1280, height: 720, deviceScaleFactor: 1, mobile: false },
      { label: '1024x768-tablet', width: 1024, height: 768, deviceScaleFactor: 1, mobile: false },
    ];
    const views = ['universe', 'particle', 'chemistry', 'biology', 'anatomy', 'planetary'];
    const visited = [];
    const overflowViolations = [];
    let maxOverflowPx = 0;

    for (const vp of viewports) {
      await sendCdp('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.deviceScaleFactor,
        mobile: vp.mobile,
      });

      for (const view of views) {
        await sendCdp('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            if (window.__ORIGIN_STORE__?.getState) {
              window.__ORIGIN_STORE__.getState().setCurrentView(${JSON.stringify(view)});
              return true;
            }
            return false;
          })()`,
        });
        await new Promise((r) => setTimeout(r, 420));

        const checkRes = await sendCdp('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => ({
            overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
            innerWidth: window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
          }))()`,
        });
        const metrics = checkRes?.result?.value || { overflowPx: 0 };
        if (metrics.overflowPx > maxOverflowPx) maxOverflowPx = metrics.overflowPx;
        if (metrics.overflowPx > 2) {
          overflowViolations.push(`${vp.label}/${view}: scrollWidth ${metrics.scrollWidth} > innerWidth ${metrics.innerWidth}`);
        }
        visited.push(`${vp.label}:${view}`);
      }
    }

    const evalRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const root = document.getElementById('root');
        const canvases = document.querySelectorAll('canvas').length;
        const testCanvas = document.createElement('canvas');
        const hasWebGL = Boolean(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'));
        return {
          title: document.title,
          rootHtmlLength: root ? root.innerHTML.length : 0,
          canvases,
          hasWebGL,
          visitedCount: ${visited.length},
          viewportsTested: ${viewports.length},
          maxOverflowPx: ${maxOverflowPx},
        };
      })()`,
    });

    const info = evalRes?.result?.value || {};
    console.log('🧪 Headless Chromium WebGL Smoke Telemetry:', JSON.stringify(info));

    if (!info.rootHtmlLength || info.rootHtmlLength < 20) {
      throw new Error('Root DOM did not mount properly.');
    }
    if (!info.hasWebGL) {
      throw new Error('WebGL context unavailable in headless Chromium.');
    }
    if (info.canvases < 1) {
      throw new Error('Expected at least 1 rendered Three.js <canvas> element.');
    }
    if (overflowViolations.length > 0) {
      throw new Error(`Responsive horizontal overflow detected:\n${overflowViolations.join('\n')}`);
    }
    if (uncaughtErrors.length > 0) {
      throw new Error(`Uncaught runtime exceptions:\n${uncaughtErrors.join('\n')}`);
    }
    if (shaderErrors.length > 0) {
      throw new Error(`WebGL shader errors detected:\n${shaderErrors.join('\n')}`);
    }

    console.log('✅ Headless Chromium Multi-Viewport WebGL Smoke Check PASSED (0 overflow, 0 uncaught errors, 0 shader errors).');
  } finally {
    try {
      ws?.close();
    } catch {}
    try {
      chromeProc?.kill('SIGKILL');
    } catch {}
    try {
      previewProc?.kill('SIGTERM');
    } catch {}
  }
}

runSmoke().catch((err) => {
  console.error('❌ Headless WebGL Smoke Check FAILED:', err.message);
  process.exit(1);
});
