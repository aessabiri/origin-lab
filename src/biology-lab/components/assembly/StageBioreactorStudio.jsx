import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { cosmicAudio } from '../../../utils/cosmicAudioBus';
import { useStore } from '../../../store';
import { useBioStore } from '../../store';
import ChamberTelemetryScreen from './ChamberTelemetryScreen';
import ReactorControlPanel, {
  RotaryDial,
  BreakerButton,
  AnalogMeter,
} from './ReactorControlPanel';

const KinematicBioViewport = lazy(() => import('./KinematicBioViewport'));

const ORGAN_TYPE_MAP = {
  osteoblast: 'bone',
  osteoid: 'bone',
  cardiomyocyte: 'heart',
  endothelial: 'heart',
  myofibril: 'muscular_system',
  hepatocyte: 'lungs',
  visceral: 'lungs',
  endothelial_cell: 'heart',
  motor_neuron: 'brain',
  neural: 'brain',
};

const PART_SYMBOL_MAP = {
  nucleus: 'NUC',
  ribosome: '80S',
  mitochondrion: 'MITO',
  plasma_membrane: 'MEM',
  collagen_i: 'Col-I',
  actin_myosin: 'ACT',
  hemoglobin: 'Hb',
  ion_channel: 'NaV',
  atp_synthase: 'ATP',
  phospholipid_bilayer: 'MYL',
  bdna_chromatin: 'DNA',
  osteoblast: 'OST',
  cardiomyocyte: 'CM',
  hepatocyte: 'HEP',
  endothelial_cell: 'END',
  motor_neuron: 'NEU',
};

const StageBioreactorStudio = ({
  mode = 'cell', // 'organelle' | 'cell' | 'tissue'
  item,
  isBuilt = false,
  demiurgeSurvivalMode = false,
  foldedProteins = [],
  assembledOrganelles = [],
  differentiatedCells = [],
  onComplete,
  onNextStage,
  nextStageLabel,
}) => {
  const [colorMode, setColorMode] = useState('clockwork'); // 'clockwork' | 'goodsell'
  const [loadedByItem, setLoadedByItem] = useState({});
  const [growthByItem, setGrowthByItem] = useState({});
  const [runningByItem, setRunningByItem] = useState({});
  const [elapsedByItem, setElapsedByItem] = useState({});
  const [regrowingByItem, setRegrowingByItem] = useState({});

  const [morphogenDial, setMorphogenDial] = useState(68);
  const [o2Dial, setO2Dial] = useState(21);
  const [tempC, setTempC] = useState(37.0);
  const [phLevel, setPhLevel] = useState(7.4);

  const loadedIds = useMemo(() => loadedByItem[item.id] || [], [loadedByItem, item.id]);
  const effectivelyBuilt = isBuilt && !regrowingByItem[item.id];
  const growth = effectivelyBuilt ? 100 : growthByItem[item.id] || 0;
  const isRunning = Boolean(runningByItem[item.id]) && !effectivelyBuilt;
  const elapsedSec = elapsedByItem[item.id] || 0;

  const components = useMemo(
    () =>
      (item.parts || []).map((p) => {
        const refId = p.refId || p.blockId;
        const refLevel = p.refLevel || (p.blockId ? 1 : 2);
        return {
          id: p.id,
          iconId: refId,
          refId,
          refLevel,
          symbol: PART_SYMBOL_MAP[refId] || refId.slice(0, 4).toUpperCase(),
          name: p.label,
          color: item.color || '#38bdf8',
        };
      }),
    [item]
  );

  const allComponentsLoaded = components.every((c) => loadedIds.includes(c.id));

  const isTempOptimal = tempC >= 35.5 && tempC <= 38.5;
  const isPhOptimal = phLevel >= 7.2 && phLevel <= 7.6;
  const isO2Optimal = o2Dial >= 16 && o2Dial <= 26;
  const isMorphOptimal = morphogenDial >= 45 && morphogenDial <= 90;
  const optimalCount = [isTempOptimal, isPhOptimal, isO2Optimal, isMorphOptimal].filter(Boolean).length;
  const purityGrade = optimalCount === 4 ? 'S' : optimalCount >= 2 ? 'A' : 'B';

  const checkPrereq = (comp) => {
    if (!demiurgeSurvivalMode) return true;
    if (comp.refLevel === 1) return foldedProteins.includes(comp.refId);
    if (comp.refLevel === 2) return assembledOrganelles.includes(comp.refId);
    if (comp.refLevel === 3) return differentiatedCells.includes(comp.refId);
    return true;
  };

  // Bioreactor synthesis tick
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setElapsedByItem((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 0.25 }));
      const thermalRate = tempC > 40.5 || tempC < 32 ? 0.2 : isTempOptimal ? 1.0 : 0.65;
      const phRate = phLevel < 6.9 || phLevel > 7.8 ? 0.25 : isPhOptimal ? 1.0 : 0.7;
      const o2Rate = o2Dial < 10 ? 0.3 : isO2Optimal ? 1.0 : 0.75;
      const morphRate = 0.45 + (morphogenDial / 100) * 0.85;
      const delta = 3.2 * thermalRate * phRate * o2Rate * morphRate;

      setGrowthByItem((prev) => {
        const next = Math.min(100, (prev[item.id] || 0) + delta);
        if (next >= 100) {
          setRunningByItem((r) => ({ ...r, [item.id]: false }));
          setRegrowingByItem((g) => ({ ...g, [item.id]: false }));
          if (mode === 'organelle') {
            components.forEach((c) => useBioStore.getState().snapOrganellePart(item.id, c.id));
          }
          onComplete?.(item.id);
        }
        return { ...prev, [item.id]: next };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [isRunning, item.id, mode, components, tempC, phLevel, o2Dial, morphogenDial, isTempOptimal, isPhOptimal, isO2Optimal, onComplete]);

  const handleInfuseComponent = (compId) => {
    const comp = components.find((c) => c.id === compId);
    if (comp && !checkPrereq(comp)) {
      useStore.getState().showMessage(`🔒 Craft ${comp.refId} in an earlier Stop first (Survival Mode)!`);
      return;
    }
    if (mode === 'organelle' && !effectivelyBuilt) {
      setRegrowingByItem((p) => ({ ...p, [item.id]: true }));
    }
    setLoadedByItem((prev) => {
      const cur = prev[item.id] || [];
      if (cur.includes(compId)) return prev;
      return { ...prev, [item.id]: [...cur, compId] };
    });
    cosmicAudio.playPulse(540);
  };

  const handlePrimeAll = () => {
    const blocked = components.find((c) => !checkPrereq(c));
    if (blocked) {
      useStore.getState().showMessage(`🔒 Craft ${blocked.refId} in an earlier Stop first (Survival Mode)!`);
      return;
    }
    if (mode === 'organelle' && !effectivelyBuilt) {
      setRegrowingByItem((p) => ({ ...p, [item.id]: true }));
    }
    setLoadedByItem((prev) => ({
      ...prev,
      [item.id]: components.map((c) => c.id),
    }));
    cosmicAudio.playSynthesisChord();
  };

  const elementLevels = useMemo(() => {
    const map = {};
    components.forEach((c) => {
      map[c.id] = effectivelyBuilt || loadedIds.includes(c.id) ? 100 : 0;
    });
    return map;
  }, [components, loadedIds, effectivelyBuilt]);

  const cardElements = useMemo(
    () =>
      components.map((c) => ({
        id: c.id,
        iconId: c.refId,
        symbol: c.symbol,
        name: c.name,
        color: c.color,
      })),
    [components]
  );

  const annunciators = [
    { label: 'THERMAL', state: isTempOptimal ? 'ok' : 'warn' },
    { label: 'pH BUFFER', state: isPhOptimal ? 'ok' : 'warn' },
    { label: 'SUBSTRATES', state: effectivelyBuilt || allComponentsLoaded ? 'ok' : 'warn' },
    { label: 'REACTOR', state: isRunning ? 'ok' : effectivelyBuilt ? 'ok' : 'idle' },
  ];

  const organType = ORGAN_TYPE_MAP[item.id] || 'heart';
  const stageLabel =
    mode === 'organelle'
      ? 'STOP 2 // ORGANELLE'
      : mode === 'cell'
      ? `STOP 3 // ${item.germLayer?.toUpperCase() || 'CELL'}`
      : 'STOP 4 // TISSUE';

  return (
    <div className="col-span-12 flex-1 flex flex-col gap-2.5 min-h-0">
      <div className="flex-1 grid grid-cols-12 gap-3 min-h-[340px]">
        {/* Unified ClockworkBio / OriginCraftEngine 3D Viewport */}
        <Suspense
          fallback={
            <div className="col-span-12 lg:col-span-8 bg-[#040a16] rounded-2xl border border-cyan-500/20 flex items-center justify-center min-h-[340px] text-cyan-300 font-mono text-xs">
              Initializing OriginCraft Engine...
            </div>
          }
        >
          <KinematicBioViewport
            molecule={item}
            tempC={tempC}
            phLevel={phLevel}
            o2Level={o2Dial}
            morphogenLevel={morphogenDial}
            stageLabel={stageLabel}
            foldPct={growth}
            isSynthesizing={isRunning}
            effectivelyBuilt={effectivelyBuilt}
            colorMode={colorMode}
            setColorMode={setColorMode}
          />
        </Suspense>

        {/* Right Telemetry & Confocal Panel */}
        <div className="col-span-12 lg:col-span-4 min-h-[340px]">
          <ChamberTelemetryScreen
            title={item.name}
            organType={organType}
            accentColor={item.color}
            isRunning={isRunning}
            isComplete={effectivelyBuilt}
            progress={growth}
            elapsedSec={elapsedSec}
            o2Level={o2Dial}
            morphogenLevel={morphogenDial}
            tempC={tempC}
            phLevel={phLevel}
            purityGrade={purityGrade}
            activeTags={components.map((c) => c.symbol)}
            steps={[
              {
                id: 'substrates',
                label: '01 Substrates',
                progress: effectivelyBuilt ? 100 : (loadedIds.length / Math.max(1, components.length)) * 100,
                active: !effectivelyBuilt && !allComponentsLoaded,
                done: effectivelyBuilt || allComponentsLoaded,
                color: '#38bdf8',
              },
              {
                id: 'induce',
                label:
                  mode === 'organelle'
                    ? '02 Self-Assembly'
                    : mode === 'cell'
                    ? '02 Morphogen'
                    : '02 Crosslink',
                progress: effectivelyBuilt ? 100 : Math.min(100, (growth / 45) * 100),
                active: isRunning && growth < 45,
                done: effectivelyBuilt || growth >= 45,
                color: '#f43f5e',
              },
              {
                id: 'commit',
                label:
                  mode === 'organelle'
                    ? '03 Bio-Complex'
                    : mode === 'cell'
                    ? '03 Lineage'
                    : '03 Perfusion',
                progress: effectivelyBuilt ? 100 : Math.max(0, Math.min(100, ((growth - 45) / 35) * 100)),
                active: isRunning && growth >= 45 && growth < 80,
                done: effectivelyBuilt || growth >= 80,
                color: '#22d3ee',
              },
              {
                id: 'mature',
                label:
                  mode === 'organelle'
                    ? '04 Mature Organelle'
                    : mode === 'cell'
                    ? '04 Mature Cell'
                    : '04 Bioprinted',
                progress: effectivelyBuilt ? 100 : Math.max(0, Math.min(100, ((growth - 80) / 20) * 100)),
                active: isRunning && growth >= 80 && growth < 100,
                done: effectivelyBuilt,
                color: '#10b981',
              },
            ]}
          />
        </div>
      </div>

      {/* Bottom 3-Bay Reactor Control Console */}
      <ReactorControlPanel
        deckTitle={
          mode === 'organelle'
            ? `ORGANELLE ASSEMBLY BIOREACTOR // ${item.name.toUpperCase()}`
            : mode === 'cell'
            ? `CELL DIFFERENTIATION BIOREACTOR // ${item.name.toUpperCase()}`
            : `TISSUE BIOPRINTING BIOREACTOR // ${item.name.toUpperCase()}`
        }
        annunciators={annunciators}
        elements={cardElements}
        elementLevels={elementLevels}
        onInfuseElement={handleInfuseComponent}
        onPrimeAll={handlePrimeAll}
        dials={
          <>
            <RotaryDial
              label={mode === 'cell' ? 'Morphogens' : 'Crosslink'}
              value={morphogenDial}
              min={0}
              max={100}
              optimalMin={45}
              optimalMax={90}
              unit="%"
              accent="#38bdf8"
              onChange={setMorphogenDial}
            />
            <RotaryDial
              label="O₂ Perfusion"
              value={o2Dial}
              min={0}
              max={40}
              optimalMin={16}
              optimalMax={26}
              unit="%"
              accent="#22d3ee"
              onChange={setO2Dial}
            />
            <RotaryDial
              label="Temp"
              value={tempC}
              min={30}
              max={43}
              step={0.5}
              optimalMin={35.5}
              optimalMax={38.5}
              unit="°C"
              accent="#f59e0b"
              onChange={setTempC}
            />
            <RotaryDial
              label="pH Buffer"
              value={phLevel}
              min={6.5}
              max={8.0}
              step={0.1}
              optimalMin={7.2}
              optimalMax={7.6}
              unit=""
              accent="#10b981"
              onChange={setPhLevel}
            />
          </>
        }
        rightAction={
          <>
            {effectivelyBuilt && (
              <button
                type="button"
                onClick={() => {
                  setRegrowingByItem((p) => ({ ...p, [item.id]: true }));
                  setGrowthByItem((p) => ({ ...p, [item.id]: 0 }));
                  setLoadedByItem((p) => ({ ...p, [item.id]: [] }));
                  setRunningByItem((p) => ({ ...p, [item.id]: false }));
                  setElapsedByItem((p) => ({ ...p, [item.id]: 0 }));
                }}
                className="px-2.5 py-1 rounded bg-[#0f172a] hover:bg-slate-800 border border-slate-600 text-slate-300 font-mono font-bold text-[9px] uppercase cursor-pointer"
              >
                ↻ Regrow
              </button>
            )}
            {onNextStage && (
              <button
                type="button"
                onClick={onNextStage}
                className="px-2.5 py-1 rounded bg-[#0f172a] border border-cyan-400/50 text-cyan-200 font-mono font-bold text-[9px] uppercase cursor-pointer"
              >
                {nextStageLabel || 'Next Stop →'}
              </button>
            )}
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <BreakerButton
            label={
              effectivelyBuilt
                ? 'Matured 100%'
                : isRunning
                ? `Growing ${Math.round(growth)}%`
                : mode === 'organelle'
                ? '▶ Assemble'
                : mode === 'cell'
                ? '▶ Differentiate'
                : '▶ Bioprint Tissue'
            }
            sublabel={allComponentsLoaded ? 'Substrates Ready' : 'Click Elements'}
            active={isRunning || effectivelyBuilt}
            disabled={!allComponentsLoaded || effectivelyBuilt}
            ledColor="#10b981"
            onClick={() => {
              setRunningByItem((p) => ({ ...p, [item.id]: true }));
              cosmicAudio.playPulse(660);
            }}
          />
          <div className="hidden xl:flex items-center gap-1.5">
            <AnalogMeter label="Growth" value={growth} accent="#10b981" />
          </div>
        </div>
      </ReactorControlPanel>
    </div>
  );
};

export default StageBioreactorStudio;
