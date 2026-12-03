import React, { Suspense, lazy, useEffect } from 'react';
import { useStore } from './store.js';
import { useInventory } from './store/inventory.js';
import { useProgressionStore } from './store/progressionStore.js';
import Navigation from './components/Navigation.jsx';
import CosmicCommandBar from './components/CosmicCommandBar.jsx';
import LabNotebook from './components/LabNotebook.jsx';
import StarshipTransitOverlay from './components/StarshipTransitOverlay.jsx';

// Route-level code-splitting: Heavy 3D and simulation views + modals loaded on-demand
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
const GameProgress = lazy(() => import('./components/GameProgress.jsx'));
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
  const { currentView, setCurrentView, isCodexVisible, setIsCodexVisible, message } = useStore();
  const discoveredItems = useInventory((state) => state.discoveredItems);
  const checkProgress = useProgressionStore((state) => state.checkProgress);
  const isCosmicView = currentView === 'universe' || currentView === 'universe_v2';

  useEffect(() => {
    if (checkProgress) {
      checkProgress(discoveredItems);
    }
  }, [discoveredItems, checkProgress]);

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

        <div className="flex-1 overflow-hidden relative">
          <Suspense fallback={<LabLoadingFallback />}>
            {currentView === 'progress' && <GameProgress />}
            {currentView === 'goals' && <Goals />}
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

          {/* Prominent Starship Cockpit Quick-Return Button inside all Lab Views */}
          {!isCosmicView && (
            <button
              type="button"
              onClick={() => setCurrentView('universe')}
              title="Return to 3D Starship Cockpit (Cosmos View)"
              className="fixed top-14 right-4 z-50 group flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#071122]/90 hover:bg-cyan-500/20 border border-cyan-400/60 shadow-[0_0_22px_rgba(34,211,238,0.3)] backdrop-blur-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300">
                <span className="absolute inset-0 rounded-full border border-cyan-400/40 animate-ping opacity-40" />
                <span className="text-sm leading-none">🛸</span>
              </span>
              <span className="font-display text-[10px] font-bold tracking-[0.14em] uppercase text-cyan-200 group-hover:text-white">
                Cockpit
              </span>
            </button>
          )}
        </div>
      </div>

      <LabNotebook isOpen={isCodexVisible} onClose={() => setIsCodexVisible(false)} />

      <StarshipTransitOverlay />

      <Suspense fallback={null}>
        <StarshipDeckMapModal />
        <HumanBirthAwakeningModal />
        <CreditsModal />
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
