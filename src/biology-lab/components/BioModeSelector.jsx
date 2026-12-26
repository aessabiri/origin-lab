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
      icon: '🧬',
      val: `${foldedProteins.length}/7`,
      desc: 'Stop 1: Gene & Protein Molecular Forge'
    },
    {
      id: 'organelle',
      num: '2',
      label: 'Organelle',
      icon: '⚙️',
      val: `${assembledOrganelles.length}/4`,
      desc: 'Stop 2: Assemble Sub-Cellular Organelles'
    },
    {
      id: 'cell',
      num: '3',
      label: 'Cell',
      icon: '🧫',
      val: `${differentiatedCells.length}/5`,
      desc: 'Stop 3: Living Cell (Meet in the Middle)'
    },
    {
      id: 'tissue',
      num: '4',
      label: 'Tissues',
      icon: '🕸️',
      val: `${engineeredTissues.length}/5`,
      desc: 'Stop 4: Bioprint Tissue & ECM Scaffolds'
    },
    {
      id: 'organ',
      num: '5',
      label: 'Organs',
      icon: '🫀',
      val: `${organCount}/5`,
      desc: 'Stop 5: Fabricate Organs for Anatomy Drag-and-Snap'
    },
  ];

  return (
    <nav
      aria-label="Biology 5-Stop Assembly Pipeline"
      className="flex flex-row w-full h-10 bg-[#080d18]/95 backdrop-blur-2xl px-2.5 border-b border-teal-500/20 shadow-lg z-20 select-none items-center justify-between gap-1.5 shrink-0 overflow-x-auto custom-scrollbar"
    >
      <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0c1424] border border-teal-500/25 shrink-0">
        <span className="text-[9px] font-mono font-black text-teal-400 uppercase tracking-wider">
          5-STOP PIPELINE
        </span>
      </div>

      {/* Horizontal 5-Stop Assembly Pipeline */}
      <div className="flex flex-row flex-1 items-center gap-1.5 min-w-0">
        {stops.map((stop) => {
          const isActive = currentMode === 'organogenesis' && activeStage === stop.id;
          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => onSelectStop && onSelectStop(stop.id)}
              title={stop.desc}
              className={`flex-1 min-w-[96px] py-1 px-2 rounded-xl border transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer relative ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/90 to-[#0f1d2e] border-cyan-400/70 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                  : 'bg-[#0b1220]/70 border-slate-800/80 hover:border-cyan-500/35 hover:bg-[#0f172a]'
              }`}
            >
              {stop.id === 'organelle' ? (
                <Bio3DIcon id="mitochondrion" fallback={stop.icon} alt={stop.label} className="w-4 h-4 shrink-0" />
              ) : (
                <span className="text-sm leading-none shrink-0">{stop.icon}</span>
              )}
              <span
                className={`text-[9.5px] font-mono font-bold uppercase tracking-tight truncate ${
                  isActive ? 'text-cyan-200' : 'text-slate-300'
                }`}
              >
                {stop.num}. {stop.label}
              </span>
              <span
                className={`text-[8.5px] font-mono font-black px-1.5 py-0.5 rounded border shrink-0 ${
                  isActive
                    ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                {stop.val}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bio Goals & Sub-Recipes Button */}
      <button
        type="button"
        onClick={() => setMode('goals')}
        title="Bio Lab Guide, Desired Organ Outcomes & Physics/Chemistry Sub-Recipes"
        className={`py-1 px-2.5 rounded-xl border transition-all duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 ${
          currentMode === 'goals'
            ? 'bg-emerald-950/70 border-emerald-400/70 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
            : 'bg-[#0b1220]/70 border-slate-800/80 hover:border-emerald-400/40 text-slate-300'
        }`}
      >
        <span className="text-sm leading-none">🎯</span>
        <span className="text-[9.5px] font-mono font-bold uppercase tracking-tight">Goals</span>
      </button>

      {/* Molecular Cinema Engine Button (ATP Synthase / Nanomotors) */}
      <button
        type="button"
        aria-label="Open Molecular Cinema"
        onClick={() => setMode('cinema')}
        title="Bio-Kinematics Engine: Hyper-Detailed 3D Molecular Machine Cinema (F₀F₁ ATP Synthase)"
        className={`py-1 px-2.5 rounded-xl border transition-all duration-150 flex items-center gap-1.5 cursor-pointer shrink-0 ${
          currentMode === 'cinema'
            ? 'bg-cyan-950/80 border-cyan-400/75 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
            : 'bg-[#0b1220]/70 border-slate-800/80 hover:border-cyan-400/50 text-cyan-200'
        }`}
      >
        <span className="text-sm leading-none">🎬</span>
        <span className="text-[9.5px] font-mono font-bold uppercase tracking-tight">Cinema</span>
      </button>
    </nav>
  );
};

export default BioModeSelector;
