import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Sparkles,
  BookOpen,
  Compass,
  Dna,
  Activity,
  Clock,
  Download,
  Upload,
  Volume2,
  VolumeX,
  Rocket,
  Lock,
  Unlock,
  Settings,
  Scale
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
  const discoveredCount = useInventory((state) => state.discoveredItems?.length || 0);
  const ledgerMode = useInventory((state) => state.ledgerMode || 'standard');
  const cycleLedgerMode = useInventory((state) => state.cycleLedgerMode);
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

  const epoch = resolveCosmicEpoch(cosmicAgeYears);

  const ledgerPills = [
    { key: 'H', count: elements?.hydrogen || 0, color: 'text-sky-400 border-sky-500/30' },
    { key: 'He', count: elements?.helium || 0, color: 'text-amber-300 border-amber-500/30' },
    { key: 'C', count: elements?.carbon || 0, color: 'text-emerald-400 border-emerald-500/30' },
    { key: 'O', count: elements?.oxygen || 0, color: 'text-rose-400 border-rose-500/30' },
    { key: 'H₂O', count: compounds?.water || 0, color: 'text-cyan-300 border-cyan-500/30' }
  ];

  const handleQuickSeed = () => {
    quickSeedAllLabs();
    cosmicAudio.playSynthesisChord();
    useStore.getState().showMessage('⚡ Universal Ledger Seeded — All Atomic & Prebiotic Stocks Charged!');
  };

  const [isMuted, setIsMuted] = useState(false);
  const [isSystemMenuOpen, setIsSystemMenuOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleToggleAudio = () => {
    const nextMuted = cosmicAudio.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) cosmicAudio.playChime(660, 0.18, 'sine');
  };

  const handleExportTimeCapsule = async () => {
    const { downloadTimeCapsuleFile } = await import('../utils/timeCapsule.js');
    downloadTimeCapsuleFile();
    cosmicAudio.playChime(784, 0.2, 'triangle');
    useStore.getState().showMessage('💾 Time Capsule (.origin.json) exported!');
  };

  const handleImportTimeCapsule = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const { restoreTimeCapsuleSnapshot } = await import('../utils/timeCapsule.js');
        restoreTimeCapsuleSnapshot(String(ev.target?.result || ''));
        cosmicAudio.playSynthesisChord();
        useStore.getState().showMessage('📂 Time Capsule restored across all 6 laboratories!');
      } catch (err) {
        useStore.getState().showMessage(`⚠️ Invalid Time Capsule file: ${err.message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (isHidden) {
    return null;
  }

  return (
    <header className="h-11 w-full bg-[#04070e]/95 border-b border-white/[0.08] px-3 flex items-center justify-between gap-2 z-50 backdrop-blur-xl select-none shrink-0">
      {/* Left: Prominent Starship Cockpit Jump Button, Deck Map Icon & Living Cosmic Clock */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => onViewChange && onViewChange('universe')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-500/20 to-cyan-500/20 hover:from-purple-500/35 hover:to-cyan-500/35 border border-cyan-400/50 cursor-pointer group shrink-0 transition-all shadow-[0_0_14px_rgba(34,211,238,0.2)]"
          title="Jump to 3D Starship Cockpit View"
        >
          <span className="text-sm leading-none group-hover:scale-110 transition-transform">🛸</span>
          <span className="font-display text-[10px] font-bold tracking-[0.14em] text-cyan-200 group-hover:text-white uppercase">
            COCKPIT
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsDeckMapOpen(true)}
          className="flex items-center justify-center p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 cursor-pointer group shrink-0 transition-all"
          title="Starship Schematic"
        >
          <Rocket className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
        </button>

        {/* Epoch & Cosmic Age Readout */}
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
        </div>

        {/* Time Scale Controls */}
        <div className="hidden md:flex items-center gap-0.5 bg-[#090f1d] border border-white/[0.07] rounded-lg p-0.5 shrink-0">
          <button
            onClick={togglePause}
            title={timeScale === 0 ? 'Resume Cosmic Clock' : 'Pause Cosmic Clock'}
            className={`p-1 rounded transition-colors cursor-pointer ${
              timeScale === 0
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {timeScale === 0 ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          </button>
          {[1, 10, 100].map((spd) => (
            <button
              key={spd}
              onClick={() => setTimeScale(spd)}
              className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold transition-all cursor-pointer ${
                timeScale === spd
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/40'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Center: Persistent AuDHD Guided Next-Action Pill + Ledger Ticker */}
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
          className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold flex items-center gap-1.5 truncate max-w-[300px] xl:max-w-[380px] transition-all cursor-pointer active:scale-95 ${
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

        <div className="hidden xl:flex items-center gap-1 shrink-0">
          {ledgerPills.map((pill) => (
            <div
              key={pill.key}
              className={`px-1.5 py-0.5 rounded-md bg-[#090e1a] border text-[9.5px] font-mono font-bold tabular-telemetry flex items-center gap-1 ${pill.color}`}
            >
              <span className="opacity-75">{pill.key}</span>
              <span className="text-white">{pill.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Mode Pill, Sandbox Booster, System Popover, Missions & Codex */}
      <div className="flex items-center gap-1.5 shrink-0 relative">
        <button
          type="button"
          onClick={() => setIsDeckMapOpen(true)}
          title={
            simulationMode === 'science_sandbox'
              ? 'Sovereign Science Sandbox Mode Active — Click to configure Ark Decks & Mode'
              : 'Campaign Mode: The Demiurge Voyage (A → Human Birth) — Click to view Ark Decks'
          }
          className={`hidden sm:flex px-2 py-1 rounded-lg border text-[9.5px] font-mono font-bold uppercase items-center gap-1 transition-all cursor-pointer ${
            simulationMode === 'science_sandbox'
              ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
              : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
          }`}
        >
          {simulationMode === 'science_sandbox' ? (
            <Unlock className="w-3 h-3" />
          ) : (
            <Lock className="w-3 h-3" />
          )}
          <span>{simulationMode === 'science_sandbox' ? 'Science' : 'Campaign'}</span>
        </button>

        {compiledGenome && (
          <button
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
            onClick={handleQuickSeed}
            title="Charge Universal Ledger with Elements & Prebiotic Molecules (Science Sandbox)"
            className="px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500/15 to-cyan-500/15 hover:from-amber-500/30 hover:to-cyan-500/30 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span className="hidden lg:inline">Seed</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.origin.json"
          onChange={handleImportTimeCapsule}
          className="hidden"
        />

        {/* Compact System Popover (Ledger Law, Time Capsule Export/Import, Audio Mute, Credits) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsSystemMenuOpen((v) => !v)}
            aria-label="System Settings"
            aria-expanded={isSystemMenuOpen}
            title="System Tools: Ledger Law, Time Capsule Save/Load, Audio & Credits"
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isSystemMenuOpen
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-[#090f1d] border-white/[0.08] text-slate-400 hover:text-cyan-300'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          {isSystemMenuOpen && (
            <div className="absolute right-0 top-9 z-50 w-56 rounded-2xl bg-[#070d1a]/95 backdrop-blur-2xl border border-cyan-500/30 shadow-2xl p-2 space-y-1 text-[10.5px] font-mono">
              <button
                type="button"
                onClick={() => {
                  cycleLedgerMode();
                  const next = useInventory.getState().ledgerMode;
                  const labels = {
                    standard: '⚖️ Ledger Law: Standard (Blueprint Crafting + Stoichiometric Reactors)',
                    strict: '🔬 Ledger Law: Strict Mass Conservation (All Labs Deplete Stock)',
                    blueprint: '🔓 Ledger Law: Pure Unlock-Tree (Discovered Stock Non-Depleting)',
                  };
                  useStore.getState().showMessage(labels[next] || labels.standard);
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/15 text-left flex items-center justify-between text-cyan-200 cursor-pointer"
              >
                <span>Ledger Law</span>
                <span className="text-[9px] uppercase font-bold text-amber-300">
                  {ledgerMode === 'strict' ? 'Strict' : ledgerMode === 'blueprint' ? 'Blueprint' : 'Standard'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportTimeCapsule();
                  setIsSystemMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/15 text-left flex items-center gap-2 text-slate-200 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Export Time Capsule</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  fileInputRef.current?.click();
                  setIsSystemMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-emerald-500/15 text-left flex items-center gap-2 text-slate-200 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Import Time Capsule</span>
              </button>
              <button
                type="button"
                onClick={handleToggleAudio}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/15 text-left flex items-center justify-between text-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>Acoustic Audio</span>
                </span>
                <span className="text-[9px] uppercase text-slate-400">{isMuted ? 'Muted' : 'On'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  useStore.getState().setIsCreditsModalOpen(true);
                  setIsSystemMenuOpen(false);
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/15 text-left flex items-center gap-2 text-slate-200 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-cyan-400" />
                <span>Credits &amp; Licenses</span>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onToggleGuide}
          className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
            isGuideOpen
              ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
              : 'bg-[#090f1d] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Compass className="w-3 h-3 text-cyan-400" />
          <span className="hidden md:inline">Log</span>
          <span className="text-[9px] text-cyan-400">
            ({completedMilestonesCount}/{totalMilestonesCount})
          </span>
        </button>

        <button
          onClick={onOpenNotebook}
          className="px-2 py-1 rounded-lg bg-[#090f1d] hover:bg-slate-800/80 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
        >
          <BookOpen className="w-3 h-3 text-cyan-400" />
          <span className="hidden md:inline">Codex</span>
          <span className="text-[9px] text-slate-400">({discoveredCount})</span>
        </button>
      </div>
    </header>
  );
};

export default CosmicCommandBar;
