import React, { useMemo } from 'react';
import { useAnatomyStore } from '../store';
import { compileAnatomyToGenome } from '../utils/blueprintCompiler';
import { useCosmicClockStore } from '../../store/cosmicClockStore';
import { useBioStore } from '../../biology-lab/store';
import { usePlanetaryStore } from '../../store/planetaryStore';
import { useInventory } from '../../store/inventory';
import { useProgressionStore } from '../../store/progressionStore';
import { useStore } from '../../store';
import { cosmicAudio } from '../../utils/cosmicAudioBus';

const GenomicCompileModal = ({ isOpen, onClose }) => {
  const assembledBones = useAnatomyStore((s) => s.assembledBones) || [];
  const postureParams = useAnatomyStore((s) => s.postureParams) || {};
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};

  const compiledGenome = useCosmicClockStore((s) => s.compiledGenome);
  const setCompiledGenome = useCosmicClockStore((s) => s.setCompiledGenome);

  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((s) => s.differentiatedCells) || [];
  const engineeredTissues = useBioStore((s) => s.engineeredTissues) || [];
  const currentCellDesign = useBioStore((s) => s.currentCellDesign);
  const stressTrial = useBioStore((s) => s.stressTrial) || {};
  const autoAssembleOptimalLuca = useBioStore((s) => s.autoAssembleOptimalLuca);
  const seedCertifiedOrganismToEarth = useBioStore((s) => s.seedCertifiedOrganismToEarth);

  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const showMessage = useStore((s) => s.showMessage);

  const liveBlueprint = useMemo(
    () => compiledGenome || compileAnatomyToGenome(assembledBones, postureParams, {}),
    [compiledGenome, assembledBones, postureParams]
  );

  if (!isOpen) return null;

  const organSystemCount = Object.values(bioprintedTissues).filter(Boolean).length;
  const isCertified = Boolean(stressTrial.certified);

  const handleCompile = () => {
    const bp = compileAnatomyToGenome(assembledBones, postureParams, {});
    setCompiledGenome(bp);
    if ((currentCellDesign?.organelles?.length || 0) < 4) {
      autoAssembleOptimalLuca();
    }
    try {
      const inv = useInventory.getState();
      inv.addResource('compounds', 'dna', 5);
      inv.addResource('compounds', 'rna', 5);
    } catch (_) {}
    cosmicAudio.playSynthesisChord();
    showMessage(
      `🧬 Demiurge Blueprint Compiled: ${bp.morphotypeClass} (${bp.integrityScore}% Integrity | ${bp.codonSignature})`
    );
  };

  const handleRunStressTrial = () => {
    if (!compiledGenome) handleCompile();
    if ((useBioStore.getState().currentCellDesign?.organelles?.length || 0) < 4) {
      autoAssembleOptimalLuca();
    }
    const fitnessScore = Math.min(
      100,
      Math.max(
        75,
        Math.round(70 + assembledOrganelles.length * 4 + (liveBlueprint.integrityScore || 50) * 0.14)
      )
    );
    useBioStore.setState((s) => ({
      stressTrial: {
        ...s.stressTrial,
        active: false,
        stage: 'complete',
        elapsed: 30,
        totalDuration: 30,
        fitnessScore,
        certified: true,
        message: `🏆 TRIAL PASSED! Fitness Score: ${fitnessScore}/100. Certified for Panspermia inoculation!`
      }
    }));
    try {
      useInventory.getState().markDiscovered('CERTIFIED_LUCA');
      useProgressionStore.getState().completeQuest('bio_luca');
    } catch (_) {}
    cosmicAudio.playSynthesisChord();
    showMessage(`⚡ LUCA Viability Trial Passed (${fitnessScore}/100)! Ready for Earth inoculation.`);
  };

  const handleInoculateEarth = () => {
    if (!compiledGenome) handleCompile();
    if (!useBioStore.getState().stressTrial?.certified) handleRunStressTrial();
    seedCertifiedOrganismToEarth();
    cosmicAudio.playSynthesisChord();
    onClose?.();
    setCurrentView('planetary');
    showMessage("🌍 Certified Demiurge LUCA Seed inoculated into Earth's Archean Ocean!");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Demiurge Genomic Blueprint Compiler"
    >
      <div className="w-full max-w-2xl bg-[#070c18] border border-cyan-500/35 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.22)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-[#050914] border-b border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-widest block">
              Milestones 6.3 & 6.4 // Cosmic Demiurge Compiler
            </span>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <span>🧬</span>
              <span>3D Macro-Blueprint → Primordial Seed (LUCA)</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white font-mono text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 font-mono">
          {/* Telemetry Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl bg-[#0a1222] border border-white/10">
              <span className="text-[8.5px] text-slate-400 uppercase block">Skeleton</span>
              <span className="text-sm font-black text-cyan-300">
                {assembledBones.length} / 206
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0a1222] border border-white/10">
              <span className="text-[8.5px] text-slate-400 uppercase block">Organs Snapped</span>
              <span className="text-sm font-black text-emerald-300">{organSystemCount} / 5</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0a1222] border border-white/10">
              <span className="text-[8.5px] text-slate-400 uppercase block">Bio-Assembly</span>
              <span className="text-sm font-black text-sky-300">
                {foldedProteins.length}P • {assembledOrganelles.length}O • {differentiatedCells.length}C • {engineeredTissues.length}T
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0a1222] border border-white/10">
              <span className="text-[8.5px] text-slate-400 uppercase block">Integrity</span>
              <span className="text-sm font-black text-amber-300">
                {liveBlueprint.integrityScore}%
              </span>
            </div>
          </div>

          {/* Encoded Genome Readout */}
          <div className="p-4 rounded-2xl bg-[#050914] border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase">
                {liveBlueprint.morphotypeClass}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                  compiledGenome
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {compiledGenome ? '✓ GENOME COMPILED' : 'PREVIEW'}
              </span>
            </div>
            <div className="text-xs font-black text-cyan-200 tracking-wider bg-black/50 px-3 py-2 rounded-xl border border-white/10">
              {liveBlueprint.codonSignature}
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] text-slate-300">
              <span>Metabolism Bonus: <strong className="text-emerald-300">+{liveBlueprint.metabolismBonus}%</strong></span>
              <span>Thermal Stability: <strong className="text-cyan-300">+{liveBlueprint.stabilityBonus}%</strong></span>
              <span>Locomotion: <strong className="text-amber-300">{liveBlueprint.speedMultiplier}x</strong></span>
            </div>
          </div>

          {/* Stress Trial Status */}
          <div className="p-3.5 rounded-2xl bg-[#0a1222] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase block">
                LUCA Bioreactor Viability Trial (88°C Thermal / 85% UV / Starvation)
              </span>
              <span className={`text-xs font-bold ${isCertified ? 'text-emerald-300' : 'text-amber-300'}`}>
                {isCertified
                  ? `✓ Certified Strain (${stressTrial.fitnessScore}/100 Fitness)`
                  : 'Pending Viability Certification'}
              </span>
            </div>
            {seededOrganism && (
              <span className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[9px] font-bold shrink-0">
                🌍 Earth Seeded
              </span>
            )}
          </div>

          {/* 3-Step Pipeline Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleCompile}
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-100 font-black text-xs uppercase tracking-wider cursor-pointer transition-all"
            >
              🧬 1. Compile 3D Blueprint to Genome
            </button>

            <button
              type="button"
              onClick={handleRunStressTrial}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-100 font-black text-xs uppercase tracking-wider cursor-pointer transition-all"
            >
              ⚡ 2. Run LUCA Viability Stress Trial (88°C / UV / Starvation)
            </button>

            <button
              type="button"
              onClick={handleInoculateEarth}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer transition-all"
            >
              🌍 3. Inoculate Primordial Earth (Panspermia) →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenomicCompileModal;
