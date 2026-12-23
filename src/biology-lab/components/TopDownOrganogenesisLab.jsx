import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useBioStore } from '../store';
import { useStore } from '../../store';
import { usePlanetaryStore } from '../../store/planetaryStore';
import { cosmicAudio } from '../../utils/cosmicAudioBus';
import {
  LEVEL_1_MACROMOLECULES,
  LEVEL_2_ORGANELLES,
  LEVEL_3_CELLS,
  LEVEL_4_TISSUES,
  TIER_1_ORGAN_SYSTEMS
} from '../data/topDownBioHierarchy';
import Bio3DIcon from './assembly/Bio3DIcon';
import ProteinSynthesisStudio from './assembly/ProteinSynthesisStudio';

const OrganIncubatorChamber = lazy(() => import('./assembly/OrganIncubatorChamber'));
const BoneOssificationStudio = lazy(() => import('./assembly/BoneOssificationStudio'));
const StageBioreactorStudio = lazy(() => import('./assembly/StageBioreactorStudio'));
const DarwinianPetriDish = lazy(() => import('./assembly/DarwinianPetriDish'));
const GenomicCompileModal = lazy(() => import('../../anatomy-lab/components/GenomicCompileModal'));

const ORGAN_CATEGORY_TABS = [
  { id: 'skeletal_system', icon: '🦴', label: 'Bones' },
  { id: 'cardiovascular_system', icon: '🫀', label: 'Major Organs' },
  { id: 'visceral_system', icon: '🫁', label: 'Visceral & Skin' },
  { id: 'muscular_system', icon: '💪', label: 'Muscle Tissue' },
  { id: 'nervous_system', icon: '🧠', label: 'Neural System' },
];

const TopDownOrganogenesisLab = ({
  activeStage: propActiveStage,
  setActiveStage: propSetActiveStage,
  onNavigateMode,
  onOpenAnatomy
}) => {
  // Bio Store
  const selectedOrganSystemId =
    useBioStore((s) => s.selectedOrganSystemId) || 'cardiovascular_system';
  const setSelectedOrganSystemId = useBioStore((s) => s.setSelectedOrganSystemId);
  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((s) => s.differentiatedCells) || [];
  const engineeredTissues = useBioStore((s) => s.engineeredTissues) || [];
  const currentCellDesign = useBioStore((s) => s.currentCellDesign);
  const demiurgeSurvivalMode = useBioStore((s) => s.demiurgeSurvivalMode) || false;
  const setDemiurgeSurvivalMode = useBioStore((s) => s.setDemiurgeSurvivalMode);

  const assembleCompleteOrganelle = useBioStore((s) => s.assembleCompleteOrganelle);
  const transcribeAndTranslateGene = useBioStore((s) => s.transcribeAndTranslateGene);
  const foldTopDownProtein = useBioStore((s) => s.foldTopDownProtein);
  const differentiateCellLineage = useBioStore((s) => s.differentiateCellLineage);
  const bioprintTissueScaffold = useBioStore((s) => s.bioprintTissueScaffold);

  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);

  // Active stage ('molecule' | 'organelle' | 'cell' | 'tissue' | 'organ')
  const [localStage, setLocalStage] = useState('molecule');
  const activeStage = propActiveStage ?? localStage;
  const setActiveStage = propSetActiveStage ?? setLocalStage;

  // Active Target IDs per Stop
  const [selectedMoleculeId, setSelectedMoleculeId] = useState('actin_myosin');
  const [selectedOrganelleId, setSelectedOrganelleId] = useState('mitochondrion');
  const [selectedCellId, setSelectedCellId] = useState('cardiomyocyte');
  const [cellLabMode, setCellLabMode] = useState('bioreactor'); // 'bioreactor' | 'petri_dish'
  const [cellStressResult, setCellStressResult] = useState(null);
  const [selectedTissueId, setSelectedTissueId] = useState('endothelial');

  const runCellStressTest = (stressId) => {
    const liveBio = useBioStore.getState();
    const liveOrganelles = liveBio.assembledOrganelles || assembledOrganelles;
    const liveProteins = liveBio.foldedProteins || foldedProteins;
    const liveCells = liveBio.differentiatedCells || differentiatedCells;
    const hasMito = liveOrganelles.includes('mitochondrion');
    const hasNucleus = liveOrganelles.includes('nucleus');
    const hasMembrane = liveOrganelles.length > 0 || liveProteins.length > 0;
    const tests = {
      uv: {
        label: 'UV Burst',
        survived: hasNucleus || liveProteins.length >= 2,
        passMsg: '☀️ UV Burst Survived: DNA repair polymerase & folded chaperones prevented strand collapse!',
        failMsg: '⚠️ UV Burst Damage: Assemble Nucleus or fold ≥2 repair proteins to resist UV mutation.',
      },
      osmotic: {
        label: 'Osmotic Shock',
        survived: hasMembrane,
        passMsg: '💧 Osmotic Shock Survived: Phospholipid bilayer & ion channels stabilized turgor pressure!',
        failMsg: '⚠️ Osmotic Lysis: Synthesize proteins/organelles to reinforce membrane ion pumps.',
      },
      anoxic: {
        label: 'Anoxic Stress',
        survived: hasMito || liveCells.length > 0,
        passMsg: '🫁 Anoxic Stress Survived: Mitochondrial reserve & anaerobic glycolysis sustained ATP flux!',
        failMsg: '⚠️ ATP Depletion: Assemble Mitochondrion in Stop 2 to survive low-O₂ stress.',
      },
    };
    const t = tests[stressId];
    if (!t) return;
    setCellStressResult({ id: stressId, survived: t.survived, text: t.survived ? t.passMsg : t.failMsg });
    if (stressId === 'uv' && t.survived) {
      useBioStore.setState((s) => ({
        stressTrial: { ...(s.stressTrial || {}), id: 'uv', uvPassed: true, survived: true },
      }));
    }
    useStore.getState().showMessage(t.survived ? t.passMsg : t.failMsg);
  };
  const [isCompileModalOpen, setIsCompileModalOpen] = useState(false);
  const [showBioTools, setShowBioTools] = useState(false);
  const [isTargetRailOpen, setIsTargetRailOpen] = useState(true);

  const activeSystem =
    TIER_1_ORGAN_SYSTEMS.find((s) => s.id === selectedOrganSystemId) || TIER_1_ORGAN_SYSTEMS[0];
  const activeOrganelle =
    LEVEL_2_ORGANELLES[selectedOrganelleId] || LEVEL_2_ORGANELLES.mitochondrion;
  const activeCell =
    LEVEL_3_CELLS[selectedCellId] || LEVEL_3_CELLS[activeSystem.requiredCells[0]];
  const activeTissue =
    LEVEL_4_TISSUES[selectedTissueId] || LEVEL_4_TISSUES[activeSystem.requiredTissue];

  // Keep selected tissue & cell aligned when user switches Organ System
  useEffect(() => {
    setSelectedCellId(activeSystem.requiredCells[0]);
    setSelectedTissueId(activeSystem.requiredTissue);
  }, [activeSystem.id, activeSystem.requiredCells, activeSystem.requiredTissue]);

  const canSeedLuca =
    !demiurgeSurvivalMode ||
    assembledOrganelles.length > 0 ||
    differentiatedCells.length > 0 ||
    (currentCellDesign?.organelles?.length || 0) > 0;

  const handleSeedLucaToEarth = () => {
    if (!canSeedLuca) {
      useStore
        .getState()
        .showMessage('🔒 Assemble at least 1 Organelle or Living Cell first (Survival Mode)!');
      return;
    }
    const targetPlanet = useStore.getState().targetPlanet;
    const bio = useBioStore.getState();
    const hasUvDefense =
      Boolean(bio.stressTrial?.uvPassed) ||
      assembledOrganelles.includes('nucleus') ||
      foldedProteins.length >= 2;
    if (targetPlanet?.requiresUvStressPass && !hasUvDefense) {
      useStore
        .getState()
        .showMessage(
          `⚠️ ${targetPlanet.name} High-UV Flare Hazard: Pass Stop 3 UV Burst trial or assemble Nucleus / ≥2 repair proteins before seeding!`
        );
      return;
    }
    if ((bio.currentCellDesign?.organelles?.length || 0) === 0) {
      bio.autoAssembleOptimalLuca();
    }
    bio.seedCertifiedOrganismToEarth();
    cosmicAudio.playSynthesisChord();
    useStore
      .getState()
      .showMessage(
        `🌍 LUCA Primordialis seeded into ${targetPlanet?.name || "Earth"}'s Archean Ocean! Open Planetary View to guide evolution.`
      );
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#060a12] p-2.5 gap-2 overflow-hidden select-none">
      {/* 2-COLUMN GLASS BIOREACTOR STUDIO: Collapsible Left Target Rail + Right 12-Col Studio */}
      <div className="flex flex-1 flex-row gap-2 min-h-0 overflow-hidden relative">
        {isTargetRailOpen && (
        <aside
          aria-label="Biology Stage Targets"
          className="w-48 lg:w-52 shrink-0 bg-[#040811] rounded-2xl border border-white/[0.08] p-2 flex flex-col gap-2 min-h-0 relative z-20"
        >
          {/* Top Action Block: Primary LUCA Seed + Compact Bio Tools Popover */}
          <div className="flex flex-col gap-1.5 pb-2 border-b border-white/[0.08] shrink-0 relative">
            <button
              type="button"
              onClick={handleSeedLucaToEarth}
              disabled={!canSeedLuca}
              title={
                canSeedLuca
                  ? "Seed certified LUCA organism into Earth's Archean Ocean (Planetary View)"
                  : 'Assemble at least 1 Organelle or Living Cell first in Survival Mode'
              }
              className={`w-full px-2.5 py-1.5 rounded-xl border font-mono text-[9.5px] font-bold uppercase transition-colors text-center ${
                !canSeedLuca
                  ? 'bg-[#080f1d] border-white/[0.06] text-slate-600 cursor-not-allowed opacity-50'
                  : seededOrganism
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer'
                  : 'bg-teal-500/20 border-teal-400/60 text-teal-200 hover:bg-teal-500/30 cursor-pointer'
              }`}
            >
              {seededOrganism ? '🌍 Earth Seeded ✓' : '🌍 Seed LUCA to Earth'}
            </button>

            <button
              type="button"
              aria-label="Bio Tools"
              aria-expanded={showBioTools}
              onClick={() => setShowBioTools((v) => !v)}
              className={`w-full px-2.5 py-1 rounded-lg border font-mono text-[9.5px] font-bold uppercase cursor-pointer transition-colors flex items-center justify-between ${
                showBioTools
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                  : 'bg-[#080f1d] hover:bg-[#0d1629] border-white/[0.1] text-slate-200 hover:text-cyan-200'
              }`}
            >
              <span>⚙️ Bio Tools</span>
              <span>{showBioTools ? '▴' : '▾'}</span>
            </button>

            {showBioTools && (
              <div
                role="menu"
                aria-label="Bio Tools Menu"
                className="absolute left-0 top-full mt-1 w-56 p-2 rounded-xl bg-[#040811] border border-white/[0.12] shadow-2xl z-40 flex flex-col gap-1.5"
              >
                {activeStage === 'cell' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCellLabMode((m) => (m === 'bioreactor' ? 'petri_dish' : 'bioreactor'));
                      setShowBioTools(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                      cellLabMode === 'petri_dish'
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-[#080f1d] border-white/[0.08] text-emerald-300 hover:border-emerald-400/40'
                    }`}
                  >
                    {cellLabMode === 'petri_dish' ? '🧫 Switch to 3D Bioreactor' : '🔬 Open Darwinian Petri Dish'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsCompileModalOpen(true);
                    setShowBioTools(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/12 hover:bg-cyan-500/20 text-cyan-200 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors"
                >
                  🧬 Seed Compiler
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDemiurgeSurvivalMode(!demiurgeSurvivalMode);
                    setShowBioTools(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg border font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                    demiurgeSurvivalMode
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                      : 'bg-[#080f1d] border-white/[0.08] text-slate-300 hover:border-white/25'
                  }`}
                >
                  {demiurgeSurvivalMode ? '🔒 Survival Mode (Active)' : '🧪 Sandbox Mode (Free)'}
                </button>
              </div>
            )}
          </div>

          {/* Vertical Stage Target List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1 pr-0.5 min-h-0">
            <div className="px-1 text-[8.5px] font-mono font-bold uppercase tracking-wider text-slate-500">
              {activeStage === 'organ'
                ? 'Organ Systems'
                : activeStage === 'molecule'
                ? 'Target Proteins'
                : activeStage === 'organelle'
                ? 'Organelles'
                : activeStage === 'cell'
                ? 'Cell Lineages'
                : 'Tissue Scaffolds'}
            </div>
            {activeStage === 'organ'
              ? ORGAN_CATEGORY_TABS.map((tab) => {
                  const isSelected = activeSystem.id === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedOrganSystemId(tab.id)}
                      className={`w-full px-2.5 py-1.5 rounded-xl border font-mono text-[10px] font-bold flex items-center gap-2 text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_10px_rgba(34,211,238,0.18)]'
                          : 'bg-[#080d18] border-white/[0.07] text-slate-400 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <span className="text-sm shrink-0">{tab.icon}</span>
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })
              : Object.values(
                  activeStage === 'molecule'
                    ? LEVEL_1_MACROMOLECULES
                    : activeStage === 'organelle'
                    ? LEVEL_2_ORGANELLES
                    : activeStage === 'cell'
                    ? LEVEL_3_CELLS
                    : LEVEL_4_TISSUES
                ).map((entry) => {
                  const isSelected =
                    activeStage === 'molecule'
                      ? selectedMoleculeId === entry.id
                      : activeStage === 'organelle'
                      ? activeOrganelle.id === entry.id
                      : activeStage === 'cell'
                      ? activeCell.id === entry.id
                      : activeTissue.id === entry.id;
                  const isDone =
                    activeStage === 'molecule'
                      ? foldedProteins.includes(entry.id)
                      : activeStage === 'organelle'
                      ? assembledOrganelles.includes(entry.id)
                      : activeStage === 'cell'
                      ? differentiatedCells.includes(entry.id)
                      : engineeredTissues.includes(entry.id);
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() =>
                        activeStage === 'molecule'
                          ? setSelectedMoleculeId(entry.id)
                          : activeStage === 'organelle'
                          ? setSelectedOrganelleId(entry.id)
                          : activeStage === 'cell'
                          ? setSelectedCellId(entry.id)
                          : setSelectedTissueId(entry.id)
                      }
                      className={`w-full px-2 py-1.5 rounded-xl border font-mono text-[9.5px] font-bold flex items-center justify-between gap-1.5 text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_10px_rgba(34,211,238,0.18)]'
                          : 'bg-[#080d18] border-white/[0.07] text-slate-400 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Bio3DIcon
                          id={entry.id}
                          color={entry.color}
                          fallback={entry.icon}
                          alt={entry.name}
                          className="w-5 h-5 shrink-0"
                        />
                        <span className="truncate">
                          {entry.name.split(' (')[0].replace(' Tissue', '')}
                        </span>
                      </span>
                      {isDone && <span className="text-emerald-400 font-black shrink-0">✓</span>}
                    </button>
                  );
                })}
          </div>

          {/* Stop 3: Embedded Cell Stress Test Card (zero horizontal bar above bioreactor) */}
          {activeStage === 'cell' && (
            <div
              aria-label="Cell Stress Test"
              className="pt-2 border-t border-cyan-500/20 shrink-0 space-y-1.5 font-mono"
            >
              <div className="text-[8.5px] font-black text-cyan-300 uppercase tracking-wider px-0.5">
                🧪 Cell Stress Trials
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => runCellStressTest('uv')}
                  className="w-full text-left px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[9px] font-bold cursor-pointer"
                >
                  ☀️ UV Burst
                </button>
                <button
                  type="button"
                  onClick={() => runCellStressTest('osmotic')}
                  className="w-full text-left px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-[9px] font-bold cursor-pointer"
                >
                  💧 Osmotic Shock
                </button>
                <button
                  type="button"
                  onClick={() => runCellStressTest('anoxic')}
                  className="w-full text-left px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[9px] font-bold cursor-pointer"
                >
                  🫁 Anoxic Stress
                </button>
              </div>
              {cellStressResult && (
                <div
                  title={cellStressResult.text}
                  className={`px-2 py-1 rounded-lg border text-[8.5px] font-bold leading-snug line-clamp-3 ${
                    cellStressResult.survived
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {cellStressResult.text}
                </div>
              )}
            </div>
          )}
        </aside>
        )}

        {/* Collapsible Target Rail Edge Toggle */}
        <button
          type="button"
          aria-label="Toggle Biology Target Rail"
          aria-expanded={isTargetRailOpen}
          onClick={() => setIsTargetRailOpen((v) => !v)}
          title={isTargetRailOpen ? 'Collapse Stage Target Rail for Full-Width Bioreactor' : 'Expand Stage Target Rail'}
          className="shrink-0 self-center h-14 px-1 rounded-lg bg-[#091224] hover:bg-cyan-500/20 border border-white/[0.1] hover:border-cyan-400/50 text-cyan-300 font-mono text-[10px] font-black cursor-pointer transition-colors"
        >
          {isTargetRailOpen ? '◀' : '▶'}
        </button>

        {/* UNIFIED 12-COL BIOREACTOR WORKSPACE FOR ALL 5 STOPS */}
        <div className="flex-1 grid grid-cols-12 gap-2.5 min-h-0 min-w-0">
        <Suspense
          fallback={
            <div className="col-span-12 flex items-center justify-center text-cyan-300 font-mono text-xs">
              Loading Bioreactor Studio...
            </div>
          }
        >
        {activeStage === 'organ' ? (
          activeSystem.id === 'skeletal_system' ? (
            <BoneOssificationStudio
              demiurgeSurvivalMode={demiurgeSurvivalMode}
              onOpenAnatomy={onOpenAnatomy}
            />
          ) : (
            <OrganIncubatorChamber
              systemId={activeSystem.id}
              demiurgeSurvivalMode={demiurgeSurvivalMode}
              onOpenAnatomy={onOpenAnatomy}
            />
          )
        ) : activeStage === 'molecule' ? (
          <ProteinSynthesisStudio
            molecule={LEVEL_1_MACROMOLECULES[selectedMoleculeId] || LEVEL_1_MACROMOLECULES.hemoglobin}
            isBuilt={foldedProteins.includes(selectedMoleculeId)}
            demiurgeSurvivalMode={demiurgeSurvivalMode}
            onComplete={(molId, geneId) => {
              if (geneId) transcribeAndTranslateGene(geneId);
              foldTopDownProtein(molId);
              cosmicAudio.playSynthesisChord();
              useStore
                .getState()
                .showMessage(
                  `🧬 Folded ${LEVEL_1_MACROMOLECULES[molId]?.name || molId}! Now available in Stop 2 (Organelles).`
                );
            }}
            onNextStage={() => setActiveStage('organelle')}
          />
        ) : activeStage === 'organelle' ? (
          <StageBioreactorStudio
            mode="organelle"
            item={activeOrganelle}
            isBuilt={assembledOrganelles.includes(activeOrganelle.id)}
            demiurgeSurvivalMode={demiurgeSurvivalMode}
            foldedProteins={foldedProteins}
            assembledOrganelles={assembledOrganelles}
            differentiatedCells={differentiatedCells}
            onComplete={(orgId) => {
              assembleCompleteOrganelle(orgId);
              cosmicAudio.playSynthesisChord();
              useStore
                .getState()
                .showMessage(`⚡ Assembled ${activeOrganelle.name}! Now available in Stop 3 (Living Cell).`);
            }}
            onNextStage={() => setActiveStage('cell')}
            nextStageLabel="🧫 Cells →"
          />
        ) : activeStage === 'cell' ? (
          cellLabMode === 'petri_dish' ? (
            <DarwinianPetriDish />
          ) : (
          <StageBioreactorStudio
            mode="cell"
            item={activeCell}
            isBuilt={differentiatedCells.includes(activeCell.id)}
            demiurgeSurvivalMode={demiurgeSurvivalMode}
            foldedProteins={foldedProteins}
            assembledOrganelles={assembledOrganelles}
            differentiatedCells={differentiatedCells}
            onComplete={(cellId) => {
              differentiateCellLineage(cellId);
              cosmicAudio.playSynthesisChord();
              useStore
                .getState()
                .showMessage(`🧫 Differentiated ${activeCell.name}! Now available in Stop 4 (Tissues).`);
            }}
            onNextStage={() => setActiveStage('tissue')}
            nextStageLabel="🧶 Tissues →"
          />
          )
        ) : (
          <StageBioreactorStudio
            mode="tissue"
            item={activeTissue}
            isBuilt={engineeredTissues.includes(activeTissue.id)}
            demiurgeSurvivalMode={demiurgeSurvivalMode}
            foldedProteins={foldedProteins}
            assembledOrganelles={assembledOrganelles}
            differentiatedCells={differentiatedCells}
            onComplete={(tissueId) => {
              bioprintTissueScaffold(tissueId);
              cosmicAudio.playSynthesisChord();
              useStore
                .getState()
                .showMessage(`🧶 Bioprinted ${activeTissue.name}! Now available in Stop 5 (Organs).`);
            }}
            onNextStage={() => setActiveStage('organ')}
            nextStageLabel="🫀 Organs →"
          />
        )}
        </Suspense>
        </div>
      </div>

      {isCompileModalOpen && (
        <Suspense fallback={null}>
          <GenomicCompileModal
            isOpen={isCompileModalOpen}
            onClose={() => setIsCompileModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default TopDownOrganogenesisLab;
