import React, { useState, useMemo, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useProgressionStore } from '../store/progressionStore';
import { useStore } from '../store';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useInventory } from '../store/inventory';
import { useBioStore } from '../biology-lab/store';
import { useAnatomyStore } from '../anatomy-lab/store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAstrogationStore } from '../store/astrogationStore';
import { QUESTS, QUEST_CATEGORIES } from '../constants/quests';
import { computeNextStarshipObjective } from '../constants/starshipDecks';
import { getUniversalItemInfo } from '../utils/codexData';
import ParticleIcon from '../particle-lab/components/ParticleIcon';

const ERA_THEMES = {
  All: { color: 'border-cyan-400/45 text-cyan-200', bg: 'bg-cyan-500/15' },
  Physics: { color: 'border-sky-400/45 text-sky-200', bg: 'bg-sky-500/15', icon: '⚛️' },
  Chemistry: { color: 'border-emerald-400/45 text-emerald-200', bg: 'bg-emerald-500/15', icon: '⚗️' },
  Biology: { color: 'border-teal-400/45 text-teal-200', bg: 'bg-teal-500/15', icon: '🧫' },
  Anatomy: { color: 'border-rose-400/45 text-rose-200', bg: 'bg-rose-500/15', icon: '🦴' },
  Planetary: { color: 'border-sky-400/45 text-sky-200', bg: 'bg-sky-500/15', icon: '🌍' },
  Engineering: { color: 'border-amber-400/45 text-amber-200', bg: 'bg-amber-500/15', icon: '🔌' },
  Cosmic: { color: 'border-cyan-400/45 text-cyan-200', bg: 'bg-cyan-500/15', icon: '🌌' },
};

const VOYAGE_STEPS = [
  { step: 1, deckId: 'universe', title: 'Ignite Stars & Supernovae (≥ 1.0 Ga)', desc: 'Advance cosmic time on the Bridge to unlock heavy biogenic elements.' },
  { step: 2, deckId: 'particle', title: 'Harvest Carbon, Oxygen & Iron', desc: 'Fuse or run the Alpha-Ladder Collider in Particle Lab.' },
  { step: 3, deckId: 'chemistry', title: 'Synthesize Prebiotic Feedstock', desc: 'Synthesize H₂O, Glycine, Phospholipids, or DNA precursors in glassware.' },
  { step: 4, deckId: 'biology', title: 'Fold Proteins & Assemble Organelles', desc: 'Complete Stop 1 (AlphaFold + Codons) & Stop 2 (Cryo-EM Organelles).' },
  { step: 5, deckId: 'biology', title: 'Differentiate Cells & Bio-Print Tissues', desc: 'Complete Stop 3 (Living Cells) & Stop 4 (Tissue Scaffolds).' },
  { step: 6, deckId: 'biology', title: 'Lock Habitable World & Drop LUCA Seed', desc: 'Deploy certified LUCA organism into primordial oceans.' },
  { step: 7, deckId: 'planetary', title: 'Drive Great Oxidation & Cambrian Body-Plan', desc: 'Reach ≥ 12% O₂ and unlock Cambrian/Chordate clades.' },
  { step: 8, deckId: 'planetary', title: 'Guide Evolution to Homo sapiens', desc: 'Reach EQ 7.50 (Hominini) in the Anthropocene.' },
  { step: 9, deckId: 'anatomy', title: 'Assemble 206 Bones, 5 Organs & Compile Seed', desc: 'Snap all 8 osteological sub-assemblies & compile your DNA blueprint.' },
  { step: 10, deckId: 'anatomy', title: 'Initiate Human Birth & Awakening', desc: 'Awaken DEMIURGE-SAPIENS-001 to unlock Sovereign Science Sandbox.' },
];

const Goals = () => {
  const { completedQuests, completedMilestones, level, xp, getMilestones, checkProgress } =
    useProgressionStore(
      useShallow((s) => ({
        completedQuests: s.completedQuests,
        completedMilestones: s.completedMilestones,
        level: s.level,
        xp: s.xp,
        getMilestones: s.getMilestones,
        checkProgress: s.checkProgress,
      }))
    );
  const setCurrentView = useStore((s) => s.setCurrentView);
  const campaignCompleted = useStore((s) => s.campaignCompleted);
  const targetPlanet = useStore((s) => s.targetPlanet);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);

  const cosmicAgeYears = useCosmicClockStore((s) => s.cosmicAgeYears);
  const compiledGenome = useCosmicClockStore((s) => s.compiledGenome);
  const elements = useInventory((s) => s.elements);
  const compounds = useInventory((s) => s.compounds);
  const discoveredItems = useInventory((s) => s.discoveredItems);
  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((s) => s.differentiatedCells) || [];
  const engineeredTissues = useBioStore((s) => s.engineeredTissues) || [];
  const assembledBonesCount = useAnatomyStore((s) => s.assembledBones?.length || 0);
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};
  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);
  const atmosphere = usePlanetaryStore((s) => s.atmosphere);
  const cladogram = usePlanetaryStore((s) => s.cladogram) || [];
  const totalJumpsCompleted = useAstrogationStore((s) => s.totalJumpsCompleted || 0);
  const claimedAnomalyIds = useAstrogationStore((s) => s.claimedAnomalyIds) || [];
  const visitedSectorIds = useAstrogationStore((s) => s.visitedSectorIds) || [];

  const [activeSection, setActiveSection] = useState('voyage'); // 'voyage' | 'quests' | 'milestones'
  const [selectedEra, setSelectedEra] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const organsCount = Object.values(bioprintedTissues).filter(Boolean).length;
    checkProgress?.(discoveredItems, {
      bonesCount: assembledBonesCount,
      organsCount,
      astrogationJumps: totalJumpsCompleted,
      claimedAnomalies: claimedAnomalyIds.length,
      visitedSectorIds,
    });
  }, [
    discoveredItems,
    assembledBonesCount,
    bioprintedTissues,
    totalJumpsCompleted,
    claimedAnomalyIds,
    visitedSectorIds,
    checkProgress,
  ]);

  const milestones = useMemo(() => (getMilestones ? getMilestones() : []), [getMilestones]);

  const activeObjective = useMemo(
    () =>
      computeNextStarshipObjective({
        cosmicAgeYears,
        elements,
        compounds,
        discoveredItems,
        foldedProteins,
        assembledOrganelles,
        differentiatedCells,
        engineeredTissues,
        assembledBonesCount,
        bioprintedTissues,
        compiledGenome,
        targetPlanet,
        seededOrganism,
        atmosphere,
        cladogram,
        campaignCompleted,
      }),
    [
      cosmicAgeYears,
      elements,
      compounds,
      discoveredItems,
      foldedProteins,
      assembledOrganelles,
      differentiatedCells,
      engineeredTissues,
      assembledBonesCount,
      bioprintedTissues,
      compiledGenome,
      targetPlanet,
      seededOrganism,
      atmosphere,
      cladogram,
      campaignCompleted,
    ]
  );

  const nextLevelXp = level * 1000;
  const levelProgress = Math.min(100, Math.round((xp % 1000) / 10));

  const filteredQuests = useMemo(() => {
    return QUESTS.filter((q) => {
      const matchesEra = selectedEra === 'All' || q.category === selectedEra;
      const matchesSearch =
        !searchQuery ||
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesEra && matchesSearch;
    });
  }, [selectedEra, searchQuery]);

  const stats = useMemo(() => {
    const total = QUESTS.length;
    const completed = completedQuests.length;
    const percent = Math.round((completed / (total || 1)) * 100);
    return { total, completed, percent };
  }, [completedQuests]);

  return (
    <div className="w-full h-full bg-[#040811] text-white flex flex-col overflow-hidden font-sans select-none">
      {/* 1. TOP HEADER & TELEMETRY */}
      <header className="px-6 py-4 bg-[#040811] border-b border-white/[0.08] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧭</span>
            <h1 className="text-xl sm:text-2xl font-display font-black uppercase tracking-widest text-white">
              Starship Log &amp; Missions
            </h1>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Unified 10-Step Demiurge Voyage, {QUESTS.length} Discipline Quests &amp; 17 Cosmic Timeline Milestones
          </p>
        </div>

        {/* Section Tabs + Level HUD */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[#070b14] border border-cyan-500/25 rounded-2xl p-1 gap-1 font-mono text-[10px] font-bold uppercase">
            <button
              type="button"
              onClick={() => setActiveSection('voyage')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeSection === 'voyage'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🛸 Voyage ({activeObjective.stepIndex}/10)
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('quests')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeSection === 'quests'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🎯 Quests ({stats.completed}/{stats.total})
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('milestones')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeSection === 'milestones'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🌌 Milestones ({completedMilestones.length}/{milestones.length})
            </button>
          </div>

          <div className="flex items-center gap-4 bg-[#080d1a] border border-cyan-500/25 px-3.5 py-2 rounded-2xl shadow-inner">
            <div className="flex flex-col items-center">
              <span className="text-[8px] font-mono text-cyan-400 uppercase font-black tracking-widest">
                Tier
              </span>
              <span className="text-lg font-black font-mono text-white">{level}</span>
            </div>
            <div className="h-7 w-px bg-cyan-500/20" />
            <div className="flex flex-col gap-1 w-32">
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-slate-400">XP</span>
                <span className="text-cyan-300 font-bold">
                  {xp} / {nextLevelXp}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-500"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION 1: 10-STEP DEMIURGE VOYAGE */}
      {activeSection === 'voyage' && (
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-3 pb-16">
            {VOYAGE_STEPS.map((item) => {
              const isDone = campaignCompleted || item.step < activeObjective.stepIndex;
              const isCurrent = !campaignCompleted && item.step === activeObjective.stepIndex;
              return (
                <div
                  key={item.step}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                    isDone
                      ? 'bg-emerald-950/25 border-emerald-500/40'
                      : isCurrent
                      ? 'bg-[#0e192e] border-amber-400/70 shadow-[0_0_25px_rgba(245,158,11,0.18)]'
                      : 'bg-[#0a0f1d]/75 border-white/10 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`w-8 h-8 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 border ${
                        isDone
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : isCurrent
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-500'
                      }`}
                    >
                      {isDone ? '✓' : item.step}
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-white">{item.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.step === 10 && (activeObjective.isReadyForBirth || campaignCompleted)) {
                        setIsBirthModalOpen(true);
                      } else {
                        setCurrentView(item.deckId);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0"
                  >
                    Open Deck →
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* SECTION 2: DISCIPLINE QUESTS */}
      {activeSection === 'quests' && (
        <>
          <div className="px-6 py-3 bg-[#090e1b]/80 border-b border-cyan-500/15 flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
            <div className="flex flex-wrap gap-1.5">
              {['All', ...Object.values(QUEST_CATEGORIES)].map((era) => {
                const isSelected = selectedEra === era;
                const theme = ERA_THEMES[era] || ERA_THEMES.All;
                return (
                  <button
                    key={era}
                    onClick={() => setSelectedEra(era)}
                    className={`px-3 py-1 rounded-xl text-[11px] font-mono font-black uppercase tracking-wider transition-all border cursor-pointer ${
                      isSelected
                        ? `${theme.bg} ${theme.color}`
                        : 'bg-white/5 border-transparent text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {theme.icon ? `${theme.icon} ` : ''}
                    {era}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <input
                  type="text"
                  placeholder="Search objectives..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-1.5 pl-8 pr-3 rounded-xl bg-[#060a14] border border-cyan-500/25 text-xs text-cyan-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                  🔍
                </span>
              </div>
              <span className="text-xs font-mono text-cyan-300 font-bold whitespace-nowrap">
                {stats.percent}%
              </span>
            </div>
          </div>

          <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 pb-16">
              {filteredQuests.map((quest) => {
                const isCompleted = completedQuests.includes(quest.id);
                const rewardInfo = quest.rewardItem ? getUniversalItemInfo(quest.rewardItem) : null;
                return (
                  <div
                    key={quest.id}
                    className={`relative p-5 rounded-3xl border transition-all duration-300 flex flex-col justify-between gap-3 shadow-xl ${
                      isCompleted
                        ? 'bg-gradient-to-br from-emerald-950/40 via-[#0c1624]/60 to-[#080d18] border-emerald-500/40'
                        : 'bg-[#0c1220]/90 border-cyan-500/20 hover:border-cyan-400/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 font-bold uppercase">
                          {quest.category}
                        </span>
                        {isCompleted ? (
                          <span className="text-emerald-400 font-mono text-xs font-black">
                            ✓ COMPLETED
                          </span>
                        ) : (
                          <span className="text-amber-400 font-mono text-xs font-bold">
                            +{quest.rewards?.xp || quest.xp || 100} XP
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-black text-white leading-snug">{quest.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {quest.description}
                      </p>
                      {quest.hint && !isCompleted && (
                        <p className="text-[10px] font-mono text-cyan-300/80 mt-2">
                          💡 {quest.hint}
                        </p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2 min-w-0">
                        {rewardInfo ? (
                          <>
                            <div className="w-6 h-6 shrink-0">
                              <ParticleIcon type={quest.rewardItem} color={rewardInfo.color} />
                            </div>
                            <span className="font-mono text-[10px] truncate">{rewardInfo.name}</span>
                          </>
                        ) : (
                          <span className="font-mono text-[10px] text-slate-400 truncate">
                            {quest.rewards?.message || `Target Deck: ${quest.deckId || 'universe'}`}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentView(quest.deckId || 'universe')}
                        className="px-2.5 py-1 rounded-lg bg-[#080f1d] hover:bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0 transition-colors"
                      >
                        Open Deck →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        </>
      )}

      {/* SECTION 3: 17 COSMIC TIMELINE MILESTONES */}
      {activeSection === 'milestones' && (
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto pb-20 relative">
            <div className="absolute top-6 bottom-6 left-6 w-1 bg-gradient-to-b from-cyan-400 via-amber-400 to-teal-400/40 rounded-full" />
            <div className="space-y-5 relative">
              {milestones.map((milestone, index) => {
                const isCompleted = completedMilestones.includes(milestone.id);
                const isLocked =
                  !isCompleted && index > 0 && !completedMilestones.includes(milestones[index - 1].id);
                const isNext = !isCompleted && !isLocked;
                return (
                  <div
                    key={milestone.id}
                    className={`relative pl-14 transition-all ${
                      isLocked ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <div
                      className={`absolute left-[18px] top-5 w-4 h-4 rounded-full border-2 z-10 ${
                        isCompleted
                          ? 'bg-emerald-400 border-white'
                          : isNext
                          ? 'bg-amber-400 border-white'
                          : 'bg-slate-800 border-slate-600'
                      }`}
                    />
                    <div
                      className={`p-5 rounded-3xl border ${
                        isCompleted
                          ? 'bg-[#0c1624]/80 border-emerald-500/40'
                          : isNext
                          ? 'bg-[#121a2c] border-amber-400/70'
                          : 'bg-[#0a0f1d]/80 border-cyan-500/15'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[9px] font-mono uppercase text-cyan-300 font-bold">
                              {milestone.category}
                            </span>
                            <h3 className="text-base font-black text-white">{milestone.title}</h3>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{milestone.description}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-xl font-mono text-xs font-black shrink-0 border ${
                            isCompleted
                              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                              : 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                          }`}
                        >
                          {isCompleted ? '✓ UNLOCKED' : `+${milestone.xpReward || 250} XP`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default React.memo(Goals);
