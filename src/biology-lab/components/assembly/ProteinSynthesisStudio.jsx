import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { cosmicAudio } from '../../../utils/cosmicAudioBus';
import { useStore } from '../../../store';
import { useInventory } from '../../../store/inventory';
import { useChemistryStore } from '../../../chemistry-lab/store';
import { useBioStore } from '../../store';
import {
  findMissingChemPrecursor,
  buildChemOrderFromMissingPrecursor,
} from '../../utils/precursorChemBridge';
import {
  TIER_4_FOLDED_PROTEINS,
  computeRibosomeStep,
} from '../../data/topDownBioHierarchy';
import {
  BIO_SUB_INGREDIENTS,
  PROTEIN_RECIPES,
} from '../ProteinIngredientsStore';
import { loadAlphaFoldStructures } from '../../utils/alphaFoldRenderer';
import {
  REFERENCE_MRNA_TEMPLATES,
  CLINICAL_MUTATION_PRESETS,
  evaluateCodonMutationImpact,
} from '../../utils/codonFoldingPhysics';
import ChamberTelemetryScreen from './ChamberTelemetryScreen';
import { RamachandranPlot, CodonMutatorPanel } from './ProteinSubPanels';
import ReactorControlPanel, {
  RotaryDial,
  BreakerButton,
  AnalogMeter,
} from './ReactorControlPanel';

const KinematicBioViewport = lazy(() => import('./KinematicBioViewport'));

export const getInventoryStockForSub = (subId, inventoryState) => {
  const raw =
    subId === 'iron'
      ? (inventoryState?.elements?.iron ?? 0)
      : (inventoryState?.compounds?.[subId] ?? inventoryState?.elements?.[subId] ?? 0);
  if (raw > 0) return raw;
  if (
    inventoryState?.ledgerMode !== 'strict' &&
    Array.isArray(inventoryState?.discoveredItems) &&
    inventoryState.discoveredItems.includes(subId)
  ) {
    return 1;
  }
  return 0;
};

const SUB_SYMBOL_MAP = {
  glycerol: 'GLY',
  'fatty-acid': 'FA',
  'phosphoric-acid': 'PO₄',
  adenine: 'ATGC',
  ribose: 'dR',
  glycine: 'Gly',
  'glutamic-acid': 'Glu',
  arginine: 'Arg',
  iron: 'Fe²⁺',
  'nucleotide-a': 'ATP',
};

const ProteinSynthesisStudio = ({
  molecule,
  isBuilt = false,
  demiurgeSurvivalMode = false,
  onComplete,
  onNextStage,
}) => {
  const timerRef = useRef(null);

  const invElements = useInventory((s) => s.elements);
  const invCompounds = useInventory((s) => s.compounds);
  const invDiscovered = useInventory((s) => s.discoveredItems);
  const invLedgerMode = useInventory((s) => s.ledgerMode || 'standard');
  const executeTransaction = useInventory((s) => s.executeTransaction);

  const [afStructures, setAfStructures] = useState(null);
  const [colorMode, setColorMode] = useState('clockwork'); // 'clockwork' | 'goodsell' | 'plddt'
  const [loadedByMol, setLoadedByMol] = useState({});
  const [foldByMol, setFoldByMol] = useState({});
  const [regrowingByMol, setRegrowingByMol] = useState({});
  const [synthesisState, setSynthesisState] = useState(null);
  const [showMutator, setShowMutator] = useState(false);
  const [codonsByMol, setCodonsByMol] = useState({});

  const [chaperoneDial, setChaperoneDial] = useState(75);
  const [ribosomeDial, setRibosomeDial] = useState(22);
  const [tempC, setTempC] = useState(37.0);
  const [phLevel, setPhLevel] = useState(7.4);

  const codonTemplate = REFERENCE_MRNA_TEMPLATES[molecule.id] || null;
  const activeCodons = useMemo(
    () => codonsByMol[molecule.id] || codonTemplate?.codons || [],
    [codonsByMol, molecule.id, codonTemplate]
  );
  const mutationEval = useMemo(
    () => evaluateCodonMutationImpact(molecule.id, activeCodons),
    [molecule.id, activeCodons]
  );
  const mutationPresets = CLINICAL_MUTATION_PRESETS[molecule.id] || [];

  useEffect(() => {
    loadAlphaFoldStructures().then((data) => setAfStructures(data));
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const afData = afStructures?.[molecule.id] || null;
  const reqIds = PROTEIN_RECIPES[molecule.id] || [];
  const missingChemPrecursor = useMemo(
    () =>
      findMissingChemPrecursor(reqIds, {
        elements: invElements,
        compounds: invCompounds,
      }),
    [reqIds, invElements, invCompounds]
  );

  const handlePinMissingInChem = () => {
    const order = buildChemOrderFromMissingPrecursor(missingChemPrecursor);
    if (!order) return;
    useChemistryStore.getState().setActiveBioOrder(order);
    useStore.getState().setCurrentView('chemistry');
    useStore.getState().showMessage(`⚗️ Pinned ${missingChemPrecursor.name} in Chemistry Lab`);
  };
  const components = useMemo(
    () =>
      reqIds.map((id) => {
        const sub = BIO_SUB_INGREDIENTS.find((x) => x.id === id) || {
          id,
          name: id,
          formula: id,
          color: molecule.color,
        };
        return {
          id: sub.id,
          iconId: sub.id === 'phosphoric-acid' ? 'phosphate' : sub.id,
          symbol: SUB_SYMBOL_MAP[sub.id] || sub.formula || sub.id.slice(0, 4).toUpperCase(),
          name: sub.name,
          color: sub.color || molecule.color,
        };
      }),
    [reqIds, molecule.color]
  );

  const loadedIds = useMemo(() => loadedByMol[molecule.id] || [], [loadedByMol, molecule.id]);
  const effectivelyBuilt = isBuilt && !regrowingByMol[molecule.id];
  const foldPct = effectivelyBuilt ? 100 : foldByMol[molecule.id] || 0;
  const isSynthesizing = Boolean(synthesisState && synthesisState.molId === molecule.id);
  const allLoaded = components.every((c) => loadedIds.includes(c.id));

  const isTempOptimal = tempC >= 35.5 && tempC <= 38.5;
  const isPhOptimal = phLevel >= 7.2 && phLevel <= 7.6;
  const isChapOptimal = chaperoneDial >= 45 && chaperoneDial <= 90;
  const optimalCount = [isTempOptimal, isPhOptimal, isChapOptimal].filter(Boolean).length;
  const purityPct = Math.max(
    35,
    Math.min(
      100,
      Math.round(
        100 -
          Math.abs(tempC - 37.0) * 5.5 -
          Math.abs(phLevel - 7.4) * 24 -
          (chaperoneDial < 45 ? (45 - chaperoneDial) * 0.45 : chaperoneDial > 90 ? (chaperoneDial - 90) * 0.5 : 0) -
          (mutationEval?.purityPenalty || 0)
      )
    )
  );
  const purityGrade = purityPct >= 88 ? 'S' : purityPct >= 72 ? 'A' : purityPct >= 55 ? 'B' : 'C';

  const handleApplyCodons = (nextCodons) => {
    setCodonsByMol((prev) => ({ ...prev, [molecule.id]: nextCodons }));
    if (effectivelyBuilt) {
      const nextEval = evaluateCodonMutationImpact(molecule.id, nextCodons);
      const nextPurity = Math.max(
        35,
        Math.min(
          100,
          Math.round(
            100 -
              Math.abs(tempC - 37.0) * 5.5 -
              Math.abs(phLevel - 7.4) * 24 -
              (chaperoneDial < 45 ? (45 - chaperoneDial) * 0.45 : chaperoneDial > 90 ? (chaperoneDial - 90) * 0.5 : 0) -
              (nextEval?.purityPenalty || 0)
          )
        )
      );
      useBioStore.getState().setProteinPurityScore?.(molecule.id, nextPurity);
    }
    cosmicAudio.playPulse(540);
  };

  const handleInfuseSub = (subId) => {
    if (demiurgeSurvivalMode) {
      const stock = getInventoryStockForSub(subId, {
        elements: invElements,
        compounds: invCompounds,
        discoveredItems: invDiscovered,
        ledgerMode: invLedgerMode,
      });
      if (stock < 1) {
        useStore
          .getState()
          .showMessage(`⚛️ Out of ${subId} in Physics/Chemistry Ledger! Craft it first or switch to Sandbox.`);
        return;
      }
    }
    setLoadedByMol((prev) => {
      const cur = prev[molecule.id] || [];
      if (cur.includes(subId)) return prev;
      return { ...prev, [molecule.id]: [...cur, subId] };
    });
    cosmicAudio.playPulse(620);
  };

  const handlePrimeAll = () => {
    if (demiurgeSurvivalMode) {
      const missing = reqIds.find(
        (id) =>
          getInventoryStockForSub(id, {
            elements: invElements,
            compounds: invCompounds,
            discoveredItems: invDiscovered,
            ledgerMode: invLedgerMode,
          }) < 1
      );
      if (missing) {
        useStore
          .getState()
          .showMessage(`⚛️ Out of ${missing} in Physics/Chemistry Ledger! Craft it first or switch to Sandbox.`);
        return;
      }
    }
    setLoadedByMol((prev) => ({ ...prev, [molecule.id]: [...reqIds] }));
    cosmicAudio.playSynthesisChord();
  };

  const handleStartSynthesis = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (demiurgeSurvivalMode) {
      const inputs = reqIds.map((subId) => ({
        category: subId === 'iron' ? 'elements' : 'compounds',
        type: subId,
        amount: 1,
      }));
      if (!executeTransaction(inputs, [])) {
        useStore
          .getState()
          .showMessage(`⚛️ Insufficient Physics/Chemistry stock to synthesize ${molecule.name}.`);
        return;
      }
    }

    const proteinSpec = TIER_4_FOLDED_PROTEINS[molecule.id];
    if (!proteinSpec) {
      let step = 0;
      const phases = [25, 55, 82, 100];
      const advanceNonProtein = () => {
        const pct = phases[step];
        setSynthesisState({
          molId: molecule.id,
          isProtein: false,
          phase:
            molecule.id === 'bdna_chromatin'
              ? 'DNA Polymerization (No Codons)'
              : 'Lipid Self-Assembly (No Codons)',
        });
        setFoldByMol((p) => ({ ...p, [molecule.id]: pct }));
        cosmicAudio.playPulse(480 + step * 70);
        step += 1;
        if (step >= phases.length) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setRegrowingByMol((p) => ({ ...p, [molecule.id]: false }));
          setSynthesisState(null);
          useBioStore.getState().setProteinPurityScore?.(molecule.id, purityPct);
          onComplete?.(molecule.id, null);
        }
      };
      advanceNonProtein();
      timerRef.current = setInterval(advanceNonProtein, 260);
      return;
    }

    const totalSteps = Math.min(8, Math.max(4, Math.floor(proteinSpec.dna.length / 3)));
    let step = 0;
    const advance = () => {
      const ribo = computeRibosomeStep(proteinSpec.dna, step);
      const pct = Math.min(99, Math.round(((step + 1) / totalSteps) * 95));
      setFoldByMol((p) => ({ ...p, [molecule.id]: pct }));
      setSynthesisState({
        molId: molecule.id,
        isProtein: true,
        phase: step === 0 ? 'Transcription (DNA → mRNA)' : '80S Ribosome Translation & AlphaFold Folding',
        codonIndex: step + 1,
        totalSteps,
        pSiteCodon: ribo.pSiteCodon,
        tRnaAnticodon: ribo.tRnaAnticodon,
        currentAminoAcid: ribo.currentAminoAcid,
      });
      cosmicAudio.playPulse(440 + step * 55);
      step += 1;
      if (step >= totalSteps) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setFoldByMol((p) => ({ ...p, [molecule.id]: 100 }));
        setRegrowingByMol((p) => ({ ...p, [molecule.id]: false }));
        setSynthesisState(null);
        useBioStore.getState().setProteinPurityScore?.(molecule.id, purityPct);
        onComplete?.(molecule.id, proteinSpec.geneId);
      }
    };
    advance();
    timerRef.current = setInterval(advance, 240);
  };

  const elementLevels = useMemo(() => {
    const map = {};
    components.forEach((c) => {
      map[c.id] = effectivelyBuilt || loadedIds.includes(c.id) ? 100 : 0;
    });
    return map;
  }, [components, loadedIds, effectivelyBuilt]);

  const annunciators = [
    { label: 'THERMAL', state: isTempOptimal ? 'ok' : 'warn' },
    { label: 'pH BUFFER', state: isPhOptimal ? 'ok' : 'warn' },
    { label: 'PRECURSORS', state: effectivelyBuilt || allLoaded ? 'ok' : 'warn' },
    { label: afData ? 'ALPHAFOLD' : 'RIBOSOME', state: isSynthesizing ? 'ok' : effectivelyBuilt ? 'ok' : 'idle' },
  ];

  return (
    <div className="col-span-12 flex-1 flex flex-col gap-2.5 min-h-0">
      <div className="flex-1 grid grid-cols-12 gap-3 min-h-[340px]">
        {/* Embedded ClockworkBio / OriginCraftEngine Molecular Viewport */}
        <Suspense
          fallback={
            <div className="col-span-12 lg:col-span-8 bg-[#040a16] rounded-2xl border border-cyan-500/20 flex items-center justify-center min-h-[340px] text-cyan-300 font-mono text-xs">
              Initializing OriginCraft Molecular Engine...
            </div>
          }
        >
          <KinematicBioViewport
            molecule={molecule}
            tempC={tempC}
            phLevel={phLevel}
            foldPct={foldPct}
            isSynthesizing={isSynthesizing}
            effectivelyBuilt={effectivelyBuilt}
            afData={afData}
            colorMode={colorMode}
            setColorMode={setColorMode}
            synthesisState={synthesisState}
          />
        </Suspense>

        {/* Right Telemetry, Ramachandran & Confocal Panel */}
        <div className="col-span-12 lg:col-span-4 min-h-[340px] flex flex-col gap-2">
          <div className="flex-1 min-h-0">
            <ChamberTelemetryScreen
              title={afData ? `${molecule.name} (${afData.uniprotId})` : molecule.name}
              organType={molecule.id === 'ion_channel' ? 'brain' : molecule.id === 'collagen_i' ? 'bone' : 'heart'}
              accentColor={molecule.color}
              isRunning={isSynthesizing}
              isComplete={effectivelyBuilt}
              progress={foldPct}
              elapsedSec={0}
              o2Level={ribosomeDial}
              morphogenLevel={chaperoneDial}
              tempC={tempC}
              phLevel={phLevel}
              purityGrade={purityGrade}
              activeTags={components.map((c) => c.symbol)}
              steps={[
                {
                  id: 'precursors',
                  label: '01 Precursors',
                  progress: effectivelyBuilt ? 100 : (loadedIds.length / Math.max(1, components.length)) * 100,
                  active: !effectivelyBuilt && !allLoaded,
                  done: effectivelyBuilt || allLoaded,
                  color: '#38bdf8',
                },
                {
                  id: 'transcribe',
                  label: '02 Transcription',
                  progress: effectivelyBuilt ? 100 : Math.min(100, (foldPct / 40) * 100),
                  active: isSynthesizing && foldPct < 40,
                  done: effectivelyBuilt || foldPct >= 40,
                  color: '#a855f7',
                },
                {
                  id: 'translate',
                  label: '03 80S Translation',
                  progress: effectivelyBuilt ? 100 : Math.max(0, Math.min(100, ((foldPct - 40) / 40) * 100)),
                  active: isSynthesizing && foldPct >= 40 && foldPct < 80,
                  done: effectivelyBuilt || foldPct >= 80,
                  color: '#f59e0b',
                },
                {
                  id: 'fold',
                  label: afData ? '04 AlphaFold 3D' : '04 Native Fold',
                  progress: effectivelyBuilt ? 100 : Math.max(0, Math.min(100, ((foldPct - 80) / 20) * 100)),
                  active: isSynthesizing && foldPct >= 80 && foldPct < 100,
                  done: effectivelyBuilt,
                  color: '#10b981',
                },
              ]}
            />
          </div>
          <RamachandranPlot molId={molecule.id} purityPct={purityPct} foldPct={foldPct} />

          <CodonMutatorPanel
            codonTemplate={codonTemplate}
            activeCodons={activeCodons}
            mutationEval={mutationEval}
            mutationPresets={mutationPresets}
            showMutator={showMutator}
            onToggle={() => setShowMutator((v) => !v)}
            onApplyCodons={handleApplyCodons}
          />
        </div>
      </div>

      {/* Bottom 3-Bay Reactor Control Console */}
      <ReactorControlPanel
        deckTitle={`RIBOSOMAL SYNTHESIS & ALPHAFOLD FOLDING // ${molecule.name.toUpperCase()}`}
        annunciators={annunciators}
        elements={components}
        elementLevels={elementLevels}
        onInfuseElement={handleInfuseSub}
        onPrimeAll={handlePrimeAll}
        dials={
          <>
            <RotaryDial
              label="Chaperones"
              value={chaperoneDial}
              min={0}
              max={100}
              optimalMin={45}
              optimalMax={90}
              unit="%"
              accent="#38bdf8"
              onChange={setChaperoneDial}
            />
            <RotaryDial
              label="80S Rate"
              value={ribosomeDial}
              min={5}
              max={40}
              optimalMin={16}
              optimalMax={28}
              unit="aa/s"
              accent="#a855f7"
              onChange={setRibosomeDial}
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
            {missingChemPrecursor && !effectivelyBuilt && (
              <button
                type="button"
                aria-label="Pin missing precursor in Chemistry"
                onClick={handlePinMissingInChem}
                title={`Synthesize ${missingChemPrecursor.name} in Deck 03 Chemistry Lab`}
                className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-mono font-bold text-[9px] uppercase cursor-pointer"
              >
                ⚗️ Make {missingChemPrecursor.name} →
              </button>
            )}
            {effectivelyBuilt && (
              <button
                type="button"
                onClick={() => {
                  setRegrowingByMol((p) => ({ ...p, [molecule.id]: true }));
                  setFoldByMol((p) => ({ ...p, [molecule.id]: 0 }));
                  setLoadedByMol((p) => ({ ...p, [molecule.id]: [] }));
                }}
                className="px-2.5 py-1 rounded bg-[#0f172a] hover:bg-slate-800 border border-slate-600 text-slate-300 font-mono font-bold text-[9px] uppercase cursor-pointer"
              >
                ↻ Refold
              </button>
            )}
            {onNextStage && (
              <button
                type="button"
                onClick={onNextStage}
                className="px-2.5 py-1 rounded bg-[#0f172a] border border-cyan-400/50 text-cyan-200 font-mono font-bold text-[9px] uppercase cursor-pointer"
              >
                ⚙️ Organelles →
              </button>
            )}
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <BreakerButton
            label={
              effectivelyBuilt
                ? 'Folded 100%'
                : isSynthesizing
                ? `Folding ${Math.round(foldPct)}%`
                : TIER_4_FOLDED_PROTEINS[molecule.id]
                ? '▶ Translate & Fold'
                : '▶ Synthesize'
            }
            sublabel={allLoaded ? 'Precursors Ready' : 'Click Substrates'}
            active={isSynthesizing || effectivelyBuilt}
            disabled={!allLoaded || effectivelyBuilt || isSynthesizing}
            ledColor="#10b981"
            onClick={handleStartSynthesis}
          />
          <div className="hidden xl:flex items-center gap-1.5">
            <AnalogMeter label="Fold" value={foldPct} accent="#10b981" />
          </div>
        </div>
      </ReactorControlPanel>
    </div>
  );
};

export default ProteinSynthesisStudio;
