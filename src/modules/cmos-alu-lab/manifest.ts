import type { OriginModuleManifest } from '../../core/bridge/types';

export interface CmosAluSaveState {
  gateVoltageV: number;
  selectedGate: 'NOT' | 'NAND' | 'NOR' | 'XOR';
  inputA: number;
  inputB: number;
  opcode: 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR';
  verifiedGates: string[];
  fabricatedCount: number;
}

export const cmosAluManifest: OriginModuleManifest<CmosAluSaveState> = {
  id: 'cmos-alu-lab',
  name: 'CMOS Semiconductor & 4-Bit Starship ALU',
  shortLabel: 'CMOS ALU',
  version: '1.1.0',
  author: 'Origin Lab Core',
  discipline: 'computing',
  badge: '🔌',
  color: '#38bdf8',
  description:
    'Inspect an n-channel MOSFET inversion channel in 3D, verify zero-contention PMOS/NMOS logic gates, and fabricate an 80-transistor 4-bit ripple-carry Starship ALU from doped silicon and refined copper.',
  prerequisites: {
    resources: [
      { category: 'compounds', type: 'n-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'p-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'refined-copper', amount: 2 },
    ],
    milestones: [],
  },
  outputs: {
    artifacts: ['cmos-alu-lab.starship_alu_4bit'],
  },
  usesCosmicClock: true,
  usesWebGL: true,
  saveSchemaVersion: 1,
  entryPoint: () => import('./index'),
};
