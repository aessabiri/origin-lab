import { createJSONStorage } from 'zustand/middleware';

const pendingWrites = new Map(); // name -> { value, timerId, backend }
let lifecycleHooksRegistered = false;

function getDefaultBackend() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Storage unavailable (private browsing / sandboxed iframe)
  }
  return null;
}

/**
 * Immediately flushes all queued debounced writes to localStorage.
 * Called automatically on `beforeunload` and `visibilitychange` (hidden).
 */
export function flushAllPendingWrites() {
  pendingWrites.forEach((entry, name) => {
    if (entry.timerId != null) {
      clearTimeout(entry.timerId);
    }
    try {
      entry.backend?.setItem(name, entry.value);
    } catch {
      // Ignore quota exceeded or security errors
    }
  });
  pendingWrites.clear();
}

function ensureLifecycleHooks() {
  if (lifecycleHooksRegistered || typeof window === 'undefined') return;
  lifecycleHooksRegistered = true;
  window.addEventListener('beforeunload', flushAllPendingWrites);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushAllPendingWrites();
      }
    });
  }
}

/**
 * Creates a Zustand JSON storage adapter that coalesces high-frequency writes
 * (e.g., 1 Hz simulation ticks or 60 FPS drags) into a single localStorage write
 * after `delayMs` of quiescence, while keeping read-your-own-writes consistency.
 *
 * In Vitest / NODE_ENV=test, writes synchronously unless `forceDebounce: true`.
 */
export function createDebouncedStorage(delayMs = 400, options = {}) {
  const { forceDebounce = false, backend: customBackend = null } = options;

  const isTestEnv =
    !forceDebounce &&
    ((typeof process !== 'undefined' &&
      (Boolean(process.env?.VITEST) || process.env?.NODE_ENV === 'test')) ||
      (typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test'));

  const effectiveDelay = isTestEnv ? 0 : Math.max(0, Number(delayMs) || 0);

  if (effectiveDelay > 0) {
    ensureLifecycleHooks();
  }

  const getBackend = () => customBackend || getDefaultBackend();

  const stateStorage = {
    getItem(name) {
      const pending = pendingWrites.get(name);
      if (pending) return pending.value;
      try {
        return getBackend()?.getItem(name) ?? null;
      } catch {
        return null;
      }
    },

    setItem(name, value) {
      const backend = getBackend();
      if (!backend) return;

      if (effectiveDelay <= 0) {
        try {
          backend.setItem(name, value);
        } catch {
          // Ignore quota errors
        }
        return;
      }

      const existing = pendingWrites.get(name);
      if (existing?.timerId != null) {
        clearTimeout(existing.timerId);
      }

      const timerId = setTimeout(() => {
        pendingWrites.delete(name);
        try {
          backend.setItem(name, value);
        } catch {
          // Ignore quota errors
        }
      }, effectiveDelay);

      pendingWrites.set(name, { value, timerId, backend });
    },

    removeItem(name) {
      const existing = pendingWrites.get(name);
      if (existing?.timerId != null) {
        clearTimeout(existing.timerId);
      }
      pendingWrites.delete(name);
      try {
        getBackend()?.removeItem(name);
      } catch {
        // Ignore storage errors
      }
    },
  };

  return createJSONStorage(() => stateStorage);
}
