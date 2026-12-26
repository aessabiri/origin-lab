import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBioStore } from '../store';
import { useAnatomyStore } from '../../anatomy-lab/store';
import Bio3DIcon from './assembly/Bio3DIcon';

const BioModeSelector = ({ currentMode, setMode, activeStage, onSelectStop }) => {
  const {
    foldedProteins = [],
    assembledOrganelles = [],
    differentiatedCells = [],
    engineeredTissues = []
  } = useBioStore(
    useShallow((s) => ({
      foldedProteins: s.foldedProteins,
      assembledOrganelles: s.assembledOrganelles,
      differentiatedCells: s.differentiatedCells,
      engineeredTissues: s.engineeredTissues,
    }))
  );
  const fabricatedOrgans = useAnatomyStore((s) => s.fabricatedOrgans) || {};
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};
  const organKeys = new Set([
    ...Object.keys(fabricatedOrgans),
    ...Object.keys(bioprintedTissues),
  ]);
  const organCount = Math.min(
    5,
    Array.from(organKeys).filter((k) => Boolean(fabricatedOrgans[k] || bioprintedTissues[k])).length
  );

  const stops = [
    {
      id: 'molecule',
      num: '1',
      label: 'Protein',
      sub: 'Molecules',
      icon: '🧬',
      done: foldedProteins.length,
      total: 7,
      val: `${foldedProteins.length}/7`,
      goal: 'Synthesize macromolecules here to power Stop 2: Organelles.',
      desc: 'Stop 1: Gene & Protein Molecular Forge'
    },
    {
      id: 'organelle',
      num: '2',
      label: 'Organelle',
      sub: 'Sub-Cellular',
      icon: '⚙️',
      done: assembledOrganelles.length,
      total: 4,
      val: `${assembledOrganelles.length}/4`,
      goal: 'Combine folded proteins into living organelles for Stop 3: Cells.',
      desc: 'Stop 2: Assemble Sub-Cellular Organelles'
    },
    {
      id: 'cell',
      num: '3',
      label: 'Cell',
      sub: 'Living Cell',
      icon: '🧫',
      done: differentiatedCells.length,
      total: 5,
      val: `${differentiatedCells.length}/5`,
      goal: 'Differentiate specialized cells & pass stress trials for Stop 4: Tissues.',
      desc: 'Stop 3: Living Cell (Meet in the Middle)'
    },
    {
      id: 'tissue',
      num: '4',
      label: 'Tissues',
      sub: 'ECM Scaffolds',
      icon: '🕸️',
      done: engineeredTissues.length,
      total: 5,
      val: `${engineeredTissues.length}/5`,
      goal: 'Bioprint vascularized tissue scaffolds to build Stop 5: Organs.',
      desc: 'Stop 4: Bioprint Tissue & ECM Scaffolds'
    },
    {
      id: 'organ',
      num: '5',
      label: 'Organs',
      sub: '3D Organs',
      icon: '🫀',
      done: organCount,
      total: 5,
      val: `${organCount}/5`,
      goal: 'Final Stop: Fabricate 3D organs & bones, then deploy to Deck 05 Anatomy.',
      desc: 'Stop 5: Fabricate Organs for Anatomy Drag-and-Snap'
    },
  ];

  const activeIdx = Math.max(0, stops.findIndex((s) => s.id === activeStage));
  const activeStop = stops[activeIdx] || stops[0];
  const nextStop = activeIdx < stops.length - 1 ? stops[activeIdx + 1] : null;

  return (
    <header className="flex flex-col w-full shrink-0 z-20 select-none">
      {/* Main 5-Step Progression Rail: 1. Protein → 2. Organelle → 3. Cell → 4. Tissues → 5. Organs */}
      <nav
        aria-label="Biology 5-Stop Assembly Pipeline"
        className="flex flex-row w-full min-h-[48px] bg-[#070d19]/96 backdrop-blur-2xl px-2.5 py-1.5 border-b border-teal-500/20 shadow-lg items-center justify-between gap-1 overflow-x-auto custom-scrollbar"
      >
        <div className="flex flex-row flex-1 items-center gap-1 min-w-0">
          {stops.map((stop, idx) => {
            const isActive = currentMode === 'organogenesis' && activeStage === stop.id;
            const hasProgress = stop.done > 0;
            const pct = Math.min(100, Math.round((stop.done / stop.total) * 100));
            return (
              <React.Fragment key={stop.id}>
                <button
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => onSelectStop && onSelectStop(stop.id)}
                  title={stop.desc}
                  className={`flex-1 min-w-[92px] py-1 px-2 rounded-xl border transition-all duration-150 flex flex-col justify-center gap-0.5 cursor-pointer relative overflow-hidden ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-950/95 via-[#0f2238] to-[#0d1c30] border-cyan-400/85 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
                      : hasProgress
                      ? 'bg-[#0b1523]/85 border-emerald-500/40 hover:border-emerald-400/70'
                      : 'bg-[#0b1220]/70 border-slate-800/80 hover:border-cyan-500/40 hover:bg-[#0f172a]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[8.5px] font-mono font-black shrink-0 border ${
                          isActive
                            ? 'bg-cyan-400 text-[#03111c] border-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                            : hasProgress
                            ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/60'
                            : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        {!isActive && hasProgress && stop.done >= stop.total ? '✓' : stop.num}
                      </span>
                      {stop.id === 'organelle' ? (
                        <Bio3DIcon id="mitochondrion" fallback={stop.icon} alt={stop.label} className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                      ) : (
                        <span className="text-xs leading-none shrink-0 hidden sm:block">{stop.icon}</span>
                      )}
                      <span
                        className={`text-[10px] font-mono font-black uppercase tracking-tight truncate ${
                          isActive ? 'text-cyan-100' : hasProgress ? 'text-emerald-100' : 'text-slate-300'
                        }`}
                      >
                        {stop.num}. {stop.label}
                      </span>
                    </div>
                    <span
                      className={`text-[8.5px] font-mono font-black px-1.5 py-0.5 rounded border shrink-0 tabular-telemetry ${
                        isActive
                          ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
                          : hasProgress
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      {stop.val}
                    </span>
                  </div>
                  <div className="hidden xl:flex items-center justify-between pl-5.5 text-[7.5px] font-mono text-slate-400/85">
                    <span className="truncate">{stop.sub}</span>
                  </div>
                  {/* Thin bottom progress bar */}
                  <div className="w-full h-[2px] bg-white/[0.06] rounded-full overflow-hidden mt-0.5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isActive ? 'bg-cyan-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${pct > 0 ? pct : isActive ? 18 : 0}%` }}
                    />
                  </div>
                </button>

                {idx < stops.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden md:inline text-[11px] font-black shrink-0 px-0.5 ${
                      idx < activeIdx
                        ? 'text-emerald-400'
                        : idx === activeIdx
                        ? 'text-cyan-300'
                        : 'text-slate-600'
                    }`}
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Bio Goals & Sub-Recipes Button */}
        <button
          type="button"
          onClick={() => setMode('goals')}
          title="Bio Lab Guide, Desired Organ Outcomes & Physics/Chemistry Sub-Recipes"
          className={`py-1.5 px-2.5 rounded-xl border transition-all duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 ml-1 ${
            currentMode === 'goals'
              ? 'bg-emerald-950/70 border-emerald-400/70 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
              : 'bg-[#0b1220]/70 border-slate-800/80 hover:border-emerald-400/40 text-slate-300'
          }`}
        >
          <span className="text-sm leading-none">🎯</span>
          <span className="text-[9.5px] font-mono font-bold uppercase tracking-tight">Goals</span>
        </button>
      </nav>

      {/* Compact Announced Active-Step Strip (Live Game Flow Guide) */}
      {currentMode === 'organogenesis' && (
        <div
          role="status"
          aria-live="polite"
          aria-label="Biology Pipeline Step Announcement"
          className="flex items-center justify-between gap-2 px-3 py-1 bg-[#050b16]/92 border-b border-cyan-500/20 font-mono text-[9px] min-h-[26px]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-black uppercase tracking-wider shrink-0">
              Step {activeStop.num} of 5
            </span>
            <span className="text-white font-bold uppercase shrink-0">
              {activeStop.label}
            </span>
            <span className="text-slate-400 truncate hidden sm:inline">
              — {activeStop.goal}
            </span>
          </div>
          {nextStop && (
            <button
              type="button"
              onClick={() => onSelectStop && onSelectStop(nextStop.id)}
              className="px-2 py-0.5 rounded bg-[#0c1a2e] hover:bg-cyan-500/20 border border-cyan-500/35 text-cyan-200 font-bold uppercase cursor-pointer shrink-0 transition-colors"
            >
              Next: {nextStop.num}. {nextStop.label} →
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default BioModeSelector;
