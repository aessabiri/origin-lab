export type CpuOpcode = 'LDI' | 'MOV' | 'ADD' | 'SUB' | 'XOR' | 'JZ' | 'OUT' | 'HLT';
export type BusPathState = 'IDLE' | 'FETCH' | 'ALU' | 'SRAM_WRITE' | 'IO_OUT';

export interface CpuInstruction {
  op: CpuOpcode;
  dst?: number; // 0..3 (R0..R3)
  src?: number; // 0..3 or immediate 0..15 or jump address 0..15
  line: number;
  raw: string;
}

export interface AssemblyResult {
  ok: boolean;
  instructions: CpuInstruction[];
  errors: string[];
}

export interface CpuRuntimeState {
  pc: number;
  registers: [number, number, number, number];
  zeroFlag: boolean;
  carryFlag: boolean;
  halted: boolean;
  outBus: number[];
  activeBusPath: BusPathState;
  cycles: number;
  lastInstruction: string;
}

export interface GuidanceRomPreset {
  id: 'orbital_burn' | 'hohmann_phase' | 'telemetry_parity';
  label: string;
  description: string;
  source: string;
}

export const PRESET_GUIDANCE_ROMS: GuidanceRomPreset[] = [
  {
    id: 'orbital_burn',
    label: 'Orbital Insertion Burn',
    description: 'Counts down Δv thrust pulses (5 → 0) to MECO cut-off on I/O telemetry bus.',
    source: [
      '; Orbital Insertion Burn Countdown',
      'LDI R0, 5',
      'LDI R1, 1',
      'OUT R0',
      'SUB R0, R1',
      'JZ 6',
      'JZ 0',
      'OUT R0',
      'HLT',
    ].join('\n'),
  },
  {
    id: 'hohmann_phase',
    label: 'Hohmann Phase Solver',
    description: 'Accumulates transfer orbit delta registers R0 + R1 + R2 and outputs burn vector.',
    source: [
      '; Hohmann Transfer Burn Vector',
      'LDI R0, 4',
      'LDI R1, 7',
      'ADD R0, R1',
      'LDI R2, 3',
      'ADD R0, R2',
      'OUT R0',
      'HLT',
    ].join('\n'),
  },
  {
    id: 'telemetry_parity',
    label: 'Telemetry Parity Check',
    description: 'Computes bitwise XOR parity signature across R0, R1, and R2 packets.',
    source: [
      '; Telemetry XOR Parity Check',
      'LDI R0, 10',
      'LDI R1, 6',
      'XOR R0, R1',
      'LDI R2, 5',
      'XOR R0, R2',
      'OUT R0',
      'HLT',
    ].join('\n'),
  },
];

function parseRegister(token: string): number | null {
  const m = /^R([0-3])$/i.exec(token.trim());
  return m ? Number(m[1]) : null;
}

export function assembleProgram(source: string): AssemblyResult {
  const lines = String(source || '').split(/\r?\n/);
  const instructions: CpuInstruction[] = [];
  const errors: string[] = [];

  lines.forEach((rawLine, idx) => {
    const clean = rawLine.split(';')[0].trim();
    if (!clean) return;
    if (instructions.length >= 16) {
      errors.push(`Line ${idx + 1}: ROM capacity exceeded (max 16 instructions).`);
      return;
    }

    const tokens = clean.split(/[\s,]+/).filter(Boolean);
    const op = tokens[0].toUpperCase() as CpuOpcode;

    if (op === 'HLT') {
      instructions.push({ op, line: idx + 1, raw: clean });
      return;
    }
    if (op === 'OUT') {
      const dst = parseRegister(tokens[1] || '');
      if (dst === null) {
        errors.push(`Line ${idx + 1}: OUT requires register R0–R3.`);
        return;
      }
      instructions.push({ op, dst, line: idx + 1, raw: clean });
      return;
    }
    if (op === 'JZ') {
      const addr = Number(tokens[1]);
      if (!Number.isInteger(addr) || addr < 0 || addr > 15) {
        errors.push(`Line ${idx + 1}: JZ requires target address 0–15.`);
        return;
      }
      instructions.push({ op, src: addr, line: idx + 1, raw: clean });
      return;
    }
    if (op === 'LDI') {
      const dst = parseRegister(tokens[1] || '');
      const imm = Number(tokens[2]);
      if (dst === null || !Number.isInteger(imm) || imm < 0 || imm > 15) {
        errors.push(`Line ${idx + 1}: LDI requires R0–R3 and immediate 0–15.`);
        return;
      }
      instructions.push({ op, dst, src: imm, line: idx + 1, raw: clean });
      return;
    }
    if (op === 'MOV' || op === 'ADD' || op === 'SUB' || op === 'XOR') {
      const dst = parseRegister(tokens[1] || '');
      const src = parseRegister(tokens[2] || '');
      if (dst === null || src === null) {
        errors.push(`Line ${idx + 1}: ${op} requires two registers (R0–R3).`);
        return;
      }
      instructions.push({ op, dst, src, line: idx + 1, raw: clean });
      return;
    }

    errors.push(`Line ${idx + 1}: Unknown opcode "${tokens[0]}".`);
  });

  return { ok: errors.length === 0 && instructions.length > 0, instructions, errors };
}

export function createInitialCpuState(): CpuRuntimeState {
  return {
    pc: 0,
    registers: [0, 0, 0, 0],
    zeroFlag: false,
    carryFlag: false,
    halted: false,
    outBus: [],
    activeBusPath: 'IDLE',
    cycles: 0,
    lastInstruction: 'READY',
  };
}

export function stepCpu(state: CpuRuntimeState, program: CpuInstruction[]): CpuRuntimeState {
  if (state.halted || state.cycles >= 64 || state.pc < 0 || state.pc >= program.length) {
    return { ...state, halted: true, activeBusPath: 'IDLE' };
  }

  const inst = program[state.pc];
  const regs: [number, number, number, number] = [...state.registers] as [
    number,
    number,
    number,
    number,
  ];
  let pc = (state.pc + 1) & 0xf;
  let zeroFlag = state.zeroFlag;
  let carryFlag = state.carryFlag;
  let halted = false;
  let outBus = state.outBus;
  let activeBusPath: BusPathState = 'FETCH';

  switch (inst.op) {
    case 'LDI': {
      const val = (inst.src ?? 0) & 0xf;
      regs[inst.dst!] = val;
      zeroFlag = val === 0;
      activeBusPath = 'SRAM_WRITE';
      break;
    }
    case 'MOV': {
      const val = regs[inst.src!] & 0xf;
      regs[inst.dst!] = val;
      zeroFlag = val === 0;
      activeBusPath = 'SRAM_WRITE';
      break;
    }
    case 'ADD': {
      const sum = regs[inst.dst!] + regs[inst.src!];
      regs[inst.dst!] = sum & 0xf;
      carryFlag = sum > 0xf;
      zeroFlag = regs[inst.dst!] === 0;
      activeBusPath = 'ALU';
      break;
    }
    case 'SUB': {
      const a = regs[inst.dst!];
      const b = regs[inst.src!];
      const diff = (a - b) & 0xf;
      regs[inst.dst!] = diff;
      carryFlag = a >= b;
      zeroFlag = diff === 0;
      activeBusPath = 'ALU';
      break;
    }
    case 'XOR': {
      const res = (regs[inst.dst!] ^ regs[inst.src!]) & 0xf;
      regs[inst.dst!] = res;
      zeroFlag = res === 0;
      activeBusPath = 'ALU';
      break;
    }
    case 'JZ': {
      if (zeroFlag) {
        pc = (inst.src ?? 0) & 0xf;
      }
      activeBusPath = 'FETCH';
      break;
    }
    case 'OUT': {
      outBus = [...state.outBus, regs[inst.dst!]];
      activeBusPath = 'IO_OUT';
      break;
    }
    case 'HLT': {
      halted = true;
      pc = state.pc;
      activeBusPath = 'IDLE';
      break;
    }
  }

  return {
    pc,
    registers: regs,
    zeroFlag,
    carryFlag,
    halted,
    outBus,
    activeBusPath,
    cycles: state.cycles + 1,
    lastInstruction: inst.raw,
  };
}
