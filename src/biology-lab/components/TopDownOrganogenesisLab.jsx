import React, { useEffect, useState } from 'react';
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
import OrganIncubatorChamber from './assembly/OrganIncubatorChamber';
import BoneOssificationStudio from './assembly/BoneOssificationStudio';
import StageBioreactorStudio from './assembly/StageBioreactorStudio';
import Bio3DIcon from './assembly/Bio3DIcon';
import ProteinSynthesisStudio from './assembly/ProteinSynthesisStudio';
import DarwinianPetriDish from './assembly/DarwinianPetriDish';
import GenomicCompileModal from '../../anatomy-lab/components/GenomicCompileModal';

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
    const hasMito = assembledOrganelles.includes('mitochondrion');
    const hasNucleus = assembledOrganelles.includes('nucleus');
    const hasMembrane = assembledOrganelles.length > 0 || foldedProteins.length > 0;
    const tests = {
      uv: {
        label: 'UV Burst',
        survived: hasNucleus || foldedProteins.length >= 2,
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
        survived: hasMito || differentiatedCells.length > 0,
        passMsg: '🫁 Anoxic Stress Survived: Mitochondrial reserve & anaerobic glycolysis sustained ATP flux!',
        failMsg: '⚠️ ATP Depletion: Assemble Mitochondrion in Stop 2 to survive low-O₂ stress.',
      },
    };
    const t = tests[stressId];
    if (!t) return;
    setCellStressResult({ id: stressId, survived: t.survived, text: t.survived ? t.passMsg : t.failMsg });
    useStore.getState().showMessage(t.survived ? t.passMsg : t.failMsg);
  };
  const [isCompileModalOpen, setIsCompileModalOpen] = useState(false);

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
    const bio = useBioStore.getState();
    if ((bio.currentCellDesign?.organelles?.length || 0) === 0) {
      bio.autoAssembleOptimalLuca();
    }
    bio.seedCertifiedOrganismToEarth();
    cosmicAudio.playSynthesisChord();
    useStore
      .getState()
      .showMessage("🌍 LUCA Primordialis seeded into Earth's Archean Ocean! Open Planetary View to guide evolution.");
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#060a12] p-3 gap-2.5 overflow-hidden select-none">
      {/* UNIFIED TOP BAR: Target Tabs + Survival/Sandbox Toggle + Seed LUCA to Earth */}
      <div className="bg-[#0b1220] rounded-2xl px-3 py-2 border border-white/10 shrink-0 flex items-center justify-between gap-2 overflow-x-auto">
        {activeStage === 'organ' ? (
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {ORGAN_CATEGORY_TABS.map((tab) => {
              const isSelected = activeSystem.id === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedOrganSystemId(tab.id)}
                  className={`px-3 py-1.5 rounded-xl border font-mono text-[10px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-[#080d18] border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {Object.values(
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
                  onClick={() =>
                    activeStage === 'molecule'
                      ? setSelectedMoleculeId(entry.id)
                      : activeStage === 'organelle'
                      ? setSelectedOrganelleId(entry.id)
                      : activeStage === 'cell'
                      ? setSelectedCellId(entry.id)
                      : setSelectedTissueId(entry.id)
                  }
                  className={`px-2.5 py-1 rounded-xl border font-mono text-[9.5px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-[#080d18] border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  <Bio3DIcon
                    id={entry.id}
                    color={entry.color}
                    fallback={entry.icon}
                    alt={entry.name}
                    className="w-5 h-5"
                  />
                  <span>{entry.name.split(' (')[0].replace(' Tissue', '')}</span>
                  {isDone && <span className="text-emerald-400 font-black">✓</span>}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {activeStage === 'cell' && (
            <button
              type="button"
              onClick={() =>
                setCellLabMode((m) => (m === 'bioreactor' ? 'petri_dish' : 'bioreactor'))
              }
              title="Toggle between 3D Cell Bioreactor and Live 2D Darwinian Microbial Petri Dish"
              className={`px-2.5 py-1 rounded-xl border font-mono text-[9px] font-bold uppercase shrink-0 cursor-pointer transition-all ${
                cellLabMode === 'petri_dish'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#080d18] border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
              }`}
            >
              {cellLabMode === 'petri_dish' ? '🧫 3D Cell Bioreactor' : '🔬 Darwinian Petri Dish'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsCompileModalOpen(true)}
            title="Compile 3D Anatomy + Bio Assembly into a Certified LUCA Seed"
            className="px-2.5 py-1 rounded-xl border border-cyan-400/60 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-mono text-[9px] font-bold uppercase shrink-0 cursor-pointer transition-all"
          >
            🧬 Seed Compiler
          </button>

          <button
            type="button"
            onClick={handleSeedLucaToEarth}
            disabled={!canSeedLuca}
            title={
              canSeedLuca
                ? "Seed certified LUCA organism into Earth's Archean Ocean (Planetary View)"
                : 'Assemble at least 1 Organelle or Living Cell first in Survival Mode'
            }
            className={`px-2.5 py-1 rounded-xl border font-mono text-[9px] font-bold uppercase shrink-0 transition-all ${
              !canSeedLuca
                ? 'bg-[#080d18] border-white/5 text-slate-600 cursor-not-allowed opacity-50'
                : seededOrganism
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer'
                : 'bg-teal-500/20 border-teal-400 text-teal-200 hover:bg-teal-500/30 cursor-pointer'
            }`}
          >
            {seededOrganism ? '🌍 Earth Seeded ✓' : '🌍 Seed LUCA to Earth'}
          </button>

          <button
            type="button"
            onClick={() => setDemiurgeSurvivalMode(!demiurgeSurvivalMode)}
            title={
              demiurgeSurvivalMode
                ? 'Survival Mode: enforces Physics/Chemistry Universal Ledger & prior-stop prerequisites'
                : 'Sandbox Mode: free experimentation without stock gating'
            }
            className={`px-2.5 py-1 rounded-xl border font-mono text-[9px] font-bold uppercase shrink-0 cursor-pointer ${
              demiurgeSurvivalMode
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-[#080d18] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {demiurgeSurvivalMode ? '🔒 Survival' : '🧪 Sandbox'}
          </button>
        </div>
      </div>

      {/* Stop 3: Interactive Cell Stress Test Strip */}
      {activeStage === 'cell' && (
        <div
          aria-label="Cell Stress Test"
          className="bg-[#091020] rounded-xl px-3 py-1.5 border border-cyan-500/25 shrink-0 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-cyan-300 font-bold uppercase">🧪 Cell Stress Test:</span>
            <button
              type="button"
              onClick={() => runCellStressTest('uv')}
              className="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold cursor-pointer"
            >
              ☀️ UV Burst
            </button>
            <button
              type="button"
              onClick={() => runCellStressTest('osmotic')}
              className="px-2 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-bold cursor-pointer"
            >
              💧 Osmotic Shock
            </button>
            <button
              type="button"
              onClick={() => runCellStressTest('anoxic')}
              className="px-2 py-0.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 font-bold cursor-pointer"
            >
              🫁 Anoxic Stress
            </button>
          </div>
          {cellStressResult && (
            <span
              className={`px-2 py-0.5 rounded-lg border font-bold truncate max-w-md ${
                cellStressResult.survived
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
              }`}
            >
              {cellStressResult.text}
            </span>
          )}
        </div>
      )}

      {/* UNIFIED 12-COL BIOREACTOR WORKSPACE FOR ALL 5 STOPS */}
      <div className="flex-1 grid grid-cols-12 gap-3 min-h-0">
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
      </div>

      <GenomicCompileModal
        isOpen={isCompileModalOpen}
        onClose={() => setIsCompileModalOpen(false)}
      />
    </div>
  );
};

export default TopDownOrganogenesisLab;
