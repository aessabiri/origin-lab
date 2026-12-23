import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Sparkles,
  BookOpen,
  Compass,
  Dna,
  Clock,
  Rocket,
  Settings,
  Package,
  Search,
} from 'lucide-react';
import {
  useCosmicClockStore,
  resolveCosmicEpoch,
  formatCosmicAge
} from '../store/cosmicClockStore';
import { useInventory } from '../store/inventory';
import { useProgressionStore } from '../store/progressionStore';
import { useStore } from '../store';
import { useBioStore } from '../biology-lab/store';
import { useAnatomyStore } from '../anatomy-lab/store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAstrogationStore } from '../store/astrogationStore';
import { MAIN_ROUTE_SECTORS } from '../constants/galaxySectors';
import { useShallow } from 'zustand/react/shallow';
import { computeNextStarshipObjective } from '../constants/starshipDecks';
import { cosmicAudio } from '../utils/cosmicAudioBus';

const CosmicCommandBar = ({
  isHidden = false,
  isGuideOpen,
  onToggleGuide,
  onOpenNotebook,
  currentView,
  onViewChange
}) => {
  const {
    cosmicAgeYears,
    timeScale,
    setTimeScale,
    togglePause,
    setCosmicAgeYears,
    tickCosmicClock,
    quickSeedAllLabs,
    compiledGenome
  } = useCosmicClockStore(
    useShallow((s) => ({
      cosmicAgeYears: s.cosmicAgeYears,
      timeScale: s.timeScale,
      setTimeScale: s.setTimeScale,
      togglePause: s.togglePause,
      setCosmicAgeYears: s.setCosmicAgeYears,
      tickCosmicClock: s.tickCosmicClock,
      quickSeedAllLabs: s.quickSeedAllLabs,
      compiledGenome: s.compiledGenome,
    }))
  );

  const simulationMode = useStore((s) => s.simulationMode);
  const campaignCompleted = useStore((s) => s.campaignCompleted);
  const targetPlanet = useStore((s) => s.targetPlanet);
  const setIsDeckMapOpen = useStore((s) => s.setIsDeckMapOpen);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);

  const elements = useInventory((state) => state.elements);
  const compounds = useInventory((state) => state.compounds);
  const discoveredItems = useInventory((state) => state.discoveredItems);
  const discoveredCount = discoveredItems?.length || 0;
  const isSettingsModalOpen = useStore((s) => s.isSettingsModalOpen);
  const setIsSettingsModalOpen = useStore((s) => s.setIsSettingsModalOpen);
  const unlockedSectorIds = useAstrogationStore((s) => s.unlockedSectorIds);
  const isGalaxyMapOpen = useAstrogationStore((s) => s.isGalaxyMapOpen);
  const setIsGalaxyMapOpen = useAstrogationStore((s) => s.setIsGalaxyMapOpen);
  const syncMilestoneProgress = useAstrogationStore((s) => s.syncMilestoneProgress);
  const hasSyncedAstroRef = useRef(false);
  const stockPopoverRef = useRef(null);
  const [isStockOpen, setIsStockOpen] = useState(false);

  useEffect(() => {
    if (!isStockOpen) return;
    const handleOutsideClick = (e) => {
      if (stockPopoverRef.current && !stockPopoverRef.current.contains(e.target)) {
        setIsStockOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsStockOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isStockOpen]);
  const unlockedMainSectorCount = useMemo(() => {
    const set = new Set(unlockedSectorIds || []);
    return MAIN_ROUTE_SECTORS.filter((s) => set.has(s.id)).length;
  }, [unlockedSectorIds]);
  const completedMilestonesCount = useProgressionStore(
    (state) => state.completedMilestones?.length || 0
  );
  const totalMilestonesCount = useProgressionStore(
    (state) => state.getMilestones?.()?.length || 17
  );

  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((s) => s.differentiatedCells) || [];
  const engineeredTissues = useBioStore((s) => s.engineeredTissues) || [];

  const assembledBonesCount = useAnatomyStore((s) => s.assembledBones?.length || 0);
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};

  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);
  const atmosphere = usePlanetaryStore((s) => s.atmosphere);
  const cladogram = usePlanetaryStore((s) => s.cladogram) || [];

  const nextObjective = useMemo(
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

  // Persistent background universe heartbeat (only runs when unpaused)
  useEffect(() => {
    if (timeScale <= 0) return;
    const interval = setInterval(() => {
      tickCosmicClock(1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeScale, tickCosmicClock]);

  // Progressive galaxy sector unlocks whenever a campaign milestone advances on any deck
  useEffect(() => {
    const silent = !hasSyncedAstroRef.current;
    hasSyncedAstroRef.current = true;
    syncMilestoneProgress(
      nextObjective.stepIndex,
      { simulationMode, campaignCompleted },
      { silent }
    );
  }, [nextObjective.stepIndex, simulationMode, campaignCompleted, syncMilestoneProgress]);

  const epoch = resolveCosmicEpoch(cosmicAgeYears);

  const ledgerStockRows = [
    { key: 'H', label: 'Hydrogen', count: elements?.hydrogen || 0, color: 'text-sky-400' },
    { key: 'He', label: 'Helium', count: elements?.helium || 0, color: 'text-amber-300' },
    { key: 'C', label: 'Carbon', count: elements?.carbon || 0, color: 'text-emerald-400' },
    { key: 'N', label: 'Nitrogen', count: elements?.nitrogen || 0, color: 'text-indigo-300' },
    { key: 'O', label: 'Oxygen', count: elements?.oxygen || 0, color: 'text-rose-400' },
    { key: 'Si', label: 'Silicon', count: elements?.silicon || 0, color: 'text-slate-300' },
    { key: 'Fe', label: 'Iron', count: elements?.iron || 0, color: 'text-orange-300' },
    { key: 'H₂O', label: 'Water', count: compounds?.water || 0, color: 'text-cyan-300' },
    { key: 'NH₃', label: 'Ammonia', count: compounds?.ammonia || 0, color: 'text-teal-300' },
    { key: 'CO₂', label: 'Carbon Dioxide', count: compounds?.['carbon-dioxide'] || 0, color: 'text-rose-300' },
  ];

  const handleQuickSeed = () => {
    quickSeedAllLabs();
    cosmicAudio.playSynthesisChord();
    useStore.getState().showMessage('⚡ Universal Ledger Seeded — All Atomic & Prebiotic Stocks Charged!');
  };

  if (isHidden) {
    return null;
  }

  return (
    <header className="h-11 w-full bg-[#04070e]/95 border-b border-white/[0.08] px-3 flex items-center justify-between gap-2 z-50 backdrop-blur-xl select-none shrink-0">
      {/* Left: Galaxy Astrogation & Unified Living Cosmic Clock */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          aria-label="Open Galaxy Map"
          onClick={() => setIsGalaxyMapOpen(!isGalaxyMapOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0 transition-colors ${
            isGalaxyMapOpen
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
              : 'bg-[#080f1d] hover:bg-cyan-500/15 border-cyan-400/35 text-cyan-200'
          }`}
          title="Open Progressive Galaxy Astrogation Map (M)"
        >
          <span className="text-xs leading-none">🗺️</span>
          <span className="hidden md:inline">Galaxy</span>
          <span className="px-1 rounded bg-cyan-500/15 text-cyan-300 text-[9px]">
            S{unlockedMainSectorCount}/10
          </span>
          <span className="hidden xl:inline text-[8.5px] text-cyan-400/75">[M]</span>
        </button>

        {/* Epoch, Cosmic Age & Merged Pause/Speed Select */}
        <div className="flex items-center gap-1.5 bg-[#090f1d] border border-white/[0.07] rounded-lg px-2 py-1 shrink-0">
          <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="font-mono text-[10.5px] font-bold text-cyan-300 tabular-telemetry tracking-tight">
            {formatCosmicAge(cosmicAgeYears)}
          </span>
          <span
            className="hidden sm:inline-block text-[8.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border"
            style={{
              color: epoch.color,
              borderColor: `${epoch.color}44`,
              backgroundColor: `${epoch.color}15`
            }}
          >
            {epoch.name.split(' ')[0]}
          </span>

          {/* Scrubber Slider */}
          <input
            type="range"
            min="0"
            max="13800000000"
            step="10000000"
            value={cosmicAgeYears}
            onChange={(e) => setCosmicAgeYears(Number(e.target.value))}
            title="Scrub Cosmic Timeline (0 s → 13.8 Ga)"
            className="hidden 2xl:block w-20 h-1 accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
          />

          <span className="hidden md:inline-block w-px h-3.5 bg-white/10 mx-0.5" />

          <button
            type="button"
            onClick={togglePause}
            aria-label={timeScale === 0 ? 'Resume Cosmic Clock' : 'Pause Cosmic Clock'}
            title={timeScale === 0 ? 'Resume Cosmic Clock' : 'Pause Cosmic Clock'}
            className={`hidden md:inline-flex p-0.5 rounded transition-colors cursor-pointer ${
              timeScale === 0
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {timeScale === 0 ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          </button>

          <select
            aria-label="Cosmic Time Scale"
            value={String(timeScale === 0 ? 1 : timeScale)}
            onChange={(e) => setTimeScale(Number(e.target.value))}
            title="Cosmic Clock Speed"
            className="hidden md:inline-block bg-transparent text-cyan-200 font-mono text-[9.5px] font-bold focus:outline-none cursor-pointer"
          >
            <option value="1" className="bg-[#080f1d] text-slate-200">1x</option>
            <option value="10" className="bg-[#080f1d] text-slate-200">10x</option>
            <option value="100" className="bg-[#080f1d] text-cyan-300">100x</option>
          </select>
        </div>
      </div>

      {/* Center: Persistent AuDHD Guided Next-Action Pill + Compact Universal Ledger Popover */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => {
            if (nextObjective.isReadyForBirth || nextObjective.isCampaignComplete) {
              setIsBirthModalOpen(true);
            } else if (onViewChange) {
              onViewChange(nextObjective.deckId);
            }
          }}
          title={nextObjective.detail}
          className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1.5 truncate max-w-[280px] xl:max-w-[380px] transition-all cursor-pointer active:scale-95 ${
            nextObjective.isCampaignComplete
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
              : nextObjective.isReadyForBirth
              ? 'bg-gradient-to-r from-rose-500/25 to-amber-500/25 border-rose-400/70 text-rose-100 animate-pulse'
              : 'bg-amber-500/10 border-amber-400/35 text-amber-200 hover:bg-amber-500/20'
          }`}
        >
          <span className="text-[9px] px-1 rounded bg-black/40 text-cyan-300 shrink-0">
            {nextObjective.isCampaignComplete ? '✓ SANDBOX' : `${nextObjective.stepIndex}/10`}
          </span>
          <span className="truncate">{nextObjective.title}</span>
          <span className="hidden sm:inline text-[9px] text-cyan-300 shrink-0">→</span>
        </button>

        {/* Compact Universal Ledger Stock Popover */}
        <div ref={stockPopoverRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Universal Ledger Stock"
            aria-expanded={isStockOpen}
            onClick={() => setIsStockOpen((v) => !v)}
            title="Inspect Universal Ledger Stock & Starship Decks"
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isStockOpen
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                : 'bg-[#090e1a] border-white/[0.09] text-slate-300 hover:text-cyan-200 hover:border-cyan-500/35'
            }`}
          >
            <Package className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="hidden xl:inline tabular-telemetry">
              H:{elements?.hydrogen || 0} · C:{elements?.carbon || 0} · H₂O:{compounds?.water || 0}
            </span>
            <span className="xl:hidden">Stock</span>
            <span className="text-[8px] opacity-70">{isStockOpen ? '▴' : '▾'}</span>
          </button>

          {isStockOpen && (
            <div
              role="dialog"
              aria-label="Universal Ledger Stock Overview"
              className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#060c18]/98 border border-cyan-500/30 shadow-2xl p-3 z-50 backdrop-blur-2xl space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5">
                <span className="text-[9.5px] font-mono font-black uppercase tracking-wider text-cyan-300">
                  Universal Ledger
                </span>
                <span
                  className={`text-[8.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                    simulationMode === 'science_sandbox'
                      ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                      : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {simulationMode === 'science_sandbox' ? 'Science' : 'Campaign'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {ledgerStockRows.map((row) => (
                  <div
                    key={row.key}
                    className="px-2 py-1 rounded-lg bg-[#091122] border border-white/[0.06] flex items-center justify-between font-mono text-[10px]"
                  >
                    <span className={`font-bold ${row.color}`}>{row.key}</span>
                    <span className="text-white tabular-telemetry font-bold">{row.count}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsStockOpen(false);
                  setIsDeckMapOpen(true);
                }}
                className="w-full py-1.5 px-2.5 rounded-xl bg-[#0a1428] hover:bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Rocket className="w-3 h-3 text-cyan-400" />
                <span>Starship Decks</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: Sandbox Booster, Compiled Genome, Mission Log, Canonical Codex & Settings */}
      <div className="flex items-center gap-1.5 shrink-0 relative">
        {compiledGenome && (
          <button
            type="button"
            onClick={() => setIsBirthModalOpen(true)}
            title={`Demiurge Blueprint Active: ${compiledGenome.boneCount}/206 Bones (${compiledGenome.integrityScore}%)`}
            className="hidden md:flex px-2 py-1 rounded-lg bg-emerald-950/70 border border-emerald-400/40 text-emerald-300 text-[9.5px] font-mono font-bold items-center gap-1 hover:bg-emerald-900/70 transition-all cursor-pointer"
          >
            <Dna className="w-3 h-3 text-emerald-400" />
            <span>{compiledGenome.integrityScore}%</span>
          </button>
        )}

        {simulationMode === 'science_sandbox' && (
          <button
            type="button"
            onClick={handleQuickSeed}
            title="Charge Universal Ledger with Elements & Prebiotic Molecules (Science Sandbox)"
            className="px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500/15 to-cyan-500/15 hover:from-amber-500/30 hover:to-cyan-500/30 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span className="hidden lg:inline">Seed</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleGuide}
          className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
            isGuideOpen
              ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
              : 'bg-[#090f1d] border-white/10 text-slate-400 hover:text-white'
          }`}
          title="Open Starship Voyage Log & Milestones"
        >
          <Compass className="w-3 h-3 text-cyan-400" />
          <span className="hidden md:inline">Log</span>
          <span className="text-[9px] text-cyan-400">
            ({completedMilestonesCount}/{totalMilestonesCount})
          </span>
        </button>

        {/* Universal Starship Command Palette Trigger (Ctrl+K / ⌘K) */}
        <button
          type="button"
          aria-label="Open Command Palette"
          onClick={() => useStore.getState().setIsCommandPaletteOpen(true)}
          title="Command Palette (Ctrl+K / ⌘K)"
          className="px-2 py-1 rounded-lg bg-[#090f1d] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/45 text-slate-300 hover:text-cyan-200 text-[10px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Search className="w-3 h-3 text-cyan-400" />
          <span className="hidden lg:inline">⌘K</span>
        </button>

        {/* Canonical Single-Home Universal Codex Trigger */}
        <button
          type="button"
          aria-label="Open Universal Codex"
          onClick={onOpenNotebook}
          title="Open Universal Codex (C)"
          className="px-2 py-1 rounded-lg bg-[#090f1d] hover:bg-slate-800/80 border border-cyan-500/35 text-cyan-200 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
        >
          <BookOpen className="w-3 h-3 text-cyan-400" />
          <span className="hidden md:inline">Codex</span>
          <span className="text-[9px] text-slate-400">({discoveredCount})</span>
          <span className="hidden xl:inline text-[8.5px] text-cyan-400/75">[C]</span>
        </button>

        {/* Always-Visible Game Settings Modal Trigger with Mode Tint */}
        <button
          type="button"
          onClick={() => setIsSettingsModalOpen(true)}
          aria-label="Game Settings"
          title={`Game Settings • ${simulationMode === 'science_sandbox' ? 'Science Sandbox' : 'Campaign Mode'} (Mode, Ledger Law, 3D Quality, Audio & Credits)`}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer relative ${
            isSettingsModalOpen
              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
              : simulationMode === 'science_sandbox'
              ? 'bg-[#090f1d] border-cyan-400/35 text-cyan-200 hover:border-cyan-300/60'
              : 'bg-[#090f1d] border-amber-400/35 text-slate-200 hover:text-amber-200 hover:border-amber-300/60'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span
            className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${
              simulationMode === 'science_sandbox' ? 'bg-cyan-400' : 'bg-amber-400'
            }`}
          />
        </button>
      </div>
    </header>
  );
};

export default CosmicCommandBar;
