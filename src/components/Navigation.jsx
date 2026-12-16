import React, { useState, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  Atom,
  FlaskConical,
  Dna,
  Globe2,
  Bone,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { useStore } from '../store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAnatomyStore } from '../anatomy-lab/store';
import { STARSHIP_DECKS } from '../constants/starshipDecks';

const DECK_ICONS = {
  universe: {
    Icon: Sparkles,
    activeSurface: 'bg-cyan-500/15',
    borderActive: 'border-cyan-400/60',
  },
  particle: {
    Icon: Atom,
    activeSurface: 'bg-sky-500/15',
    borderActive: 'border-sky-400/60',
  },
  chemistry: {
    Icon: FlaskConical,
    activeSurface: 'bg-emerald-500/15',
    borderActive: 'border-emerald-400/60',
  },
  biology: {
    Icon: Dna,
    activeSurface: 'bg-teal-500/15',
    borderActive: 'border-teal-400/60',
  },
  anatomy: {
    Icon: Bone,
    activeSurface: 'bg-rose-500/15',
    borderActive: 'border-rose-400/60',
  },
  planetary: {
    Icon: Globe2,
    activeSurface: 'bg-sky-500/15',
    borderActive: 'border-sky-400/60',
  },
};

const LAB_ITEMS = STARSHIP_DECKS.map((deck) => ({
  ...deck,
  ...(DECK_ICONS[deck.id] || DECK_ICONS.universe),
  label: deck.id === 'universe' ? 'Cockpit' : deck.shortLabel,
  desc: deck.name,
}));

const UTILITY_ITEMS = [
  { id: 'tutorials', label: 'Academy', Icon: GraduationCap, color: '#f59e0b' }
];

const Navigation = ({ currentView: propView, onViewChange, isHidden = false }) => {
  const {
    currentView: storeView,
    setCurrentView: storeSetView,
    isNavCollapsed,
    setIsNavCollapsed,
    toggleNav
  } = useStore(
    useShallow((s) => ({
      currentView: s.currentView,
      setCurrentView: s.setCurrentView,
      isNavCollapsed: s.isNavCollapsed,
      setIsNavCollapsed: s.setIsNavCollapsed,
      toggleNav: s.toggleNav,
    }))
  );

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
        {/* Collapse Rail */}
        <div className="flex flex-col items-center gap-1 w-full px-2 mb-2">
          <button
            onClick={() => setIsNavCollapsed(true)}
            className="w-full py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[9px] font-mono text-slate-400 hover:text-cyan-300 transition-all cursor-pointer"
            title="Collapse Dock (Ctrl+B)"
          >
            ◀ DOCK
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
                className={`relative w-14 xl:w-16 py-2 rounded-xl flex flex-col items-center justify-center transition-colors duration-150 group shrink-0 border cursor-pointer ${
                  isActive
                    ? `${item.activeSurface} ${item.borderActive}`
                    : 'bg-[#080f1d] hover:bg-[#0d1629] border-white/[0.08] hover:border-cyan-500/35 text-slate-400 hover:text-white'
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
      </aside>
    </>
  );
};

export default React.memo(Navigation);
