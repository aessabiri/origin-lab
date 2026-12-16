import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Compass,
  Navigation as NavIcon,
  Zap,
  Lock,
  CheckCircle2,
  Sparkles,
  Target,
  MapPin,
} from 'lucide-react';
import {
  GALAXY_SECTORS,
  MAIN_ROUTE_SECTORS,
  GALAXY_EDGES,
  getSectorById,
} from '../constants/galaxySectors';
import { CANDIDATE_EXOPLANETS } from '../constants/exoplanets';
import { useAstrogationStore } from '../store/astrogationStore';
import { useStore } from '../store';
import { getStarshipDeckById } from '../constants/starshipDecks';
import { cosmicAudio } from '../utils/cosmicAudioBus';

const EPOCH_LABELS = [
  'Big Bang',
  'Primordial Plasma',
  'Stellar Dawn',
  'Galactic Noon',
  'Solar Accretion',
  'Planetary Biosphere',
];

const GalaxyAstrogationModal = () => {
  const isGalaxyMapOpen = useAstrogationStore((s) => s.isGalaxyMapOpen);
  const setIsGalaxyMapOpen = useAstrogationStore((s) => s.setIsGalaxyMapOpen);
  const currentSectorId = useAstrogationStore((s) => s.currentSectorId);
  const selectedWaypointId = useAstrogationStore((s) => s.selectedWaypointId);
  const unlockedSectorIds = useAstrogationStore((s) => s.unlockedSectorIds);
  const visitedSectorIds = useAstrogationStore((s) => s.visitedSectorIds);
  const claimedAnomalyIds = useAstrogationStore((s) => s.claimedAnomalyIds);
  const totalJumpsCompleted = useAstrogationStore((s) => s.totalJumpsCompleted);
  const selectWaypoint = useAstrogationStore((s) => s.selectWaypoint);
  const setFlightModeEnabled = useAstrogationStore((s) => s.setFlightModeEnabled);
  const arriveAtSector = useAstrogationStore((s) => s.arriveAtSector);

  const targetPlanet = useStore((s) => s.targetPlanet);
  const simulationMode = useStore((s) => s.simulationMode);
  const selectCandidateExoplanet = useStore((s) => s.selectCandidateExoplanet);
  const setCurrentView = useStore((s) => s.setCurrentView);

  const [inspectedId, setInspectedId] = useState(selectedWaypointId || currentSectorId);

  useEffect(() => {
    setInspectedId(selectedWaypointId || currentSectorId);
  }, [selectedWaypointId, currentSectorId, isGalaxyMapOpen]);

  useEffect(() => {
    if (!isGalaxyMapOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsGalaxyMapOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isGalaxyMapOpen, setIsGalaxyMapOpen]);

  const unlockedSet = useMemo(() => new Set(unlockedSectorIds || []), [unlockedSectorIds]);
  const visitedSet = useMemo(() => new Set(visitedSectorIds || []), [visitedSectorIds]);
  const claimedSet = useMemo(() => new Set(claimedAnomalyIds || []), [claimedAnomalyIds]);

  const inspectedSector = useMemo(
    () => getSectorById(inspectedId) || getSectorById(currentSectorId) || GALAXY_SECTORS[0],
    [inspectedId, currentSectorId]
  );

  const currentSector = useMemo(
    () => getSectorById(currentSectorId) || GALAXY_SECTORS[0],
    [currentSectorId]
  );

  const unlockedMainCount = useMemo(
    () => MAIN_ROUTE_SECTORS.filter((s) => unlockedSet.has(s.id)).length,
    [unlockedSet]
  );

  if (!isGalaxyMapOpen) return null;

  const isInspectedUnlocked = unlockedSet.has(inspectedSector.id);
  const isInspectedCurrent = inspectedSector.id === currentSectorId;
  const isInspectedVisited = visitedSet.has(inspectedSector.id);
  const isInspectedClaimed = claimedSet.has(inspectedSector.id);
  const recDeck = getStarshipDeckById(inspectedSector.recommendedDeck);

  const handleLockAndSteer = () => {
    if (!isInspectedUnlocked) return;
    selectWaypoint(inspectedSector.id);
    setFlightModeEnabled(true);
    setIsGalaxyMapOpen(false);
    setCurrentView('universe');
  };

  const handleAutopilotJump = () => {
    if (!isInspectedUnlocked) return;
    cosmicAudio.playHyperspaceWarp();
    selectWaypoint(inspectedSector.id);
    const result = arriveAtSector(inspectedSector.id);
    setIsGalaxyMapOpen(false);
    setCurrentView('universe');
    if (result && typeof window !== 'undefined') {
      const sim = window.__ORIGIN_SIM_MANAGER__;
      if (sim && typeof sim.setEpoch === 'function') {
        sim.setEpoch(inspectedSector.epochIndex);
      }
    }
  };

  const handleGoToRecommendedDeck = () => {
    setIsGalaxyMapOpen(false);
    setCurrentView(inspectedSector.recommendedDeck || 'universe');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Galaxy Astrogation Map"
      className="fixed inset-0 z-[95] bg-[#02050b]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsGalaxyMapOpen(false);
      }}
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#060c18] border border-white/[0.1] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="px-4 py-3 bg-[#040811] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/35 flex items-center justify-center text-cyan-300 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-mono text-xs sm:text-sm font-bold tracking-[0.14em] text-white uppercase truncate">
                  Galaxy Astrogation Chart
                </h2>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-mono text-[10px] font-bold">
                  {unlockedMainCount}/10 SECTORS
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-400 truncate">
                Target World: <span className="text-emerald-300">{targetPlanet?.name || 'Earth (Sol-III)'}</span> · Current:{' '}
                <span className="text-cyan-200">{currentSector.code}</span> · Jumps: {totalJumpsCompleted}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#080f1d] border border-white/[0.08] font-mono text-[10px] text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>{currentSector.distanceRemainingKly.toFixed(1)} kly to Target</span>
            </span>
            <button
              type="button"
              onClick={() => setIsGalaxyMapOpen(false)}
              aria-label="Close Galaxy Map"
              className="p-1.5 rounded-lg bg-[#080f1d] hover:bg-slate-800 border border-white/[0.1] text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Body: 2D SVG Tactical Chart + Right Inspector */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
          {/* Left: Zero-WebGL 2D SVG Star-Route Chart */}
          <div className="flex-1 relative bg-[#030711] p-3 sm:p-4 flex flex-col min-h-[300px] lg:min-h-0">
            <div className="flex items-center justify-between gap-2 mb-2 px-1 font-mono text-[10px] text-slate-400">
              <span>PROGRESSIVE MILESTONE VECTOR · EACH MILESTONE REVEALS ONE STEP CLOSER</span>
              <span className="hidden sm:inline text-slate-500">HOTKEY [M]</span>
            </div>

            <div className="flex-1 relative rounded-xl bg-[#040811] border border-white/[0.08] overflow-hidden flex items-center justify-center">
              <svg
                viewBox="0 0 1000 560"
                className="w-full h-full max-h-[520px]"
                role="img"
                aria-label="Interactive Galactic Astrogation Route"
              >
                {/* Background coordinate grid & range rings centered on target planet */}
                <g opacity="0.16" stroke="#38bdf8" fill="none">
                  <circle cx="924" cy="112" r="110" strokeWidth="1" strokeDasharray="4 6" />
                  <circle cx="924" cy="112" r="240" strokeWidth="1" strokeDasharray="4 8" />
                  <circle cx="924" cy="112" r="410" strokeWidth="1" strokeDasharray="4 10" />
                  <circle cx="924" cy="112" r="610" strokeWidth="1" strokeDasharray="4 12" />
                  <circle cx="924" cy="112" r="820" strokeWidth="1" strokeDasharray="4 14" />
                </g>

                {/* Subtle galactic spiral arm guides */}
                <path
                  d="M 40 500 Q 320 340 590 230 T 940 96"
                  fill="none"
                  stroke="#0ea5e9"
                  strokeOpacity="0.14"
                  strokeWidth="44"
                  strokeLinecap="round"
                />
                <path
                  d="M 60 470 Q 350 325 600 220 T 930 110"
                  fill="none"
                  stroke="#22d3ee"
                  strokeOpacity="0.12"
                  strokeWidth="12"
                  strokeLinecap="round"
                />

                {/* Route edges */}
                {GALAXY_EDGES.map((edge) => {
                  const from = getSectorById(edge.from);
                  const to = getSectorById(edge.to);
                  if (!from || !to) return null;
                  const bothUnlocked = unlockedSet.has(from.id) && unlockedSet.has(to.id);
                  const strokeColor = bothUnlocked
                    ? edge.isBranch
                      ? '#f59e0b'
                      : '#22d3ee'
                    : '#334155';
                  return (
                    <line
                      key={`${edge.from}-${edge.to}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={strokeColor}
                      strokeWidth={bothUnlocked ? (edge.isBranch ? 2 : 2.8) : 1.5}
                      strokeDasharray={bothUnlocked ? (edge.isBranch ? '6 5' : 'none') : '5 7'}
                      strokeOpacity={bothUnlocked ? 0.85 : 0.45}
                    />
                  );
                })}

                {/* Sector nodes */}
                {GALAXY_SECTORS.map((sector) => {
                  const unlocked = unlockedSet.has(sector.id);
                  const visited = visitedSet.has(sector.id);
                  const isCurrent = sector.id === currentSectorId;
                  const isInspected = sector.id === inspectedSector.id;
                  const isWaypoint = sector.id === selectedWaypointId;

                  const nodeColor = !unlocked
                    ? '#475569'
                    : sector.isTerminus
                    ? '#10b981'
                    : sector.isAnomaly
                    ? '#f59e0b'
                    : visited
                    ? '#34d399'
                    : '#22d3ee';

                  return (
                    <g
                      key={sector.id}
                      transform={`translate(${sector.x}, ${sector.y})`}
                      onClick={() => setInspectedId(sector.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`${sector.code} ${sector.name}${unlocked ? '' : ' (Locked)'}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setInspectedId(sector.id);
                        }
                      }}
                    >
                      {/* Outer selection / current reticle */}
                      {isInspected && (
                        <circle
                          r={sector.isTerminus ? 24 : 18}
                          fill="none"
                          stroke="#f8fafc"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                          opacity="0.9"
                        />
                      )}
                      {isCurrent && (
                        <circle
                          r={sector.isTerminus ? 29 : 22}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="1.8"
                          opacity="0.7"
                        />
                      )}
                      {isWaypoint && !isCurrent && unlocked && (
                        <circle
                          r={sector.isTerminus ? 26 : 20}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="1.5"
                          opacity="0.85"
                        />
                      )}

                      {/* Node geometry */}
                      {sector.isAnomaly ? (
                        <polygon
                          points="0,-11 11,0 0,11 -11,0"
                          fill={unlocked ? '#0b1324' : '#080f1d'}
                          stroke={nodeColor}
                          strokeWidth={isInspected ? 2.6 : 2}
                        />
                      ) : (
                        <circle
                          r={sector.isTerminus ? 14 : 10}
                          fill={unlocked ? (visited ? '#064e3b' : '#082032') : '#0b1220'}
                          stroke={nodeColor}
                          strokeWidth={isInspected ? 2.8 : 2}
                        />
                      )}

                      {/* Center dot */}
                      <circle r={sector.isTerminus ? 4.5 : 3.2} fill={nodeColor} />

                      {/* Label */}
                      <text
                        y={sector.isAnomaly ? 24 : -17}
                        textAnchor="middle"
                        fill={unlocked ? '#e2e8f0' : '#64748b'}
                        fontSize="10.5"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        fontWeight="700"
                      >
                        {sector.isTerminus ? 'TARGET PLANET' : sector.code}
                      </text>
                      {isCurrent && (
                        <text
                          y={26}
                          textAnchor="middle"
                          fill="#22d3ee"
                          fontSize="9"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          fontWeight="700"
                        >
                          ▲ USV DEMIURGE
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Compact Legend */}
            <div className="mt-2.5 flex flex-wrap items-center gap-4 px-1 font-mono text-[10px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-cyan-400 bg-cyan-950" />
                Unlocked Vector
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400 bg-emerald-950" />
                Visited / Target
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rotate-45 border-2 border-amber-400 bg-slate-900" />
                Anomaly Harvest
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-600 bg-slate-900" />
                Fog of War (Milestone Locked)
              </span>
            </div>
          </div>

          {/* Right: Sector Telemetry & Action Inspector */}
          <aside className="w-full lg:w-80 xl:w-96 bg-[#040811] border-t lg:border-t-0 lg:border-l border-white/[0.08] p-4 flex flex-col justify-between gap-4 shrink-0 lg:overflow-y-auto custom-scrollbar">
            <div className="space-y-3.5 text-left">
              {/* Status Badge */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-cyan-300">
                  {inspectedSector.code}
                </span>
                {isInspectedCurrent ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 font-mono text-[9.5px] font-bold">
                    <MapPin className="w-3 h-3" /> CURRENT SECTOR
                  </span>
                ) : !isInspectedUnlocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 border border-white/10 text-slate-400 font-mono text-[9.5px] font-bold">
                    <Lock className="w-3 h-3" /> FOG OF WAR
                  </span>
                ) : isInspectedVisited ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono text-[9.5px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> SURVEYED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[9.5px] font-bold">
                    <Target className="w-3 h-3" /> READY TO CHART
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {inspectedSector.isTerminus
                    ? `${targetPlanet?.name || 'Earth (Sol-III)'} — Terminus`
                    : inspectedSector.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  {inspectedSector.biomeDesc}
                </p>
              </div>

              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-[#080f1d] border border-white/[0.08]">
                  <div className="font-mono text-[9px] uppercase text-slate-500">
                    Distance to Planet
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-cyan-300">
                    {inspectedSector.distanceRemainingKly.toFixed(1)} kly
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#080f1d] border border-white/[0.08]">
                  <div className="font-mono text-[9px] uppercase text-slate-500">
                    Cosmic Epoch
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-200 truncate">
                    {EPOCH_LABELS[inspectedSector.epochIndex] || 'Deep Space'}
                  </div>
                </div>
              </div>

              {/* Recommended Deck */}
              <div className="p-2.5 rounded-lg bg-[#080f1d] border border-white/[0.08] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[9px] uppercase text-slate-500">
                    Recommended Starship Deck
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-white truncate">
                    {recDeck.badge} {recDeck.deckCode} · {recDeck.shortLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGoToRecommendedDeck}
                  className="px-2 py-1 rounded bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] font-mono text-[10px] text-cyan-300 cursor-pointer shrink-0"
                >
                  Open Deck →
                </button>
              </div>

              {/* Anomaly Survey Reward */}
              {Array.isArray(inspectedSector.surveyReward) && (
                <div className="p-3 rounded-lg bg-amber-500/[0.08] border border-amber-400/30 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold text-amber-300 uppercase">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Deep-Space Survey Harvest
                    </span>
                    <span>{isInspectedClaimed ? 'CLAIMED' : 'ONE-TIME'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedSector.surveyReward.map((r) => (
                      <span
                        key={`${r.category}-${r.type}`}
                        className="px-2 py-0.5 rounded bg-[#080f1d] border border-amber-400/30 font-mono text-[10px] text-amber-200"
                      >
                        {r.label || `+${r.amount} ${r.type}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Unlock Condition Card for locked sectors */}
              {!isInspectedUnlocked && (
                <div className="p-3 rounded-lg bg-slate-900/90 border border-amber-400/30 space-y-1">
                  <div className="font-mono text-[10px] font-bold text-amber-300 uppercase">
                    Unlock Requirement
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {inspectedSector.unlockHint}
                  </p>
                </div>
              )}

              {/* Candidate Target Exoplanets Selector */}
              <div
                aria-label="Candidate Target Exoplanets"
                className="p-3 rounded-lg bg-[#080f1d] border border-white/[0.08] space-y-2"
              >
                <div className="flex items-center justify-between font-mono text-[9.5px] font-bold uppercase text-cyan-300">
                  <span>🪐 Candidate Target Worlds</span>
                  <span className="text-slate-400">{(targetPlanet?.gravityG ?? 1.0).toFixed(2)}G</span>
                </div>
                <div className="space-y-1.5">
                  {CANDIDATE_EXOPLANETS.map((exo) => {
                    const isExoUnlocked =
                      simulationMode === 'science_sandbox' ||
                      exo.id === 'sol_iii_earth' ||
                      unlockedSet.has(exo.minUnlockSectorId);
                    const isLockedWorld =
                      (targetPlanet?.id && targetPlanet.id === exo.id) ||
                      targetPlanet?.name === exo.name;
                    return (
                      <div
                        key={exo.id}
                        className={`p-2 rounded-lg border transition-colors ${
                          isLockedWorld
                            ? 'bg-emerald-500/12 border-emerald-400/50'
                            : isExoUnlocked
                            ? 'bg-[#040811] border-white/[0.08]'
                            : 'bg-[#040811]/60 border-white/[0.05] opacity-55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono text-[10.5px] font-bold text-white truncate">
                              {exo.name}
                            </div>
                            <div className="font-mono text-[9px] text-slate-400 truncate">
                              {exo.gravityG.toFixed(2)}G · UV {exo.uvFluxMultiplier}× · pO₂ {exo.alveolarPO2MmHg}
                            </div>
                          </div>
                          {isExoUnlocked ? (
                            <button
                              type="button"
                              disabled={isLockedWorld}
                              onClick={() => selectCandidateExoplanet(exo.id)}
                              className={`px-2 py-1 rounded font-mono text-[9px] font-bold uppercase shrink-0 border transition-colors ${
                                isLockedWorld
                                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 cursor-default'
                                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/40 text-cyan-200 cursor-pointer'
                              }`}
                            >
                              {isLockedWorld ? '✓ Locked' : 'Lock Target'}
                            </button>
                          ) : (
                            <span className="font-mono text-[8.5px] text-slate-500 shrink-0">
                              🔒 Chart Sector
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] text-slate-400 leading-snug">
                          {exo.survivalBrief}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="space-y-2 pt-2 border-t border-white/[0.08]">
              {isInspectedUnlocked ? (
                <>
                  <button
                    type="button"
                    onClick={handleLockAndSteer}
                    className="w-full py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-100 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <NavIcon className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Lock Beacon &amp; Steer Ship</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAutopilotJump}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-emerald-300" />
                    <span>
                      {isInspectedCurrent
                        ? 'Re-Align & Dock on Bridge'
                        : 'Autopilot Hyperspace Jump'}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleGoToRecommendedDeck}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-100 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Complete Milestone on {recDeck.shortLabel} →</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default GalaxyAstrogationModal;
