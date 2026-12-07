import { useInventory } from '../../store/inventory.js';
import { useCosmicClockStore } from '../../store/cosmicClockStore.js';
import {
  getActiveSimulationMode,
  registerSimulationModeListener,
} from '../../store/modeSyncRegistry.js';
import { cosmicAudio } from '../../utils/cosmicAudioBus.js';
import { useModuleSaveStore } from './moduleSaveStore';
import { validateModuleManifest } from './moduleRegistry';
import type {
  LedgerBatchItem,
  LedgerCategory,
  LedgerPolicy,
  ModuleBridge,
  OriginModuleManifest,
  SimulationMode,
} from './types';

const VALID_LOCAL_ARTIFACT = /^[a-z0-9][a-z0-9_-]{0,63}$/;

export interface ModuleBridgeHandle<TSave = Record<string, unknown>> {
  manifest: Readonly<OriginModuleManifest<TSave>>;
  bridge: ModuleBridge<TSave>;
  dispose: () => void;
  isDisposed: () => boolean;
}

export function createModuleBridge<TSave extends Record<string, unknown> = Record<string, unknown>>(
  manifest: OriginModuleManifest<TSave>
): ModuleBridgeHandle<TSave> {
  const validation = validateModuleManifest(manifest);
  if (!validation.valid) {
    throw new Error(
      `Invalid Origin Lab module manifest "${manifest?.id || 'unknown'}": ${validation.errors.join(' ')}`
    );
  }

  const frozenManifest = Object.freeze({ ...manifest });
  const declaredOutputs = new Set(manifest.outputs.artifacts);
  const cleanupFns = new Set<() => void>();
  let disposed = false;

  const bridge: ModuleBridge<TSave> = {
    mode: {
      getCurrent: (): SimulationMode => getActiveSimulationMode() as SimulationMode,
      subscribe: (listener) => {
        if (disposed || typeof listener !== 'function') return () => {};
        const unsub = registerSimulationModeListener((nextMode: SimulationMode) => {
          if (!disposed) listener(nextMode);
        });
        cleanupFns.add(unsub);
        return () => {
          unsub();
          cleanupFns.delete(unsub);
        };
      },
    },

    ledger: {
      getPolicy: (): LedgerPolicy => {
        const mode = (useInventory.getState() as Record<string, any>).ledgerMode;
        if (mode === 'strict' || mode === 'blueprint') return mode;
        return 'standard';
      },

      getCount: (category: LedgerCategory, type: string): number => {
        const state = useInventory.getState() as Record<string, any>;
        return Number(state[category]?.[type] || 0);
      },

      hasUnlocked: (category: LedgerCategory, type: string): boolean => {
        if (getActiveSimulationMode() === 'science_sandbox') return true;
        const state = useInventory.getState() as Record<string, any>;
        if (Number(state[category]?.[type] || 0) > 0) return true;
        return Array.isArray(state.discoveredItems) && state.discoveredItems.includes(type);
      },

      consumeStock: (category: LedgerCategory, type: string, amount = 1): boolean => {
        if (disposed || amount <= 0) return false;
        if (getActiveSimulationMode() === 'science_sandbox') {
          return true;
        }
        return Boolean(
          useInventory.getState().executeTransaction([{ category, type, amount }], [])
        );
      },

      consumeBatch: (inputs: LedgerBatchItem[]): boolean => {
        if (disposed || !Array.isArray(inputs) || inputs.length === 0) return false;
        const validInputs = inputs.filter(
          (item) => item && item.category && item.type && Number(item.amount) > 0
        );
        if (validInputs.length !== inputs.length) return false;
        if (getActiveSimulationMode() === 'science_sandbox') {
          return true;
        }
        return Boolean(useInventory.getState().executeTransaction(validInputs, []));
      },

      subscribe: (listener: () => void) => {
        if (disposed || typeof listener !== 'function') return () => {};
        const unsub = useInventory.subscribe(() => {
          if (!disposed) listener();
        });
        cleanupFns.add(unsub);
        return () => {
          unsub();
          cleanupFns.delete(unsub);
        };
      },

      emitArtifact: (
        artifactId: string,
        amount = 1,
        metadata: Record<string, unknown> = {}
      ): string => {
        if (disposed) {
          throw new Error(`Cannot emit artifact from disposed module "${manifest.id}".`);
        }
        if (typeof artifactId !== 'string' || artifactId.trim().length === 0) {
          throw new Error('Artifact ID must be a non-empty string.');
        }

        const prefix = `${manifest.id}.`;
        let normalizedId: string;

        if (artifactId.includes('.')) {
          if (!artifactId.startsWith(prefix)) {
            throw new Error(
              `Namespace violation: module "${manifest.id}" cannot emit "${artifactId}".`
            );
          }
          const localPart = artifactId.slice(prefix.length);
          if (!VALID_LOCAL_ARTIFACT.test(localPart)) {
            throw new Error(`Invalid artifact local identifier "${localPart}".`);
          }
          normalizedId = artifactId;
        } else {
          if (!VALID_LOCAL_ARTIFACT.test(artifactId)) {
            throw new Error(`Invalid artifact identifier "${artifactId}".`);
          }
          normalizedId = `${prefix}${artifactId}`;
        }

        if (!declaredOutputs.has(normalizedId)) {
          throw new Error(
            `Undeclared artifact "${normalizedId}" is not listed in manifest.outputs.artifacts.`
          );
        }

        const inv = useInventory.getState();
        inv.addResource('artifacts', normalizedId, amount);
        inv.setArtifactMetadata?.(normalizedId, {
          ...metadata,
          moduleId: manifest.id,
          moduleVersion: manifest.version,
          emittedAt: Date.now(),
        });
        return normalizedId;
      },
    },

    clock: {
      getCosmicAgeYears: (): number => Number(useCosmicClockStore.getState().cosmicAgeYears || 0),
      subscribe: (listener) => {
        if (disposed || typeof listener !== 'function') return () => {};
        let lastAge = Number(useCosmicClockStore.getState().cosmicAgeYears || 0);
        const unsub = useCosmicClockStore.subscribe((state: { cosmicAgeYears: number }) => {
          if (disposed) return;
          const nextAge = Number(state.cosmicAgeYears || 0);
          if (nextAge !== lastAge) {
            lastAge = nextAge;
            listener(nextAge);
          }
        });
        cleanupFns.add(unsub);
        return () => {
          unsub();
          cleanupFns.delete(unsub);
        };
      },
    },

    audio: {
      playChime: (freq = 587, duration = 0.14, type: OscillatorType = 'sine') => {
        if (disposed) return;
        try {
          cosmicAudio.playChime(freq, duration, type);
        } catch {
          // AudioContext may be unavailable in headless tests
        }
      },
      playSynthesisChord: () => {
        if (disposed) return;
        try {
          cosmicAudio.playSynthesisChord();
        } catch {
          // AudioContext may be unavailable in headless tests
        }
      },
    },

    save: {
      getState: (defaultState?: TSave): TSave =>
        useModuleSaveStore.getState().getModuleState<TSave>(manifest.id, defaultState),
      setState: (updater) => {
        if (disposed) return;
        useModuleSaveStore
          .getState()
          .setModuleState<TSave>(manifest.id, manifest.saveSchemaVersion, updater);
      },
    },
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cleanupFns.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore listener teardown errors
      }
    });
    cleanupFns.clear();
  };

  return {
    manifest: frozenManifest,
    bridge,
    dispose,
    isDisposed: () => disposed,
  };
}
