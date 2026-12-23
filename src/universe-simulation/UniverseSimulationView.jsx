import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { SimulationManager, Epoch } from './SimulationManager';
import { useStore } from '../store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useInventory } from '../store/inventory';
import { useBioStore } from '../biology-lab/store';
import { useAnatomyStore, computeSystemicHomeostasis } from '../anatomy-lab/store';
import { computeNextStarshipObjective } from '../constants/starshipDecks';
import { getSectorById, MAIN_ROUTE_SECTORS } from '../constants/galaxySectors';
import { useAstrogationStore } from '../store/astrogationStore';
import { cosmicAudio } from '../utils/cosmicAudioBus';
import {
  useCosmicClockStore,
  epochIndexToCosmicYears,
  cosmicYearsToEpochIndex
} from '../store/cosmicClockStore';

const EARTH_ERAS = [
  { name: 'Hadean', val: 0.0, storeEra: 'HADEAN' },
  { name: 'Archean', val: 0.4, storeEra: 'ARCHEAN' },
  { name: 'Proterozoic', val: 0.7, storeEra: 'PROTEROZOIC' },
  { name: 'Modern', val: 1.0, storeEra: 'PHANEROZOIC' }
];

const UniverseSimulationView = () => {
  const containerRef = useRef(null);
  const managerRef = useRef(null);
  const cockpitActionRef = useRef(null);

  const setCurrentView = useStore((state) => state.setCurrentView);
  const showMessage = useStore((state) => state.showMessage);
  const simulationMode = useStore((state) => state.simulationMode);
  const setSimulationMode = useStore((state) => state.setSimulationMode);
  const campaignCompleted = useStore((state) => state.campaignCompleted);
  const targetPlanet = useStore((state) => state.targetPlanet);
  const setIsBirthModalOpen = useStore((state) => state.setIsBirthModalOpen);

  const elements = useInventory((state) => state.elements);
  const compounds = useInventory((state) => state.compounds);
  const discoveredItems = useInventory((state) => state.discoveredItems);

  const foldedProteins = useBioStore((state) => state.foldedProteins) || [];
  const assembledOrganelles = useBioStore((state) => state.assembledOrganelles) || [];
  const differentiatedCells = useBioStore((state) => state.differentiatedCells) || [];
  const engineeredTissues = useBioStore((state) => state.engineeredTissues) || [];

  const assembledBones = useAnatomyStore((state) => state.assembledBones) || [];
  const bioprintedTissues = useAnatomyStore((state) => state.bioprintedTissues) || {};
  const proteinPurityScores = useBioStore((state) => state.proteinPurityScores);
  const boneMineralDensityScore = useBioStore((state) => state.boneMineralDensityScore);
  const activePathology = useAnatomyStore((state) => state.activePathology);

  const era = usePlanetaryStore((state) => state.era);
  const setPlanetaryEra = usePlanetaryStore((state) => state.setEra);
  const atmosphere = usePlanetaryStore((state) => state.atmosphere);
  const seededOrganism = usePlanetaryStore((state) => state.seededOrganism);
  const cladogram = usePlanetaryStore((state) => state.cladogram) || [];

  const cosmicAgeYears = useCosmicClockStore((state) => state.cosmicAgeYears);
  const compiledGenome = useCosmicClockStore((state) => state.compiledGenome);
  const igniteBigBangToPlasma = useCosmicClockStore((state) => state.igniteBigBangToPlasma);
  const lastSyncedEpochRef = useRef(cosmicYearsToEpochIndex(cosmicAgeYears));

  const currentSectorId = useAstrogationStore((state) => state.currentSectorId);
  const selectedWaypointId = useAstrogationStore((state) => state.selectedWaypointId);
  const unlockedSectorIds = useAstrogationStore((state) => state.unlockedSectorIds);
  const flightModeEnabled = useAstrogationStore((state) => state.flightModeEnabled);
  const toggleFlightMode = useAstrogationStore((state) => state.toggleFlightMode);
  const setIsGalaxyMapOpen = useAstrogationStore((state) => state.setIsGalaxyMapOpen);
  const syncMilestoneProgress = useAstrogationStore((state) => state.syncMilestoneProgress);
  const arriveAtSector = useAstrogationStore((state) => state.arriveAtSector);

  const [currentEpoch, setCurrentEpoch] = useState(() => cosmicYearsToEpochIndex(cosmicAgeYears));
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selectedPlanetIndex, setSelectedPlanetIndex] = useState(null);
  const [earthEraIndex, setEarthEraIndex] = useState(3);
  const [hoveredCockpitBtn, setHoveredCockpitBtn] = useState(null);
  const [bigBangStatus, setBigBangStatus] = useState(null);
  const [isPureSpace, setIsPureSpace] = useState(false);
  const [flightTelemetry, setFlightTelemetry] = useState(null);
  const gimbalDragRef = useRef(null);
  const hasInitializedAstroSyncRef = useRef(false);

  const togglePureSpace = useCallback(() => {
    setIsPureSpace((prev) => {
      const next = !prev;
      managerRef.current?.setCockpitVisible(!next && currentEpoch !== Epoch.BIG_BANG);
      return next;
    });
  }, [currentEpoch]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key?.toLowerCase();
      if (key === 'h') {
        togglePureSpace();
      } else if (key === 'f' && currentEpoch !== Epoch.BIG_BANG) {
        toggleFlightMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePureSpace, toggleFlightMode, currentEpoch]);

  const systemicHomeostasis = useMemo(
    () =>
      computeSystemicHomeostasis({
        assembledBones,
        bioprintedTissues,
        activePathology,
        proteinPurityScores,
        boneMineralDensityScore,
        targetPlanet
      }),
    [
      assembledBones,
      bioprintedTissues,
      activePathology,
      proteinPurityScores,
      boneMineralDensityScore,
      targetPlanet
    ]
  );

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
        assembledBonesCount: assembledBones.length,
        bioprintedTissues,
        compiledGenome,
        targetPlanet,
        seededOrganism,
        atmosphere,
        cladogram,
        campaignCompleted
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
      campaignCompleted
    ]
  );

  const handleSelectEpoch = useCallback((epoch) => {
    if (!managerRef.current) return;
    lastSyncedEpochRef.current = epoch;
    setCurrentEpoch(epoch);
    managerRef.current.setEpoch(epoch);
    useCosmicClockStore.getState().setCosmicAgeYears(epochIndexToCosmicYears(epoch));
    setSelectedPlanetIndex(null);
  }, []);

  const handleBoardArkFromBigBang = useCallback(() => {
    igniteBigBangToPlasma();
    handleSelectEpoch(Epoch.PLASMA);
    managerRef.current?.setCockpitVisible(true);
    cosmicAudio.playSynthesisChord();
    showMessage('🛸 Starship Cockpit Online');
  }, [handleSelectEpoch, igniteBigBangToPlasma, showMessage]);

  const handleBoardArkRef = useRef(handleBoardArkFromBigBang);
  handleBoardArkRef.current = handleBoardArkFromBigBang;

  // Initialize Three.js Universe Simulation Engine + Pure 3D Cockpit Pass
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialEpoch = cosmicYearsToEpochIndex(useCosmicClockStore.getState().cosmicAgeYears);
    lastSyncedEpochRef.current = initialEpoch;
    const manager = new SimulationManager(container, initialEpoch);
    managerRef.current = manager;

    const handleFirstClick = () => {
      manager.initAudio();
      window.removeEventListener('mousedown', handleFirstClick);
    };
    window.addEventListener('mousedown', handleFirstClick);

    // Automatically materialize into the 3D Starship Cockpit after Big Bang cooldown
    manager.onArkReady(() => {
      handleBoardArkRef.current?.();
    });

    let lastStatusPush = 0;
    manager.onUpdate(() => {
      const now = performance.now();
      if (now - lastStatusPush > 120) {
        lastStatusPush = now;
        setBigBangStatus(manager.getBigBangStatus());
        if (manager.isFlightMode()) {
          setFlightTelemetry(manager.getFlightTelemetry());
        }
      }
    });

    manager.start();
    setBigBangStatus(manager.getBigBangStatus());

    return () => {
      window.removeEventListener('mousedown', handleFirstClick);
      manager.dispose();
      managerRef.current = null;
    };
  }, []);

  const activeWaypoint = useMemo(
    () => getSectorById(selectedWaypointId) || getSectorById(currentSectorId),
    [selectedWaypointId, currentSectorId]
  );

  const unlockedMainCount = useMemo(() => {
    const unlockedSet = new Set(unlockedSectorIds || []);
    return MAIN_ROUTE_SECTORS.filter((s) => unlockedSet.has(s.id)).length;
  }, [unlockedSectorIds]);

  // Push live multi-store state into the 3D Cockpit animated CanvasTextures
  useEffect(() => {
    if (!managerRef.current) return;
    const activeCurrentSec = getSectorById(currentSectorId);
    const activeWpSec = getSectorById(selectedWaypointId) || activeCurrentSec;
    managerRef.current.updateCockpitTelemetry({
      currentEpoch,
      cosmicAgeYears,
      simulationMode,
      elements,
      compounds,
      foldedProteins,
      assembledOrganelles,
      differentiatedCells,
      engineeredTissues,
      assembledBonesCount: assembledBones.length,
      bioprintedTissues,
      systemicO2DeliveryMlMin: systemicHomeostasis.systemicO2DeliveryMlMin,
      compiledGenome,
      targetPlanet,
      seededOrganism,
      era,
      atmosphere,
      nextObjective,
      speed,
      isPaused,
      astrogation: {
        currentSectorCode: activeCurrentSec?.code || 'SEC-01',
        waypointCode: activeWpSec?.code || 'SEC-01',
        distanceKly: activeCurrentSec?.distanceRemainingKly ?? 48.0,
        unlockedCount: unlockedMainCount,
        flightSpeedC: flightTelemetry?.speed ?? 0,
        flightEnabled: flightModeEnabled,
      },
    });
  }, [
    currentEpoch,
    cosmicAgeYears,
    simulationMode,
    elements,
    compounds,
    foldedProteins,
    assembledOrganelles,
    differentiatedCells,
    engineeredTissues,
    assembledBones.length,
    bioprintedTissues,
    systemicHomeostasis.systemicO2DeliveryMlMin,
    compiledGenome,
    targetPlanet,
    seededOrganism,
    era,
    atmosphere,
    nextObjective,
    speed,
    isPaused,
    currentSectorId,
    selectedWaypointId,
    unlockedMainCount,
    flightTelemetry,
    flightModeEnabled,
  ]);

  // Sync top/external CosmicClockStore age changes -> 3D Universe Engine
  useEffect(() => {
    const targetEpoch = cosmicYearsToEpochIndex(cosmicAgeYears);
    if (targetEpoch !== lastSyncedEpochRef.current) {
      lastSyncedEpochRef.current = targetEpoch;
      setCurrentEpoch(targetEpoch);
      if (managerRef.current) {
        managerRef.current.setEpoch(targetEpoch);
        setSelectedPlanetIndex(null);
      }
    }
  }, [cosmicAgeYears]);

  // Progressive galaxy astrogation milestone unlock synchronization
  useEffect(() => {
    const silent = !hasInitializedAstroSyncRef.current;
    hasInitializedAstroSyncRef.current = true;
    syncMilestoneProgress(
      nextObjective.stepIndex,
      { simulationMode, campaignCompleted },
      { silent }
    );
  }, [nextObjective.stepIndex, simulationMode, campaignCompleted, syncMilestoneProgress]);

  const handleSectorArrival = useCallback(
    (sectorId) => {
      const res = arriveAtSector(sectorId);
      if (!res?.sector) return;
      handleSelectEpoch(res.sector.epochIndex);
      managerRef.current?.getCockpitRig?.()?.triggerWarpKickback?.();
      cosmicAudio.playSynthesisChord();
    },
    [arriveAtSector, handleSelectEpoch]
  );

  // Sync flight mode & 3D waypoint beacon with SimulationManager
  useEffect(() => {
    const manager = managerRef.current;
    if (!manager) return;
    const allowFlight = flightModeEnabled && currentEpoch !== Epoch.BIG_BANG;
    manager.setFlightMode(allowFlight);
    const wp = getSectorById(selectedWaypointId) || getSectorById(currentSectorId);
    if (wp) {
      manager.setWaypointTarget(wp.id, wp.beaconDirection, wp.name, handleSectorArrival);
    }
    if (allowFlight) {
      setFlightTelemetry(manager.getFlightTelemetry());
    } else {
      setFlightTelemetry(null);
    }
  }, [flightModeEnabled, currentEpoch, selectedWaypointId, currentSectorId, handleSectorArrival]);

  const handleTogglePause = useCallback(() => {
    if (!managerRef.current) return;
    const paused = managerRef.current.togglePause();
    setIsPaused(paused);
    useCosmicClockStore.getState().setTimeScale(paused ? 0 : speed >= 25 ? 100 : speed >= 5 ? 10 : 1);
  }, [speed]);

  const handleSpeedChange = useCallback((newSpeed) => {
    if (!managerRef.current) return;
    managerRef.current.setTimeScale(newSpeed);
    setSpeed(newSpeed);
    if (!isPaused) {
      useCosmicClockStore.getState().setTimeScale(newSpeed >= 25 ? 100 : newSpeed >= 5 ? 10 : 1);
    }
  }, [isPaused]);

  const handleSelectPlanet = useCallback((index) => {
    if (!managerRef.current) return;
    setSelectedPlanetIndex(index);
    managerRef.current.focusOnIndex(index);

    if (index !== null) {
      const stage = managerRef.current.getCurrentStage();
      if (stage && stage.planets && stage.planets[index]) {
        const planet = stage.planets[index];
        const scan = planet.scanData;
        const rawScore = scan ? Math.round((scan.o2 * 2 + scan.h2o) / 2.5) : 0;
        const score = planet.name === 'Earth' ? Math.max(88, rawScore) : rawScore;
        const gravityMap = {
          Mercury: 0.38,
          Venus: 0.9,
          Earth: 1.0,
          Mars: 0.38,
          Jupiter: 2.53,
          Saturn: 1.07,
          Uranus: 0.89,
          Neptune: 1.14
        };
        useStore.getState().setTargetPlanet({
          name: planet.name === 'Earth' ? 'Earth (Sol-III)' : planet.name,
          habitabilityScore: score,
          gravityG: gravityMap[planet.name] ?? 1.0,
          atmosphere: planet.atmosphere || 'Unknown'
        });
      }
    }
  }, []);

  const handleDeploySeed = useCallback(() => {
    if (!managerRef.current) return;
    if (currentEpoch !== Epoch.EARTH) {
      setCurrentEpoch(Epoch.EARTH);
      lastSyncedEpochRef.current = Epoch.EARTH;
      useCosmicClockStore.getState().setCosmicAgeYears(epochIndexToCosmicYears(Epoch.EARTH));
      setSelectedPlanetIndex(null);
      managerRef.current.setEpoch(Epoch.EARTH);
      setTimeout(() => {
        if (managerRef.current) {
          managerRef.current.setEarthStage(1.0);
          managerRef.current.deploySeed();
        }
      }, 2100);
    } else {
      managerRef.current.setEarthStage(1.0);
      setEarthEraIndex(3);
      managerRef.current.deploySeed();
    }
    useInventory.getState().markDiscovered('LUCA');
    showMessage('🌱 LUCA Biosphere Seeded');
  }, [currentEpoch, showMessage]);

  cockpitActionRef.current = (btn) => {
    if (!btn) return;
    if (btn.action === 'launch_lab' && btn.targetView) {
      cosmicAudio.playSynthesisChord();
      setCurrentView(btn.targetView);
      return;
    }
    if (btn.action === 'select_epoch' && typeof btn.epochIndex === 'number') {
      handleSelectEpoch(btn.epochIndex);
      cosmicAudio.playChime(587, 0.16, 'sine');
      return;
    }
    if (btn.action === 'step_epoch') {
      const next = Math.max(Epoch.BIG_BANG, Math.min(Epoch.EARTH, currentEpoch + (btn.delta || 0)));
      handleSelectEpoch(next);
      cosmicAudio.playChime(587, 0.16, 'sine');
      return;
    }
    if (btn.action === 'cycle_speed') {
      if (isPaused) {
        handleTogglePause();
        handleSpeedChange(1);
      } else if (speed === 1) {
        handleSpeedChange(5);
      } else if (speed === 5) {
        handleSpeedChange(25);
      } else {
        handleTogglePause();
      }
      cosmicAudio.playChime(660, 0.14, 'triangle');
      return;
    }
    if (btn.action === 'cycle_planet_or_era') {
      if (currentEpoch === Epoch.EARTH) {
        const nextIdx = (earthEraIndex + 1) % EARTH_ERAS.length;
        const eraObj = EARTH_ERAS[nextIdx];
        setEarthEraIndex(nextIdx);
        managerRef.current?.setEarthStage(eraObj.val);
        if (setPlanetaryEra && eraObj.storeEra) {
          setPlanetaryEra(eraObj.storeEra);
        }
        if (nextIdx === EARTH_ERAS.length - 1) {
          managerRef.current?.deploySeed();
        }
        cosmicAudio.playChime(620, 0.14, 'sine');
      } else {
        if (currentEpoch !== Epoch.SOLAR_SYSTEM) {
          handleSelectEpoch(Epoch.SOLAR_SYSTEM);
        }
        const nextIdx = selectedPlanetIndex === null ? 2 : (selectedPlanetIndex + 1) % 8;
        handleSelectPlanet(nextIdx);
        cosmicAudio.playChime(700, 0.14, 'triangle');
      }
      return;
    }
    if (btn.action === 'primary_mission') {
      if (nextObjective.isReadyForBirth || nextObjective.isCampaignComplete) {
        setIsBirthModalOpen(true);
      } else if (currentEpoch === Epoch.EARTH) {
        handleDeploySeed();
      } else {
        setCurrentView(nextObjective.deckId);
      }
      return;
    }
    if (btn.action === 'toggle_mode') {
      const nextMode = simulationMode === 'science_sandbox' ? 'campaign' : 'science_sandbox';
      setSimulationMode(nextMode);
      cosmicAudio.playChime(784, 0.18, 'sine');
      showMessage(nextMode === 'science_sandbox' ? '🔬 Science Sandbox' : '🛸 Campaign Mode');
    }
  };

  const handleCanvasPointerMove = useCallback((e) => {
    if (!managerRef.current) return;
    const hit = managerRef.current.handleCockpitPointerMove(e.clientX, e.clientY);
    setHoveredCockpitBtn((prev) => (prev?.id === hit?.id ? prev : hit));
  }, []);

  const handleCanvasPointerDown = useCallback((e) => {
    if (!managerRef.current) return;
    const hit = managerRef.current.handleCockpitPointerDown(e.clientX, e.clientY, (btnData) => {
      cockpitActionRef.current?.(btnData);
    });
    if (hit) {
      cosmicAudio.playChime(480, 0.12, 'triangle');
    }
  }, []);

  // Clean icon-driven Epoch 0 Singularity action resolver
  const handleBigBangOrbAction = () => {
    const st = bigBangStatus?.stateName;
    if (!st || st === 'META_VOID') {
      managerRef.current?.approachBlackSphere();
      setBigBangStatus(managerRef.current?.getBigBangStatus());
      cosmicAudio.playChime(280, 0.25, 'sine');
    } else if (st === 'HORIZON_BREACH' || st === 'MANDELBULB_NEXUS') {
      managerRef.current?.triggerSymmetryPulse(0.35);
      setBigBangStatus(managerRef.current?.getBigBangStatus());
      cosmicAudio.playChime(360 + (bigBangStatus?.symmetryCharge || 0) * 440, 0.2, 'sawtooth');
    } else if (st === 'SINGULARITY') {
      managerRef.current?.triggerSymmetryPulse(1.0);
      setBigBangStatus(managerRef.current?.getBigBangStatus());
      cosmicAudio.playSynthesisChord();
    } else if (st === 'INFLATION_BANG') {
      handleBoardArkFromBigBang();
    }
  };

  const orbCharge =
    bigBangStatus?.stateName === 'INFLATION_BANG'
      ? bigBangStatus?.cooldownProgress || 0
      : bigBangStatus?.symmetryCharge || 0;

  return (
    <div className="w-full h-full relative overflow-hidden bg-black select-none font-sans text-white">
      {/* 100% Pure 3D Universe + 3D Cockpit WebGL Canvas (Zero 2D side/top panels) */}
      <div
        ref={containerRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerLeave={() => {
          setHoveredCockpitBtn(null);
          managerRef.current?.getCockpitRig?.()?.setPointerNdc?.(0, 0);
        }}
        onPointerDown={handleCanvasPointerDown}
        className={`w-full h-full absolute inset-0 ${
          hoveredCockpitBtn
            ? 'cursor-pointer'
            : currentEpoch === Epoch.BIG_BANG
            ? 'cursor-crosshair'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* Minimalist Target-Lock Reticle overlay in Solar System */}
      {currentEpoch === Epoch.SOLAR_SYSTEM && selectedPlanetIndex !== null && (
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
          <div className="-translate-y-16 w-40 h-40 rounded-full border border-cyan-400/35 flex items-center justify-center">
            <div className="w-28 h-28 rounded-full border border-dashed border-cyan-300/50 animate-[spin_18s_linear_infinite]" />
          </div>
        </div>
      )}

      {/* Unobtrusive Top-Right Guided Objective & Pure Space HUD Pill */}
      {currentEpoch !== Epoch.BIG_BANG && (
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 pointer-events-auto max-w-[calc(100vw-1.5rem)]">
          {!isPureSpace && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (nextObjective.isReadyForBirth || nextObjective.isCampaignComplete) {
                    setIsBirthModalOpen(true);
                  } else {
                    setCurrentView(nextObjective.deckId);
                  }
                }}
                title={nextObjective.detail}
                className="px-2.5 py-1.5 rounded-full bg-[#050b18]/85 hover:bg-[#0a162e]/95 border border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.22)] backdrop-blur-xl flex items-center gap-1.5 text-[10px] font-mono font-bold text-cyan-100 cursor-pointer transition-all max-w-[230px] sm:max-w-[320px]"
              >
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] shrink-0">
                  {nextObjective.isCampaignComplete ? '✓' : `${nextObjective.stepIndex}/10`}
                </span>
                <span className="truncate">{nextObjective.title}</span>
                <span className="text-cyan-300 shrink-0">→</span>
              </button>

              <button
                type="button"
                aria-label="Open Galaxy Map"
                onClick={() => setIsGalaxyMapOpen(true)}
                title="Open Progressive Galaxy Astrogation Chart (M)"
                className="px-2.5 py-1.5 rounded-full bg-[#050b18]/85 hover:bg-cyan-500/20 border border-cyan-400/40 hover:border-cyan-300/70 backdrop-blur-xl text-[10px] font-mono font-bold uppercase text-cyan-200 hover:text-white cursor-pointer transition-all shrink-0"
              >
                🗺️ Galaxy ({unlockedMainCount}/10) [M]
              </button>

              <button
                type="button"
                aria-label="Toggle Ship Steering"
                onClick={toggleFlightMode}
                title="Toggle Kinematic Ship Steering (F)"
                className={`px-2.5 py-1.5 rounded-full border backdrop-blur-xl text-[10px] font-mono font-bold uppercase cursor-pointer transition-all shrink-0 ${
                  flightModeEnabled
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : 'bg-[#050b18]/85 hover:bg-emerald-500/15 border-white/15 hover:border-emerald-400/50 text-slate-200 hover:text-emerald-200'
                }`}
              >
                ✈️ {flightModeEnabled ? 'Steer ON [F]' : 'Steer [F]'}
              </button>

              <button
                type="button"
                onClick={() => useStore.getState().setIsDeckMapOpen(true)}
                title="Open Starship Decks"
                className="px-2.5 py-1.5 rounded-full bg-[#050b18]/85 hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-400/50 backdrop-blur-xl text-[10px] font-mono font-bold uppercase text-slate-200 hover:text-white cursor-pointer transition-all shrink-0"
              >
                🚀 Decks
              </button>

              <button
                type="button"
                aria-label="Open Universal Codex"
                onClick={() => useStore.getState().setIsCodexVisible(true)}
                title="Open Universal Codex (C)"
                className="px-2.5 py-1.5 rounded-full bg-[#050b18]/85 hover:bg-amber-500/20 border border-amber-400/40 hover:border-amber-300/70 backdrop-blur-xl text-[10px] font-mono font-bold uppercase text-amber-200 hover:text-white cursor-pointer transition-all shrink-0"
              >
                📖 Codex [C]
              </button>
            </>
          )}

          <button
            type="button"
            onClick={togglePureSpace}
            title="Toggle Pure Space Immersion Mode (H)"
            className={`px-2.5 py-1.5 rounded-full border backdrop-blur-xl text-[10px] font-mono font-bold uppercase cursor-pointer transition-all shrink-0 ${
              isPureSpace
                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                : 'bg-[#050b18]/85 hover:bg-cyan-500/20 border-white/15 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-200'
            }`}
          >
            {isPureSpace ? '[H] Show HUD' : '[H] Pure Space'}
          </button>

          <button
            type="button"
            aria-label="Game Settings"
            onClick={() => useStore.getState().setIsSettingsModalOpen(true)}
            title="Game Settings"
            className="w-8 h-8 rounded-full bg-[#050b18]/85 hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-400/50 backdrop-blur-xl text-xs flex items-center justify-center text-slate-200 hover:text-cyan-200 cursor-pointer transition-all shrink-0"
          >
            ⚙️
          </button>
        </div>
      )}

      {/* Icon-Centric Minimal Floating Badge when hovering a 3D Cockpit button or screen icon */}
      {currentEpoch !== Epoch.BIG_BANG && hoveredCockpitBtn && (
        <div className="absolute bottom-[32%] left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4 py-1.5 rounded-full bg-[#040916]/85 border border-cyan-400/60 shadow-[0_0_24px_rgba(34,211,238,0.35)] flex items-center gap-2 text-cyan-100 text-xs font-bold tracking-wider uppercase whitespace-nowrap">
          <span className="text-base leading-none">{hoveredCockpitBtn.icon || '🛸'}</span>
          <span>{hoveredCockpitBtn.shortTitle || hoveredCockpitBtn.label}</span>
        </div>
      )}

      {/* Off-Screen Waypoint Edge Chevron (guides pilot back toward sector gate) */}
      {currentEpoch !== Epoch.BIG_BANG &&
        flightModeEnabled &&
        !isPureSpace &&
        activeWaypoint &&
        flightTelemetry?.waypointOffscreen && (() => {
          const bearing = Number(flightTelemetry?.waypointBearingDeg ?? 0);
          const elev = Number(flightTelemetry?.waypointElevationDeg ?? 0);
          const isVerticalDominant = Math.abs(elev) > Math.abs(bearing) && Math.abs(elev) > 20;
          const posClass = isVerticalDominant
            ? elev > 0
              ? 'top-16 left-1/2 -translate-x-1/2'
              : 'bottom-32 left-1/2 -translate-x-1/2'
            : bearing >= 0
            ? 'right-4 top-1/2 -translate-y-1/2'
            : 'left-4 top-1/2 -translate-y-1/2';
          const arrow = isVerticalDominant ? (elev > 0 ? '▲' : '▼') : bearing >= 0 ? '▶' : '◀';
          return (
            <div
              aria-label="Waypoint Direction Indicator"
              className={`absolute ${posClass} z-30 pointer-events-none px-3 py-1.5 rounded-full bg-[#04101e]/92 border border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.3)] font-mono text-[10px] font-bold text-amber-200 flex items-center gap-1.5 animate-pulse`}
            >
              <span>{arrow}</span>
              <span>{activeWaypoint.code}</span>
              <span className="text-amber-300 tabular-telemetry">
                {Math.abs(isVerticalDominant ? elev : bearing)}°
              </span>
            </div>
          );
        })()}

      {/* Lightweight Kinematic Flight & Waypoint Beacon HUD */}
      {currentEpoch !== Epoch.BIG_BANG && flightModeEnabled && !isPureSpace && activeWaypoint && (
        <div
          aria-label="Ship Flight HUD"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(95vw,700px)] px-3.5 py-2.5 rounded-xl bg-[#040811]/92 border border-cyan-400/35 backdrop-blur-md flex flex-col gap-2 pointer-events-auto"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-bold">
                {activeWaypoint.code}
              </span>
              <span className="text-white font-bold truncate">{activeWaypoint.name}</span>
              <span className="text-slate-400 shrink-0 tabular-telemetry">
                {activeWaypoint.distanceRemainingKly.toFixed(1)} kly
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 tabular-telemetry">
              <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300 font-bold">
                HDG {String(flightTelemetry?.headingDeg ?? 0).padStart(3, '0')}°
              </span>
              <span
                className={
                  (flightTelemetry?.alignmentDot ?? 0) > 0.9
                    ? 'text-emerald-300 font-bold'
                    : 'text-amber-300'
                }
              >
                {(flightTelemetry?.alignmentDot ?? 0) > 0.9 ? '● BEACON LOCKED' : '○ ALIGN TO GATE'}
              </span>
              <span className="text-cyan-300 font-bold">
                {(flightTelemetry?.speed ?? 0).toFixed(2)} c
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-100"
              style={{ width: `${flightTelemetry?.waypointProgress ?? 0}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Virtual Flight Gimbal"
                title="Drag to steer yaw & pitch on trackpads or touchscreens"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  gimbalDragRef.current = { x: e.clientX, y: e.clientY };
                }}
                onPointerMove={(e) => {
                  if (!gimbalDragRef.current) return;
                  const dx = e.clientX - gimbalDragRef.current.x;
                  const dy = e.clientY - gimbalDragRef.current.y;
                  gimbalDragRef.current = { x: e.clientX, y: e.clientY };
                  managerRef.current?.steerShipBy(-dx * 0.008, -dy * 0.006);
                }}
                onPointerUp={(e) => {
                  e.currentTarget.releasePointerCapture?.(e.pointerId);
                  gimbalDragRef.current = null;
                }}
                onPointerCancel={() => {
                  gimbalDragRef.current = null;
                }}
                className="px-2.5 py-1 rounded-full bg-[#081326] hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 font-mono text-[9.5px] font-bold cursor-grab active:cursor-grabbing touch-none select-none"
              >
                ✛ Gimbal
              </button>
              <span className="hidden sm:inline font-mono text-[9.5px] text-slate-400">
                WASD / Arrows · Q/E Pitch · Shift Boost · [F] Exit
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onPointerDown={() => managerRef.current?.setFlightThrustInput(1.0)}
                onPointerUp={() => managerRef.current?.setFlightThrustInput(0)}
                onPointerLeave={() => managerRef.current?.setFlightThrustInput(0)}
                className="px-2 py-1 rounded bg-[#080f1d] hover:bg-cyan-500/20 border border-white/[0.1] font-mono text-[10px] font-bold text-cyan-200 cursor-pointer"
              >
                ▲ Thrust
              </button>
              <button
                type="button"
                onPointerDown={() => {
                  managerRef.current?.setFlightBoostInput?.(true);
                  managerRef.current?.setFlightThrustInput(2.2);
                }}
                onPointerUp={() => {
                  managerRef.current?.setFlightBoostInput?.(false);
                  managerRef.current?.setFlightThrustInput(0);
                }}
                onPointerLeave={() => {
                  managerRef.current?.setFlightBoostInput?.(false);
                  managerRef.current?.setFlightThrustInput(0);
                }}
                className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/45 font-mono text-[10px] font-bold text-amber-200 cursor-pointer"
              >
                🔥 Boost
              </button>
              <button
                type="button"
                onPointerDown={() => managerRef.current?.setFlightThrustInput(-1.0)}
                onPointerUp={() => managerRef.current?.setFlightThrustInput(0)}
                onPointerLeave={() => managerRef.current?.setFlightThrustInput(0)}
                className="px-2 py-1 rounded bg-[#080f1d] hover:bg-amber-500/20 border border-white/[0.1] font-mono text-[10px] font-bold text-amber-200 cursor-pointer"
              >
                ▼ Brake
              </button>
              <button
                type="button"
                onClick={() => {
                  cosmicAudio.playHyperspaceWarp();
                  managerRef.current?.triggerAutopilotJump((arrivedId) => {
                    handleSectorArrival(arrivedId);
                  });
                }}
                className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 font-mono text-[10px] font-bold text-emerald-200 cursor-pointer"
              >
                ⚡ Autopilot Warp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Epoch 0 Pre-Cockpit Minimalist Animated Singularity Orb Control */}
      {currentEpoch === Epoch.BIG_BANG && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 pointer-events-auto">
          <button
            type="button"
            onClick={handleBigBangOrbAction}
            className="group relative flex items-center gap-3 px-6 py-3 rounded-full bg-[#070b18]/85 hover:bg-purple-950/80 border border-purple-400/60 shadow-[0_0_35px_rgba(168,85,247,0.45)] backdrop-blur-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="rgba(168,85,247,0.25)"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="#22d3ee"
                strokeWidth="3"
                strokeDasharray="94.2"
                strokeDashoffset={94.2 * (1 - orbCharge)}
                strokeLinecap="round"
              />
            </svg>
            <span className="text-xl leading-none">
              {bigBangStatus?.stateName === 'META_VOID' || !bigBangStatus
                ? '⚡'
                : bigBangStatus?.stateName === 'INFLATION_BANG'
                ? '🛸'
                : '💥'}
            </span>
            <span className="font-display text-xs font-black tracking-[0.2em] uppercase text-white">
              {bigBangStatus?.stateName === 'META_VOID' || !bigBangStatus
                ? 'Enter Horizon'
                : bigBangStatus?.stateName === 'HORIZON_BREACH' ||
                  bigBangStatus?.stateName === 'MANDELBULB_NEXUS'
                ? 'Pulse Singularity'
                : bigBangStatus?.stateName === 'INFLATION_BANG'
                ? 'Enter Cockpit'
                : 'Igniting...'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UniverseSimulationView;
