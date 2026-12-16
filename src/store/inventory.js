import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import { useProgressionStore, registerQuestRewardHandler } from './progressionStore.js';

// The Universal Ledger
// Tracks the total mass/count of every substance in the simulation.

const INITIAL_QUARKS = {
  up: 0, down: 0, charm: 0, strange: 0, top: 0, bottom: 0,
  muon: 0, 'higgs-boson': 0, positron: 0, tau: 0,
  'anti-proton': 0, 'anti-neutron': 0,
};

const INITIAL_ELEMENTS = {
  hydrogen: 0, helium: 0, lithium: 0, beryllium: 0, boron: 0, carbon: 0, nitrogen: 0, oxygen: 0,
  fluorine: 0, neon: 0, sodium: 0, magnesium: 0, aluminium: 0, silicon: 0, phosphorus: 0, sulfur: 0,
  chlorine: 0, argon: 0, potassium: 0, calcium: 0, scandium: 0, titanium: 0, vanadium: 0, chromium: 0,
  manganese: 0, iron: 0, cobalt: 0, nickel: 0, copper: 0, zinc: 0, gallium: 0, germanium: 0,
  arsenic: 0, selenium: 0, bromine: 0, krypton: 0, rubidium: 0, strontium: 0, yttrium: 0, zirconium: 0,
  niobium: 0, molybdenum: 0, technetium: 0, ruthenium: 0, rhodium: 0, palladium: 0, silver: 0, cadmium: 0,
  indium: 0, tin: 0, antimony: 0, tellurium: 0, iodine: 0, xenon: 0, caesium: 0, barium: 0,
  lanthanum: 0, cerium: 0, praseodymium: 0, neodymium: 0, promethium: 0, samarium: 0, europium: 0, gadolinium: 0,
  terbium: 0, dysprosium: 0, holmium: 0, erbium: 0, thulium: 0, ytterbium: 0, lutetium: 0, hafnium: 0,
  tantalum: 0, tungsten: 0, rhenium: 0, osmium: 0, iridium: 0, platinum: 0, gold: 0, mercury: 0,
  thallium: 0, lead: 0, bismuth: 0, polonium: 0, astatine: 0, radon: 0, francium: 0, radium: 0,
  actinium: 0, thorium: 0, protactinium: 0, uranium: 0, neptunium: 0, plutonium: 0, americium: 0, curium: 0,
  berkelium: 0, californium: 0, einsteinium: 0, fermium: 0, mendelevium: 0, nobelium: 0, lawrencium: 0, rutherfordium: 0,
  dubnium: 0, seaborgium: 0, bohrium: 0, hassium: 0, meitnerium: 0, darmstadtium: 0, roentgenium: 0, copernicium: 0,
  nihonium: 0, flerovium: 0, moscovium: 0, livermorium: 0, tennessine: 0, oganesson: 0,
  'helium-3': 0, 'carbon-14': 0, 'uranium-235': 0, 'uranium-238': 0,
};

const INITIAL_COMPOUNDS = {
  water: 0, ammonia: 0, methane: 0, glucose: 0,
  glycine: 0, alanine: 0, serine: 0, valine: 0,
  leucine: 0, isoleucine: 0, threonine: 0, methionine: 0,
  lysine: 0, histidine: 0, tryptophan: 0, arginine: 0,
  asparagine: 0, 'aspartic-acid': 0, 'glutamic-acid': 0, glutamine: 0,
  proline: 0, tyrosine: 0, 'phosphoric-acid': 0, 'citric-acid': 0,
  urea: 0, pyruvate: 0, phospholipid: 0, cellulose: 0,
  nadh: 0, cholesterol: 0, heme: 0, cysteine: 0,
  phenylalanine: 0, lipid: 0, glycerol: 0, 'fatty-acid': 0,
  adenine: 0, ribose: 0, 'nucleotide-a': 0, rna: 0, dna: 0,
  'silicon-dioxide': 0, 'carbon-monoxide': 0, 'sulfuric-acid': 0,
  'ultrapure-silicon': 0, 'n-doped-silicon': 0, 'p-doped-silicon': 0, 'refined-copper': 0,
};

export const useInventory = create(
  persist(
    (set, get) => ({
      // --- Primordial Matter ---
      energy: 0, // Raw energy from Big Bang
      quarks: { ...INITIAL_QUARKS },
      
      // --- Elemental Stock (The Periodic Table) ---
      elements: { ...INITIAL_ELEMENTS },

      // --- Molecular Stock (Chemistry Yields) ---
      compounds: { ...INITIAL_COMPOUNDS },

      // --- Community Module Artifacts (Strictly Namespaced: "<moduleId>.<artifact>") ---
      artifacts: {},
      artifactMetadata: {},

      // --- Universal Codex (Discovery Tracking) ---
      // Set of IDs of all things the player has ever seen/created.
      discoveredItems: [],

      // --- Unified Economy Conservation Policy ---
      // 'standard'  = Blueprint crafting (non-depleting consumeResource) + stoichiometric reactor transactions
      // 'strict'    = Hardcore Mass Conservation (both consumeResource and executeTransaction deplete stock)
      // 'blueprint' = Pure Unlock-Tree (both consumeResource and executeTransaction are non-depleting once > 0)
      ledgerMode: 'standard',

      // --- Actions ---
      setLedgerMode: (mode) =>
        set({
          ledgerMode: ['standard', 'strict', 'blueprint'].includes(mode) ? mode : 'standard',
        }),

      cycleLedgerMode: () =>
        set((state) => {
          const order = ['standard', 'strict', 'blueprint'];
          const idx = order.indexOf(state.ledgerMode || 'standard');
          return { ledgerMode: order[(idx + 1) % order.length] };
        }),

      // Execute an Atomic Transaction (All-or-nothing consumption and production)
      executeTransaction: (inputs, outputs) => {
        const state = get();
        const mode = state.ledgerMode || 'standard';
        const nextState = { ...state };
        
        // 1. Verify all inputs are available
        for (const input of inputs) {
          const { category, type, amount = 1 } = input;
          const current = state[category]?.[type] || 0;
          if (mode === 'blueprint') {
            if (current <= 0) return false; // Must be discovered/stocked at least once
          } else if (current < amount) {
            return false; // Insufficient resources
          }
        }

        // 2. Consume inputs (skipped in pure 'blueprint' unlock-tree mode)
        if (mode !== 'blueprint') {
          for (const input of inputs) {
            const { category, type, amount = 1 } = input;
            nextState[category] = {
              ...nextState[category],
              [type]: nextState[category][type] - amount
            };
          }
        }

        // 3. Produce outputs
        let newDiscovered = [...state.discoveredItems];
        for (const output of outputs) {
          const { category, type, amount = 1 } = output;
          
          if (!newDiscovered.includes(type)) {
            newDiscovered.push(type);
          }

          const targetCategory = nextState[category] || {};
          nextState[category] = {
            ...targetCategory,
            [type]: (targetCategory[type] || 0) + amount
          };
        }

        set({ ...nextState, discoveredItems: newDiscovered });
        
        // Notify Progression if new things discovered
        if (newDiscovered.length > state.discoveredItems.length) {
            useProgressionStore.getState().checkProgress(newDiscovered);
        }

        return true;
      },

      // Mark an item as discovered (Universal Codex)
      markDiscovered: (type) => set((state) => {
        if (state.discoveredItems.includes(type)) return state;
        const newDiscovered = [...state.discoveredItems, type];
        
        // Notify Progression
        useProgressionStore.getState().checkProgress(newDiscovered);
        
        return { discoveredItems: newDiscovered };
      }),

      // Add a newly discovered or synthesized item
      addResource: (category, type, amount = 1) => set((state) => {
        const target = state[category] ?? (category === 'artifacts' ? {} : undefined);
        
        // Also track in Codex
        let newDiscovered = state.discoveredItems;
        if (!newDiscovered.includes(type)) {
            newDiscovered = [...newDiscovered, type];
            // Notify Progression
            useProgressionStore.getState().checkProgress(newDiscovered);
        }

        if (!target) {
            console.warn(`Inventory category '${category}' does not exist.`);
            return { discoveredItems: newDiscovered };
        }
        
        return {
          discoveredItems: newDiscovered,
          [category]: {
            ...target,
            [type]: (target[type] || 0) + amount
          }
        };
      }),

      setArtifactMetadata: (artifactId, metadata = {}) => set((state) => ({
        artifactMetadata: {
          ...(state.artifactMetadata || {}),
          [artifactId]: metadata
        }
      })),

      // Consume a resource (returns true if successful, false if insufficient)
      // Respects ledgerMode: 'strict' enforces mass depletion; 'standard'/'blueprint' act as unlock-tree checks.
      consumeResource: (category, type, amount = 1) => {
        const state = get();
        const mode = state.ledgerMode || 'standard';
        const currentAmount = state[category]?.[type] || 0;

        if (mode === 'strict') {
          if (currentAmount < amount) return false;
          set((s) => ({
            [category]: {
              ...s[category],
              [type]: Math.max(0, (s[category]?.[type] || 0) - amount),
            },
          }));
          return true;
        }

        // Standard / Blueprint Unlock-Tree mode: check availability without depleting stock
        if (currentAmount > 0) return true;
        return false;
      },

      // Nuclear Transmutation (Star Forging)
      // Converts one element to another (Mass conservation handled by caller logic)
      transmute: (fromType, toType, amount) => {
        const state = get();
        if (state.elements[fromType] >= amount) {
           set(s => ({
             elements: {
               ...s.elements,
               [fromType]: s.elements[fromType] - amount,
               [toType]: (s.elements[toType] || 0) + amount
             }
           }));
           return true;
        }
        return false;
      },

      // Hard Reset (Pre-Big Bang)
      resetUniverse: () => set({
        energy: 0,
        ledgerMode: 'standard',
        discoveredItems: [], // CRITICAL: Clear discovery history
        quarks: { ...INITIAL_QUARKS },
        elements: { ...INITIAL_ELEMENTS },
        compounds: { ...INITIAL_COMPOUNDS },
        artifacts: {},
        artifactMetadata: {},
      }),

      // Reset for a new Universe
      triggerBigBang: () => set({
        energy: 1e12, 
        discoveredItems: [],
        quarks: { ...INITIAL_QUARKS },
        elements: { ...INITIAL_ELEMENTS },
        compounds: { ...INITIAL_COMPOUNDS },
        artifacts: {},
        artifactMetadata: {},
      }),
    }),
    {
      name: 'origin-lab-inventory',
      storage: createDebouncedStorage(400),
    }
  )
);

registerQuestRewardHandler((chemicalIds = []) => {
  const inv = useInventory.getState();
  chemicalIds.forEach((chemId) => {
    if (!chemId) return;
    if (Object.prototype.hasOwnProperty.call(INITIAL_ELEMENTS, chemId)) {
      inv.addResource('elements', chemId, 2);
    } else {
      inv.addResource('compounds', chemId, 2);
    }
  });
});
