import React, { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import ActionToolbar from './ActionToolbar.jsx';
import PeriodicTable from './PeriodicTable.jsx';
import { LabTopHeader } from '../../components/ui/LabShellPrimitives.jsx';
import { useParticleStore } from '../store.js';
import { useStore } from '../../store.js';

const ParticleCanvasOverlay = ({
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
  onEmptyCanvas,
  onDragStart,
  onShowInfo,

  selectionInfo,
  canDecay,
  canBreakBonds,
  canAddBond,
  canAddPeptideBond,
  selectedParticleIds,
  hasParticles,

  isPeriodicTableVisible,
  isPeriodicTablePinned,
  discoveredAtoms = [],
}) => {
  const setIsCodexVisible = useStore((s) => s.setIsCodexVisible);
  const isSandboxMode = useStore((s) => s.isSandboxMode);
  const {
    isPaletteVisible,
    setIsPaletteVisible,
    message,
    openExclusive,
    setIsPeriodicTablePinned,
    setIsPeriodicTableVisible,
    particles,
    bonds,
  } = useParticleStore(
    useShallow((s) => ({
      isPaletteVisible: s.isPaletteVisible,
      setIsPaletteVisible: s.setIsPaletteVisible,
      message: s.message,
      openExclusive: s.openExclusive,
      setIsPeriodicTablePinned: s.setIsPeriodicTablePinned,
      setIsPeriodicTableVisible: s.setIsPeriodicTableVisible,
      particles: s.particles,
      bonds: s.bonds,
    }))
  );

  const discoveredParticlesForPeriodicTable = useMemo(() => {
    const secondaryParticles = useParticleStore.getState().secondaryParticles || [];
    if (isSandboxMode) {
      return [];
    }
    return [...secondaryParticles, ...discoveredAtoms];
  }, [isSandboxMode, discoveredAtoms]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden flex flex-col">
      {/* Unified Docked OLED Zen Top Canvas Header (Zero Floating Corner Collisions) */}
      <div className="pointer-events-auto">
        <LabTopHeader
          ariaLabel="Particle Collider Controls"
          deckCode="02"
          title="PARTICLE COLLIDER"
          accentClass="text-sky-300"
          left={
            <div className="flex items-center gap-2 px-2 py-0.5 rounded-lg bg-[#080f1d] border border-white/[0.08] text-[10px] font-mono text-slate-300">
              <span>
                Atoms <strong className="text-cyan-300">{particles.length}</strong>
              </span>
              <span className="text-slate-700">|</span>
              <span>
                Bonds <strong className="text-emerald-300">{bonds.length}</strong>
              </span>
              {selectedParticleIds.size > 0 && (
                <>
                  <span className="text-slate-700">|</span>
                  <span>
                    Sel <strong className="text-amber-300">{selectedParticleIds.size}</strong>
                  </span>
                </>
              )}
            </div>
          }
          center={
            <ActionToolbar
              onAssemble={onAssemble}
              onDisassemble={onDisassemble}
              onRevert={onRevert}
              onDecaySelected={onDecaySelected}
              onRemoveSelected={onRemoveSelected}
              onBreakBonds={onBreakBonds}
              onAddSingleBond={onAddSingleBond}
              onAddDoubleBond={onAddDoubleBond}
              onAddTripleBond={onAddTripleBond}
              onAddPeptideBond={onAddPeptideBond}
              canAssemble={selectionInfo.canAssemble}
              canDisassemble={selectionInfo.canDisassemble}
              canRevert={selectionInfo.canRevert}
              canDecay={canDecay}
              canBreakBonds={canBreakBonds}
              canAddBond={canAddBond}
              canAddPeptideBond={canAddPeptideBond}
              canRemove={selectedParticleIds.size > 0}
            />
          }
          right={
            <>
              <button
                type="button"
                onClick={() => openExclusive('isPeriodicTableVisible', 'isPeriodicTableVisible')}
                className="px-2.5 py-1 rounded-lg bg-[#080f1d] hover:bg-[#0d1629] border border-white/[0.1] hover:border-cyan-400/50 text-slate-200 hover:text-cyan-200 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                title="Periodic Table of Elements"
              >
                ⚛ Periodic Table
              </button>

              {hasParticles && (
                <button
                  type="button"
                  onClick={onEmptyCanvas}
                  className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 font-mono text-[10px] font-bold uppercase transition-colors cursor-pointer"
                  title="Purge Canvas"
                  aria-label="Empty Canvas"
                >
                  🗑 Clear
                </button>
              )}

              <button
                type="button"
                aria-label="Open Universal Codex"
                onClick={() => setIsCodexVisible(true)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                title="Open Universal Codex"
              >
                <span>📖</span>
                <span>Codex</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPaletteVisible(!isPaletteVisible)}
                aria-label={isPaletteVisible ? 'Hide palette' : 'Show palette'}
                className="px-2 py-1 rounded-lg bg-[#080f1d] hover:bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-mono text-[10px] font-bold uppercase transition-colors cursor-pointer"
                title={isPaletteVisible ? 'Hide Particle Palette' : 'Show Particle Palette'}
              >
                {isPaletteVisible ? 'Palette ▶' : '◀ Palette'}
              </button>
            </>
          }
        />
      </div>

      {/* Floating Message Toast neatly docked below top bar */}
      {message && (
        <div className="absolute top-14 right-4 p-2.5 bg-[#040811]/95 backdrop-blur-xl rounded-xl border border-cyan-400/40 flex items-center gap-2 max-w-sm pointer-events-auto">
          <span className="text-cyan-400 text-sm">💡</span>
          <p className="text-xs font-sans font-semibold text-cyan-100">{message}</p>
        </div>
      )}

      {/* Periodic Table Modal */}
      {isPeriodicTableVisible && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-md z-40 flex items-center justify-center pointer-events-auto p-4 animate-fade-in"
          onClick={() => !isPeriodicTablePinned && setIsPeriodicTableVisible(false)}
        >
          <PeriodicTable
            onClose={() => setIsPeriodicTableVisible(false)}
            discoveredParticles={discoveredParticlesForPeriodicTable}
            isSandboxMode={isSandboxMode}
            onDragStart={onDragStart}
            onParticleClick={onShowInfo}
            isPinned={isPeriodicTablePinned}
            onPinToggle={() => setIsPeriodicTablePinned(!isPeriodicTablePinned)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default React.memo(ParticleCanvasOverlay);
