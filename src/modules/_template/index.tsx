import React, { useEffect, useState } from 'react';
import type { ModuleBridgeProps, SimulationMode } from '../../core/bridge/types';
import type { SiliconLogicSaveState } from './manifest';

const DEFAULT_SAVE: SiliconLogicSaveState = {
  inputA: false,
  inputB: false,
  verifiedCount: 0,
  lastVerifiedAt: null,
};

const TRUTH_TABLE = [
  { a: 0, b: 0, sum: 0, carry: 0 },
  { a: 0, b: 1, sum: 1, carry: 0 },
  { a: 1, b: 0, sum: 1, carry: 0 },
  { a: 1, b: 1, sum: 0, carry: 1 },
];

function evaluateHalfAdder(a: number, b: number) {
  return {
    sum: a ^ b,
    carry: a & b,
  };
}

const SiliconLogicTemplateLab: React.FC<ModuleBridgeProps<SiliconLogicSaveState>> = ({
  manifest,
  bridge,
}) => {
  const initialSave = bridge.save.getState(DEFAULT_SAVE);
  const [inputA, setInputA] = useState<boolean>(Boolean(initialSave.inputA));
  const [inputB, setInputB] = useState<boolean>(Boolean(initialSave.inputB));
  const [verifiedCount, setVerifiedCount] = useState<number>(initialSave.verifiedCount || 0);
  const [cosmicAgeYears, setCosmicAgeYears] = useState<number>(() =>
    bridge.clock.getCosmicAgeYears()
  );
  const [mode, setMode] = useState<SimulationMode>(() => bridge.mode.getCurrent());
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [emittedCount, setEmittedCount] = useState<number>(() =>
    bridge.ledger.getCount('artifacts', 'silicon-logic-template.half_adder_ic')
  );

  useEffect(() => {
    const unsubClock = bridge.clock.subscribe((age) => setCosmicAgeYears(age));
    const unsubMode = bridge.mode.subscribe((nextMode) => setMode(nextMode));
    return () => {
      unsubClock();
      unsubMode();
    };
  }, [bridge]);

  const siliconStock = bridge.ledger.getCount('elements', 'silicon');
  const copperStock = bridge.ledger.getCount('elements', 'copper');
  const siliconReady = bridge.ledger.hasUnlocked('elements', 'silicon');
  const copperReady = bridge.ledger.hasUnlocked('elements', 'copper');

  const liveResult = evaluateHalfAdder(inputA ? 1 : 0, inputB ? 1 : 0);

  const toggleA = () => {
    const next = !inputA;
    setInputA(next);
    bridge.save.setState({ inputA: next });
    bridge.audio.playChime(next ? 640 : 420, 0.1, 'sine');
  };

  const toggleB = () => {
    const next = !inputB;
    setInputB(next);
    bridge.save.setState({ inputB: next });
    bridge.audio.playChime(next ? 720 : 480, 0.1, 'sine');
  };

  const handleVerifyAndFabricate = () => {
    const allPass = TRUTH_TABLE.every((row) => {
      const out = evaluateHalfAdder(row.a, row.b);
      return out.sum === row.sum && out.carry === row.carry;
    });

    if (!allPass) {
      setStatusMessage('Truth-table verification failed.');
      return;
    }

    if (mode === 'campaign') {
      const hasSi = bridge.ledger.getCount('elements', 'silicon') >= 1;
      const hasCu = bridge.ledger.getCount('elements', 'copper') >= 1;
      if (!hasSi || !hasCu) {
        setStatusMessage(
          'Campaign Mode requires 1 Silicon & 1 Copper in the Universal Ledger (or switch to Science Sandbox).'
        );
        return;
      }
      bridge.ledger.consumeStock('elements', 'silicon', 1);
      bridge.ledger.consumeStock('elements', 'copper', 1);
    }

    const artifactId = bridge.ledger.emitArtifact('half_adder_ic', 1, {
      gateArchitecture: 'XOR+AND',
      truthTableVerified: true,
      cosmicAgeYears,
    });
    const nextCount = verifiedCount + 1;
    setVerifiedCount(nextCount);
    setEmittedCount(bridge.ledger.getCount('artifacts', artifactId));
    bridge.save.setState({
      inputA,
      inputB,
      verifiedCount: nextCount,
      lastVerifiedAt: new Date().toISOString(),
    });
    bridge.audio.playSynthesisChord();
    setStatusMessage(`Verified 4/4 truth-table states & emitted ${artifactId} to Universal Ledger.`);
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-[#03060e] text-slate-100 p-6 font-mono custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Module Header */}
        <div className="rounded-2xl bg-[#070d1c] border border-cyan-500/35 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-cyan-400 font-bold">
              {manifest.badge} {manifest.discipline} • SDK REFERENCE MODULE v{manifest.version}
            </div>
            <h1 className="text-xl font-display font-black text-white mt-1">{manifest.name}</h1>
            <p className="text-xs font-sans text-slate-400 mt-1">{manifest.description}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-[10px] shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-bold uppercase">
              Mode: {mode === 'science_sandbox' ? 'Science Sandbox' : 'Campaign'}
            </span>
            <span className="text-slate-400">
              Cosmic Clock: {(cosmicAgeYears / 1e9).toFixed(2)} Ga
            </span>
          </div>
        </div>

        {/* Feedstock & Emitted Artifacts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#070d1c] border border-white/10 p-4">
            <div className="text-[10px] text-slate-400 uppercase">Input: Silicon (Si)</div>
            <div className="text-lg font-black text-white mt-1">
              {siliconStock}{' '}
              <span className={`text-xs ${siliconReady ? 'text-emerald-400' : 'text-amber-400'}`}>
                {siliconReady ? 'READY' : 'LOCKED'}
              </span>
            </div>
          </div>
          <div className="rounded-2xl bg-[#070d1c] border border-white/10 p-4">
            <div className="text-[10px] text-slate-400 uppercase">Input: Copper (Cu)</div>
            <div className="text-lg font-black text-white mt-1">
              {copperStock}{' '}
              <span className={`text-xs ${copperReady ? 'text-emerald-400' : 'text-amber-400'}`}>
                {copperReady ? 'READY' : 'LOCKED'}
              </span>
            </div>
          </div>
          <div className="rounded-2xl bg-[#070d1c] border border-emerald-500/30 p-4">
            <div className="text-[10px] text-emerald-300 uppercase">Emitted Half-Adder ICs</div>
            <div className="text-lg font-black text-emerald-200 mt-1" data-testid="emitted-ic-count">
              {emittedCount}
            </div>
          </div>
        </div>

        {/* Interactive Half-Adder Workbench */}
        <div className="rounded-2xl bg-[#070d1c] border border-white/10 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              Interactive 1-Bit Half-Adder (XOR Sum + AND Carry)
            </h2>
            <span className="text-[10px] text-slate-400">
              Verified Runs: {verifiedCount}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={toggleA}
              className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                inputA
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                  : 'bg-[#040812] border-white/10 text-slate-400 hover:border-white/30'
              }`}
            >
              <div className="text-[10px] uppercase">Input A</div>
              <div className="text-2xl font-black mt-1">{inputA ? '1' : '0'}</div>
            </button>

            <button
              type="button"
              onClick={toggleB}
              className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                inputB
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                  : 'bg-[#040812] border-white/10 text-slate-400 hover:border-white/30'
              }`}
            >
              <div className="text-[10px] uppercase">Input B</div>
              <div className="text-2xl font-black mt-1">{inputB ? '1' : '0'}</div>
            </button>

            <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 text-center">
              <div className="text-[10px] uppercase text-emerald-300">SUM (A ⊕ B)</div>
              <div className="text-2xl font-black text-emerald-200 mt-1">{liveResult.sum}</div>
            </div>

            <div className="p-3 rounded-xl border border-purple-500/30 bg-purple-950/20 text-center">
              <div className="text-[10px] uppercase text-purple-300">CARRY (A ∧ B)</div>
              <div className="text-2xl font-black text-purple-200 mt-1">{liveResult.carry}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleVerifyAndFabricate}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-95"
            >
              Verify Truth Table &amp; Emit Half-Adder IC
            </button>
            {statusMessage && (
              <span className="text-xs text-emerald-300" role="status">
                {statusMessage}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiliconLogicTemplateLab;
