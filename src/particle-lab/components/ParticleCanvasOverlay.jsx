import React, { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import ActionToolbar from './ActionToolbar.jsx';
import PeriodicTable from './PeriodicTable.jsx';
import { LabTopHeader } from '../../components/ui/LabShellPrimitives.jsx';
import { useParticleStore } from '../store.js';
import { useStore } from '../../store.js';
import { PARTICLE_NAMES } from '../../constants/particles.js';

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
  const isSandboxMode = useStore((s) => s.isSandboxMode);
  const {
    isPaletteVisible,
    setIsPaletteVisible,
    openExclusive,
    setIsPeriodicTablePinned,
    setIsPeriodicTableVisible,
    particles,
    bonds,
  } = useParticleStore(
    useShallow((s) => ({
      isPaletteVisible: s.isPaletteVisible,
      setIsPaletteVisible: s.setIsPaletteVisible,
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

      {/* Live Selection & Assembly Hint Pill */}
      {(selectionInfo?.canAssemble || canDecay || selectedParticleIds.size > 0) && (
        <div
          aria-label="Particle Assembly Hint"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#060d1c]/92 border border-cyan-400/40 backdrop-blur-xl shadow-2xl font-mono text-[10.5px]"
        >
          {selectionInfo?.canAssemble ? (
            <>
              <span className="text-emerald-300 font-bold">
                ✨ Ready:{' '}
                {PARTICLE_NAMES[selectionInfo.assemblyRecipe?.result] ||
                  PARTICLE_NAMES[selectionInfo.assemblyRecipe?.type] ||
                  selectionInfo.assemblyRecipe?.name ||
                  selectionInfo.assemblyRecipe?.result ||
                  'Composite'}
              </span>
              <button
                type="button"
                onClick={onAssemble}
                className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/60 text-emerald-100 font-bold cursor-pointer transition-colors"
              >
                ⚡ Assemble [Space]
              </button>
            </>
          ) : canDecay ? (
            <>
              <span className="text-purple-300 font-bold">☢️ Unstable Isotope Ready</span>
              <button
                type="button"
                onClick={onDecaySelected}
                className="px-2.5 py-0.5 rounded-full bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/60 text-purple-100 font-bold cursor-pointer transition-colors"
              >
                Decay [R]
              </button>
            </>
          ) : (
            <span className="text-slate-300">
              <strong className="text-cyan-300">{selectedParticleIds.size}</strong> selected ·{' '}
              <span className="text-slate-400">[Del] Remove · [Esc] Clear · [Ctrl+A] All</span>
            </span>
          )}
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
