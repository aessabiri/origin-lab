import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Atom, ChevronDown, ChevronUp } from 'lucide-react';
import ChemistrySidebar from './components/ChemistrySidebar';
import Workstation from './components/Workstation';
import { calculatePH } from './logic/chemistry';
import { useSimulation } from './hooks/useSimulation';
import { useChemistryStore } from './store';
import { useStore } from '../store';
import ChemicalInfoModal from './components/ChemicalInfoModal';
import { audioSystem } from './logic/audio';

const MoleculeViewer3D = lazy(() => import('./components/MoleculeViewer3D'));
const ReactionSpectraPanel = lazy(() => import('./components/ReactionSpectraPanel'));

const ChemistryApp = () => {
  useSimulation();
  const message = useChemistryStore((state) => state.message);
  const setMessage = useChemistryStore((state) => state.setMessage);
  const vessels = useChemistryStore((state) => state.vessels);
  const selectedVesselId = useChemistryStore((state) => state.selectedVesselId);
  const buretteTitrant = useChemistryStore((state) => state.buretteTitrant);
  const quickDoseMode = useChemistryStore((state) => state.quickDoseMode);
  const setQuickDoseMode = useChemistryStore((state) => state.setQuickDoseMode);
  const use3DGlassware = useChemistryStore((state) => state.use3DGlassware);
  const toggle3DGlassware = useChemistryStore((state) => state.toggle3DGlassware);
  const isFumeHoodOn = useChemistryStore((state) => state.isFumeHoodOn);
  const toggleFumeHood = useChemistryStore((state) => state.toggleFumeHood);
  const timeSpeed = useChemistryStore((state) => state.timeSpeed);
  const setTimeSpeed = useChemistryStore((state) => state.setTimeSpeed);

  const vesselValues = Object.values(vessels || {});
  const selectedVessel =
    (selectedVesselId && vessels?.[selectedVesselId]) || vesselValues[0] || null;
  const activeVesselTemp = selectedVessel
    ? Number(selectedVessel.temp ?? 20)
    : vesselValues.length > 0
    ? Math.max(...vesselValues.map((v) => Number(v?.temp ?? 20)))
    : 20;
  const dominantChemId = (() => {
    const entries = Object.entries(selectedVessel?.contents || {}).filter(([, amt]) => amt > 0);
    if (entries.length === 0) return 'water';
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  })();
  const selectedPH = calculatePH(selectedVessel?.contents || {});
  const radiation = 0;
  const activeBioOrder = useChemistryStore((state) => state.activeBioOrder);
  const setActiveBioOrder = useChemistryStore((state) => state.setActiveBioOrder);
  const autoSynthesizeBioOrder = useChemistryStore((state) => state.autoSynthesizeBioOrder);
  const isSandboxMode = useStore((state) => state.isSandboxMode);

  // Layout State: 3D & Spectra Dock starts collapsed for clean bench focus
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showVsepr3D, setShowVsepr3D] = useState(false);

  useEffect(() => {
    const handleInteraction = () => {
      audioSystem.init();
      audioSystem.resume();
    };
    window.addEventListener('click', handleInteraction);
    return () => {
      window.removeEventListener('click', handleInteraction);
      audioSystem.stopAllLoops();
    };
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3500);
      return () => clearTimeout(timer);
    }
  }, [message, setMessage]);

  const activeVesselsCount = Object.keys(vessels || {}).length;

  return (
    <div className="flex w-full h-full bg-[#030508] text-white font-sans overflow-hidden relative select-none">
      {/* 1. LEFT SIDEBAR: Pantry, Apparatus & Cantera-Lite Reaction Codex */}
      <aside
        aria-label="Chemistry equipment and storage"
        className={`relative z-20 h-full bg-[#060a14]/95 backdrop-blur-2xl border-r border-white/[0.08] shadow-2xl transition-all duration-300 ease-in-out flex flex-col shrink-0 ${
          isSidebarOpen ? 'w-64 lg:w-72 xl:w-80 translate-x-0' : 'w-0 -translate-x-full overflow-hidden border-r-0'
        }`}
      >
        <div className="flex-1 overflow-hidden relative">
          <div className="absolute inset-0">
            <ChemistrySidebar />
          </div>
        </div>
      </aside>

      {/* Toggle Button for Sidebar */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-expanded={isSidebarOpen}
        aria-label={isSidebarOpen ? 'Close Sidebar' : 'Open Sidebar'}
        className={`absolute z-30 top-1/2 -translate-y-1/2 bg-[#0c1424]/90 hover:bg-[#131f38] border border-emerald-500/40 text-emerald-400 p-2 rounded-r-xl shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${
          isSidebarOpen ? 'left-64 lg:left-72 xl:left-80' : 'left-0'
        }`}
      >
        <span className="text-xs font-mono font-black">{isSidebarOpen ? '◀' : '▶'}</span>
      </button>

      {/* 2. MAIN WORKSTATION COLUMN: Single Docked Top Bench Control Bar + Bench + Docked Right Inspector */}
      <main className="flex-1 relative flex flex-col h-full overflow-hidden min-w-0 min-h-0">
        {/* Unified Docked Top Bench Control Bar (Zero Floating Pill Collisions) */}
        <div
          aria-label="Chemistry Bench Controls"
          className="h-11 shrink-0 w-full bg-[#060c18]/95 border-b border-white/[0.08] px-3 flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar z-20"
        >
          {/* Left: Bench Identity & Compact Quick Dose Select */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono font-black uppercase tracking-wider text-emerald-300 hidden xl:inline">
              ⚗️ Bench ({activeVesselsCount})
            </span>
            <label className="flex items-center gap-1.5 bg-[#080f1d] border border-white/[0.08] rounded-lg px-2 py-0.5 text-[10px] font-mono">
              <span className="text-slate-400 font-bold uppercase">Dose</span>
              <select
                aria-label="Quick Dose"
                value={String(quickDoseMode)}
                onChange={(e) => {
                  const raw = e.target.value;
                  setQuickDoseMode(raw === 'stoich' || raw === 'custom' ? raw : Number(raw));
                }}
                className="bg-transparent text-emerald-200 font-bold focus:outline-none cursor-pointer"
              >
                <option value="10" className="bg-[#080f1d] text-slate-200">10 mL</option>
                <option value="25" className="bg-[#080f1d] text-slate-200">25 mL</option>
                <option value="50" className="bg-[#080f1d] text-slate-200">50 mL</option>
                <option value="stoich" className="bg-[#080f1d] text-emerald-300">⚖️ Stoichiometric</option>
                <option value="custom" className="bg-[#080f1d] text-slate-200">Custom…</option>
              </select>
            </label>
          </div>

          {/* Center: Compact Pause/Resume + Kinetics Speed Select */}
          <div className="flex items-center gap-1 bg-[#080f1d] border border-white/[0.08] rounded-lg px-1.5 py-0.5 text-[10px] font-mono shrink-0">
            <button
              type="button"
              onClick={() => setTimeSpeed(timeSpeed === 0 ? 1 : 0)}
              aria-label={timeSpeed === 0 ? 'Resume Kinetics' : 'Pause Kinetics'}
              title={timeSpeed === 0 ? 'Resume Kinetics' : 'Pause Kinetics'}
              className={`px-1.5 py-0.5 rounded font-bold transition-colors cursor-pointer ${
                timeSpeed === 0
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-emerald-300 hover:text-white'
              }`}
            >
              {timeSpeed === 0 ? '▶' : '⏸'}
            </button>
            <select
              aria-label="Kinetics Speed"
              value={String(timeSpeed === 0 ? 1 : timeSpeed)}
              onChange={(e) => setTimeSpeed(Number(e.target.value))}
              className="bg-transparent text-slate-200 font-bold focus:outline-none cursor-pointer"
            >
              <option value="1" className="bg-[#080f1d] text-slate-200">1x Speed</option>
              <option value="2" className="bg-[#080f1d] text-slate-200">2x Speed</option>
              <option value="5" className="bg-[#080f1d] text-emerald-300">5x Speed</option>
            </select>
          </div>

          {/* Right: 3D PBR, Fume Hood, and 3D & Spectra Dock */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggle3DGlassware}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                use3DGlassware
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
              title="Toggle raw Three.js 3D PBR borosilicate glassware on selected vessel"
            >
              {use3DGlassware ? '🧊 3D PBR' : '📐 2D SVG'}
            </button>

            <button
              type="button"
              onClick={toggleFumeHood}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                isFumeHoodOn
                  ? 'bg-teal-500/20 border-teal-400/60 text-teal-200'
                  : 'bg-[#091224] border-slate-700 text-slate-400 hover:text-teal-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isFumeHoodOn ? 'bg-teal-400 animate-ping' : 'bg-slate-600'}`} />
              <span>{isFumeHoodOn ? '💨 Fume: ON' : '💨 Fume: OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVsepr3D((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border transition-all text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                showVsepr3D
                  ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                  : 'bg-[#091224] hover:bg-[#0c182e] border-teal-500/40 text-teal-300'
              }`}
            >
              <Atom className="w-3.5 h-3.5 text-teal-400" />
              <span>3D &amp; Spectra Dock</span>
              {showVsepr3D ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              type="button"
              aria-label="Open Universal Codex"
              onClick={() => useStore.getState().setIsCodexVisible(true)}
              className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
              title="Open Universal Codex (C)"
            >
              <span>📖</span>
              <span>Codex</span>
            </button>
          </div>
        </div>

        {/* Active Bio-Synthesis Contract Strip (Inline, never overlapping glassware) */}
        {activeBioOrder && (
          <div className="shrink-0 bg-[#081424] border-b border-emerald-400/40 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono z-10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-emerald-400 font-bold uppercase shrink-0">🧬 Bio-Order:</span>
              <span className="text-white font-bold truncate">{activeBioOrder.title}</span>
              <span className="text-cyan-300 hidden md:inline">({activeBioOrder.equation})</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isSandboxMode && (
                <button
                  onClick={() => autoSynthesizeBioOrder(activeBioOrder)}
                  className="py-1 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase cursor-pointer"
                >
                  ⚡ Auto-Synthesize
                </button>
              )}
              <button
                onClick={() => useStore.getState().setCurrentView('biology')}
                className="py-1 px-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400 text-cyan-200 font-bold uppercase cursor-pointer"
              >
                ✓ Biology →
              </button>
              <button
                onClick={() => setActiveBioOrder(null)}
                className="text-slate-400 hover:text-white px-1 cursor-pointer"
                title="Dismiss Order"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Bench + Optional Docked Right Analytical Inspector */}
        <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
          <Workstation />

          {showVsepr3D && (
            <aside
              aria-label="3D Conformer and Reaction Spectra"
              className="w-72 lg:w-80 shrink-0 h-full bg-[#060b16]/95 border-l border-teal-500/25 p-2.5 overflow-y-auto custom-scrollbar space-y-2 z-20"
            >
              <Suspense
                fallback={
                  <div className="p-3 rounded-xl bg-[#070b14]/90 border border-teal-500/30 text-[10px] font-mono text-teal-300">
                    Loading 3D Conformer &amp; Spectra...
                  </div>
                }
              >
                <MoleculeViewer3D
                  temperature={activeVesselTemp}
                  radiation={radiation}
                  activeMoleculeId={dominantChemId}
                />
                <ReactionSpectraPanel
                  vessel={selectedVessel}
                  dominantChemId={dominantChemId}
                  currentPH={selectedPH}
                  buretteTitrant={buretteTitrant}
                />
              </Suspense>
            </aside>
          )}
        </div>
      </main>

      {/* Floating Status Toast */}
      {message && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#0c1424]/95 border border-emerald-500/50 text-emerald-200 px-5 py-2 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] text-xs font-mono font-bold animate-fade-in flex items-center gap-2 pointer-events-none">
          <span>💡</span>
          <span>{message}</span>
        </div>
      )}

      {/* Chemical Info Modal */}
      <ChemicalInfoModal />
    </div>
  );
};

export default React.memo(ChemistryApp);
