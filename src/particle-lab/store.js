import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import { registerSimulationModeListener } from '../store/modeSyncRegistry.js';
import { useStore } from '../store.js';

export const useParticleStore = create(
  persist(
    (set, get) => ({
      // --- Simulation State ---
      particles: [],
      bonds: [],
      secondaryParticles: [],
      
      // --- UI State ---
      uiScale: 1,
      isPeriodicTablePinned: false,
      isPeriodicTableVisible: false,
      isPaletteVisible: true,
      isHintVisible: false,
      isActionMenuVisible: false,
      isSettingsVisible: false,
      isResetConfirmVisible: false,
      isExchangeHubVisible: false, // New: For the Export/Import Hub
      infoPanelType: null,
      message: '',
      isSandboxMode: false,
      
      // --- Actions ---
      setParticles: (particlesOrUpdater) => set((state) => ({
        particles: typeof particlesOrUpdater === 'function' 
          ? particlesOrUpdater(Array.isArray(state.particles) ? state.particles : []) 
          : (Array.isArray(particlesOrUpdater) ? particlesOrUpdater : [])
      })),
      setBonds: (bondsOrUpdater) => set((state) => ({
        bonds: typeof bondsOrUpdater === 'function' 
          ? bondsOrUpdater(Array.isArray(state.bonds) ? state.bonds : []) 
          : (Array.isArray(bondsOrUpdater) ? bondsOrUpdater : [])
      })),
      setSecondaryParticles: (secondaryOrUpdater) => set((state) => ({
        secondaryParticles: typeof secondaryOrUpdater === 'function' 
          ? secondaryOrUpdater(Array.isArray(state.secondaryParticles) ? state.secondaryParticles : []) 
          : (Array.isArray(secondaryOrUpdater) ? secondaryOrUpdater : [])
      })),
      
      setUiScale: (scale) => set({ uiScale: scale }),
      setIsPeriodicTablePinned: (pinned) => set({ isPeriodicTablePinned: pinned }),
      setIsPeriodicTableVisible: (visible) => set({ isPeriodicTableVisible: visible }),
      setIsPaletteVisible: (visible) => set({ isPaletteVisible: visible }),
      setIsHintVisible: (visible) => set({ isHintVisible: visible }),
      setIsActionMenuVisible: (visible) => set({ isActionMenuVisible: visible }),
      setIsSettingsVisible: (visible) => set({ isSettingsVisible: visible }),
      setIsResetConfirmVisible: (visible) => set({ isResetConfirmVisible: visible }),
      setIsExchangeHubVisible: (visible) => set({ isExchangeHubVisible: visible }),
      setInfoPanelType: (type) => set({ infoPanelType: type }),
      setIsSandboxMode: (mode) => set({ isSandboxMode: mode }),

      showMessage: (message) => {
        set({ message });
        if (message) {
          useStore.getState()?.showMessage?.(message);
        }
        setTimeout(() => set({ message: '' }), 3000);
      },

      // exclusive UI opener (closes others)
      openExclusive: (setterKey, stateKey) => {
        const isOpen = get()[stateKey];
        set({
          isHintVisible: false,
          isActionMenuVisible: false,
          isSettingsVisible: false,
          isExchangeHubVisible: false,
          // If periodic table is pinned, leave it. Otherwise close it.
          isPeriodicTableVisible: get().isPeriodicTablePinned ? get().isPeriodicTableVisible : false,
        });
        set({ [setterKey]: !isOpen });
      },

      // --- Complex Actions ---
      handleReset: () => set({ isResetConfirmVisible: true }),
      
      executeReset: () => {
        set({
          particles: [],
          bonds: [],
          secondaryParticles: [],
          isResetConfirmVisible: false,
        });
        get().showMessage('Lab has been reset!');
      },
      
      handleToggleSandbox: () => {
        const newMode = !get().isSandboxMode;
        set({ isSandboxMode: newMode });
        get().showMessage(`Sandbox mode ${newMode ? 'activated' : 'deactivated'}.`);
      },

      handleEmptyCanvas: () => {
        if (get().particles.length === 0) return;
        set({ particles: [], bonds: [] });
        get().showMessage('Canvas cleared.');
      },
    }),
    {
      name: 'particle-lab-storage',
      partialize: (state) => ({
        particles: state.particles,
        bonds: state.bonds,
        secondaryParticles: state.secondaryParticles,
        uiScale: state.uiScale,
        isPeriodicTablePinned: state.isPeriodicTablePinned,
        isSandboxMode: state.isSandboxMode,
      }),
      storage: createDebouncedStorage(400),
    }
  )
);

registerSimulationModeListener((mode) => {
  useParticleStore.setState({ isSandboxMode: mode === 'science_sandbox' });
});
