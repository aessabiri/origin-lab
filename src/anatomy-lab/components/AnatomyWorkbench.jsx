import React, { useEffect, useMemo, useState } from 'react';
import {
  useAnatomyStore,
  BIO_TISSUE_RECIPES,
  CLINICAL_PATHOLOGIES,
  computeSystemicHomeostasis
} from '../store.js';
import { useBioStore } from '../../biology-lab/store.js';
import { useStore } from '../../store.js';
import { useCosmicClockStore } from '../../store/cosmicClockStore.js';
import { useInventory } from '../../store/inventory.js';
import { ALL_206_BONES, BONE_SUBGROUPS, TOTAL_BONE_COUNT } from '../data/humanSkeletalDatabase.js';
import {
  SKELETAL_SUB_ASSEMBLIES,
  GRAVITY_PRESETS,
  computeGravitationalBoneStress,
} from '../data/skeletalSubAssemblies.js';
import { compileAnatomyToGenome } from '../utils/blueprintCompiler.js';
import { cosmicAudio } from '../../utils/cosmicAudioBus.js';
import GenomicCompileModal from './GenomicCompileModal.jsx';

const LAYERS = [
  { id: 'skeleton', label: 'Skeleton', icon: '🦴', count: '206 Bones' },
  { id: 'ligaments', label: 'Ligaments', icon: '🧬', count: '349 Joints & Discs' },
  { id: 'muscles', label: 'Muscles', icon: '💪', count: 'Myofascial Slings' },
  { id: 'organs', label: 'Organs', icon: '🫁', count: '276 Visceral & Lymph' },
  { id: 'circulation', label: 'Vascular', icon: '🫀', count: '676 Heart & Vessels' },
  { id: 'nerves', label: 'Neural', icon: '🧠', count: '580 Brain & Nerves' },
];

const ACTIVITY_PRESETS = [
  { id: 'rest', icon: '🧘', label: 'Rest', sub: '72 BPM' },
  { id: 'sprint', icon: '🏃', label: 'Sprint', sub: '168 BPM' },
  { id: 'hypoxia', icon: '🏔️', label: 'Hypoxia', sub: '82% SpO₂' },
  { id: 'hypergravity', icon: '🪐', label: '2.2G Load', sub: '132 BPM' },
];

const AnatomyWorkbench = () => {
  const assembledBones = useAnatomyStore(state => state.assembledBones);
  const assembleBone = useAnatomyStore(state => state.assembleBone);
  const assembleSubAssembly = useAnatomyStore(state => state.assembleSubAssembly);
  const assembleAllBones = useAnatomyStore(state => state.assembleAllBones);
  const resetSkeleton = useAnatomyStore(state => state.resetSkeleton);
  const selectedBoneId = useAnatomyStore(state => state.selectedBoneId);
  const setSelectedBoneId = useAnatomyStore(state => state.setSelectedBoneId);
  const setSelectedStructure = useAnatomyStore(state => state.setSelectedStructure);
  const layerVisibility = useAnatomyStore(state => state.layerVisibility);
  const toggleLayer = useAnatomyStore(state => state.toggleLayer);
  const vitalSigns = useAnatomyStore(state => state.vitalSigns);
  const postureParams = useAnatomyStore(state => state.postureParams);
  const bioprintedTissues = useAnatomyStore(state => state.bioprintedTissues) || {};
  const fabricatedOrgans = useAnatomyStore(state => state.fabricatedOrgans) || {};
  const synthesizeBioTissue = useAnatomyStore(state => state.synthesizeBioTissue);
  const selectedStructure = useAnatomyStore(state => state.selectedStructure);
  const xrayMeshKeys = useAnatomyStore(state => state.xrayMeshKeys) || [];
  const peeledMeshKeys = useAnatomyStore(state => state.peeledMeshKeys) || [];
  const toggleXRayStructure = useAnatomyStore(state => state.toggleXRayStructure);
  const peelStructure = useAnatomyStore(state => state.peelStructure);
  const restoreAllPeeled = useAnatomyStore(state => state.restoreAllPeeled);
  const activePathology = useAnatomyStore(state => state.activePathology);
  const triggerPathology = useAnatomyStore(state => state.triggerPathology);
  const applyRegenerativeRepair = useAnatomyStore(state => state.applyRegenerativeRepair);
  const focusedClinicalOrgan = useAnatomyStore(state => state.focusedClinicalOrgan);
  const setFocusedClinicalOrgan = useAnatomyStore(state => state.setFocusedClinicalOrgan);
  const testGravityG = useAnatomyStore(state => state.testGravityG) ?? 1.0;
  const setTestGravityG = useAnatomyStore(state => state.setTestGravityG);
  const physiologyPreset = useAnatomyStore(state => state.physiologyPreset) || 'rest';
  const setPhysiologyActivityPreset = useAnatomyStore(state => state.setPhysiologyActivityPreset);

  const proteinPurityScores = useBioStore(state => state.proteinPurityScores);
  const boneMineralDensityScore = useBioStore(state => state.boneMineralDensityScore) ?? 100;
  const collagenPurity = useBioStore(state => state.proteinPurityScores?.collagen_i) ?? 100;
  const targetPlanet = useStore(state => state.targetPlanet);
  const isSandboxMode = useStore(state => state.isSandboxMode);
  const setIsBirthModalOpen = useStore(state => state.setIsBirthModalOpen);
  const setCompiledGenome = useCosmicClockStore(state => state.setCompiledGenome);

  const [workbenchTab, setWorkbenchTab] = useState('build'); // 'build' | 'dissect' | 'physiology'
  const [viewMode, setViewMode] = useState('subassemblies'); // 'subassemblies' | 'bones'
  const [activeSubgroup, setActiveSubgroup] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCompileModalOpen, setIsCompileModalOpen] = useState(false);
  const [showAdvancedPhysiology, setShowAdvancedPhysiology] = useState(false);
  const [ecgAudioEnabled, setEcgAudioEnabled] = useState(false);

  useEffect(() => {
    if (!ecgAudioEnabled || workbenchTab !== 'physiology') return;
    const bpm = Math.max(40, Math.min(200, Number(vitalSigns?.heartRate) || 72));
    cosmicAudio.playCardiacPulse(bpm);
    const intervalMs = Math.round(60000 / bpm);
    const id = setInterval(() => {
      cosmicAudio.playCardiacPulse(bpm);
    }, intervalMs);
    return () => clearInterval(id);
  }, [ecgAudioEnabled, workbenchTab, vitalSigns?.heartRate]);

  const systemicHomeostasis = useMemo(
    () =>
      computeSystemicHomeostasis({
        bioprintedTissues,
        assembledBones,
        activePathology,
        proteinPurityScores,
        boneMineralDensityScore,
        targetPlanet
      }),
    [bioprintedTissues, assembledBones, activePathology, proteinPurityScores, boneMineralDensityScore, targetPlanet]
  );

  const gravityStress = useMemo(
    () =>
      computeGravitationalBoneStress({
        gravityG: testGravityG,
        assembledBones,
        boneMineralDensityScore,
        collagenPurity,
      }),
    [testGravityG, assembledBones, boneMineralDensityScore, collagenPurity]
  );

  const selectedBone = useMemo(() => {
    return ALL_206_BONES.find(b => b.id === selectedBoneId) || ALL_206_BONES[0];
  }, [selectedBoneId]);

  const filteredBones = useMemo(() => {
    return ALL_206_BONES.filter((bone) => {
      const matchesSearch =
        bone.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bone.latinName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (bone.landmarks && bone.landmarks.toLowerCase().includes(searchQuery.toLowerCase()));
      if (!matchesSearch) return false;
      if (activeSubgroup === 'all') return true;
      return bone.subgroup === activeSubgroup;
    });
  }, [searchQuery, activeSubgroup]);

  const completionPercent = Math.round((assembledBones.length / TOTAL_BONE_COUNT) * 100);
  const nextIncompleteUnitId = useMemo(() => {
    const nextUnit = SKELETAL_SUB_ASSEMBLIES.find((unit) =>
      unit.boneIds.some((id) => !assembledBones.includes(id))
    );
    return nextUnit?.id || null;
  }, [assembledBones]);

  const handleCompileGenome = () => {
    const blueprint = compileAnatomyToGenome(assembledBones, postureParams, {});
    setCompiledGenome(blueprint);
    const inv = useInventory.getState();
    inv.addResource('compounds', 'dna', 5);
    inv.addResource('compounds', 'rna', 5);
    useStore.getState().showMessage(
      `🧬 Demiurge Blueprint Compiled: ${blueprint.morphotypeClass} (${blueprint.integrityScore}% Integrity | ${blueprint.codonSignature})`
    );
    setIsCompileModalOpen(true);
  };

  return (
    <aside aria-label="Anatomical Workbench" className="w-72 lg:w-80 xl:w-[344px] 2xl:w-96 max-w-[85vw] h-full bg-[#070c18]/95 backdrop-blur-2xl border-l border-cyan-500/20 flex flex-col shadow-2xl z-20 select-none overflow-hidden">
      {/* 1. TOP DOCK HEADER & PROGRESS */}
      <div className="p-3.5 border-b border-cyan-500/20 bg-[#050914]/80 shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span className="text-lg">🦴</span>
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-cyan-200">Osteogenesis Matrix</h2>
              <span className="text-[9px] font-mono text-slate-400">
                {assembledBones.length} / {TOTAL_BONE_COUNT} Bones ({completionPercent}%)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {isSandboxMode && (
              <button
                type="button"
                onClick={assembleAllBones}
                className="py-1 px-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 rounded-lg text-[9px] font-mono font-bold uppercase cursor-pointer"
                title="Sandbox Shortcut: Assemble all 206 bones immediately"
              >
                ⚡ All
              </button>
            )}
            <button
              type="button"
              onClick={resetSkeleton}
              className="py-1 px-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-lg text-[9px] font-mono font-bold uppercase cursor-pointer"
              title="Reset Assembly"
            >
              ↺
            </button>
          </div>
        </div>

        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-all duration-300 shadow-[0_0_10px_#22d3ee]"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* 2. 3-MODE WORKBENCH TABS (Build | Dissect | Physiology) */}
      <div className="grid grid-cols-3 gap-1 p-1.5 border-b border-slate-800 bg-[#050914] shrink-0">
        {[
          { id: 'build', label: '🦴 Build' },
          { id: 'dissect', label: '🔬 Dissect' },
          { id: 'physiology', label: '⚡ Physiology' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setWorkbenchTab(tab.id)}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              workbenchTab === tab.id
                ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 shadow-sm'
                : 'bg-[#090f1d] border border-white/5 text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. ACTIVE TAB WORKSPACE */}
      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col min-h-0">
        {/* TAB 1: BUILD (Organs Drag-and-Snap + 8 Sub-Assemblies / 206 Bones) */}
        {workbenchTab === 'build' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-3 py-2 border-b border-slate-800 bg-[#040812] space-y-1.5 shrink-0">
              <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-wider text-teal-400 font-bold">
                <span>🧬 Bio-Organ Drag &amp; Snap Tray</span>
                <span className="text-slate-400">Drag onto 3D Body</span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[
                  { id: 'osteoid', label: 'Skeleton', icon: '🦴', hint: 'Drag to Body Frame' },
                  { id: 'myofibril', label: 'Muscles', icon: '💪', hint: 'Drag to Body Frame' },
                  { id: 'visceral', label: 'Organs', icon: '🫁', hint: 'Drag to Thorax/Abdomen' },
                  { id: 'endothelial', label: 'Heart', icon: '🫀', hint: 'Drag to Thorax' },
                  { id: 'neural', label: 'Brain', icon: '🧠', hint: 'Drag to Cranium' },
                ].map((t) => {
                  const snapped = !!bioprintedTissues[t.id];
                  const readyToDrag = !!fabricatedOrgans[t.id] && !snapped;
                  const recipe = BIO_TISSUE_RECIPES[t.id];
                  return (
                    <div
                      key={t.id}
                      draggable={!snapped}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/json', JSON.stringify({ kind: 'organ', id: t.id }));
                      }}
                      onClick={() => !snapped && synthesizeBioTissue && synthesizeBioTissue(t.id)}
                      title={
                        snapped
                          ? `${t.label}: Snapped into Anatomy`
                          : readyToDrag
                          ? `${t.label} ready! Tap to snap or ${t.hint}`
                          : `${recipe?.name || t.label} — Tap or drag onto 3D body`
                      }
                      className={`py-1.5 px-1 rounded-lg text-[8px] font-mono font-bold border transition-all flex flex-col items-center justify-center gap-0.5 select-none ${
                        snapped
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 cursor-default'
                          : readyToDrag
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100 cursor-pointer active:scale-95 animate-pulse'
                          : 'border-teal-500/25 bg-teal-500/10 text-teal-300 hover:bg-teal-500/25 cursor-pointer'
                      }`}
                    >
                      <span>{t.icon}</span>
                      <span>{t.label}</span>
                      <span className="text-[6.5px] opacity-75">
                        {snapped ? '✓' : readyToDrag ? 'TAP / DRAG' : 'READY'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-2.5 border-b border-slate-800 bg-[#050914] space-y-2 shrink-0">
              <div className="grid grid-cols-2 gap-1 bg-[#090f1e] p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode('subassemblies')}
                  className={`py-1 px-2 rounded-lg text-[9.5px] font-mono font-bold transition-all cursor-pointer ${
                    viewMode === 'subassemblies'
                      ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🧩 8 Sub-Assemblies
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('bones')}
                  className={`py-1 px-2 rounded-lg text-[9.5px] font-mono font-bold transition-all cursor-pointer ${
                    viewMode === 'bones'
                      ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🦴 206 Bones
                </button>
              </div>

              {viewMode === 'bones' && (
                <>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 206 bones (e.g. Femur, Atlas, Rib)..."
                    className="w-full bg-[#0a1020] border border-slate-800 focus:border-cyan-500/50 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
                  />
                  <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar text-[9px]">
                    <button
                      type="button"
                      onClick={() => setActiveSubgroup('all')}
                      className={`px-2 py-0.5 rounded-lg font-bold shrink-0 border cursor-pointer ${
                        activeSubgroup === 'all'
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      All (206)
                    </button>
                    {Object.values(BONE_SUBGROUPS).map((group) => (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setActiveSubgroup(group.id)}
                        className={`px-2 py-0.5 rounded-lg font-bold shrink-0 border cursor-pointer ${
                          activeSubgroup === group.id
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                            : 'border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {group.name.split(' ')[0]} ({group.count})
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 custom-scrollbar">
              {viewMode === 'subassemblies' ? (
                SKELETAL_SUB_ASSEMBLIES.map((unit) => {
                  const assembledCount = unit.boneIds.filter((id) => assembledBones.includes(id)).length;
                  const isComplete = assembledCount >= unit.count;
                  const isNextUnit = !isComplete && unit.id === nextIncompleteUnitId;
                  return (
                    <div
                      key={unit.id}
                      onClick={() => unit.boneIds[0] && setSelectedBoneId(unit.boneIds[0])}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isComplete
                          ? 'border-emerald-500/30 bg-emerald-950/12'
                          : isNextUnit
                          ? 'border-cyan-400/60 bg-cyan-950/20 shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                          : 'border-white/[0.08] bg-[#060c18] hover:border-cyan-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">{unit.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-100 truncate">{unit.shortName}</div>
                            <div className="text-[9px] font-mono text-cyan-300">
                              {assembledCount} / {unit.count} bones {unit.isWeightBearing ? '• Load-Bearing' : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isComplete}
                          onClick={(e) => {
                            e.stopPropagation();
                            assembleSubAssembly(unit.id);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase border shrink-0 transition-all ${
                            isComplete
                              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300 cursor-default'
                              : isNextUnit
                              ? 'border-cyan-400/80 bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-100 cursor-pointer active:scale-95'
                              : 'border-white/10 bg-[#0a1224] hover:border-cyan-400/50 hover:text-cyan-200 text-slate-300 cursor-pointer active:scale-95'
                          }`}
                        >
                          {isComplete ? '✓ Complete' : isNextUnit ? '⚡ Snap Next' : '+ Snap'}
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-400 leading-snug">{unit.biomechanicalRole}</p>
                    </div>
                  );
                })
              ) : (
                filteredBones.map((bone) => {
                  const isPlaced = assembledBones.includes(bone.id);
                  const isSelected = selectedBoneId === bone.id;
                  return (
                    <div
                      key={bone.id}
                      onClick={() => {
                        setSelectedStructure?.(null);
                        setSelectedBoneId(bone.id);
                      }}
                      className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/15'
                          : isPlaced
                          ? 'border-slate-800 bg-[#090f1e]/60 hover:border-slate-700'
                          : 'border-cyan-500/20 bg-[#060c18] hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${isPlaced ? 'bg-emerald-400' : 'bg-cyan-400/50'}`} />
                        <div className="truncate">
                          <div className="font-bold text-slate-200 truncate">{bone.name}</div>
                          <div className="text-[9px] text-slate-500 italic truncate font-serif">{bone.latinName}</div>
                        </div>
                      </div>
                      {!isPlaced && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            assembleBone(bone.id);
                          }}
                          className="px-2 py-1 bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-400/50 text-cyan-200 rounded-lg text-[9px] font-bold shrink-0 cursor-pointer"
                        >
                          Snap
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DISSECT (6 Layer Toggles + HuBMAP Organ Focus + X-Ray / Peel Inspector) */}
        {workbenchTab === 'dissect' && (
          <div className="p-3 space-y-3">
            <div className="space-y-1.5">
              <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                Anatomical System Layers (On-Demand Streaming)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LAYERS.map((layer) => {
                  const isVisible = layerVisibility[layer.id];
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => toggleLayer(layer.id)}
                      className={`py-2 px-1.5 rounded-xl text-center transition-all flex flex-col items-center gap-0.5 border cursor-pointer ${
                        isVisible
                          ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800/80 bg-slate-900/40 text-slate-500 hover:text-slate-300'
                      }`}
                      title={`Toggle ${layer.label} Layer (${layer.count})`}
                    >
                      <span className="text-sm">{layer.icon}</span>
                      <span className="text-[9px] font-bold uppercase">{layer.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                <span>🔬 HuBMAP Organ Focus</span>
                <span className="text-slate-500">CC-BY 4.0</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: null, label: 'Full Body', icon: '🧍' },
                  { id: 'heart', label: 'Heart', icon: '🫀' },
                  { id: 'lungs', label: 'Lungs', icon: '🫁' },
                  { id: 'liver', label: 'Liver', icon: '🟤' },
                  { id: 'kidneys', label: 'Kidneys', icon: '🫘' },
                  { id: 'brain', label: 'Brain', icon: '🧠' },
                ].map((opt) => {
                  const active = focusedClinicalOrgan === opt.id;
                  return (
                    <button
                      key={opt.id || 'body'}
                      type="button"
                      onClick={() => setFocusedClinicalOrgan(opt.id)}
                      className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 border cursor-pointer transition-all text-[9.5px] font-mono font-bold ${
                        active
                          ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {(selectedStructure || selectedBone) && (
              <div className="p-3 rounded-2xl border border-cyan-500/20 bg-[#080e1e]/90 space-y-2">
                <div className="min-w-0">
                  <span className="text-[8px] font-bold uppercase tracking-widest text-cyan-400 block truncate">
                    {selectedStructure && !selectedStructure.boneId
                      ? `${selectedStructure.system} • ${selectedStructure.layer}`
                      : `${selectedBone.region} • ${selectedBone.subgroup}`}
                  </span>
                  <h3 className="text-xs font-black text-white truncate">
                    {selectedStructure && !selectedStructure.boneId ? selectedStructure.name : selectedBone.name}
                  </h3>
                  <span className="text-[10px] italic text-cyan-200/80 font-serif block truncate">
                    {selectedStructure && !selectedStructure.boneId ? selectedStructure.latinName : selectedBone.latinName}
                  </span>
                </div>

                {(!selectedStructure || selectedStructure.boneId) && (
                  <div className="text-[9px] space-y-1 text-slate-300 font-mono">
                    <div><strong className="text-slate-400">Landmarks:</strong> {selectedBone.landmarks}</div>
                    <div><strong className="text-slate-400">Ossification:</strong> <span className="capitalize text-amber-300">{selectedBone.ossification}</span></div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                  {(() => {
                    const activeKey = selectedStructure?.meshKey || selectedBone?.id;
                    const isXRay = xrayMeshKeys.includes(activeKey);
                    const totalModified = xrayMeshKeys.length + peeledMeshKeys.length;
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => activeKey && toggleXRayStructure(activeKey)}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border cursor-pointer ${
                            isXRay
                              ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                              : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/40'
                          }`}
                        >
                          🔍 {isXRay ? 'X-Ray On' : 'X-Ray 20%'}
                        </button>
                        <button
                          type="button"
                          onClick={() => activeKey && peelStructure(activeKey)}
                          className="flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                        >
                          🔪 Peel / Hide
                        </button>
                        {totalModified > 0 && (
                          <button
                            type="button"
                            onClick={restoreAllPeeled}
                            className="py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-pointer"
                          >
                            ↺ ({totalModified})
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PHYSIOLOGY (Activity Stress Presets, Multi-Gravity Load, Pathologies & Compile DNA Seed) */}
        {workbenchTab === 'physiology' && (
          <div className="p-3 space-y-3 font-mono">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                  ⚡ Live Activity Stress Presets
                </div>
                <button
                  type="button"
                  aria-pressed={ecgAudioEnabled}
                  aria-label="Toggle Cardiac Pulse Audio"
                  onClick={() => setEcgAudioEnabled((v) => !v)}
                  className={`px-2 py-0.5 rounded-md border text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
                    ecgAudioEnabled
                      ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                      : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
                  }`}
                >
                  {ecgAudioEnabled ? '🔊 Pulse ON' : '🔇 Pulse Audio'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ACTIVITY_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPhysiologyActivityPreset(p.id)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      physiologyPreset === p.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-[#090f1e] border-slate-800 text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="text-[10px] font-bold">{p.icon} {p.label}</div>
                    <div className="text-[8.5px] text-slate-400">{p.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Progressive Disclosure: Gravity Load & Clinical Pathophysiology */}
            <div className="pt-2 border-t border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-expanded={showAdvancedPhysiology}
                  onClick={() => setShowAdvancedPhysiology((v) => !v)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#080f1d] hover:bg-[#0d1629] border border-white/[0.08] hover:border-cyan-400/40 text-left text-[9.5px] font-bold uppercase tracking-wider text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>⚙️ Advanced Biomechanics &amp; Pathology</span>
                  <span className="text-cyan-300">{showAdvancedPhysiology ? '▴' : '▾'}</span>
                </button>
                {activePathology && (
                  <button
                    type="button"
                    onClick={applyRegenerativeRepair}
                    className="px-2 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[9px] uppercase cursor-pointer shrink-0"
                  >
                    🧬 Repair
                  </button>
                )}
              </div>

              {showAdvancedPhysiology && (
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[9px] font-bold uppercase text-amber-300">
                      <span>🪐 Gravity Skeletal Load</span>
                      <span>{testGravityG.toFixed(2)}G / {gravityStress.skeletalLoadCapacityG.toFixed(2)}G</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {GRAVITY_PRESETS.map((preset) => {
                        const active = Math.abs(testGravityG - preset.gravityG) < 0.05;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setTestGravityG(preset.gravityG)}
                            title={preset.note}
                            className={`py-1.5 px-1 rounded-lg text-[8.5px] font-bold border cursor-pointer ${
                              active
                                ? preset.gravityG > gravityStress.skeletalLoadCapacityG
                                  ? 'bg-rose-500/30 border-rose-400 text-rose-200'
                                  : 'bg-amber-500/25 border-amber-400 text-amber-200'
                                : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[9px] text-slate-400">
                      <span>🏥 Clinical Pathophysiology:</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.values(CLINICAL_PATHOLOGIES).map((p) => {
                        const isSelected = activePathology === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => triggerPathology(p.id)}
                            title={`${p.label}: ${p.description}`}
                            className={`py-1.5 px-2 rounded-lg text-[9px] font-bold truncate border cursor-pointer text-left ${
                              isSelected
                                ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                                : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
                            }`}
                          >
                            {p.icon} {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCompileGenome}
              className="w-full py-2 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider border bg-gradient-to-r from-emerald-500/25 to-teal-500/25 border-emerald-400/50 text-emerald-200 hover:from-emerald-500/40 hover:to-teal-500/40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>🧬</span>
              <span>Compile DNA Seed</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. PINNED VITALS SUMMARY STRIP (Always visible across all 3 tabs) */}
      <div className="p-3 border-t border-cyan-500/20 bg-[#050914] text-[10px] font-mono space-y-2 shrink-0">
        <div className="flex items-center justify-between text-slate-400">
          <span>Systemic Homeostasis:</span>
          <span
            className={`font-bold ${
              activePathology
                ? 'text-rose-400'
                : systemicHomeostasis.homeostasisScore >= 80
                ? 'text-emerald-400'
                : 'text-cyan-300'
            }`}
          >
            {systemicHomeostasis.homeostasisScore}% • {systemicHomeostasis.statusLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[8.5px]">
          <div className="bg-[#090f1e] p-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block">Heart / DO₂</span>
            <span className="font-bold text-rose-300">
              {vitalSigns.heartRate} • {systemicHomeostasis.systemicO2DeliveryMlMin}
            </span>
          </div>
          <div className="bg-[#090f1e] p-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block">SaO₂ / P₅₀ / Load</span>
            <span className={`font-bold ${systemicHomeostasis.gravitySafe ? 'text-cyan-300' : 'text-amber-300'}`}>
              {systemicHomeostasis.arterialSaO2Pct}% ({systemicHomeostasis.effectiveP50MmHg}) • {systemicHomeostasis.skeletalLoadCapacityG}G
            </span>
          </div>
          <div className="bg-[#090f1e] p-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block">EEG / ATP</span>
            <span className="font-bold text-amber-300">
              {vitalSigns.eegFrequency}Hz • {systemicHomeostasis.systemicAtpFluxMmolMin}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsBirthModalOpen(true)}
          className={`w-full py-2 px-3 rounded-xl font-black text-[10px] uppercase tracking-wider border transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 ${
            assembledBones.length >= TOTAL_BONE_COUNT
              ? 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-400 text-slate-950 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.35)]'
              : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/40 text-rose-200'
          }`}
        >
          <span>🌟</span>
          <span>Human Birth &amp; Awakening Chamber</span>
        </button>
      </div>

      <GenomicCompileModal
        isOpen={isCompileModalOpen}
        onClose={() => setIsCompileModalOpen(false)}
      />
    </aside>
  );
};

export default React.memo(AnatomyWorkbench);
