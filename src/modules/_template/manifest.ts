import type { OriginModuleManifest } from '../../core/bridge/types';

export interface SiliconLogicSaveState {
  inputA: boolean;
  inputB: boolean;
  verifiedCount: number;
  lastVerifiedAt: string | null;
}

export const templateModuleManifest: OriginModuleManifest<SiliconLogicSaveState> = {
  id: 'silicon-logic-template',
  name: 'Silicon Logic Bench (SDK Template)',
  shortLabel: 'Logic SDK',
  version: '1.0.0',
  author: 'origin-lab',
  discipline: 'computing',
  badge: '🔌',
  color: '#22d3ee',
  description:
    'Official reference community module: wire and deterministically verify a Silicon Half-Adder (XOR + AND) using only ModuleBridgeProps.',
  prerequisites: {
    resources: [
      { category: 'elements', type: 'silicon', amount: 1 },
      { category: 'elements', type: 'copper', amount: 1 },
    ],
  },
  outputs: {
    artifacts: ['silicon-logic-template.half_adder_ic'],
  },
  usesCosmicClock: true,
  usesWebGL: false,
  saveSchemaVersion: 1,
  isTemplate: true,
  entryPoint: () => import('./index'),
};

export default templateModuleManifest;
