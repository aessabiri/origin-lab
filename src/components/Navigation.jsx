import React, { useState, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  Atom,
  FlaskConical,
  Dna,
  Globe2,
  Bone,
  Sparkles,
  BarChart3,
  GraduationCap,
  Unlock,
  Lock,
  RotateCcw,
  Rocket,
  Scale
} from 'lucide-react';
import { useStore } from '../store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAnatomyStore } from '../anatomy-lab/store';
import { STARSHIP_DECKS } from '../constants/starshipDecks';
import { resetAllOriginStores } from '../utils/storeReset.js';

const DECK_ICONS = {
  universe: {
    Icon: Sparkles,
    gradient: 'from-purple-500/25 to-fuchsia-600/10',
    borderActive: 'border-purple-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(192,132,252,0.35)]',
  },
  particle: {
    Icon: Atom,
    gradient: 'from-cyan-500/25 to-sky-600/10',
    borderActive: 'border-cyan-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(56,189,248,0.35)]',
  },
  chemistry: {
    Icon: FlaskConical,
    gradient: 'from-emerald-500/25 to-teal-600/10',
    borderActive: 'border-emerald-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(52,211,153,0.35)]',
  },
  biology: {
    Icon: Dna,
    gradient: 'from-teal-500/25 to-emerald-600/10',
    borderActive: 'border-teal-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(45,212,191,0.35)]',
  },
  anatomy: {
    Icon: Bone,
    gradient: 'from-rose-500/25 to-pink-600/10',
    borderActive: 'border-rose-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(244,63,94,0.35)]',
  },
  planetary: {
    Icon: Globe2,
    gradient: 'from-blue-500/25 to-indigo-600/10',
    borderActive: 'border-blue-400',
    shadowGlow: 'shadow-[0_0_18px_rgba(96,165,250,0.35)]',
  },
};

const LAB_ITEMS = STARSHIP_DECKS.map((deck) => ({
  ...deck,
  ...(DECK_ICONS[deck.id] || DECK_ICONS.universe),
  label: deck.id === 'universe' ? 'Cockpit' : deck.shortLabel,
  desc: deck.name,
}));

const UTILITY_ITEMS = [
  { id: 'goals', label: 'Log', Icon: BarChart3, color: '#fbbf24' },
  { id: 'tutorials', label: 'Academy', Icon: GraduationCap, color: '#f59e0b' }
];

const Navigation = ({ currentView: propView, onViewChange, isHidden = false }) => {
  const {
    currentView: storeView,
    setCurrentView: storeSetView,
    setIntroComplete,
    simulationMode,
    setSimulationMode,
    setIsDeckMapOpen,
    isNavCollapsed,
    setIsNavCollapsed,
    toggleNav
  } = useStore(
    useShallow((s) => ({
      currentView: s.currentView,
      setCurrentView: s.setCurrentView,
      setIntroComplete: s.setIntroComplete,
      simulationMode: s.simulationMode,
      setSimulationMode: s.setSimulationMode,
      setIsDeckMapOpen: s.setIsDeckMapOpen,
      isNavCollapsed: s.isNavCollapsed,
      setIsNavCollapsed: s.setIsNavCollapsed,
      toggleNav: s.toggleNav,
    }))
  );
  const isSandboxMode = simulationMode === 'science_sandbox';

  const activeView = propView || storeView;
  const handleSelectView = (id) => {
    if (onViewChange) onViewChange(id);
    if (storeSetView) storeSetView(id);
  };

  const assembledBones = useAnatomyStore((s) => s.assembledBones?.length || 0);
  const era = usePlanetaryStore((s) => s.era);
  const [isHoverPeek, setIsHoverPeek] = useState(false);

  // Keyboard shortcuts: Ctrl+B to toggle nav, Alt+1..6 for labs
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleNav();
      } else if (e.altKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const item = LAB_ITEMS[Number(e.key) - 1];
        if (item) handleSelectView(item.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleNav]);

  const handleReset = () => {
    if (
      window.confirm(
        'WARNING: This will collapse the universe back into a singularity. All progress will be lost. Are you sure?'
      )
    ) {
      resetAllOriginStores();
      setIntroComplete(true);
      handleSelectView('particle');
    }
  };

  const isNavOpen = !isNavCollapsed || isHoverPeek;

  if (isHidden) {
    return null;
  }

  return (
    <>
      {isNavCollapsed && (
        <aside
          aria-label="Navigation drawer"
          className="fixed left-3 top-14 z-50 flex items-center gap-2"
          onMouseEnter={() => setIsHoverPeek(true)}
          onMouseLeave={() => setIsHoverPeek(false)}
        >
          <button
            onClick={() => setIsNavCollapsed(false)}
            className="w-10 h-10 rounded-xl bg-[#070b14]/90 hover:bg-[#111c33] border border-cyan-500/40 text-cyan-400 shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title="Expand Navigation Rail (Ctrl+B)"
          >
            <span className="text-sm font-mono font-black">▶</span>
          </button>
        </aside>
      )}

      <aside
        aria-label="Primary Laboratory Navigation"
        onMouseEnter={() => isNavCollapsed && setIsHoverPeek(true)}
        onMouseLeave={() => setIsHoverPeek(false)}
        className={`relative z-40 h-full bg-[#04070e]/95 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col items-center py-3 select-none transition-all duration-300 ease-in-out shrink-0 ${
          isNavOpen ? 'w-16 xl:w-20 translate-x-0' : 'w-0 -translate-x-full overflow-hidden border-r-0'
        }`}
      >
        {/* Collapse Rail & Starship Cutaway Trigger */}
        <div className="flex flex-col items-center gap-1 w-full px-2 mb-2">
          <button
            onClick={() => setIsNavCollapsed(true)}
            className="w-full py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[9px] font-mono text-slate-400 hover:text-cyan-300 transition-all cursor-pointer"
            title="Collapse Dock (Ctrl+B)"
          >
            ◀ DOCK
          </button>
          <button
            onClick={() => setIsDeckMapOpen(true)}
            className="w-full py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 text-[9px] font-mono font-bold text-cyan-300 flex items-center justify-center gap-1 transition-all cursor-pointer"
            title="Open USV Demiurge Ark Starship Cutaway Schematic"
          >
            <Rocket className="w-3 h-3" />
            <span>DECKS</span>
          </button>
        </div>

        {/* Primary 3D Simulation Modules */}
        <div className="flex-1 flex flex-col items-center gap-1.5 w-full px-2 overflow-y-auto custom-scrollbar">
          {LAB_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const IconComp = item.Icon;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectView(item.id)}
                title={`${item.label} — ${item.desc} (Alt+${Number(item.stage)})`}
                className={`relative w-14 xl:w-16 py-2 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 group shrink-0 border cursor-pointer ${
                  isActive
                    ? `bg-gradient-to-b ${item.gradient} ${item.borderActive} ${item.shadowGlow}`
                    : 'bg-[#090e1a]/70 hover:bg-[#111a2e] border-white/[0.06] hover:border-cyan-500/35 text-slate-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <div
                    className="absolute -left-2 top-2.5 bottom-2.5 w-1 rounded-r-full shadow-[0_0_10px_currentColor]"
                    style={{ backgroundColor: item.color, color: item.color }}
                  />
                )}
                <span className="text-[7px] font-mono font-bold opacity-50 leading-none mb-0.5">
                  {item.stage}
                </span>
                <IconComp
                  className="w-4 h-4 transition-transform group-hover:scale-110"
                  style={{ color: isActive ? item.color : undefined }}
                />
                <span
                  className={`font-display text-[9px] font-bold uppercase tracking-wider mt-1 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </span>
                {item.id === 'anatomy' && (
                  <span className="text-[7px] font-mono text-rose-300 tabular-telemetry">
                    {assembledBones}/206
                  </span>
                )}
                {item.id === 'planetary' && (
                  <span className="text-[7px] font-mono text-sky-300 truncate max-w-[54px]">
                    {era}
                  </span>
                )}
              </button>
            );
          })}

          <div className="w-10 h-[1px] bg-white/10 my-1" />

          {/* Secondary Utilities (Progress, Academy) */}
          {UTILITY_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const UtilIcon = item.Icon;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectView(item.id)}
                className={`relative w-14 xl:w-16 py-1.5 rounded-xl flex flex-col items-center justify-center transition-all duration-200 group shrink-0 border cursor-pointer ${
                  isActive
                    ? 'bg-white/10 border-white/30 text-white shadow-lg'
                    : 'bg-transparent hover:bg-white/5 border-transparent text-slate-500 hover:text-slate-300'
                }`}
                title={item.label}
              >
                <UtilIcon className="w-3.5 h-3.5" style={{ color: item.color }} />
                <span className="text-[8px] font-bold uppercase tracking-wider mt-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* BOTTOM SYSTEM CONTROLS */}
        <div className="flex flex-col items-center gap-1.5 mt-2 w-full px-2 pt-2 border-t border-white/10">
          <button
            onClick={() => setSimulationMode(isSandboxMode ? 'campaign' : 'science_sandbox')}
            className={`relative w-12 h-8 rounded-xl flex items-center justify-center transition-all border cursor-pointer ${
              isSandboxMode
                ? 'text-cyan-300 bg-cyan-500/20 border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.28)]'
                : 'text-amber-300 bg-amber-500/15 border-amber-400/40 hover:border-amber-300'
            }`}
            title={
              isSandboxMode
                ? 'Sovereign Science Sandbox: ALL 6 DECKS UNLOCKED (Click to switch to Campaign)'
                : 'Campaign Mode: The Demiurge Voyage (A → Human Birth)'
            }
          >
            {isSandboxMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => useStore.getState().setIsCreditsModalOpen(true)}
            className="w-12 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-cyan-300 bg-white/5 hover:bg-cyan-500/15 border border-transparent hover:border-cyan-400/35 transition-all cursor-pointer"
            title="Scientific Credits & Open-Source Licenses"
          >
            <Scale className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleReset}
            className="w-12 h-8 rounded-xl flex items-center justify-center text-rose-500/60 hover:text-rose-400 bg-white/5 hover:bg-rose-950/40 border border-transparent hover:border-rose-500/30 transition-all group cursor-pointer"
            title="Collapse Singularity (Reset Everything)"
          >
            <RotateCcw className="w-3.5 h-3.5 group-hover:-rotate-90 transition-transform duration-300" />
          </button>
        </div>
      </aside>
    </>
  );
};

export default React.memo(Navigation);
