import type { OriginModuleManifest } from '../../core/bridge/types';

export interface StarshipCpuSaveState {
  presetId: 'orbital_burn' | 'hohmann_phase' | 'telemetry_parity';
  sourceCode: string;
  fabricatedCount: number;
  programsExecuted: number;
}

export const starshipCpuManifest: OriginModuleManifest<StarshipCpuSaveState> = {
  id: 'starship-cpu-lab',
  name: '4-Bit Starship Guidance CPU & 6T-SRAM Bus',
  shortLabel: 'Guidance CPU',
  version: '1.0.0',
  author: 'Origin Lab Core',
  discipline: 'computing',
  badge: '🖥️',
  color: '#a78bfa',
  description:
    'Integrate your 4-bit CMOS ALU with a 6T-SRAM register bank, program counter, and copper data bus to assemble and run live orbital guidance micro-programs.',
  prerequisites: {
    resources: [
      { category: 'artifacts', type: 'cmos-alu-lab.starship_alu_4bit', amount: 1 },
      { category: 'compounds', type: 'n-doped-silicon', amount: 2 },
      { category: 'compounds', type: 'refined-copper', amount: 2 },
    ],
    milestones: [],
  },
  outputs: {
    artifacts: ['starship-cpu-lab.guidance_cpu_ic'],
  },
  usesCosmicClock: true,
  usesWebGL: true,
  saveSchemaVersion: 1,
  entryPoint: () => import('./index'),
};
