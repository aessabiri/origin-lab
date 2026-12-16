import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import { useStore } from '../store';
import { QUESTS } from '../constants/quests';

// Zero-dependency reward handler registered by inventory.js to avoid circular imports
let questRewardHandler = null;
export function registerQuestRewardHandler(handler) {
  questRewardHandler = typeof handler === 'function' ? handler : null;
}

const MILESTONES = [
  {
    id: 'big_bang',
    title: 'The Big Bang',
    description: 'The beginning of everything. Infinite density, infinite heat.',
    xpReward: 100,
    requiredLevel: 0,
    category: 'Cosmic',
    completed: true, // Auto-completed start
  },
  {
    id: 'hadron_epoch',
    title: 'Hadron Epoch',
    description: 'Quarks bind together to form Protons and Neutrons.',
    xpReward: 200,
    requiredLevel: 1,
    category: 'Particle',
    requirements: { particles: ['up-quark', 'down-quark'] }
  },
  {
    id: 'nucleosynthesis',
    title: 'Nucleosynthesis',
    description: 'The first atomic nuclei form. Hydrogen and Helium emerge.',
    xpReward: 500,
    requiredLevel: 2,
    category: 'Particle',
    requirements: { particles: ['proton', 'neutron', 'electron'] }
  },
  {
    id: 'first_light',
    title: 'Recombination',
    description: 'Atoms capture electrons. The universe becomes transparent. Light travels freely.',
    xpReward: 800,
    requiredLevel: 3,
    category: 'Cosmic',
    requirements: { particles: ['hydrogen', 'helium'] }
  },
  {
    id: 'stellar_formation',
    title: 'Stellar Nurseries',
    description: 'Gravity pulls gas together to ignite the first stars.',
    xpReward: 1000,
    requiredLevel: 4,
    category: 'Cosmic',
    requirements: { particles: ['hydrogen', 'helium'] } // Massive quantities needed conceptually
  },
  {
    id: 'supernova',
    title: 'Stellar Alchemy',
    description: 'Stars die and explode, forging heavy elements like Carbon, Oxygen, and Iron.',
    xpReward: 1500,
    requiredLevel: 5,
    category: 'Cosmic',
    requirements: { particles: ['carbon', 'oxygen', 'iron'] }
  },
  {
    id: 'molecular_chemistry',
    title: 'Chemistry Begins',
    description: 'Atoms bond to form stable molecules. Water, Ammonia, Methane.',
    xpReward: 2000,
    requiredLevel: 6,
    category: 'Chemistry',
    requirements: { particles: ['water', 'ammonia', 'methane'] }
  },
  {
    id: 'organic_soup',
    title: 'Primordial Soup',
    description: 'Complex organics accumulate in warm ponds. Amino Acids and Lipids.',
    xpReward: 3000,
    requiredLevel: 7,
    category: 'Chemistry',
    requirements: { particles: ['glycine', 'fatty-acid', 'lipid'] }
  },
  {
    id: 'protocells',
    title: 'The First Container',
    description: 'Lipids form membranes, trapping chemistry inside. The first Protocells.',
    xpReward: 5000,
    requiredLevel: 8,
    category: 'Biology',
    requirements: { particles: ['membrane'] }
  },
  {
    id: 'luca',
    title: 'LUCA',
    description: 'Last Universal Common Ancestor. A fully self-replicating cell.',
    xpReward: 10000,
    requiredLevel: 9,
    category: 'Biology',
    requirements: { particles: ['dna', 'ribosome', 'atp'] }
  },
  {
    id: 'great_oxidation',
    title: 'The Great Oxidation Event',
    description: 'Cyanobacteria transform Earth\'s atmosphere, flooding oceans and air with diatomic oxygen.',
    xpReward: 12000,
    requiredLevel: 10,
    category: 'Evolutionary',
  },
  {
    id: 'cambrian_explosion',
    title: 'The Cambrian Explosion',
    description: 'Metazoan radiation fills the oceans with bilateral bodies, eyes, and complex ecosystems.',
    xpReward: 15000,
    requiredLevel: 11,
    category: 'Evolutionary',
  },
  {
    id: 'terrestrial_invasion',
    title: 'Devonian Land Invasion',
    description: 'Tiktaalik and early tetrapods venture from the shallows onto dry land.',
    xpReward: 20000,
    requiredLevel: 12,
    category: 'Evolutionary',
  },
  {
    id: 'cephalization',
    title: 'Neocortex & Cephalization',
    description: 'Complex brains, limbic emotional architecture, and sensory integration emerge in mammals.',
    xpReward: 25000,
    requiredLevel: 13,
    category: 'Cognitive',
  },
  {
    id: 'anthropocene',
    title: 'The Anthropocene: Age of Humanity',
    description: 'Consciousness awakens: Homo sapiens builds civilizational infrastructure across the planetary biosphere.',
    xpReward: 35000,
    requiredLevel: 14,
    category: 'Evolutionary',
  },
  {
    id: 'complete_human_osteogenesis',
    title: 'Homo Sapiens Skeletal Matrix',
    description: 'All 206 individual human bones assembled into an articulated, load-bearing anatomical scaffold.',
    xpReward: 40000,
    requiredLevel: 15,
    category: 'Anatomy',
  },
  {
    id: 'cosmic_ouroboros',
    title: 'The Cosmic Ouroboros',
    description: 'The conscious observer looks through scientific instruments to rediscover the Big Bang: universal self-awareness achieved.',
    xpReward: 50000,
    requiredLevel: 16,
    category: 'Cosmic',
  },
];

export const useProgressionStore = create(
  persist(
    (set, get) => ({
      xp: 0,
      level: 1,
      completedMilestones: ['big_bang'],
      completedQuests: [],
      
      // Actions
      addXp: (amount) => set(state => {
        // Pause progression in Sandbox Mode
        if (useStore.getState().isSandboxMode) return state;

        const newXp = state.xp + amount;
        // Simple leveling curve: Level * 1000
        const levelUp = newXp >= state.level * 1000;
        return { 
            xp: newXp, 
            level: levelUp ? state.level + 1 : state.level 
        };
      }),

      completeMilestone: (id) => {
        if (useStore.getState().isSandboxMode) return;

        const { completedMilestones, addXp } = get();
        if (completedMilestones.includes(id)) return;
        
        const milestone = MILESTONES.find(m => m.id === id);
        if (milestone) {
            set({ completedMilestones: [...completedMilestones, id] });
            addXp(milestone.xpReward);
        }
      },

      completeQuest: (id) => {
        if (useStore.getState().isSandboxMode) return;
        const { completedQuests, addXp } = get();
        if (completedQuests.includes(id)) return;

        const quest = QUESTS.find(q => q.id === id);
        if (quest) {
            set({ completedQuests: [...completedQuests, id] });
            const xpVal = quest.rewards?.xp || quest.xp || 100;
            addXp(xpVal);

            // Grant real chemical feedstock rewards through the Universal Ledger
            if (Array.isArray(quest.rewards?.unlockChemicals) && questRewardHandler) {
              try {
                questRewardHandler(quest.rewards.unlockChemicals);
              } catch (_) {}
            }
            return true;
        }
        return false;
      },

      checkProgress: (discoveredItems = [], extraSnapshot = {}) => {
         const state = get();
         if (useStore.getState().isSandboxMode) return [];

         let newlyCompleted = [];
         const completedMilestonesSet = new Set(state.completedMilestones || []);

         // 1. Check Quests (discovery items + cross-deck telemetry metrics)
         QUESTS.forEach(quest => {
             if (state.completedQuests.includes(quest.id)) return;
             
             const reqEntries = Object.entries(quest.requirements || {});
             const isMet = reqEntries.length > 0 && reqEntries.every(([reqId, reqVal]) => {
                 if (reqId === 'LUCA_SURVIVAL') return false; // Manual trigger via biology simulation
                 if (reqId === 'minBones') return (extraSnapshot.bonesCount || 0) >= Number(reqVal);
                 if (reqId === 'minOrgans') return (extraSnapshot.organsCount || 0) >= Number(reqVal);
                 if (reqId === 'astrogationJumps') return (extraSnapshot.astrogationJumps || 0) >= Number(reqVal);
                 if (reqId === 'claimedAnomalies') return (extraSnapshot.claimedAnomalies || 0) >= Number(reqVal);
                 if (reqId === 'sectorVisited') {
                   return Array.isArray(extraSnapshot.visitedSectorIds) && extraSnapshot.visitedSectorIds.includes(reqVal);
                 }
                 if (reqId === 'milestoneReq') {
                   return completedMilestonesSet.has(reqVal);
                 }
                 return discoveredItems.includes(reqId);
             });

             if (isMet) {
                 const success = state.completeQuest(quest.id);
                 if (success) newlyCompleted.push(quest);
             }
         });

         // 2. Check Milestones
         MILESTONES.forEach(milestone => {
             if (state.completedMilestones.includes(milestone.id)) return;
             if (milestone.requirements?.particles) {
                 const isMet = milestone.requirements.particles.every(p => discoveredItems.includes(p));
                 if (isMet) {
                     state.completeMilestone(milestone.id);
                     newlyCompleted.push(milestone);
                 }
             }
         });

         return newlyCompleted;
      },
      
      resetProgression: () => set({
        xp: 0,
        level: 1,
        completedMilestones: ['big_bang'],
        completedQuests: []
      }),

      getMilestones: () => MILESTONES,
      getQuests: () => QUESTS,
    }),
    {
      name: 'progression-storage',
      storage: createDebouncedStorage(400),
    }
  )
);
