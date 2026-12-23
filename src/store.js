import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { broadcastSimulationMode } from './store/modeSyncRegistry.js';
import { useProgressionStore } from './store/progressionStore.js';
import { cosmicAudio } from './utils/cosmicAudioBus.js';
import { getExoplanetById, broadcastExoplanetSelection } from './constants/exoplanets.js';

function applyGlobalSettingsSideEffects(settings) {
  if (!settings) return;
  if (settings.masterVolume !== undefined) {
    cosmicAudio.setMasterVolume(settings.masterVolume);
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.toggle('reduce-motion', Boolean(settings.reducedMotion));
  }
}

const DEFAULT_TARGET_PLANET = {
  id: 'sol_iii_earth',
  name: 'Earth (Sol-III)',
  classLabel: 'Temperate Rocky Terrestria',
  habitabilityScore: 88,
  gravityG: 1.0,
  atmosphere: 'N₂/O₂ Temperate',
  alveolarPO2MmHg: 95,
  uvFluxMultiplier: 1.0,
  requiresUvStressPass: false,
};

let globalMessageTimerId = null;

export const useStore = create(
  persist(
    (set, get) => ({
      // --- Global Progression (Achievements/Codex) ---
      // Discovery is now tracked via useInventory (Universal Ledger)
      discoveredOrganelles: [],
      universeMilestones: {
        galaxyFormed: false,
        starsIgnited: false,
        solarSystemFormed: false,
        earthEntered: false,
        lifePlanted: false,
      },
      
      // --- Global Settings ---
      globalSettings: {
        masterVolume: 0.5,
        musicVolume: 0.3,
        sfxVolume: 0.8,
        graphicsQuality: 'high',
        showTooltips: true,
        reducedMotion: false,
      },
      
      // --- Global UI & USV Demiurge Ark Starship State ---
      currentView: 'universe', // 'universe' | 'particle' | 'chemistry' | 'biology' | 'anatomy' | 'planetary'
      isCodexVisible: false,
      simulationMode: 'campaign', // 'campaign' (The Demiurge Voyage A -> Human Birth) | 'science_sandbox' (Post-Game Full Research)
      isSandboxMode: false,
      campaignCompleted: false,
      humanBirthCertificate: null,
      targetPlanet: { ...DEFAULT_TARGET_PLANET },
      isDeckMapOpen: false,
      isBirthModalOpen: false,
      isCreditsModalOpen: false,
      isSettingsModalOpen: false,
      isCommandPaletteOpen: false,
      activeTransitDeck: null,
      isNavCollapsed: false,
      introComplete: false, // Atmospheric Start Page on fresh sessions
      message: '',

      // --- Actions ---
      setIsNavCollapsed: (isNavCollapsed) => set({ isNavCollapsed }),
      toggleNav: () => set((state) => ({ isNavCollapsed: !state.isNavCollapsed })),
      setIsDeckMapOpen: (isDeckMapOpen) => set({ isDeckMapOpen: Boolean(isDeckMapOpen) }),
      setIsBirthModalOpen: (isBirthModalOpen) => set({ isBirthModalOpen: Boolean(isBirthModalOpen) }),
      setIsCreditsModalOpen: (isCreditsModalOpen) => set({ isCreditsModalOpen: Boolean(isCreditsModalOpen) }),
      setIsSettingsModalOpen: (isSettingsModalOpen) => set({ isSettingsModalOpen: Boolean(isSettingsModalOpen) }),
      setIsCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen: Boolean(isCommandPaletteOpen) }),
      setTargetPlanet: (targetPlanet) =>
        set((state) => ({
          targetPlanet: { ...state.targetPlanet, ...(targetPlanet || {}) },
        })),
      selectCandidateExoplanet: (exoplanetId) => {
        const exo = getExoplanetById(exoplanetId);
        if (!exo) return null;
        const nextTarget = {
          id: exo.id,
          name: exo.name,
          classLabel: exo.classLabel,
          habitabilityScore: exo.habitabilityScore,
          gravityG: exo.gravityG,
          atmosphere: exo.atmosphere,
          alveolarPO2MmHg: exo.alveolarPO2MmHg,
          uvFluxMultiplier: exo.uvFluxMultiplier,
          requiresUvStressPass: exo.requiresUvStressPass,
        };
        set({ targetPlanet: nextTarget });
        broadcastExoplanetSelection(exo);
        get().showMessage(
          `🪐 Target World Locked: ${exo.name} (${exo.gravityG.toFixed(2)}G • ${exo.classLabel})`
        );
        return exo;
      },
      setSimulationMode: (mode) => {
        const normalized = mode === 'science_sandbox' ? 'science_sandbox' : 'campaign';
        set({
          simulationMode: normalized,
          isSandboxMode: normalized === 'science_sandbox',
        });
        broadcastSimulationMode(normalized);
      },
      setIsSandboxMode: (isSandboxMode) => {
        get().setSimulationMode(isSandboxMode ? 'science_sandbox' : 'campaign');
      },
      setDiscoveredOrganelles: (discoveredOrganelles) => set({ discoveredOrganelles }),
      
      setIntroComplete: (introComplete) => set({ introComplete }),
      setGlobalSettings: (settings) =>
        set((state) => {
          const nextSettings = { ...state.globalSettings, ...settings };
          applyGlobalSettingsSideEffects(nextSettings);
          return { globalSettings: nextSettings };
        }),
      setUniverseMilestone: (milestone, value = true) => set((state) => ({
        universeMilestones: { ...state.universeMilestones, [milestone]: value }
      })),
      
      setIsCodexVisible: (isCodexVisible) => set({ isCodexVisible }),
      setCurrentView: (currentView) =>
        set((state) => ({
          currentView,
          introComplete: true,
          activeTransitDeck: currentView !== state.currentView ? currentView : state.activeTransitDeck,
        })),

      completeCampaignHumanBirth: (payload = {}) => {
        const state = get();
        const certificate = {
          id: 'DEMIURGE-SAPIENS-001',
          vessel: 'USV Demiurge Ark',
          planetName: payload.planetName || state.targetPlanet?.name || 'Earth (Sol-III)',
          planetClass:
            payload.planetClass || state.targetPlanet?.classLabel || 'Temperate Rocky Terrestria',
          gravityG: payload.gravityG ?? state.targetPlanet?.gravityG ?? 1.0,
          boneCount: payload.boneCount ?? 206,
          organCount: payload.organCount ?? 5,
          eq: payload.eq ?? 7.5,
          homeostasisScore: payload.homeostasisScore ?? 100,
          o2DeliveryMlMin: payload.o2DeliveryMlMin ?? 1000,
          eegFrequencyHz: payload.eegFrequencyHz ?? 42.5,
          heartRateBpm: payload.heartRateBpm ?? 72,
          awakenedAt: new Date().toISOString(),
          ...payload,
        };
        set((s) => ({
          campaignCompleted: true,
          humanBirthCertificate: certificate,
          isBirthModalOpen: true,
          universeMilestones: { ...s.universeMilestones, lifePlanted: true },
        }));
        // Award Cosmic Ouroboros milestone before transitioning into Sovereign Science Sandbox
        try {
          useProgressionStore.getState().completeMilestone('cosmic_ouroboros');
        } catch (e) {}
        get().setSimulationMode('science_sandbox');
        get().showMessage(
          `🌟 HUMAN BIRTH ACHIEVED on ${certificate.planetName}! Sovereign Science Sandbox permanently unlocked across all 6 decks.`
        );
        return certificate;
      },

      openExclusive: (setter, state) => {
        const isOpen = get()[state];
        set({ isCodexVisible: false });
        set({ [setter]: !isOpen });
      },
      
      showMessage: (message) => {
        if (globalMessageTimerId) {
          clearTimeout(globalMessageTimerId);
          globalMessageTimerId = null;
        }
        set({ message });
        if (message) {
          globalMessageTimerId = setTimeout(() => {
            set({ message: '' });
            globalMessageTimerId = null;
          }, 3500);
        }
      },
      
      // Legacy Reset (Global)
      executeReset: () => {
        set({
          discoveredOrganelles: [],
          introComplete: false,
          simulationMode: 'campaign',
          isSandboxMode: false,
          campaignCompleted: false,
          humanBirthCertificate: null,
          targetPlanet: { ...DEFAULT_TARGET_PLANET },
          isDeckMapOpen: false,
          isBirthModalOpen: false,
          isCreditsModalOpen: false,
          isSettingsModalOpen: false,
          isCommandPaletteOpen: false,
          activeTransitDeck: null,
          universeMilestones: {
            galaxyFormed: false,
            starsIgnited: false,
            solarSystemFormed: false,
            earthEntered: false,
            lifePlanted: false,
          },
        });
        broadcastSimulationMode('campaign');
        get().showMessage('Universe reset!');
      },
    }),
    {
      name: 'particle-lab-global-store',
      partialize: (state) => ({
        discoveredOrganelles: state.discoveredOrganelles,
        introComplete: state.introComplete,
        globalSettings: state.globalSettings,
        universeMilestones: state.universeMilestones,
        simulationMode: state.simulationMode,
        isSandboxMode: state.isSandboxMode,
        campaignCompleted: state.campaignCompleted,
        humanBirthCertificate: state.humanBirthCertificate,
        targetPlanet: state.targetPlanet,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.simulationMode) {
          broadcastSimulationMode(state.simulationMode);
        }
        if (state?.globalSettings) {
          applyGlobalSettingsSideEffects(state.globalSettings);
        }
      },
    }
  )
);

// Ensure modeSyncRegistry reflects initial store mode immediately on boot
broadcastSimulationMode(useStore.getState().simulationMode || 'campaign');

if (typeof window !== 'undefined') {
  window.__ORIGIN_STORE__ = useStore;
}
