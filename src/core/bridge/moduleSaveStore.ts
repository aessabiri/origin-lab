import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ModuleSaveEnvelope, OriginModuleManifest } from './types';

interface ModuleSaveStoreState {
  modules: Record<string, ModuleSaveEnvelope<Record<string, unknown>>>;
  getModuleState: <TSave extends Record<string, unknown>>(
    moduleId: string,
    defaultState?: TSave
  ) => TSave;
  setModuleState: <TSave extends Record<string, unknown>>(
    moduleId: string,
    schemaVersion: number,
    updater: Partial<TSave> | ((prev: TSave) => TSave)
  ) => void;
  getSerializedModules: () => Record<string, ModuleSaveEnvelope<Record<string, unknown>>>;
  hydrateSerializedModules: (
    rawModules: unknown,
    manifestsById?: Record<string, OriginModuleManifest<any>>
  ) => void;
  resetAllModuleSaves: () => void;
}

export const useModuleSaveStore = create<ModuleSaveStoreState>()(
  persist(
    (set, get) => ({
      modules: {},

      getModuleState: <TSave extends Record<string, unknown>>(
        moduleId: string,
        defaultState: TSave = {} as TSave
      ): TSave => {
        const envelope = get().modules[moduleId];
        if (!envelope || typeof envelope.data !== 'object' || envelope.data === null) {
          return { ...defaultState };
        }
        return { ...defaultState, ...(envelope.data as TSave) };
      },

      setModuleState: <TSave extends Record<string, unknown>>(
        moduleId: string,
        schemaVersion: number,
        updater: Partial<TSave> | ((prev: TSave) => TSave)
      ) => {
        set((state) => {
          const prevEnvelope = state.modules[moduleId];
          const prevData = (
            prevEnvelope && typeof prevEnvelope.data === 'object' && prevEnvelope.data !== null
              ? prevEnvelope.data
              : {}
          ) as TSave;

          const nextData =
            typeof updater === 'function'
              ? updater(prevData)
              : { ...prevData, ...(updater || {}) };

          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                schemaVersion,
                data: nextData,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      getSerializedModules: () => {
        const current = get().modules || {};
        const clone: Record<string, ModuleSaveEnvelope<Record<string, unknown>>> = {};
        for (const [id, entry] of Object.entries(current)) {
          if (entry && typeof entry === 'object') {
            clone[id] = {
              schemaVersion: Number(entry.schemaVersion) || 1,
              data:
                entry.data && typeof entry.data === 'object'
                  ? JSON.parse(JSON.stringify(entry.data))
                  : {},
              updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString(),
            };
          }
        }
        return clone;
      },

      hydrateSerializedModules: (rawModules, manifestsById = {}) => {
        if (!rawModules || typeof rawModules !== 'object' || Array.isArray(rawModules)) {
          return;
        }
        const hydrated: Record<string, ModuleSaveEnvelope<Record<string, unknown>>> = {};
        for (const [moduleId, rawEntry] of Object.entries(rawModules as Record<string, unknown>)) {
          if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
            continue;
          }
          const entry = rawEntry as Partial<ModuleSaveEnvelope<Record<string, unknown>>>;
          const savedVersion = Number(entry.schemaVersion) || 1;
          let data: Record<string, unknown> =
            entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data)
              ? { ...entry.data }
              : {};

          const manifest = manifestsById[moduleId];
          if (manifest && savedVersion < manifest.saveSchemaVersion && typeof manifest.migrateSave === 'function') {
            try {
              const migrated = manifest.migrateSave(savedVersion, data);
              if (migrated && typeof migrated === 'object') {
                data = migrated as Record<string, unknown>;
              }
            } catch {
              // Graceful degradation: retain unmigrated data rather than crashing restore
            }
            hydrated[moduleId] = {
              schemaVersion: manifest.saveSchemaVersion,
              data,
              updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString(),
            };
          } else {
            // Preserve both known current-version modules and unknown/removed module namespaces safely
            hydrated[moduleId] = {
              schemaVersion: savedVersion,
              data,
              updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString(),
            };
          }
        }
        set({ modules: hydrated });
      },

      resetAllModuleSaves: () => set({ modules: {} }),
    }),
    {
      name: 'origin-lab-module-saves',
    }
  )
);
