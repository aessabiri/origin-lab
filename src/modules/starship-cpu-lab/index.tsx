import React, { useEffect, useMemo, useState } from 'react';
import type { ModuleBridgeProps } from '../../core/bridge/types';
import type { StarshipCpuSaveState } from './manifest';
import { CpuWaferBus3D } from './CpuWaferBus3D';
import {
  PRESET_GUIDANCE_ROMS,
  assembleProgram,
  createInitialCpuState,
  stepCpu,
  type CpuRuntimeState,
} from './cpuEmulator';

const DEFAULT_SAVE: StarshipCpuSaveState = {
  presetId: 'orbital_burn',
  sourceCode: PRESET_GUIDANCE_ROMS[0].source,
  fabricatedCount: 0,
  programsExecuted: 0,
};

const toBin4 = (n: number) => (n & 0xf).toString(2).padStart(4, '0');

const StarshipCpuWorkbench: React.FC<ModuleBridgeProps<StarshipCpuSaveState>> = ({
  manifest,
  bridge,
}) => {
  const [saved, setSaved] = useState<StarshipCpuSaveState>(() => bridge.save.getState(DEFAULT_SAVE));
  const [mode, setMode] = useState(() => bridge.mode.getCurrent());
  const [policy, setPolicy] = useState(() => bridge.ledger.getPolicy());
  const [cpu, setCpu] = useState<CpuRuntimeState>(() => createInitialCpuState());
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [stocks, setStocks] = useState(() => ({
    alu: bridge.ledger.getCount('artifacts', 'cmos-alu-lab.starship_alu_4bit'),
    nSi: bridge.ledger.getCount('compounds', 'n-doped-silicon'),
    cu: bridge.ledger.getCount('compounds', 'refined-copper'),
    cpuIc: bridge.ledger.getCount('artifacts', 'starship-cpu-lab.guidance_cpu_ic'),
  }));

  const assembled = useMemo(() => assembleProgram(saved.sourceCode), [saved.sourceCode]);

  useEffect(() => {
    const refreshLedger = () => {
      setPolicy(bridge.ledger.getPolicy());
      setStocks({
        alu: bridge.ledger.getCount('artifacts', 'cmos-alu-lab.starship_alu_4bit'),
        nSi: bridge.ledger.getCount('compounds', 'n-doped-silicon'),
        cu: bridge.ledger.getCount('compounds', 'refined-copper'),
        cpuIc: bridge.ledger.getCount('artifacts', 'starship-cpu-lab.guidance_cpu_ic'),
      });
    };
    const unsubMode = bridge.mode.subscribe(setMode);
    const unsubLedger = bridge.ledger.subscribe(refreshLedger);
    return () => {
      unsubMode();
      unsubLedger();
    };
  }, [bridge]);

  useEffect(() => {
    if (!isRunning || !assembled.ok) return;
    const timer = window.setInterval(() => {
      setCpu((prev) => {
        if (prev.halted) {
          setIsRunning(false);
          return prev;
        }
        return stepCpu(prev, assembled.instructions);
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [isRunning, assembled]);

  const updateSave = (patch: Partial<StarshipCpuSaveState>) => {
    setSaved((prev) => {
      const next = { ...prev, ...patch };
      bridge.save.setState(next);
      return next;
    });
  };

  const handleSelectPreset = (presetId: StarshipCpuSaveState['presetId']) => {
    const preset = PRESET_GUIDANCE_ROMS.find((p) => p.id === presetId) || PRESET_GUIDANCE_ROMS[0];
    setIsRunning(false);
    setCpu(createInitialCpuState());
    updateSave({ presetId: preset.id, sourceCode: preset.source });
  };

  const handleStep = () => {
    if (!assembled.ok) return;
    setCpu((prev) => {
      const next = stepCpu(prev, assembled.instructions);
      if (next.halted && !prev.halted) {
        updateSave({ programsExecuted: saved.programsExecuted + 1 });
        bridge.audio.playChime(740, 0.12, 'triangle');
      }
      return next;
    });
  };

  const handleFabricateCpu = () => {
    const ok = bridge.ledger.consumeBatch([
      { category: 'artifacts', type: 'cmos-alu-lab.starship_alu_4bit', amount: 1 },
      { category: 'compounds', type: 'n-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'refined-copper', amount: 2 },
    ]);

    if (!ok) {
      setStatusMessage(
        'Insufficient feedstock (need 1× cmos-alu-lab.starship_alu_4bit, 2× n-doped-silicon, 2× refined-copper).'
      );
      return;
    }

    const id = bridge.ledger.emitArtifact('starship-cpu-lab.guidance_cpu_ic', 1, {
      isaOpcodes: 8,
      sramRegisters: 4,
      programsExecuted: saved.programsExecuted,
      lastOutBus: cpu.outBus,
    });
    updateSave({ fabricatedCount: saved.fabricatedCount + 1 });
    bridge.audio.playSynthesisChord();
    setStatusMessage(`Fabricated ${id} (Flight-Grade 4-Bit Starship Guidance CPU).`);
  };

  return (
    <div className="min-h-full bg-[#040614] text-slate-100 p-4 md:p-6 font-mono space-y-5 overflow-y-auto">
      {/* Header */}
      <div className="rounded-2xl bg-[#090d22] border border-violet-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400">
            DECK 7 • FLIGHT COMPUTER // SDK v1.1 ({mode === 'science_sandbox' ? 'SANDBOX' : policy.toUpperCase()})
          </div>
          <h1 className="text-lg md:text-xl font-black text-white mt-0.5">
            {manifest.badge} {manifest.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            4-Bit ALU: <strong className="text-cyan-300">{stocks.alu}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            n-Si: <strong className="text-sky-300">{stocks.nSi}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10">
            Cu: <strong className="text-amber-300">{stocks.cu}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-violet-950/70 border border-violet-400/40">
            Guidance CPUs: <strong className="text-violet-200">{stocks.cpuIc}</strong>
          </span>
        </div>
      </div>

      {/* Main 2-Column Die + Micro-Assembler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#090d22] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
              1. 3D Silicon Die &amp; Copper Bus Telemetry
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 font-bold">
              BUS: {cpu.activeBusPath} • CYC {cpu.cycles}
            </span>
          </div>

          <CpuWaferBus3D
            registers={cpu.registers}
            activeBusPath={cpu.activeBusPath}
            halted={cpu.halted}
          />

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            {cpu.registers.map((val, idx) => (
              <div key={idx} className="p-2 rounded-xl bg-slate-950 border border-white/10">
                <div className="text-[9px] text-slate-400">SRAM R{idx}</div>
                <div className="text-sm font-black text-cyan-300">{val}</div>
                <div className="text-[9px] text-slate-500">0b{toBin4(val)}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950 border border-white/10 p-2.5 text-[11px] flex flex-wrap items-center justify-between gap-2">
            <span>
              PC: <strong className="text-violet-300">{cpu.pc}</strong> • Z=
              <strong>{cpu.zeroFlag ? 1 : 0}</strong> • C=
              <strong>{cpu.carryFlag ? 1 : 0}</strong> • {cpu.halted ? 'HALTED' : cpu.lastInstruction}
            </span>
            <span className="text-emerald-300">
              OUT BUS: [{cpu.outBus.join(', ') || '—'}]
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#090d22] border border-white/10 p-4 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                2. Guidance ROM &amp; 8-Opcode Micro-Assembler
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_GUIDANCE_ROMS.map((rom) => (
                  <button
                    key={rom.id}
                    type="button"
                    onClick={() => handleSelectPreset(rom.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      saved.presetId === rom.id
                        ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                        : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    {rom.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              aria-label="Guidance CPU Assembly Editor"
              value={saved.sourceCode}
              onChange={(e) => {
                setIsRunning(false);
                setCpu(createInitialCpuState());
                updateSave({ sourceCode: e.target.value });
              }}
              rows={8}
              className="w-full rounded-xl bg-slate-950 border border-white/15 p-3 text-xs text-cyan-200 font-mono focus:outline-none focus:border-violet-400"
            />

            {!assembled.ok && (
              <div className="rounded-lg bg-rose-950/60 border border-rose-500/40 p-2 text-[11px] text-rose-200">
                {assembled.errors.join(' ')}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleStep}
              disabled={!assembled.ok || cpu.halted}
              className="flex-1 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 text-xs font-bold uppercase cursor-pointer disabled:opacity-40"
            >
              Step Cycle
            </button>
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              disabled={!assembled.ok}
              className="flex-1 py-2 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 border border-violet-400/50 text-violet-200 text-xs font-bold uppercase cursor-pointer disabled:opacity-40"
            >
              {isRunning ? 'Pause Clock' : 'Run 4 Hz'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setCpu(createInitialCpuState());
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 text-xs font-bold uppercase cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Fabrication Footer */}
      <div className="rounded-2xl bg-[#090d22] border border-violet-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[11px] text-slate-300">
          {statusMessage ||
            'Recipe: 1× cmos-alu-lab.starship_alu_4bit + 2× n-doped-silicon + 2× refined-copper → starship-cpu-lab.guidance_cpu_ic'}
        </div>
        <button
          type="button"
          onClick={handleFabricateCpu}
          className="px-4 py-2 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 border border-violet-400 text-violet-100 text-xs font-black uppercase cursor-pointer"
        >
          Fabricate Starship Guidance CPU
        </button>
      </div>
    </div>
  );
};

export default StarshipCpuWorkbench;
