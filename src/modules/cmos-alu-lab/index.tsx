import React, { useEffect, useState } from 'react';
import type { ModuleBridgeProps } from '../../core/bridge/types';
import type { CmosAluSaveState } from './manifest';
import { MosfetDie3D } from './MosfetDie3D';
import {
  AluOpcode,
  CmosGateType,
  MOSFET_THRESHOLD_V,
  evaluateCmosGate,
  evaluateFourBitAlu,
  evaluateMosfet,
} from './cmosPhysics';

const DEFAULT_SAVE: CmosAluSaveState = {
  gateVoltageV: 1.8,
  selectedGate: 'NAND',
  inputA: 5,
  inputB: 3,
  opcode: 'ADD',
  verifiedGates: [],
  fabricatedCount: 0,
};

const GATES: CmosGateType[] = ['NOT', 'NAND', 'NOR', 'XOR'];
const OPCODES: AluOpcode[] = ['ADD', 'SUB', 'AND', 'OR', 'XOR'];

const toBin4 = (n: number) => (n & 0xf).toString(2).padStart(4, '0');

const CmosAluWorkbench: React.FC<ModuleBridgeProps<CmosAluSaveState>> = ({ manifest, bridge }) => {
  const [saved, setSaved] = useState<CmosAluSaveState>(() => bridge.save.getState(DEFAULT_SAVE));
  const [mode, setMode] = useState(() => bridge.mode.getCurrent());
  const [policy, setPolicy] = useState(() => bridge.ledger.getPolicy());
  const [cosmicAge, setCosmicAge] = useState(() => bridge.clock.getCosmicAgeYears());
  const [gateInA, setGateInA] = useState<0 | 1>(1);
  const [gateInB, setGateInB] = useState<0 | 1>(1);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [stocks, setStocks] = useState(() => ({
    nSi: bridge.ledger.getCount('compounds', 'n-doped-silicon'),
    pSi: bridge.ledger.getCount('compounds', 'p-doped-silicon'),
    cu: bridge.ledger.getCount('compounds', 'refined-copper'),
    alu: bridge.ledger.getCount('artifacts', 'cmos-alu-lab.starship_alu_4bit'),
  }));

  useEffect(() => {
    const refreshLedger = () => {
      setPolicy(bridge.ledger.getPolicy());
      setStocks({
        nSi: bridge.ledger.getCount('compounds', 'n-doped-silicon'),
        pSi: bridge.ledger.getCount('compounds', 'p-doped-silicon'),
        cu: bridge.ledger.getCount('compounds', 'refined-copper'),
        alu: bridge.ledger.getCount('artifacts', 'cmos-alu-lab.starship_alu_4bit'),
      });
    };
    const unsubMode = bridge.mode.subscribe(setMode);
    const unsubClock = bridge.clock.subscribe(setCosmicAge);
    const unsubLedger = bridge.ledger.subscribe(refreshLedger);
    return () => {
      unsubMode();
      unsubClock();
      unsubLedger();
    };
  }, [bridge]);

  const updateSave = (patch: Partial<CmosAluSaveState>) => {
    setSaved((prev) => {
      const next = { ...prev, ...patch };
      bridge.save.setState(next);
      return next;
    });
  };

  const mosfet = evaluateMosfet(saved.gateVoltageV);
  const gateEval = evaluateCmosGate(saved.selectedGate, gateInA, gateInB);
  const alu = evaluateFourBitAlu(saved.inputA, saved.inputB, saved.opcode);

  const handleVerifyGate = () => {
    if (gateEval.shortCircuitContention) return;
    if (!saved.verifiedGates.includes(saved.selectedGate)) {
      updateSave({ verifiedGates: [...saved.verifiedGates, saved.selectedGate] });
    }
    bridge.audio.playChime(660, 0.12, 'triangle');
    setStatusMessage(`Verified ${saved.selectedGate} (${gateEval.transistorCount}T) — zero static contention.`);
  };

  const handleFabricateAlu = () => {
    const ok = bridge.ledger.consumeBatch([
      { category: 'compounds', type: 'n-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'p-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'refined-copper', amount: 2 },
    ]);

    if (!ok) {
      setStatusMessage(
        'Insufficient doped silicon or refined copper (need 2× n-doped-silicon, 2× p-doped-silicon, 2× refined-copper).'
      );
      return;
    }

    const artifactId = bridge.ledger.emitArtifact('cmos-alu-lab.starship_alu_4bit', 1, {
      transistorCount: alu.transistorCount,
      verifiedGates: saved.verifiedGates,
      vthVolts: MOSFET_THRESHOLD_V,
      fabricatedAtCosmicAgeYears: cosmicAge,
    });
    updateSave({ fabricatedCount: saved.fabricatedCount + 1 });
    bridge.audio.playSynthesisChord();
    setStatusMessage(`Fabricated ${artifactId} (80T 4-bit Ripple-Carry Starship ALU).`);
  };

  return (
    <div className="min-h-full bg-[#040812] text-slate-100 p-4 md:p-6 font-mono space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-[#081022] border border-cyan-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
            DECK 7 • SOLID-STATE COMPUTING // SDK v1.1 ({mode === 'science_sandbox' ? 'SANDBOX' : policy.toUpperCase()})
          </div>
          <h1 className="text-lg md:text-xl font-black text-white mt-0.5">
            {manifest.badge} {manifest.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            n-Si: <strong className="text-cyan-300">{stocks.nSi}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            p-Si: <strong className="text-sky-300">{stocks.pSi}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            Cu: <strong className="text-amber-300">{stocks.cu}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-400/40">
            4-Bit ALUs: <strong className="text-emerald-300">{stocks.alu}</strong>
          </span>
        </div>
      </div>

      {/* Stage 1 & 2: 3D MOSFET + CMOS Gate Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#081022] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              1. n-Channel MOSFET Inversion Channel (3D)
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                mosfet.channelConducting
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-slate-800 text-slate-400 border border-white/10'
              }`}
            >
              {mosfet.region} • Id = {mosfet.drainCurrentMa.toFixed(2)} mA
            </span>
          </div>

          <MosfetDie3D gateVoltageV={saved.gateVoltageV} />

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-300">
              <label htmlFor="mosfet-vgs-slider">
                Gate Voltage Vgs: <strong className="text-cyan-300">{saved.gateVoltageV.toFixed(2)} V</strong>
              </label>
              <span className="text-slate-400">Threshold Vth = {MOSFET_THRESHOLD_V.toFixed(2)} V</span>
            </div>
            <input
              id="mosfet-vgs-slider"
              type="range"
              min="0"
              max="3.3"
              step="0.05"
              value={saved.gateVoltageV}
              onChange={(e) => updateSave({ gateVoltageV: Number(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#081022] border border-white/10 p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                2. Complementary CMOS Pull-Up / Pull-Down Bench
              </span>
              <span className="text-[10px] text-slate-400">
                Verified: {saved.verifiedGates.length}/{GATES.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {GATES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateSave({ selectedGate: g })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    saved.selectedGate === g
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {g} {saved.verifiedGates.includes(g) ? '✓' : ''}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setGateInA(gateInA ? 0 : 1)}
                className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold cursor-pointer hover:border-cyan-400/50"
              >
                Input A: <span className={gateInA ? 'text-emerald-300' : 'text-slate-400'}>{gateInA}</span>
              </button>
              {saved.selectedGate !== 'NOT' && (
                <button
                  type="button"
                  onClick={() => setGateInB(gateInB ? 0 : 1)}
                  className="p-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold cursor-pointer hover:border-cyan-400/50"
                >
                  Input B: <span className={gateInB ? 'text-emerald-300' : 'text-slate-400'}>{gateInB}</span>
                </button>
              )}
            </div>

            <div className="rounded-xl bg-slate-950 border border-white/10 p-3 text-xs space-y-1">
              <div>
                PMOS Pull-Up (to Vdd):{' '}
                <strong className={gateEval.pmosPullUpConducting ? 'text-emerald-300' : 'text-slate-500'}>
                  {gateEval.pmosPullUpConducting ? 'ON' : 'OFF'}
                </strong>
              </div>
              <div>
                NMOS Pull-Down (to GND):{' '}
                <strong className={gateEval.nmosPullDownConducting ? 'text-sky-300' : 'text-slate-500'}>
                  {gateEval.nmosPullDownConducting ? 'ON' : 'OFF'}
                </strong>
              </div>
              <div>
                Output Q: <strong className="text-amber-300">{gateEval.output}</strong> • Transistors:{' '}
                <strong>{gateEval.transistorCount}T</strong> • Short-Circuit:{' '}
                <strong className="text-emerald-400">
                  {gateEval.shortCircuitContention ? 'FAULT' : '0 (CLEAN)'}
                </strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleVerifyGate}
            className="w-full py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold uppercase cursor-pointer"
          >
            Verify {saved.selectedGate} Topology
          </button>
        </div>
      </div>

      {/* Stage 3: 4-Bit Ripple-Carry Starship ALU */}
      <div className="rounded-2xl bg-[#081022] border border-cyan-500/30 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              3. 4-Bit Ripple-Carry Starship ALU (80 Transistors)
            </div>
            <div className="text-[11px] text-slate-400">
              Combine doped-silicon CMOS cells into a flight-grade arithmetic logic unit.
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OPCODES.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => updateSave({ opcode: op })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  saved.opcode === op
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-white/10 text-slate-400'
                }`}
              >
                {op}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Register A[3:0]</span>
              <strong className="text-cyan-300">
                {saved.inputA} (0b{toBin4(saved.inputA)})
              </strong>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              value={saved.inputA}
              onChange={(e) => updateSave({ inputA: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Register B[3:0]</span>
              <strong className="text-sky-300">
                {saved.inputB} (0b{toBin4(saved.inputB)})
              </strong>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              value={saved.inputB}
              onChange={(e) => updateSave({ inputB: Number(e.target.value) })}
              className="w-full accent-sky-400"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex flex-col justify-center">
            <div className="text-slate-400 text-[10px] uppercase">
              ALU Output ({alu.opcode})
            </div>
            <div className="text-base font-black text-emerald-300">
              {alu.result} (0b{toBin4(alu.result)})
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5">
              C={alu.carryOut ? 1 : 0} • Z={alu.zero ? 1 : 0} • V={alu.overflow ? 1 : 0} • {alu.transistorCount}T
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="text-[11px] text-slate-300">
            {statusMessage ||
              'Recipe: 2× n-doped-silicon + 2× p-doped-silicon + 2× refined-copper → cmos-alu-lab.starship_alu_4bit'}
          </div>
          <button
            type="button"
            onClick={handleFabricateAlu}
            className="px-4 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400 text-cyan-100 text-xs font-black uppercase cursor-pointer"
          >
            Fabricate 4-Bit Starship ALU
          </button>
        </div>
      </div>
    </div>
  );
};

export default CmosAluWorkbench;
