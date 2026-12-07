import type { OriginModuleManifest } from '../../core/bridge/types';
import { attachOrbitalKernel, type OrbitalState } from './orbitalKernel';

export const orbitalMechanicsWorkerManifest: OriginModuleManifest<OrbitalState> = {
  id: 'orbital-mechanics-worker',
  name: 'Keplerian Orbital & Vis-Viva Solver',
  shortLabel: 'Orbital Worker',
  version: '2.0.0',
  author: 'Origin Lab Core',
  discipline: 'astronomy',
  badge: '🛰️',
  color: '#34d399',
  description:
    'SDK Phase 2 Worker-Sandboxed astrodynamics workbench computing Hohmann Δv & escape velocities with zero main-thread DOM or store access.',
  prerequisites: {
    resources: [
      { category: 'artifacts', type: 'starship-cpu-lab.guidance_cpu_ic', amount: 1 },
    ],
    milestones: [],
  },
  outputs: {
    artifacts: ['orbital-mechanics-worker.kepler_ephemeris_tape'],
  },
  executionMode: 'worker-sandbox',
  permissions: ['ledger:read', 'ledger:consume', 'ledger:emit', 'save:write', 'audio:play'],
  usesCosmicClock: false,
  usesWebGL: false,
  saveSchemaVersion: 1,
  workerFactory: () => new Worker(new URL('./orbitalWorker.ts', import.meta.url), { type: 'module' }),
  sandboxKernel: attachOrbitalKernel,
};
