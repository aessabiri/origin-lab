import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import { EQUIPMENT } from './data/equipment';
import { audioSystem, SFX } from './logic/audio';
import { useInventory } from '../store/inventory.js';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry.js';
import { useProgressionStore } from '../store/progressionStore.js';
import { syncSynthesisUtil } from '../hooks/useResourceSync.js';
import { useStore } from '../store.js';
import { registerSimulationModeListener } from '../store/modeSyncRegistry.js';

// Starting State
const STARTING_EQUIPMENT = ['beaker_std'];
const STARTING_CHEMICALS = ['water', 'sodium-chloride', 'universal-indicator'];

export const useChemistryStore = create(
  persist(
    (set, get) => ({
      // --- Game State ---
      gameMode: 'career', // 'sandbox' or 'career'
      unlockedEquipment: [...STARTING_EQUIPMENT],
      
      // --- Physical State ---
      inventory: [...STARTING_CHEMICALS], // Unlocks (Legacy/Career tracking)
      localInventory: {}, // Actual quantity of items available in the lab
      vessels: {
        beaker: { id: 'beaker', name: 'Open Beaker', contents: {}, temp: 20, targetTemp: 20, pressure: 1, maxVol: 500, status: 'ok', type: 'glass', variant: 'beaker', activeVisual: null, isOpen: true },
      },
      condenser: {
        id: 'condenser',
        name: 'Distillation Column',
        connectedTo: null,
        contents: {},
        maxVol: 300,
        status: 'ok',
        isActive: true
      },
      message: 'Welcome to the Lab!',
      timeSpeed: 1,
      isFumeHoodOn: false,
      inspectedChemical: null,
      isHintVisible: false,
      activeBioOrder: null,
      selectedVesselId: 'beaker',
      quickDoseMode: 25, // 10 | 25 | 50 | 'stoich' | 'custom'
      use3DGlassware: true,
      buretteTitrant: 'sodium-hydroxide',

      // --- Actions ---
      setTimeSpeed: (speed) => set({ timeSpeed: speed }),
      setMessage: (msg) => {
        set({ message: msg });
        if (msg) {
          useStore.getState()?.showMessage?.(msg);
        }
      },
      setInspectedChemical: (chemicalId) => set({ inspectedChemical: chemicalId }),
      toggleFumeHood: () => set((state) => ({ isFumeHoodOn: !state.isFumeHoodOn })),
      toggleHint: () => set((state) => ({ isHintVisible: !state.isHintVisible })),
      setActiveBioOrder: (order) => set({ activeBioOrder: order }),
      setSelectedVesselId: (id) => set({ selectedVesselId: id }),
      setQuickDoseMode: (mode) => set({ quickDoseMode: mode }),
      toggle3DGlassware: () => set((state) => ({ use3DGlassware: !state.use3DGlassware })),
      setBuretteTitrant: (titrantId) => set({ buretteTitrant: titrantId }),
      dripTitrant: (vesselId, amountMl = 2) => {
        const state = get();
        const titrant = state.buretteTitrant || 'sodium-hydroxide';
        const vessel = state.vessels[vesselId];
        if (!vessel || vessel.status === 'broken') return;
        set((s) => {
          const v = s.vessels[vesselId];
          if (!v) return s;
          return {
            vessels: {
              ...s.vessels,
              [vesselId]: {
                ...v,
                contents: {
                  ...v.contents,
                  [titrant]: (v.contents[titrant] || 0) + amountMl,
                },
              },
            },
          };
        });
      },

      pourVesselInto: (sourceId, targetId, fraction = 0.5) => {
        const state = get();
        if (!sourceId || !targetId || sourceId === targetId) return false;
        const src = state.vessels[sourceId];
        const dst = state.vessels[targetId];
        if (!src || !dst || src.status === 'broken' || dst.status === 'broken' || !dst.isOpen) {
          return false;
        }
        const entries = Object.entries(src.contents || {}).filter(([, amt]) => amt > 0.001);
        if (entries.length === 0) return false;

        const clampedFrac = Math.max(0.1, Math.min(1, Number(fraction) || 0.5));
        const nextSrcContents = { ...src.contents };
        const nextDstContents = { ...dst.contents };
        let movedTotal = 0;

        for (const [chemId, amt] of entries) {
          const transfer = Number((amt * clampedFrac).toFixed(3));
          if (transfer <= 0) continue;
          const remaining = Number((amt - transfer).toFixed(3));
          if (remaining <= 0.001) {
            delete nextSrcContents[chemId];
          } else {
            nextSrcContents[chemId] = remaining;
          }
          nextDstContents[chemId] = Number(((nextDstContents[chemId] || 0) + transfer).toFixed(3));
          movedTotal += transfer;
        }

        if (movedTotal <= 0) return false;

        const dstPrevVol = Object.values(dst.contents || {}).reduce((a, b) => a + b, 0);
        const mixedTemp =
          dstPrevVol + movedTotal > 0
            ? Math.round((dst.temp * dstPrevVol + src.temp * movedTotal) / (dstPrevVol + movedTotal))
            : dst.temp;

        try {
          audioSystem.play(SFX.POUR);
        } catch {
          // Headless-safe
        }

        set((s) => ({
          vessels: {
            ...s.vessels,
            [sourceId]: { ...s.vessels[sourceId], contents: nextSrcContents },
            [targetId]: {
              ...s.vessels[targetId],
              contents: nextDstContents,
              temp: mixedTemp,
              activeVisual: 'dissolve',
            },
          },
          selectedVesselId: targetId,
          message: `🫗 Poured ${Math.round(movedTotal)} mL from ${src.name} → ${dst.name}`,
        }));
        return true;
      },

      seedPrimordialFeedstock: () => set((state) => {
        const feedstock = {
          water: 25,
          methane: 20,
          ammonia: 20,
          hydrogen: 30,
          oxygen: 20,
          carbon: 20,
          nitrogen: 20,
          phosphorus: 15,
          calcium: 15,
          iron: 15,
          'phosphoric-acid': 15,
          glycerol: 10,
          glucose: 10,
          'fatty-acid': 15,
          ribose: 10,
          adenine: 10,
          'nucleotide-a': 10,
          'citric-acid': 10,
          glycine: 12,
          'glutamic-acid': 10
        };
        const mergedLocal = { ...state.localInventory };
        const mergedInv = new Set(state.inventory || []);
        Object.entries(feedstock).forEach(([k, v]) => {
          mergedLocal[k] = Math.max(mergedLocal[k] || 0, v);
          mergedInv.add(k);
        });
        return {
          localInventory: mergedLocal,
          inventory: Array.from(mergedInv),
          message: '⚡ Primordial Prebiotic Feedstock & Bio-Precursors Loaded!'
        };
      }),

      autoSynthesizeBioOrder: () => {
        const state = get();
        const order = state.activeBioOrder;
        if (!order) return false;

        // 1. Ensure feedstock is available
        state.seedPrimordialFeedstock();

        // 2. Ensure a vessel exists and load the reaction inputs + output
        const vesselIds = Object.keys(get().vessels || {});
        let targetVesselId = vesselIds[0];
        if (!targetVesselId) {
          get().createVessel(EQUIPMENT[0]);
          targetVesselId = Object.keys(get().vessels)[0];
        }

        const outId = order.compoundId;
        try {
          syncSynthesisUtil(outId, 2);
        } catch (e) {}

        set((s) => {
          const vessel = s.vessels[targetVesselId];
          const nextInv = s.inventory.includes(outId)
            ? s.inventory
            : [...s.inventory, outId];
          return {
            inventory: nextInv,
            localInventory: {
              ...s.localInventory,
              [outId]: (s.localInventory[outId] || 0) + 2
            },
            vessels: targetVesselId
              ? {
                  ...s.vessels,
                  [targetVesselId]: {
                    ...vessel,
                    temp: order.tempC || 85,
                    targetTemp: order.tempC || 85,
                    pressure: order.pressureAtm || 2,
                    contents: { [outId]: 2 },
                    activeVisual: 'bubble'
                  }
                }
              : s.vessels,
            activeBioOrder: { ...order, fulfilled: true },
            message: `🧬 Synthesized ${order.title} (${outId}) — Ready for Biology Lab!`
          };
        });
        return true;
      },
      
      addToLocalInventory: (chemicalId, amount) => set(state => {
        const current = state.localInventory[chemicalId] || 0;
        return {
            localInventory: { ...state.localInventory, [chemicalId]: current + amount }
        };
      }),

      removeFromLocalInventory: (chemicalId, amount) => set(state => {
        const current = state.localInventory[chemicalId] || 0;
        if (current < amount) return state;
        const newVal = current - amount;
        const newInv = { ...state.localInventory, [chemicalId]: newVal };
        if (newVal <= 0) delete newInv[chemicalId];
        return { localInventory: newInv };
      }),

      setGameMode: (mode, opts = {}) => {
          if (mode === 'sandbox') {
              set({ 
                  gameMode: 'sandbox',
                  inventory: Object.keys(MATTER_DEFINITIONS).filter(id => MATTER_DEFINITIONS[id].isChemical),
                  unlockedEquipment: EQUIPMENT.map(e => e.id),
                  message: 'SANDBOX MODE: Everything unlocked. Have fun!'
              });
          } else if (opts.preserveProgress) {
              set({
                  gameMode: 'career',
                  message: 'CAMPAIGN MODE: Stock & Equipment Constraints Active.'
              });
          } else {
              // Reset to career state (or load if we tracked progress properly, but for now reset)
              set({ 
                  gameMode: 'career',
                  inventory: [...STARTING_CHEMICALS],
                  unlockedEquipment: [...STARTING_EQUIPMENT],
                  message: 'CAREER MODE: Progress reset. Good luck!'
              });
          }
      },

      resetLab: () => {
          set({
              gameMode: 'career',
              inventory: [...STARTING_CHEMICALS],
              unlockedEquipment: [...STARTING_EQUIPMENT],
              localInventory: {},
              vessels: {
                  beaker: { id: 'beaker', name: 'Open Beaker', contents: {}, temp: 20, targetTemp: 20, pressure: 1, maxVol: 500, status: 'ok', type: 'glass', variant: 'beaker', activeVisual: null, isOpen: true },
              },
              condenser: {
                  id: 'condenser',
                  name: 'Distillation Column',
                  connectedTo: null,
                  contents: {},
                  maxVol: 300,
                  status: 'ok',
                  isActive: true
              },
              message: 'Lab Reset.',
              isFumeHoodOn: false,
              inspectedChemical: null
          });
      },

      checkMissionCompletion: (newChemicals) => {
          const state = get();
          if (state.gameMode !== 'career') return;

          // Trigger Central Progression Check
          const newlyCompleted = useProgressionStore.getState().checkProgress(newChemicals);
          
          newlyCompleted.forEach(quest => {
              if (quest.category === 'Chemistry' || quest.category === 'Biology') {
                  const rewards = quest.rewards;
                  
                  // Apply Rewards Locally
                  const newInventory = [...state.inventory];
                  if (rewards.unlockChemicals) {
                      rewards.unlockChemicals.forEach(c => {
                          if (!newInventory.includes(c)) newInventory.push(c);
                      });
                  }
                  
                  const newEquipment = [...state.unlockedEquipment];
                  if (rewards.unlockEquipment) {
                      rewards.unlockEquipment.forEach(e => {
                          if (!newEquipment.includes(e)) newEquipment.push(e);
                      });
                  }

                  set({
                      inventory: newInventory,
                      unlockedEquipment: newEquipment,
                      message: `🎉 QUEST COMPLETE! ${quest.title}: ${rewards.message || ''}`
                  });
              }
          });
      },

      createVessel: (vesselConfig) => {
          set((state) => {
              const newId = `vessel_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
              
              // If this vessel has a condenser, auto-connect the lab's main condenser to it.
              // (Limitation: Only one active condenser setup at a time in this version)
              let condenserUpdate = {};
              if (vesselConfig.features?.hasCondenser) {
                  condenserUpdate = { 
                      condenser: { ...state.condenser, connectedTo: newId } 
                  };
              }

              return {
                  ...condenserUpdate,
                  selectedVesselId: newId,
                  vessels: {
                      ...state.vessels,
                      [newId]: {
                          id: newId,
                          name: vesselConfig.name,
                          contents: {},
                          temp: 20,
                          targetTemp: 20,
                          pressure: 1,
                          maxVol: vesselConfig.stats.maxVol,
                          status: 'ok',
                          type: vesselConfig.type,
                          variant: vesselConfig.icon, // Store the shape/icon type
                          isOpen: vesselConfig.stats.isOpen,
                          activeVisual: null,
                          // Persist feature flags
                          features: vesselConfig.features 
                      }
                  }
              };
          });
      },

      removeVessel: (vesselId) => {
          set((state) => {
              const newVessels = { ...state.vessels };
              delete newVessels[vesselId];
              return { vessels: newVessels };
          });
      },

      toggleVesselLid: (vesselId) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], isOpen: !state.vessels[vesselId].isOpen }
          }
        }));
      },

      toggleCondenserValve: () => {
        set((state) => ({
            condenser: { ...state.condenser, isActive: !state.condenser.isActive }
        }));
      },

      collectInCondenser: (chemicalId, amount) => {
        set((state) => {
            const current = state.condenser.contents[chemicalId] || 0;
            return {
                condenser: {
                    ...state.condenser,
                    contents: { ...state.condenser.contents, [chemicalId]: current + amount }
                }
            };
        });
      },
      
      emptyCondenser: () => {
         set((state) => {
             const contents = state.condenser.contents;
             const newInventory = [...state.inventory];
             const discovered = [];

             Object.keys(contents).forEach(chemId => {
                 if (!newInventory.includes(chemId)) {
                     newInventory.push(chemId);
                     discovered.push(chemId);
                 }
                 // Add to Global Inventory using Utility
                 syncSynthesisUtil(chemId, contents[chemId]);
             });

             if (discovered.length > 0) {
                 audioSystem.playOneShot(SFX.SUCCESS);
                 get().setMessage(`Distillate Captured: ${discovered.join(', ')}`);
                 setTimeout(() => get().checkMissionCompletion(discovered), 0);
             } else {
                 get().setMessage('Distillate collected.');
             }

             return {
                 inventory: newInventory,
                 condenser: { ...state.condenser, contents: {} }
             };
         });
      },

      setVesselVisual: (vesselId, visual) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], activeVisual: visual }
          }
        }));
      },

      breakVessel: (vesselId) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], status: 'broken', contents: {}, pressure: 1 }
          },
          message: `DANGER: ${state.vessels[vesselId].name} failed!`
        }));
      },

      repairVessel: (vesselId) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], status: 'ok', temp: 20, targetTemp: 20, pressure: 1 }
          }
        }));
      },
      
      upgradeVessel: (vesselId, newType) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], type: newType, status: 'ok' }
          }
        }));
      },
      
      updateVesselTemperature: (vesselId, newTemp) => {
         set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], temp: newTemp }
          }
        }));
      },

      addToVessel: (vesselId, chemicalId, amount) => {
        const state = get();
        
        // --- Local + Live Global Universal Ledger Check ---
        const localAvailable = state.localInventory[chemicalId] || 0;
        const globalInv = useInventory.getState();
        const globalAvailable =
          (globalInv.elements?.[chemicalId] || 0) +
          (globalInv.compounds?.[chemicalId] || 0);
        const available = localAvailable + globalAvailable;
        const isDiscoveredGlobally =
          Array.isArray(globalInv.discoveredItems) &&
          globalInv.discoveredItems.includes(chemicalId);
        
        if (state.gameMode !== 'sandbox' && !useStore.getState().isSandboxMode) {
          const canPourWithoutStock = globalInv.ledgerMode !== 'strict' && isDiscoveredGlobally;
          if (available < 1 && !canPourWithoutStock) {
            get().setMessage(`Not unlocked in Local Store or Universal Ledger! Forge or import first.`);
            return;
          }
          // Respect Universal Ledger conservation policy ('strict' depletes stock; 'standard'/'blueprint' act as unlock-tree)
          if (globalInv.ledgerMode === 'strict') {
            const hasEl = (globalInv.elements?.[chemicalId] || 0) >= amount;
            const hasComp = (globalInv.compounds?.[chemicalId] || 0) >= amount;
            if (hasEl) {
              globalInv.consumeResource('elements', chemicalId, amount);
            } else if (hasComp) {
              globalInv.consumeResource('compounds', chemicalId, amount);
            } else if (localAvailable >= amount) {
              set((s) => ({
                localInventory: {
                  ...s.localInventory,
                  [chemicalId]: Math.max(0, (s.localInventory[chemicalId] || 0) - amount),
                },
              }));
            } else {
              get().setMessage(`Insufficient stock for Strict Mass Conservation (${chemicalId}).`);
              return;
            }
          }
        }

        audioSystem.playOneShot(SFX.POUR);

        set((state) => {
          const vessel = state.vessels[vesselId];
          const currentAmount = vessel.contents[chemicalId] || 0;
          return {
            vessels: {
              ...state.vessels,
              [vesselId]: {
                ...vessel,
                contents: { ...vessel.contents, [chemicalId]: currentAmount + amount },
              },
            },
          };
        });
      },

      setVesselControl: (vesselId, property, value) => {
        set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: {
              ...state.vessels[vesselId],
              [property]: value,
              ...(property === 'pressure' ? { manualPressureAtm: value } : {}),
            },
          },
        }));
      },
      
      clearVessel: (vesselId) => {
           set((state) => ({
          vessels: {
            ...state.vessels,
            [vesselId]: { ...state.vessels[vesselId], contents: {} },
          },
        }));
      },

      transmuteContents: (vesselId, inputCounts, outputCounts) => {
        const newlySynthesized = [];
        set((state) => {
          const vessel = state.vessels[vesselId];
          if (!vessel) return state;
          const newContents = { ...vessel.contents };

          // Remove inputs
          for (const [chemId, amount] of Object.entries(inputCounts || {})) {
            if (newContents[chemId]) {
              newContents[chemId] = Math.max(0, newContents[chemId] - amount);
              if (newContents[chemId] <= 0.1) delete newContents[chemId]; // Float precision buffer
            }
          }

          // Add outputs
          for (const [chemId, amount] of Object.entries(outputCounts || {})) {
            newContents[chemId] = (newContents[chemId] || 0) + amount;
            if (amount > 0 && newContents[chemId] >= 0.5) {
              newlySynthesized.push(chemId);
            }
          }

          return {
             vessels: {
               ...state.vessels,
               [vesselId]: { ...vessel, contents: newContents }
             }
          };
        });

        if (newlySynthesized.length > 0) {
          try {
            const inv = useInventory.getState();
            newlySynthesized.forEach((chemId) => inv.markDiscovered(chemId));
          } catch {
            // Headless-safe
          }
        }
      },

      bottleVessel: (vesselId) => {
        set((state) => {
          const vessel = state.vessels[vesselId];
          const newInventory = [...state.inventory];
          const discovered = [];

          // Discover chemicals not yet in inventory
          Object.keys(vessel.contents).forEach(chemId => {
             if (!newInventory.includes(chemId)) {
               newInventory.push(chemId);
               discovered.push(chemId);
             }
             
             // --- Add to Global Inventory using Utility ---
             syncSynthesisUtil(chemId, vessel.contents[chemId]);
          });
          
          let msg = '';
          if (discovered.length > 0) {
            audioSystem.playOneShot(SFX.SUCCESS);
            msg = `Discovered: ${discovered.join(', ')}! Added to pantry.`;
            // Trigger Mission Check
            setTimeout(() => get().checkMissionCompletion(discovered), 0);
          } else {
            msg = 'Sample collected & stored in Global Inventory.';
          }

          return { 
            inventory: newInventory, 
            message: msg,
            vessels: {
              ...state.vessels,
              [vesselId]: { ...vessel, contents: {} }
            }
          };
        });
      },
    }),
    {
      name: 'chemistry-lab-store',
      storage: createDebouncedStorage(400),
    }
  )
);

registerSimulationModeListener((mode) => {
  useChemistryStore
    .getState()
    .setGameMode(mode === 'science_sandbox' ? 'sandbox' : 'career', { preserveProgress: true });
});