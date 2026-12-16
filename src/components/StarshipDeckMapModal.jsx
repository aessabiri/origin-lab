import React, { useEffect, useMemo } from 'react';
import { X, Compass, Lock, Unlock, Sparkles, Navigation as NavIcon, Puzzle, Scale } from 'lucide-react';
import { useStore } from '../store.js';
import { useCosmicClockStore, formatCosmicAge } from '../store/cosmicClockStore.js';
import { useInventory } from '../store/inventory.js';
import { useBioStore } from '../biology-lab/store.js';
import { useAnatomyStore, computeSystemicHomeostasis } from '../anatomy-lab/store.js';
import { usePlanetaryStore } from '../store/planetaryStore.js';
import { useProgressionStore } from '../store/progressionStore.js';
import { useAstrogationStore } from '../store/astrogationStore.js';
import { getSectorById } from '../constants/galaxySectors.js';
import { STARSHIP_DECKS, computeNextStarshipObjective } from '../constants/starshipDecks.js';
import { getRegisteredModules, checkModulePrerequisites } from '../core/bridge/moduleRegistry';

/**
 * Interactive USV Demiurge Ark Starship Cutaway Schematic Modal.
 * Gives an instant topological view of all 6 connected decks, live resource &
 * biological telemetry per deck, 1-click bulkhead transit, and Campaign vs
 * Sovereign Science Sandbox switching.
 */
const StarshipDeckMapModal = () => {
  const isOpen = useStore((s) => s.isDeckMapOpen);
  const setIsDeckMapOpen = useStore((s) => s.setIsDeckMapOpen);
  const currentView = useStore((s) => s.currentView);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const simulationMode = useStore((s) => s.simulationMode);
  const setSimulationMode = useStore((s) => s.setSimulationMode);
  const campaignCompleted = useStore((s) => s.campaignCompleted);
  const targetPlanet = useStore((s) => s.targetPlanet);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);
  const setIsCreditsModalOpen = useStore((s) => s.setIsCreditsModalOpen);

  const registeredModules = useMemo(() => getRegisteredModules(), []);

  const cosmicAgeYears = useCosmicClockStore((s) => s.cosmicAgeYears);
  const compiledGenome = useCosmicClockStore((s) => s.compiledGenome);
  const elements = useInventory((s) => s.elements);
  const compounds = useInventory((s) => s.compounds);
  const artifacts = useInventory((s) => s.artifacts);
  const quarks = useInventory((s) => s.quarks);
  const ledgerMode = useInventory((s) => s.ledgerMode);
  const discoveredItems = useInventory((s) => s.discoveredItems);
  const discoveredCount = discoveredItems?.length || 0;
  const completedMilestones = useProgressionStore((s) => s.completedMilestones) || [];

  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((s) => s.differentiatedCells) || [];
  const engineeredTissues = useBioStore((s) => s.engineeredTissues) || [];

  const assembledBones = useAnatomyStore((s) => s.assembledBones) || [];
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};
  const activePathology = useAnatomyStore((s) => s.activePathology);

  const era = usePlanetaryStore((s) => s.era);
  const atmosphere = usePlanetaryStore((s) => s.atmosphere);
  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);
  const cladogram = usePlanetaryStore((s) => s.cladogram) || [];
  const currentSectorId = useAstrogationStore((s) => s.currentSectorId);
  const setIsGalaxyMapOpen = useAstrogationStore((s) => s.setIsGalaxyMapOpen);
  const currentSector = getSectorById(currentSectorId);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsDeckMapOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsDeckMapOpen]);

  const objective = useMemo(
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
        assembledBonesCount: assembledBones.length,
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
      assembledBones.length,
      bioprintedTissues,
      compiledGenome,
      targetPlanet,
      seededOrganism,
      atmosphere,
      cladogram,
      campaignCompleted,
    ]
  );

  const homeostasis = useMemo(
    () => computeSystemicHomeostasis({ bioprintedTissues, assembledBones, activePathology }),
    [bioprintedTissues, assembledBones, activePathology]
  );

  if (!isOpen) return null;

  const unlockedClades = cladogram.filter((c) => c.unlocked).length;
  const activeOrgans = Object.values(bioprintedTissues).filter(Boolean).length;
  const totalAtomicUnits = Math.round(
    (elements.hydrogen || 0) + (elements.carbon || 0) + (elements.oxygen || 0) + (elements.iron || 0)
  );
  const totalCompoundsCount = Object.values(compounds || {}).filter((v) => v > 0).length;

  const deckTelemetry = {
    universe: {
      metric: `${currentSector?.code || 'SEC-01'} • ${(currentSector?.distanceRemainingKly ?? 48).toFixed(1)} kly`,
      sub: `${formatCosmicAge(cosmicAgeYears)} • ${targetPlanet?.name || 'Earth'}`,
    },
    particle: {
      metric: `${totalAtomicUnits} Ions`,
      sub: `C:${elements.carbon || 0} O:${elements.oxygen || 0} Fe:${elements.iron || 0}`,
    },
    chemistry: {
      metric: `${totalCompoundsCount} Species`,
      sub: `Codex Discovered: ${discoveredCount}`,
    },
    biology: {
      metric: `${foldedProteins.length}/7 P • ${assembledOrganelles.length}/4 Org`,
      sub: `${differentiatedCells.length}/5 Cells • ${engineeredTissues.length}/5 Tissues`,
    },
    anatomy: {
      metric: `${assembledBones.length}/206 Bones`,
      sub: `${activeOrgans}/5 Organs • DO₂ ${homeostasis.systemicO2DeliveryMlMin}`,
    },
    planetary: {
      metric: `${era}`,
      sub: `${unlockedClades}/${cladogram.length} Clades • O₂ ${(atmosphere.oxygen || 0).toFixed(1)}%`,
    },
  };

  const handleTransit = (deckId) => {
    setCurrentView(deckId);
    setIsDeckMapOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 font-mono"
      onClick={() => setIsDeckMapOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="USV Demiurge Ark Starship Cutaway"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#050914] border border-cyan-500/35 shadow-[0_0_60px_rgba(34,211,238,0.2)] p-6 space-y-5 custom-scrollbar"
      >
        {/* Header & Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-400">
              <span>🚀 USV DEMIURGE ARK</span>
              <span className="text-slate-600">//</span>
              <span>INTERSTELLAR PANSPERMIA SEEDER</span>
            </div>
            <h2 className="text-xl font-display font-black text-white tracking-wide mt-1">
              Cutaway Vessel Architecture & Deck Transit
            </h2>
            <p className="text-[11px] text-slate-400 font-sans mt-0.5">
              Zero hallway walking — engage 0.55s airlock transit between any deck while maintaining 60 FPS VRAM focus.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Two-Phase Mode Switcher */}
            <div className="flex bg-[#090f1d] border border-white/10 rounded-xl p-1 gap-1">
              <button
                type="button"
                onClick={() => setSimulationMode('campaign')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                  simulationMode === 'campaign'
                    ? 'bg-amber-500/20 border border-amber-400/60 text-amber-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Lock className="w-3 h-3" />
                <span>Campaign (A → Birth)</span>
              </button>
              <button
                type="button"
                onClick={() => setSimulationMode('science_sandbox')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                  simulationMode === 'science_sandbox'
                    ? 'bg-cyan-500/20 border border-cyan-400/60 text-cyan-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Unlock className="w-3 h-3" />
                <span>Science Sandbox</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsDeckMapOpen(false);
                setIsGalaxyMapOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-cyan-500/12 hover:bg-cyan-500/22 border border-cyan-400/40 text-[10px] font-bold uppercase text-cyan-200 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Open Progressive Galaxy Astrogation Chart (M)"
            >
              <span>🗺️</span>
              <span>Astrogation Chart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDeckMapOpen(false);
                setIsCreditsModalOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-[10px] font-bold uppercase text-slate-300 hover:text-cyan-200 flex items-center gap-1.5 cursor-pointer transition-all"
              title="Scientific Credits & Open-Source Licenses"
            >
              <Scale className="w-3.5 h-3.5 text-cyan-400" />
              <span>Credits</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDeckMapOpen(false)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close Starship Map"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Diegetic Vector Hull Cutaway Schematic */}
        <div className="relative rounded-2xl bg-[#03060e] border border-cyan-500/20 p-4 overflow-hidden">
          <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase tracking-widest mb-2">
            <span>FORE // COSMIC RAMSCOOP</span>
            <span className="text-cyan-300 font-bold">
              LOCKED WORLD: {targetPlanet?.name || 'Earth (Sol-III)'} ({targetPlanet?.gravityG ?? 1.0}G)
            </span>
            <span>AFT // ANATOMY & DROP-POD BAY</span>
          </div>

          <svg viewBox="0 0 900 165" className="w-full h-36 select-none">
            <defs>
              <linearGradient id="hullGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#0f172a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#082f49" stopOpacity="0.7" />
              </linearGradient>
            </defs>

            {/* Bussard Ramscoop Magnetic Intake Cone */}
            <path
              d="M 15 82 L 95 34 L 95 130 Z"
              fill="rgba(56,189,248,0.08)"
              stroke="#38bdf8"
              strokeOpacity="0.35"
              strokeDasharray="4 4"
            />
            {/* Main Starship Hull Silhouette */}
            <path
              d="M 90 54 L 220 34 L 680 34 L 835 52 L 875 82 L 835 112 L 680 130 L 220 130 L 90 110 Z"
              fill="url(#hullGrad)"
              stroke="rgba(34,211,238,0.4)"
              strokeWidth="1.5"
            />
            {/* Ventral Orbital Drop-Pod Bay */}
            <path
              d="M 650 130 L 790 130 L 760 152 L 680 152 Z"
              fill="rgba(96,165,250,0.14)"
              stroke="rgba(96,165,250,0.5)"
              strokeWidth="1.2"
            />
            {/* Central Spine Data Bus */}
            <line
              x1="125"
              y1="82"
              x2="825"
              y2="82"
              stroke="rgba(148,163,184,0.3)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />

            {/* 6 Interactive Deck Nodes on Hull */}
            {STARSHIP_DECKS.map((deck, i) => {
              const cx = 145 + i * 124;
              const cy = deck.id === 'planetary' ? 122 : 82;
              const isCurrent = currentView === deck.id;
              const isTarget = objective.deckId === deck.id && !campaignCompleted;
              return (
                <g
                  key={deck.id}
                  onClick={() => handleTransit(deck.id)}
                  className="cursor-pointer group"
                >
                  {isTarget && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="25"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isCurrent ? 21 : 17}
                    fill={isCurrent ? `${deck.color}38` : '#090f1d'}
                    stroke={isCurrent ? deck.color : 'rgba(255,255,255,0.22)'}
                    strokeWidth={isCurrent ? 2.5 : 1.2}
                  />
                  <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14">
                    {deck.badge}
                  </text>
                  <text
                    x={cx}
                    y={deck.id === 'planetary' ? 156 : 24}
                    textAnchor="middle"
                    fill={isCurrent ? deck.color : '#94a3b8'}
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {deck.stage} {deck.shortLabel.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 6 Interactive Deck Bay Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {STARSHIP_DECKS.map((deck) => {
            const isActive = currentView === deck.id;
            const isNext = objective.deckId === deck.id && !campaignCompleted;
            const telem = deckTelemetry[deck.id];
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => handleTransit(deck.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
                  isActive
                    ? 'bg-[#0b162a] border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                    : isNext
                    ? 'bg-[#091220] border-amber-400/60 hover:border-amber-300'
                    : 'bg-[#080d18] border-white/10 hover:border-white/30 hover:bg-[#0c1424]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{deck.badge}</span>
                    <div>
                      <div className="text-[9px] font-bold tracking-widest uppercase" style={{ color: deck.color }}>
                        {deck.deckCode} • {deck.section}
                      </div>
                      <div className="text-xs font-black text-white">{deck.name}</div>
                    </div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/50 border border-white/10 text-slate-400">
                    {deck.hotkey}
                  </span>
                </div>

                <p className="text-[10px] font-sans text-slate-400 leading-snug">{deck.role}</p>

                <div className="mt-auto pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[9.5px]">
                  <span className="font-bold text-slate-200">{telem?.metric}</span>
                  <span className="text-slate-400 truncate">{telem?.sub}</span>
                </div>

                {isNext && (
                  <div className="text-[9px] font-bold text-amber-300 uppercase flex items-center gap-1">
                    <Compass className="w-3 h-3" /> Active Campaign Objective
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Payload Expansion Bay: Community & SDK Modules */}
        <div className="rounded-2xl bg-[#060c19] border border-cyan-500/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Puzzle className="w-4 h-4 text-cyan-400" />
              <div>
                <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                  PAYLOAD EXPANSION BAY // OPEN MODULE HUB (src/modules/)
                </div>
                <div className="text-xs font-bold text-white">
                  Community &amp; Discipline Extension Workbenches
                </div>
              </div>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 font-bold uppercase">
              SDK Contract v1.1 • Monorepo PR Architecture
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {registeredModules.map((mod) => {
              const prereq = checkModulePrerequisites(mod, {
                inventoryState: { elements, compounds, artifacts, quarks, ledgerMode },
                completedMilestones,
                simulationMode,
              });
              const isModuleActive = currentView === `module:${mod.id}`;
              const missingParts = [
                ...prereq.missingResources.map((r) => `${r.required} ${r.type}`),
                ...prereq.missingMilestones.map((m) => `Milestone: ${m}`),
              ];
              return (
                <div
                  key={mod.id}
                  className={`p-3.5 rounded-xl border flex flex-col gap-2 ${
                    isModuleActive
                      ? 'bg-[#0b162a] border-cyan-400'
                      : 'bg-[#080f1e] border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{mod.badge}</span>
                      <div>
                        <div className="text-[9px] uppercase font-bold tracking-wider" style={{ color: mod.color }}>
                          {mod.discipline} {mod.isTemplate ? '• SDK TEMPLATE' : `• v${mod.version}`}
                        </div>
                        <div className="text-xs font-black text-white">{mod.name}</div>
                      </div>
                    </div>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase ${
                        prereq.unlocked
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                      }`}
                    >
                      {prereq.unlocked ? 'Ready' : 'Needs Feedstock'}
                    </span>
                  </div>

                  <p className="text-[10.5px] font-sans text-slate-400 leading-snug">
                    {mod.description}
                  </p>

                  <div className="mt-auto pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[9px] text-slate-400 truncate">
                      {prereq.unlocked
                        ? `Outputs: ${mod.outputs.artifacts.join(', ')}`
                        : `Requires: ${missingParts.join(', ')}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTransit(`module:${mod.id}`)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 text-[10px] font-bold uppercase cursor-pointer shrink-0 transition-all"
                    >
                      Launch Workbench →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Guided Next-Action Pill Footer */}
        <div className="rounded-2xl bg-[#080f1d] border border-cyan-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-amber-300">
              Guided Voyage Progress • Step {objective.stepIndex} / {objective.totalSteps}
            </div>
            <div className="text-sm font-black text-white mt-0.5">{objective.title}</div>
            <div className="text-[11px] font-sans text-slate-400">{objective.detail}</div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {objective.isReadyForBirth || campaignCompleted ? (
              <button
                type="button"
                onClick={() => {
                  setIsDeckMapOpen(false);
                  setIsBirthModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-cyan-500 text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{objective.ctaLabel}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleTransit(objective.deckId)}
                className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <NavIcon className="w-3.5 h-3.5" />
                <span>{objective.ctaLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StarshipDeckMapModal;
