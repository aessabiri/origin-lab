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
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sendCdp('Page.navigate', { url: APP_URL });

    // Wait for React + lazy StartPage boot (poll up to 6s to avoid cold-load races)
    const startBootDeadline = Date.now() + 6000;
    let startMetrics = {};
    while (Date.now() < startBootDeadline) {
      const probeRes = await sendCdp('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => {
          const text = document.body?.innerText || '';
          const startBtn = document.querySelector('[aria-label="Start Simulation"]');
          const settingsBtn = document.querySelector('[aria-label="Game Settings"]');
          const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          return {
            hasTitle: text.includes('ORIGIN LAB'),
            hasStartBtn: Boolean(startBtn),
            hasSettingsBtn: Boolean(settingsBtn),
            overflowPx,
          };
        })()`,
      });
      startMetrics = probeRes?.result?.value || {};
      if (startMetrics.hasTitle && startMetrics.hasStartBtn && startMetrics.hasSettingsBtn) {
        await sendCdp('Runtime.evaluate', {
          returnByValue: true,
          expression: `document.querySelector('[aria-label="Start Simulation"]')?.click()`,
        });
        break;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    if (!startMetrics.hasTitle || !startMetrics.hasStartBtn || !startMetrics.hasSettingsBtn) {
      throw new Error(`Start Page did not render expected controls: ${JSON.stringify(startMetrics)}`);
    }
    if ((startMetrics.overflowPx || 0) > 2) {
      throw new Error(`Start Page horizontal overflow detected: ${startMetrics.overflowPx}px`);
    }

    // Wait for Three.js Cosmos stage boot after Start Simulation
    await new Promise((r) => setTimeout(r, 1800));

    const introAfterRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `Boolean(window.__ORIGIN_STORE__?.getState?.()?.introComplete)`,
    });
    if (!introAfterRes?.result?.value) {
      throw new Error('Clicking Start Simulation did not set introComplete === true');
    }

    // Exercise all 6 core labs across both 1280x720 (Classroom Laptop) & 1024x768 (Tablet) viewports
    const viewports = [
      { label: '1280x720-laptop', width: 1280, height: 720, deviceScaleFactor: 1, mobile: false },
      { label: '1024x768-tablet', width: 1024, height: 768, deviceScaleFactor: 1, mobile: false },
    ];
    const views = ['universe', 'particle', 'chemistry', 'biology', 'anatomy', 'planetary', 'tutorials'];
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

    // Verify Universal Codex (Encyclopedia, 3D Spectroscope, Lineage) & Game Settings Modal overlays
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const st = window.__ORIGIN_STORE__?.getState?.();
        st?.setCurrentView?.('particle');
        st?.setIsCodexVisible?.(true);
      })()`,
    });
    await new Promise((r) => setTimeout(r, 380));
    const codexOverflowRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const specBtn = btns.find(b => /3D Spectroscope/i.test(b.textContent || ''));
        if (specBtn) specBtn.click();
        return Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      })()`,
    });
    await new Promise((r) => setTimeout(r, 320));
    const lineageRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const linBtn = btns.find(b => /Lineage Map/i.test(b.textContent || ''));
        if (linBtn) linBtn.click();
        return Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      })()`,
    });
    await new Promise((r) => setTimeout(r, 220));
    await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const st = window.__ORIGIN_STORE__?.getState?.();
        st?.setIsCodexVisible?.(false);
        st?.setIsSettingsModalOpen?.(true);
      })()`,
    });
    await new Promise((r) => setTimeout(r, 260));
    const settingsOverflowRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const ov = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        window.__ORIGIN_STORE__?.getState?.()?.setIsSettingsModalOpen?.(false);
        return ov;
      })()`,
    });
    // Verify Galaxy Astrogation Map modal overlay (lazy chunk, 0 WebGL, 0 overflow)
    await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `window.__ORIGIN_ASTRO_STORE__?.getState?.()?.setIsGalaxyMapOpen?.(true)`,
    });
    const galaxyDeadline = Date.now() + 3000;
    let galaxyModalInfo = { mounted: false, overflowPx: 0 };
    while (Date.now() < galaxyDeadline) {
      const galaxyModalRes = await sendCdp('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => {
          const dlg = document.querySelector('[role="dialog"][aria-label="Galaxy Astrogation Map"]');
          const ov = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          return { mounted: Boolean(dlg), overflowPx: ov };
        })()`,
      });
      galaxyModalInfo = galaxyModalRes?.result?.value || { mounted: false, overflowPx: 0 };
      if (galaxyModalInfo.mounted) break;
      await new Promise((r) => setTimeout(r, 150));
    }
    await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `window.__ORIGIN_ASTRO_STORE__?.getState?.()?.setIsGalaxyMapOpen?.(false)`,
    });
    if (!galaxyModalInfo.mounted) {
      throw new Error('GalaxyAstrogationModal did not render when opened via __ORIGIN_ASTRO_STORE__.');
    }
    for (const [label, res] of [
      ['codex', codexOverflowRes],
      ['lineage', lineageRes],
      ['settings', settingsOverflowRes],
      ['galaxy-map', { result: { value: galaxyModalInfo.overflowPx } }],
    ]) {
      const ov = Number(res?.result?.value || 0);
      if (ov > maxOverflowPx) maxOverflowPx = ov;
      if (ov > 2) overflowViolations.push(`1280x720-laptop/${label}: overflow ${ov}px`);
    }

    // 4. Cosmic Epoch GPU Frame-Time & Shader Sweep (BIG_BANG, PLASMA, STELLAR_DAWN) + Deck 7 WebGL Modules
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `window.__ORIGIN_STORE__?.getState?.()?.setCurrentView?.('universe')`,
    });
    await new Promise((r) => setTimeout(r, 450));

    const rendererRes = await sendCdp('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return 'none';
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
      })()`,
    });
    const gpuRenderer = rendererRes?.result?.value || 'unknown';
    const isSoftwareRenderer = /SwiftShader|llvmpipe|Software|Basic Render/i.test(gpuRenderer);
    const frameBudgetMs = isSoftwareRenderer ? 750 : 18.2;

    const epochTelemetry = [];
    for (const ep of [
      { id: 0, label: 'BIG_BANG' },
      { id: 1, label: 'PLASMA' },
      { id: 2, label: 'STELLAR_DAWN' },
    ]) {
      await sendCdp('Runtime.evaluate', {
        returnByValue: true,
        expression: `window.__ORIGIN_SIM_MANAGER__?.setEpoch?.(${ep.id})`,
      });
      await new Promise((r) => setTimeout(r, 320));
      const frameRes = await sendCdp('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `new Promise((resolve) => {
          const deltas = [];
          let last = performance.now();
          let count = 0;
          function step(now) {
            const dt = now - last;
            last = now;
            if (count > 0) deltas.push(dt);
            count++;
            if (count >= 12) {
              deltas.sort((a, b) => a - b);
              const avg = deltas.reduce((s, v) => s + v, 0) / Math.max(1, deltas.length);
              const p95 = deltas[Math.min(deltas.length - 1, Math.floor(deltas.length * 0.95))] || avg;
              const simState = window.__ORIGIN_SIM_MANAGER__?.getSimulationState?.() || {};
              resolve({
                avgFrameMs: Number(avg.toFixed(2)),
                p95FrameMs: Number(p95.toFixed(2)),
                computeBackend: simState.computeBackend || 'webgl2-glsl',
              });
            } else {
              requestAnimationFrame(step);
            }
          }
          requestAnimationFrame(step);
        })`,
      });
      const stats = frameRes?.result?.value || { avgFrameMs: 0, p95FrameMs: 0, computeBackend: 'webgl2-glsl' };
      epochTelemetry.push({ epoch: ep.label, ...stats });
      if (stats.avgFrameMs > frameBudgetMs) {
        throw new Error(
          `Frame budget exceeded on ${ep.label} (${gpuRenderer}): ${stats.avgFrameMs} ms > ${frameBudgetMs} ms`
        );
      }
    }

    // Verify Deck 01 Kinematic FlightController (enable -> 2 frames -> disable cleanly)
    const flightRes = await sendCdp('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `new Promise((resolve) => {
        const sim = window.__ORIGIN_SIM_MANAGER__;
        if (!sim || typeof sim.setFlightMode !== 'function') {
          resolve({ supported: false });
          return;
        }
        sim.setEpoch(2);
        sim.setFlightMode(true);
        sim.setFlightThrustInput(1.0);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const tel = sim.getFlightTelemetry?.() || {};
            sim.setFlightThrustInput(0);
            sim.setFlightMode(false);
            resolve({ supported: true, wasEnabled: Boolean(tel.enabled), speed: tel.speed || 0 });
          });
        });
      })`,
    });
    const flightInfo = flightRes?.result?.value || {};
    if (!flightInfo.supported || !flightInfo.wasEnabled) {
      throw new Error(`FlightController WebGL smoke check failed: ${JSON.stringify(flightInfo)}`);
    }

    // Exercise Deck 7 SDK Worker-Sandboxed & WebGL Modules (end on WebGL 3D CPU die)
    const moduleViews = [
      'module:orbital-mechanics-worker',
      'module:cmos-alu-lab',
      'module:starship-cpu-lab',
    ];
    for (const mView of moduleViews) {
      await sendCdp('Runtime.evaluate', {
        returnByValue: true,
        expression: `window.__ORIGIN_STORE__?.getState?.()?.setCurrentView?.(${JSON.stringify(mView)})`,
      });
      await new Promise((r) => setTimeout(r, 380));
      visited.push(`1280x720-laptop:${mView}`);
    }

    // Cross-Deck Causal Biosphere & WebGL Canvas Stability Sweep (planetary -> universe -> chemistry -> universe)
    const causalSweepViews = ['planetary', 'universe', 'chemistry', 'universe'];
    for (const cView of causalSweepViews) {
      await sendCdp('Runtime.evaluate', {
        returnByValue: true,
        expression: `window.__ORIGIN_STORE__?.getState?.()?.setCurrentView?.(${JSON.stringify(cView)})`,
      });
      await new Promise((r) => setTimeout(r, 320));
    }

    const maxP95FrameMs = Math.max(0, ...epochTelemetry.map((e) => e.p95FrameMs || 0));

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
          gpuRenderer: ${JSON.stringify(gpuRenderer)},
          frameBudgetMs: ${frameBudgetMs},
          maxP95FrameMs: ${maxP95FrameMs},
          epochTelemetry: ${JSON.stringify(epochTelemetry)},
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
    if (info.canvases > 2) {
      throw new Error(`Unexpected leaked WebGL canvases at rest: ${info.canvases} > 2`);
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
