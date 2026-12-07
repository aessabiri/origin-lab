import type {
  LedgerBatchItem,
  LedgerCategory,
  ModuleBridge,
  OriginModuleManifest,
  SandboxPermission,
  SandboxUiNode,
  SandboxUiSchema,
  WorkerEndpoint,
} from './types';

export type WorkerSandboxStatus =
  | 'booting'
  | 'ready'
  | 'terminated-timeout'
  | 'terminated-rate-limit'
  | 'error'
  | 'disposed';

export interface WorkerSandboxHostOptions<TSave = Record<string, unknown>> {
  manifest: Readonly<OriginModuleManifest<TSave>>;
  bridge: ModuleBridge<TSave>;
  onUiUpdate: (schema: SandboxUiSchema) => void;
  onStatusChange?: (status: WorkerSandboxStatus, reason?: string) => void;
  watchdogMs?: number;
  maxMsgsPerSec?: number;
  maxPayloadBytes?: number;
  allowInProcessKernel?: boolean;
  workerOverride?: WorkerEndpoint;
}

export interface WorkerSandboxHandle {
  dispatchAction: (actionId: string, payload?: Record<string, unknown>) => void;
  getStatus: () => WorkerSandboxStatus;
  dispose: () => void;
}

const ALLOWED_NODE_TYPES = new Set([
  'kpi',
  'slider',
  'select',
  'button',
  'table',
  'telemetry-bar',
  'notice',
]);

function cleanSafeText(val: unknown, maxLen = 240): string {
  return String(val ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, maxLen);
}

const RPC_PERMISSION_MAP: Record<string, SandboxPermission> = {
  'ledger.getCounts': 'ledger:read',
  'ledger.consumeBatch': 'ledger:consume',
  'ledger.emitArtifact': 'ledger:emit',
  'save.setState': 'save:write',
  'audio.playChime': 'audio:play',
};

/**
 * O(limit) bounded-depth payload byte estimator.
 * Avoids full JSON.stringify() main-thread CPU spikes on oversized messages and safely handles circular graphs.
 */
export function estimatePayloadBytes(val: unknown, limitBytes: number, maxDepth = 16): number {
  const seen = new WeakSet<object>();
  let bytes = 0;

  const walk = (node: unknown, depth: number): boolean => {
    if (bytes > limitBytes) return false;
    if (depth > maxDepth) {
      bytes = limitBytes + 1;
      return false;
    }
    if (node === null || node === undefined) {
      bytes += 4;
      return bytes <= limitBytes;
    }
    const t = typeof node;
    if (t === 'string') {
      bytes += (node as string).length * 2 + 2;
      return bytes <= limitBytes;
    }
    if (t === 'number' || t === 'boolean') {
      bytes += 8;
      return bytes <= limitBytes;
    }
    if (t === 'object') {
      const obj = node as object;
      if (seen.has(obj)) {
        bytes = limitBytes + 1;
        return false;
      }
      seen.add(obj);
      if (Array.isArray(obj)) {
        bytes += 2;
        for (let i = 0; i < obj.length; i++) {
          if (!walk(obj[i], depth + 1)) return false;
        }
        return bytes <= limitBytes;
      }
      if (ArrayBuffer.isView(obj)) {
        bytes += obj.byteLength;
        return bytes <= limitBytes;
      }
      bytes += 2;
      const entries = Object.entries(obj as Record<string, unknown>);
      for (let i = 0; i < entries.length; i++) {
        const [k, v] = entries[i];
        bytes += k.length * 2 + 4;
        if (bytes > limitBytes || !walk(v, depth + 1)) return false;
      }
      return bytes <= limitBytes;
    }
    bytes += 8;
    return bytes <= limitBytes;
  };

  walk(val, 0);
  return bytes;
}

/**
 * Strictly sanitizes untrusted JSON UI descriptors returned by a Worker-sandboxed module.
 * Strips unknown node types, HTML tags, and javascript: URIs so zero XSS is possible.
 */
export function sanitizeSandboxUiSchema(raw: unknown): SandboxUiSchema {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawNodes = Array.isArray(obj.nodes) ? obj.nodes.slice(0, 40) : [];
  const nodes: SandboxUiNode[] = [];

  for (const item of rawNodes) {
    if (!item || typeof item !== 'object') continue;
    const n = item as Record<string, unknown>;
    const type = String(n.type || '');
    if (!ALLOWED_NODE_TYPES.has(type)) continue;

    const id = cleanSafeText(n.id || `node_${nodes.length}`, 64);
    if (type === 'kpi') {
      nodes.push({
        type: 'kpi',
        id,
        label: cleanSafeText(n.label, 80),
        value: cleanSafeText(n.value, 64),
        unit: n.unit ? cleanSafeText(n.unit, 24) : undefined,
        accent: n.accent ? cleanSafeText(n.accent, 24) : undefined,
      });
    } else if (type === 'slider') {
      nodes.push({
        type: 'slider',
        id,
        label: cleanSafeText(n.label, 80),
        min: Number.isFinite(Number(n.min)) ? Number(n.min) : 0,
        max: Number.isFinite(Number(n.max)) ? Number(n.max) : 100,
        step: Number.isFinite(Number(n.step)) && Number(n.step) > 0 ? Number(n.step) : 1,
        value: Number.isFinite(Number(n.value)) ? Number(n.value) : 0,
        unit: n.unit ? cleanSafeText(n.unit, 24) : undefined,
      });
    } else if (type === 'select') {
      const opts = Array.isArray(n.options)
        ? n.options.slice(0, 12).map((o: any) => ({
            value: cleanSafeText(o?.value, 48),
            label: cleanSafeText(o?.label ?? o?.value, 64),
          }))
        : [];
      nodes.push({
        type: 'select',
        id,
        label: cleanSafeText(n.label, 80),
        value: cleanSafeText(n.value, 48),
        options: opts,
      });
    } else if (type === 'button') {
      nodes.push({
        type: 'button',
        id,
        label: cleanSafeText(n.label, 80),
        actionId: cleanSafeText(n.actionId || id, 64),
        variant: n.variant === 'primary' ? 'primary' : 'secondary',
      });
    } else if (type === 'telemetry-bar') {
      nodes.push({
        type: 'telemetry-bar',
        id,
        label: cleanSafeText(n.label, 80),
        percent: Math.max(0, Math.min(100, Number(n.percent) || 0)),
        detail: n.detail ? cleanSafeText(n.detail, 80) : undefined,
      });
    } else if (type === 'table') {
      const headers = Array.isArray(n.headers)
        ? n.headers.slice(0, 8).map((h) => cleanSafeText(h, 48))
        : [];
      const rows = Array.isArray(n.rows)
        ? n.rows
            .slice(0, 16)
            .map((r) => (Array.isArray(r) ? r.slice(0, 8).map((c) => cleanSafeText(c, 64)) : []))
        : [];
      nodes.push({ type: 'table', id, label: cleanSafeText(n.label, 80), headers, rows });
    } else if (type === 'notice') {
      const tone = n.tone === 'error' || n.tone === 'success' ? n.tone : 'info';
      nodes.push({ type: 'notice', id, text: cleanSafeText(n.text, 240), tone });
    }
  }

  return {
    title: cleanSafeText(obj.title || 'Sandboxed Module', 100),
    subtitle: obj.subtitle ? cleanSafeText(obj.subtitle, 180) : undefined,
    nodes,
  };
}

function createInProcessKernelEndpoint(
  attachKernel: (ctx: {
    postMessage: (msg: unknown) => void;
    onMessage: (handler: (msg: unknown) => void) => void;
  }) => void
): WorkerEndpoint {
  let hostHandler: ((ev: { data: unknown }) => void) | null = null;
  let kernelHandler: ((msg: unknown) => void) | null = null;
  let terminated = false;

  attachKernel({
    postMessage: (msg) => {
      if (terminated || !hostHandler) return;
      Promise.resolve().then(() => {
        if (!terminated && hostHandler) hostHandler({ data: msg });
      });
    },
    onMessage: (handler) => {
      kernelHandler = handler;
    },
  });

  return {
    postMessage: (msg: unknown) => {
      if (terminated || !kernelHandler) return;
      Promise.resolve().then(() => {
        if (!terminated && kernelHandler) kernelHandler(msg);
      });
    },
    addEventListener: (type: string, listener: (ev: { data: unknown }) => void) => {
      if (type === 'message') hostHandler = listener;
    },
    removeEventListener: (type: string) => {
      if (type === 'message') hostHandler = null;
    },
    terminate: () => {
      terminated = true;
      hostHandler = null;
      kernelHandler = null;
    },
  };
}

/**
 * SDK Phase 2 Worker Sandbox Host.
 * Isolates untrusted plugin logic from window/DOM/stores, enforces payload caps,
 * token-bucket rate limiting, watchdog termination, and bridge-mediated ledger RPC.
 */
export function createWorkerSandboxHost<TSave = Record<string, unknown>>({
  manifest,
  bridge,
  onUiUpdate,
  onStatusChange,
  watchdogMs = 3000,
  maxMsgsPerSec = 60,
  maxPayloadBytes = 65536,
  allowInProcessKernel,
  workerOverride,
}: WorkerSandboxHostOptions<TSave>): WorkerSandboxHandle {
  let status: WorkerSandboxStatus = 'booting';
  let watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  let msgTimestamps: number[] = [];
  const grantedPermissions = new Set<SandboxPermission>(manifest.permissions ?? []);

  const setStatus = (next: WorkerSandboxStatus, reason?: string) => {
    status = next;
    onStatusChange?.(next, reason);
  };

  const isTestEnv = Boolean(
    (import.meta as unknown as { env?: { MODE?: string; VITEST?: unknown } })?.env?.MODE === 'test' ||
      (globalThis as unknown as { process?: { env?: { VITEST?: string } } })?.process?.env?.VITEST
  );
  const canUseInProcess = allowInProcessKernel ?? isTestEnv;

  let endpoint: WorkerEndpoint | null = null;
  try {
    if (workerOverride) {
      endpoint = workerOverride;
    } else if (typeof Worker !== 'undefined' && typeof manifest.workerFactory === 'function') {
      endpoint = manifest.workerFactory() as unknown as WorkerEndpoint;
    } else if (canUseInProcess && typeof manifest.sandboxKernel === 'function') {
      endpoint = createInProcessKernelEndpoint(manifest.sandboxKernel);
    } else {
      setStatus(
        'error',
        'Worker-sandbox modules require an isolated Web Worker (workerFactory) in production.'
      );
    }
  } catch (err: any) {
    setStatus('error', err?.message || 'Failed to spawn sandbox worker.');
  }

  const clearWatchdog = () => {
    if (watchdogTimer !== null) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
  };

  const armWatchdog = (label: string) => {
    clearWatchdog();
    watchdogTimer = setTimeout(() => {
      if (status === 'disposed') return;
      try {
        endpoint?.terminate();
      } catch {}
      setStatus(
        'terminated-timeout',
        `Worker exceeded ${watchdogMs}ms watchdog during ${label} and was terminated.`
      );
    }, watchdogMs);
  };

  const handleMessage = (ev: { data: unknown }) => {
    if (status === 'disposed' || status === 'terminated-timeout' || status === 'terminated-rate-limit') {
      return;
    }

    // 1. Rate-limit guard (sliding 1s window)
    const now = Date.now();
    msgTimestamps = msgTimestamps.filter((ts) => now - ts < 1000);
    msgTimestamps.push(now);
    if (msgTimestamps.length > maxMsgsPerSec) {
      clearWatchdog();
      try {
        endpoint?.terminate();
      } catch {}
      setStatus(
        'terminated-rate-limit',
        `Worker exceeded ${maxMsgsPerSec} msgs/sec rate limit and was terminated.`
      );
      return;
    }

    // 2. O(limit) bounded payload size guard (no main-thread JSON.stringify DoS)
    const estimatedBytes = estimatePayloadBytes(ev.data, maxPayloadBytes);
    if (estimatedBytes > maxPayloadBytes) {
      return;
    }

    const msg = ev.data && typeof ev.data === 'object' ? (ev.data as Record<string, any>) : null;
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'UI_RENDER') {
      clearWatchdog();
      if (status === 'booting') setStatus('ready');
      onUiUpdate(sanitizeSandboxUiSchema(msg.schema));
      return;
    }

    if (msg.type === 'RPC_REQ' && typeof msg.reqId === 'string') {
      const reply = (ok: boolean, result?: unknown, error?: string) => {
        if (status === 'disposed') return;
        endpoint?.postMessage({ type: 'RPC_RES', reqId: msg.reqId, ok, result, error });
      };

      const requiredPerm = RPC_PERMISSION_MAP[String(msg.method || '')];
      if (requiredPerm && !grantedPermissions.has(requiredPerm)) {
        reply(false, undefined, `RPC permission "${requiredPerm}" denied for module "${manifest.id}".`);
        return;
      }

      try {
        if (msg.method === 'ledger.getCounts') {
          const queries = Array.isArray(msg.args?.queries) ? msg.args.queries.slice(0, 16) : [];
          const counts: Record<string, number> = {};
          for (const q of queries) {
            const cat = q?.category as LedgerCategory;
            const t = String(q?.type || '');
            counts[`${cat}:${t}`] = bridge.ledger.getCount(cat, t);
          }
          reply(true, { counts, policy: bridge.ledger.getPolicy(), mode: bridge.mode.getCurrent() });
        } else if (msg.method === 'ledger.consumeBatch') {
          const inputs = (Array.isArray(msg.args?.inputs) ? msg.args.inputs : []) as LedgerBatchItem[];
          reply(true, bridge.ledger.consumeBatch(inputs));
        } else if (msg.method === 'ledger.emitArtifact') {
          const emitted = bridge.ledger.emitArtifact(
            String(msg.args?.artifactId || ''),
            Number(msg.args?.amount || 1),
            (msg.args?.metadata as Record<string, unknown>) || {}
          );
          reply(true, emitted);
        } else if (msg.method === 'save.setState') {
          bridge.save.setState((msg.args?.state || {}) as Partial<TSave>);
          reply(true, true);
        } else if (msg.method === 'audio.playChime') {
          bridge.audio.playChime(Number(msg.args?.freq || 587), Number(msg.args?.duration || 0.12));
          reply(true, true);
        } else {
          reply(false, undefined, `Unsupported RPC method "${String(msg.method)}".`);
        }
      } catch (err: any) {
        reply(false, undefined, err?.message || 'Bridge RPC denied.');
      }
    }
  };

  if (endpoint) {
    endpoint.addEventListener('message', handleMessage);
    armWatchdog('INIT');
    endpoint.postMessage({
      type: 'INIT',
      manifestId: manifest.id,
      mode: bridge.mode.getCurrent(),
      policy: bridge.ledger.getPolicy(),
      savedState: bridge.save.getState(),
    });
  }

  return {
    dispatchAction: (actionId: string, payload: Record<string, unknown> = {}) => {
      if (!endpoint || status !== 'ready') return;
      armWatchdog(`ACTION:${actionId}`);
      endpoint.postMessage({ type: 'ACTION', actionId, payload });
    },
    getStatus: () => status,
    dispose: () => {
      if (status === 'disposed') return;
      clearWatchdog();
      status = 'disposed';
      try {
        endpoint?.removeEventListener('message', handleMessage);
        endpoint?.terminate();
      } catch {}
      endpoint = null;
    },
  };
}
