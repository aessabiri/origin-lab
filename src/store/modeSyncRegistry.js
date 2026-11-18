/**
 * Zero-dependency mode synchronization registry.
 * Avoids circular ES module imports between src/store.js and lazy-loaded sub-lab stores
 * while guaranteeing synchronous 4-store synchronization and lazy-chunk hydration.
 */

let activeSimulationMode = 'campaign';
let hasBroadcastedMode = false;
const modeListeners = new Set();

export function getActiveSimulationMode() {
  return activeSimulationMode;
}

export function registerSimulationModeListener(listener) {
  if (typeof listener !== 'function') return () => {};
  modeListeners.add(listener);
  if (hasBroadcastedMode) {
    try {
      listener(activeSimulationMode);
    } catch (_) {}
  }
  return () => {
    modeListeners.delete(listener);
  };
}

export function broadcastSimulationMode(mode) {
  const normalized = mode === 'science_sandbox' ? 'science_sandbox' : 'campaign';
  activeSimulationMode = normalized;
  hasBroadcastedMode = true;
  modeListeners.forEach((listener) => {
    try {
      listener(normalized);
    } catch (_) {}
  });
}
