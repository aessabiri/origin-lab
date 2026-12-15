import React, { Suspense, lazy, useEffect } from 'react';
import { useStore } from './store.js';
import { useInventory } from './store/inventory.js';
import { useProgressionStore } from './store/progressionStore.js';
import Navigation from './components/Navigation.jsx';
import CosmicCommandBar from './components/CosmicCommandBar.jsx';
import StarshipTransitOverlay from './components/StarshipTransitOverlay.jsx';

// Route-level code-splitting: Heavy 3D and simulation views + modals loaded on-demand
const StartPage = lazy(() => import('./components/StartPage.jsx'));
const GameSettingsModal = lazy(() => import('./components/GameSettingsModal.jsx'));
const LabNotebook = lazy(() => import('./components/LabNotebook.jsx'));
const StarshipDeckMapModal = lazy(() => import('./components/StarshipDeckMapModal.jsx'));
const HumanBirthAwakeningModal = lazy(() => import('./components/HumanBirthAwakeningModal.jsx'));
const CreditsModal = lazy(() => import('./components/CreditsModal.jsx'));
const CommunityModuleHost = lazy(() => import('./components/CommunityModuleHost.jsx'));
const ParticleLab = lazy(() => import('./particle-lab/ParticleLab.jsx'));
const ChemistryApp = lazy(() => import('./chemistry-lab/ChemistryApp.jsx'));
const BiologyApp = lazy(() => import('./biology-lab/BiologyApp.jsx'));
const PlanetaryView = lazy(() => import('./components/PlanetaryView.jsx'));
const Universe = lazy(() => import('./components/Universe.jsx'));
const AnatomyLab = lazy(() => import('./anatomy-lab/AnatomyLab.jsx'));
const Tutorials = lazy(() => import('./components/Tutorials.jsx'));
const Goals = lazy(() => import('./components/Goals.jsx'));

const LabLoadingFallback = () => (
  <div className="w-full h-full bg-[#030508] flex flex-col items-center justify-center font-mono gap-4 select-none">
    <div className="relative w-16 h-16 flex items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
      <span className="text-xl">⚛️</span>
    </div>
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-xs uppercase tracking-[0.25em] text-cyan-300 font-bold">
        Initializing Argon Simulation Matrix
      </span>
      <span className="text-[10px] text-slate-500">Compiling 3D Quantum & Biomechanical Subsystems...</span>
    </div>
  </div>
);

const App = () => {
  const currentView = useStore((s) => s.currentView);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const introComplete = useStore((s) => s.introComplete);
  const isCodexVisible = useStore((s) => s.isCodexVisible);
  const setIsCodexVisible = useStore((s) => s.setIsCodexVisible);
  const isDeckMapOpen = useStore((s) => s.isDeckMapOpen);
  const isBirthModalOpen = useStore((s) => s.isBirthModalOpen);
  const isCreditsModalOpen = useStore((s) => s.isCreditsModalOpen);
  const isSettingsModalOpen = useStore((s) => s.isSettingsModalOpen);
  const message = useStore((s) => s.message);
  const discoveredItems = useInventory((state) => state.discoveredItems);
  const checkProgress = useProgressionStore((state) => state.checkProgress);
  const isCosmicView = currentView === 'universe' || currentView === 'universe_v2';

  useEffect(() => {
    if (checkProgress) {
      checkProgress(discoveredItems);
    }
  }, [discoveredItems, checkProgress]);

  // Global 'C' shortcut to toggle the Universal Codex
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      if (
        target &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      ) {
        return;
      }
      if (e.key && e.key.toLowerCase() === 'c') {
        const st = useStore.getState();
        if (st.introComplete) {
          st.setIsCodexVisible(!st.isCodexVisible);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (!introComplete) {
    return (
      <div className="w-full h-screen bg-[#030508] text-white overflow-hidden select-none">
        <Suspense fallback={<LabLoadingFallback />}>
          <StartPage />
        </Suspense>

        <Suspense fallback={null}>
          {isSettingsModalOpen && <GameSettingsModal />}
          {isCreditsModalOpen && <CreditsModal />}
        </Suspense>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[100] max-w-md px-4 py-2.5 rounded-2xl bg-[#071120]/95 backdrop-blur-xl border border-cyan-400/50 text-cyan-100 shadow-[0_0_25px_rgba(34,211,238,0.28)] font-mono text-xs flex items-center justify-between gap-3"
          >
            <span className="leading-snug">{message}</span>
            <button
              type="button"
              onClick={() => useStore.setState({ message: '' })}
              className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold px-1"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    );
  }

  return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!introComplete) {
    return (
      <div className="w-full h-screen bg-[#030508] text-white overflow-hidden select-none">
        <Suspense fallback={<LabLoadingFallback />}>
          <StartPage />
        </Suspense>

        <Suspense fallback={null}>
          {isSettingsModalOpen && <GameSettingsModal />}
          {isCreditsModalOpen && <CreditsModal />}
        </Suspense>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[100] max-w-md px-4 py-2.5 rounded-2xl bg-[#071120]/95 backdrop-blur-xl border border-cyan-400/50 text-cyan-100 shadow-[0_0_25px_rgba(34,211,238,0.28)] font-mono text-xs flex items-center justify-between gap-3"
          >
            <span className="leading-snug">{message}</span>
            <button
              type="button"
              onClick={() => useStore.setState({ message: '' })}
              className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold px-1"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col bg-[#030508] text-white overflow-hidden select-none">
      {/* Persistent Top Cosmic Command Bar (hidden in pure 3D Cosmic Cockpit view) */}
      <CosmicCommandBar
        isHidden={isCosmicView}
        isGuideOpen={currentView === 'goals'}
        onToggleGuide={() => setCurrentView(currentView === 'goals' ? 'universe' : 'goals')}
        onOpenNotebook={() => setIsCodexVisible(!isCodexVisible)}
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      {/* Main Workspace Container */}
      <div className="flex-1 flex flex-row overflow-hidden relative min-h-0">
        <Navigation isHidden={isCosmicView} />

        <div className="flex-1 min-w-0 overflow-hidden relative">
          <Suspense fallback={<LabLoadingFallback />}>
            {(currentView === 'goals' || currentView === 'progress') && <Goals />}
            {(currentView === 'particle' || currentView === 'physics') && <ParticleLab />}
            {currentView === 'chemistry' && <ChemistryApp />}
            {currentView === 'biology' && <BiologyApp />}
            {currentView === 'planetary' && <PlanetaryView />}
            {currentView === 'anatomy' && <AnatomyLab />}
            {(currentView === 'universe' || currentView === 'universe_v2') && <Universe />}
            {currentView === 'tutorials' && <Tutorials />}
            {typeof currentView === 'string' && currentView.startsWith('module:') && (
              <CommunityModuleHost moduleId={currentView.slice(7)} />
            )}
          </Suspense>
        </div>
      </div>

      <StarshipTransitOverlay />

      <Suspense fallback={null}>
        {isCodexVisible && (
          <LabNotebook isOpen={isCodexVisible} onClose={() => setIsCodexVisible(false)} />
        )}
        {isSettingsModalOpen && <GameSettingsModal />}
        {isDeckMapOpen && <StarshipDeckMapModal />}
        {isBirthModalOpen && <HumanBirthAwakeningModal />}
        {isCreditsModalOpen && <CreditsModal />}
      </Suspense>

      {message && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[100] max-w-md px-4 py-2.5 rounded-2xl bg-[#071120]/95 backdrop-blur-xl border border-cyan-400/50 text-cyan-100 shadow-[0_0_25px_rgba(34,211,238,0.28)] font-mono text-xs flex items-center justify-between gap-3"
        >
          <span className="leading-snug">{message}</span>
          <button
            type="button"
            onClick={() => useStore.setState({ message: '' })}
            className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold px-1"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
