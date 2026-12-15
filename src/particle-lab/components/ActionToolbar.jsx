import React from 'react';

const ActionToolbar = ({
  onAssemble,
  onDisassemble,
  onRevert,
  onDecaySelected,
  onRemoveSelected,
  onBreakBonds,
  onAddSingleBond,
  onAddDoubleBond,
  onAddTripleBond,
  onAddPeptideBond,
  canAssemble,
  canDisassemble,
  canRevert,
  canDecay,
  canRemove,
  canBreakBonds,
  canAddBond,
  canAddPeptideBond,
}) => {
  const hasActions =
    canAssemble ||
    canDisassemble ||
    canRevert ||
    canDecay ||
    canAddBond ||
    canAddPeptideBond ||
    canBreakBonds ||
    canRemove;

  if (!hasActions) {
    return (
      <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#080f1d] border border-white/[0.08] text-slate-400 text-[10.5px] font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/70" />
        <span className="truncate">Select or drag particles to fuse &amp; bond</span>
      </div>
    );
  }

  return (
    <div className="flex items-center flex-wrap gap-1 px-1.5 py-0.5 rounded-lg bg-[#080f1d] border border-cyan-400/30">
      {/* Transformation Cluster */}
      {canAssemble && (
        <button
          type="button"
          onClick={onAssemble}
          className="flex items-center gap-1.5 px-2.5 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-emerald-100 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 active:scale-95 transition-colors cursor-pointer"
          title="Synthesize selected components into higher structure"
        >
          <span>Assemble</span>
        </button>
      )}

      {canDisassemble && (
        <button
          type="button"
          onClick={onDisassemble}
          className="flex items-center gap-1.5 px-2.5 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-amber-100 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 active:scale-95 transition-colors cursor-pointer"
          title="Break down into immediate constituent parts"
        >
          <span>Disassemble</span>
        </button>
      )}

      {canRevert && (
        <button
          type="button"
          onClick={onRevert}
          className="flex items-center gap-1 px-2 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-rose-200 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 active:scale-95 transition-colors cursor-pointer"
          title="Revert completely to elementary quarks & leptons"
        >
          <span>To Quarks</span>
        </button>
      )}

      {canDecay && (
        <button
          type="button"
          onClick={onDecaySelected}
          className="flex items-center gap-1 px-2 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-amber-200 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 active:scale-95 transition-colors cursor-pointer"
          title="Trigger immediate radioactive decay of selected unstable isotope"
        >
          <span>☢️</span>
          <span>Decay</span>
        </button>
      )}

      {/* Chemical Bonding Group */}
      {canAddBond && (
        <div className="flex items-center gap-1 pl-1 border-l border-white/[0.1]">
          <button
            type="button"
            onClick={onAddSingleBond}
            className="px-2 py-1 text-[10.5px] font-mono font-bold text-cyan-200 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 transition-colors flex items-center gap-1 cursor-pointer"
            title="Create single covalent bond (—)"
          >
            <span className="text-cyan-300">—</span>
            <span>Single</span>
          </button>
          <button
            type="button"
            onClick={onAddDoubleBond}
            className="px-2 py-1 text-[10.5px] font-mono font-bold text-cyan-200 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 transition-colors flex items-center gap-1 cursor-pointer"
            title="Create double covalent bond (=)"
          >
            <span className="text-cyan-300">=</span>
            <span>Double</span>
          </button>
          <button
            type="button"
            onClick={onAddTripleBond}
            className="px-2 py-1 text-[10.5px] font-mono font-bold text-cyan-200 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 transition-colors flex items-center gap-1 cursor-pointer"
            title="Create triple covalent bond (≡)"
          >
            <span className="text-cyan-300">≡</span>
            <span>Triple</span>
          </button>
        </div>
      )}

      {canAddPeptideBond && (
        <div className="flex items-center gap-1 pl-1 border-l border-white/[0.1]">
          <button
            type="button"
            onClick={onAddPeptideBond}
            className="px-2 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-emerald-200 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 transition-colors flex items-center gap-1 cursor-pointer"
            title="Form peptide bond between amino acids (~)"
          >
            <span>🧬</span>
            <span>Peptide Bond</span>
          </button>
        </div>
      )}

      {/* Destructive / Cleanup */}
      {(canBreakBonds || canRemove) && (
        <div className="flex items-center gap-1 pl-1 border-l border-white/[0.1]">
          {canBreakBonds && (
            <button
              type="button"
              onClick={onBreakBonds}
              className="px-2 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-amber-200 rounded-md bg-amber-500/12 hover:bg-amber-500/22 border border-amber-400/40 transition-colors flex items-center gap-1 cursor-pointer"
              title="Sever bonds connected to selection"
            >
              <span>✂️</span>
              <span>Break Bonds</span>
            </button>
          )}

          {canRemove && (
            <button
              type="button"
              onClick={onRemoveSelected}
              className="flex items-center gap-1 px-2 py-1 text-[10.5px] font-mono font-bold uppercase tracking-wider text-rose-200 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 transition-colors cursor-pointer"
              title="Delete selected particles"
            >
              <span>Purge</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(ActionToolbar);
