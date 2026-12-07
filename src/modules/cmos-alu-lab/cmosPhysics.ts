export type CmosGateType = 'NOT' | 'NAND' | 'NOR' | 'XOR';
export type AluOpcode = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR';

export interface MosfetOperatingPoint {
  vgs: number;
  vth: number;
  region: 'CUTOFF' | 'LINEAR' | 'SATURATION';
  channelConducting: boolean;
  drainCurrentMa: number;
  inversionDensity: number; // 0..1 normalized for 3D visualization
}

export interface CmosGateEvaluation {
  gate: CmosGateType;
  a: 0 | 1;
  b: 0 | 1;
  pmosPullUpConducting: boolean;
  nmosPullDownConducting: boolean;
  shortCircuitContention: boolean;
  output: 0 | 1;
  transistorCount: number;
}

export interface FourBitAluResult {
  a: number;
  b: number;
  opcode: AluOpcode;
  result: number; // 0..15
  carryOut: boolean;
  zero: boolean;
  overflow: boolean;
  transistorCount: number;
  staticPowerUw: number;
}

export const MOSFET_THRESHOLD_V = 0.7;
export const VDD_VOLTS = 3.3;

/**
 * Shichman-Hodges level-1 MOSFET drain current model (mA) at fixed Vds = 1.8V.
 */
export function evaluateMosfet(vgs: number, vds = 1.8): MosfetOperatingPoint {
  const clampedVgs = Math.max(0, Math.min(VDD_VOLTS, Number(vgs) || 0));
  const vth = MOSFET_THRESHOLD_V;
  const kN = 1.45; // mA/V^2 transconductance parameter

  if (clampedVgs <= vth) {
    return {
      vgs: clampedVgs,
      vth,
      region: 'CUTOFF',
      channelConducting: false,
      drainCurrentMa: 0,
      inversionDensity: 0,
    };
  }

  const overdrive = clampedVgs - vth;
  const isLinear = vds < overdrive;
  const drainCurrentMa = isLinear
    ? kN * (overdrive * vds - 0.5 * vds * vds)
    : 0.5 * kN * overdrive * overdrive;

  const inversionDensity = Math.min(1, overdrive / (VDD_VOLTS - vth));

  return {
    vgs: clampedVgs,
    vth,
    region: isLinear ? 'LINEAR' : 'SATURATION',
    channelConducting: true,
    drainCurrentMa: Number(drainCurrentMa.toFixed(2)),
    inversionDensity: Number(inversionDensity.toFixed(3)),
  };
}

/**
 * Evaluates complementary PMOS pull-up & NMOS pull-down networks.
 * In valid static CMOS, pull-up and pull-down are mutually exclusive (zero contention).
 */
export function evaluateCmosGate(gate: CmosGateType, aIn: number, bIn = 0): CmosGateEvaluation {
  const a: 0 | 1 = aIn ? 1 : 0;
  const b: 0 | 1 = bIn ? 1 : 0;

  let pmosPullUpConducting = false;
  let nmosPullDownConducting = false;
  let transistorCount = 4;

  if (gate === 'NOT') {
    pmosPullUpConducting = a === 0;
    nmosPullDownConducting = a === 1;
    transistorCount = 2;
  } else if (gate === 'NAND') {
    // PMOS in parallel (conducts if either input is 0); NMOS in series (conducts if both are 1)
    pmosPullUpConducting = a === 0 || b === 0;
    nmosPullDownConducting = a === 1 && b === 1;
    transistorCount = 4;
  } else if (gate === 'NOR') {
    // PMOS in series (conducts if both are 0); NMOS in parallel (conducts if either is 1)
    pmosPullUpConducting = a === 0 && b === 0;
    nmosPullDownConducting = a === 1 || b === 1;
    transistorCount = 4;
  } else {
    // Static CMOS XOR (12T including input inverters)
    const xorVal = a ^ b;
    pmosPullUpConducting = xorVal === 1;
    nmosPullDownConducting = xorVal === 0;
    transistorCount = 12;
  }

  const shortCircuitContention = pmosPullUpConducting && nmosPullDownConducting;
  const output: 0 | 1 = pmosPullUpConducting && !nmosPullDownConducting ? 1 : 0;

  return {
    gate,
    a,
    b,
    pmosPullUpConducting,
    nmosPullDownConducting,
    shortCircuitContention,
    output,
    transistorCount,
  };
}

/**
 * 4-Bit Ripple-Carry Starship ALU (80 transistors: 4 full adders + logic mux stage).
 */
export function evaluateFourBitAlu(aIn: number, bIn: number, opcode: AluOpcode): FourBitAluResult {
  const a = (Math.floor(Number(aIn) || 0) & 0xf) >>> 0;
  const b = (Math.floor(Number(bIn) || 0) & 0xf) >>> 0;

  let result = 0;
  let carryOut = false;
  let overflow = false;

  if (opcode === 'ADD') {
    const sum = a + b;
    result = sum & 0xf;
    carryOut = sum > 0xf;
    const signA = (a >> 3) & 1;
    const signB = (b >> 3) & 1;
    const signR = (result >> 3) & 1;
    overflow = signA === signB && signR !== signA;
  } else if (opcode === 'SUB') {
    // Two's complement A + (~B + 1)
    const bInv = (~b) & 0xf;
    const sum = a + bInv + 1;
    result = sum & 0xf;
    carryOut = sum > 0xf; // No borrow when carryOut === true
    const signA = (a >> 3) & 1;
    const signB = (b >> 3) & 1;
    const signR = (result >> 3) & 1;
    overflow = signA !== signB && signR !== signA;
  } else if (opcode === 'AND') {
    result = (a & b) & 0xf;
  } else if (opcode === 'OR') {
    result = (a | b) & 0xf;
  } else {
    result = (a ^ b) & 0xf;
  }

  return {
    a,
    b,
    opcode,
    result,
    carryOut,
    zero: result === 0,
    overflow,
    transistorCount: 80,
    staticPowerUw: 0.42,
  };
}
