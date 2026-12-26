import React, { Suspense, lazy, useState } from 'react';
import BioModeSelector from './components/BioModeSelector';
import BioGoalsView from './components/BioGoalsView';
import TopDownOrganogenesisLab from './components/TopDownOrganogenesisLab';
import { useStore } from '../store';

const MolecularCinemaStudio = lazy(() => import('./components/MolecularCinemaStudio'));

const BiologyApp = () => {
  const [viewMode, setViewMode] = useState('organogenesis');
  const [activeStage, setActiveStage] = useState('molecule'); // Start bottom-up at Stop 1 or switch freely

  const handleSelectStop = (stageId) => {
    setActiveStage(stageId);
    setViewMode('organogenesis');
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#060a14] text-white overflow-hidden relative select-none font-sans">
      {/* Ambient Grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(45,212,191,0.02)_1px,transparent_1px),linear-gradient(rgba(45,212,191,0.02)_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />

      {/* Top Horizontal 5-Stop Assembly Pipeline Bar (Single-Rail Layout) */}
      <BioModeSelector
        currentMode={viewMode}
        setMode={setViewMode}
        activeStage={activeStage}
        onSelectStop={handleSelectStop}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative w-full h-full overflow-hidden flex flex-col min-w-0 min-h-0">
        {viewMode === 'goals' ? (
          <div className="w-full h-full flex flex-col overflow-hidden">
            <BioGoalsView onGoToStop={handleSelectStop} />
          </div>
        ) : viewMode === 'cinema' ? (
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-[#03060c] text-cyan-300 font-mono text-xs">
                Initializing Bio-Kinematics Molecular Engine...
              </div>
            }
          >
            <MolecularCinemaStudio />
          </Suspense>
        ) : (
          <div className="w-full h-full flex flex-col overflow-hidden">
            <TopDownOrganogenesisLab
              activeStage={activeStage}
              setActiveStage={setActiveStage}
              onNavigateMode={setViewMode}
              onOpenAnatomy={() => useStore.getState().setCurrentView('anatomy')}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default React.memo(BiologyApp);
