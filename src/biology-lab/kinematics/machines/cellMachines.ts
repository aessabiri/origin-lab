import * as THREE from 'three';
import type {
  OriginCraftEngine,
  BioKinematicsParams,
  BioMachineDefinition,
  BioSubunitState,
  KinematicAtom,
} from '../../../core/OriginCraftEngine';

const TWO_PI = Math.PI * 2;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// ============================================================================
// 1. CARDIOMYOCYTE (~2,950 atoms)
// ============================================================================
export const CARDIOMYOCYTE_MACHINE: BioMachineDefinition = {
  id: 'cardiomyocyte',
  name: 'Cardiomyocyte',
  subtitle: 'Autorhythmic Myocyte • Striated Sarcomeres & High-Density Mito',
  description:
    'Branched striated heart muscle cell packed with synchronized crimson sarcomeres, golden Z-discs, central sapphire nucleus, and abundant amber mitochondria executing systolic/diastolic contractions.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(244,63,94,0.18), rgba(245,158,11,0.13) 42%, rgba(6,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.7, 7.8], target: [0, 0, 0] },
    { id: 'sarcomere', label: 'Sarcomere', position: [0.0, 0.2, 4.1], target: [0, 0, 0] },
    { id: 'mito', label: 'Mitochondria', position: [2.6, 1.3, 4.2], target: [1.1, 0.3, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('cm_bg', {
        count: 300,
        palette: ['#f43f5e', '#f59e0b', '#38bdf8', '#fb7185'],
        opacity: 0.3,
        seed: 901,
      })
    );
    const shell: KinematicAtom[] = [];
    for (let r = 0; r < 24; r++) {
      const x = -2.9 + (r / 23) * 5.8;
      const rad = 1.25 + 0.14 * Math.sin((r / 23) * Math.PI);
      const count = 34;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TWO_PI + r * 0.2;
        const py = Math.cos(a) * rad * 0.85;
        const pz = Math.sin(a) * rad * 0.85;
        shell.push({
          x,
          y: py,
          z: pz,
          bx: x * 0.86,
          by: py * 1.09,
          bz: pz * 1.09,
          r: 0.135,
          color: r % 4 === 0 ? '#fda4af' : '#e11d48',
          cutaway: pz > 0.15,
          phase: pseudoRand(r * 37 + i),
        });
      }
    }
    const internals: KinematicAtom[] = [];
    // Sarcomere actin/myosin rods + golden Z-discs
    for (let z = -3; z <= 3; z++) {
      const zx = z * 0.78;
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * TWO_PI;
        internals.push({ x: zx, y: Math.cos(a) * 0.78, z: Math.sin(a) * 0.78, bx: zx * 0.84, by: Math.cos(a) * 0.84, bz: Math.sin(a) * 0.84, r: 0.095, color: '#fbbf24', emissive: 0.35 });
      }
    }
    for (let f = 0; f < 10; f++) {
      const fa = (f / 10) * TWO_PI;
      for (let s = 0; s < 42; s++) {
        const x = -2.4 + (s / 41) * 4.8;
        internals.push({ x, y: Math.cos(fa) * 0.56, z: Math.sin(fa) * 0.56, bx: x * 0.84, by: Math.cos(fa) * 0.62, bz: Math.sin(fa) * 0.62, r: 0.088, color: s % 2 === 0 ? '#fb7185' : '#38bdf8' });
      }
    }
    // Central sapphire nucleus + golden mitochondria cluster
    for (let i = 0; i < 240; i++) {
      const u = pseudoRand(i * 11.3) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 19.7) - 1);
      const r = 0.42;
      internals.push({ x: Math.sin(v) * Math.cos(u) * r * 1.4, y: Math.sin(v) * Math.sin(u) * r, z: Math.cos(v) * r, r: 0.115, color: '#38bdf8' });
    }
    for (let m = 0; m < 8; m++) {
      const mx = -1.9 + m * 0.54;
      const my = m % 2 === 0 ? 0.65 : -0.65;
      for (let i = 0; i < 42; i++) {
        const u = pseudoRand(m * 91 + i) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(m * 131 + i) - 1);
        internals.push({ x: mx + Math.sin(v) * Math.cos(u) * 0.24, y: my + Math.sin(v) * Math.sin(u) * 0.14, z: Math.cos(v) * 0.14, r: 0.09, color: i % 3 === 0 ? '#fde047' : '#f59e0b', emissive: 0.25 });
      }
    }
    const shellDom = engine.createAtomDomain('cm_shell', shell, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Sarcolemma Shell', category: 'Cell Wall', role: 'Excitable cardiac plasma membrane coupling rhythmic depolarization across cells.', accent: '#e11d48' },
    });
    const intDom = engine.createAtomDomain('cm_internals', internals, {
      aoProbeRadius: 0.4,
      hoverInfo: { name: 'Sarcomeres, Z-Discs & Mitochondria', category: 'Engine', role: 'Contracting Actin-Myosin arrays fueled by dense amber mitochondria (~40% vol).', accent: '#fbbf24' },
    });
    const stream = engine.createSubstrateStream('ca_wave', 24);
    root.add(shellDom.group, intDom.group, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        const drive = Math.max(0, Math.min(1.6, (params.deltaPh - 0.1) / 1.55));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.8) % (TWO_PI * 1000);
          const b = Math.floor(phase / TWO_PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const systole = Math.pow(Math.max(0, Math.sin(phase)), 2.2);
        shellDom.setMorph(systole);
        intDom.setMorph(systole);

        for (let i = 0; i < 24; i++) {
          const f = (i / 24 + n) % 1;
          stream.setParticle(i, -2.6 + f * 5.2, Math.sin(f * 10 + i) * 0.72, Math.cos(f * 8 + i) * 0.72, 0.08, i % 2 === 0 ? 0x34d399 : 0xfde047, 0.98);
        }
        stream.commit();

        const bpm = params.manualPhase !== null ? 0 : Math.round(52 + drive * 38);
        return {
          rpm: bpm,
          fluxPerSec: bpm,
          fluxLabel: 'BPM',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'cycle', label: 'Sarcomere', state: systole > 0.45 ? 'SYSTOLE • Contract' : 'DIASTOLE • Relax', accent: systole > 0.45 ? '#f43f5e' : '#38bdf8' },
            { id: 'ca', label: 'Ca²⁺ Flux', state: systole > 0.4 ? 'Surge' : 'SERCA Reuptake', accent: '#34d399' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 2. MOTOR NEURON (~2,850 atoms)
// ============================================================================
export const MOTOR_NEURON_MACHINE: BioMachineDefinition = {
  id: 'motor_neuron',
  name: 'Multipolar Motor Neuron',
  subtitle: 'Action Potential Conduit • Myelinated Axon & Nodes of Ranvier',
  description:
    'Star-shaped neural soma branching into dendritic spines and a long myelinated emerald axon. Glowing amber Nodes of Ranvier propagate saltatory action potentials at up to 120 m/s.',
  backdropGradient:
    'radial-gradient(circle at 38% 45%, rgba(245,158,11,0.18), rgba(16,185,129,0.14) 42%, rgba(5,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.3, 0.6, 8.6], target: [0.2, 0, 0] },
    { id: 'soma', label: 'Soma', position: [-2.4, 0.8, 3.8], target: [-2.2, 0, 0] },
    { id: 'nodes', label: 'Ranvier Node', position: [0.9, 0.6, 3.5], target: [0.6, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('neu_bg', {
        count: 300,
        palette: ['#f59e0b', '#10b981', '#a855f7', '#38bdf8'],
        opacity: 0.3,
        seed: 902,
      })
    );
    const soma: KinematicAtom[] = [];
    for (let i = 0; i < 640; i++) {
      const u = pseudoRand(i * 11.7) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 17.3) - 1);
      const r = 1.05 + 0.14 * Math.sin(u * 5 + v * 3);
      const px = -2.35 + Math.sin(v) * Math.cos(u) * r;
      const py = Math.sin(v) * Math.sin(u) * r;
      const pz = Math.cos(v) * r;
      soma.push({ x: px, y: py, z: pz, r: 0.125, color: i % 2 === 0 ? '#f59e0b' : '#fbbf24', cutaway: pz > 0.25 && px > -2.5 });
    }
    for (let i = 0; i < 180; i++) {
      const u = pseudoRand(i * 23.1) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 31.3) - 1);
      soma.push({ x: -2.35 + Math.sin(v) * Math.cos(u) * 0.48, y: Math.sin(v) * Math.sin(u) * 0.48, z: Math.cos(v) * 0.48, r: 0.11, color: '#a855f7', emissive: 0.25 });
    }
    // Branching dendritic arbors
    for (let d = 0; d < 7; d++) {
      const a = (d / 7) * TWO_PI * 0.8 + Math.PI * 0.6;
      for (let s = 0; s < 38; s++) {
        const f = s / 37;
        soma.push({
          x: -2.35 + Math.cos(a) * (1.0 + f * 1.9),
          y: Math.sin(a) * (1.0 + f * 1.9) + Math.sin(f * 5 + d) * 0.16,
          z: Math.cos(f * 4 + d) * 0.45,
          r: Math.max(0.06, 0.13 * (1 - f * 0.55)),
          color: '#fb923c',
        });
      }
    }
    const axon: KinematicAtom[] = [];
    for (let s = 0; s < 160; s++) {
      const t = s / 159;
      const x = -1.35 + t * 5.2;
      axon.push({ x, y: Math.sin(t * 4) * 0.1, z: 0, r: 0.125, color: '#38bdf8' });
    }
    // 4 emerald Schwann myelin sheaths separated by glowing amber Nodes of Ranvier
    for (let seg = 0; seg < 4; seg++) {
      const sx = -0.85 + seg * 1.22;
      for (let i = 0; i < 240; i++) {
        const f = (i % 16) / 15;
        const a = Math.floor(i / 16) / 15 * TWO_PI;
        axon.push({
          x: sx + f * 0.96,
          y: Math.cos(a) * 0.36 + Math.sin(((sx + f * 0.96 + 1.35) / 5.2) * 4) * 0.1,
          z: Math.sin(a) * 0.36,
          r: 0.115,
          color: i % 2 === 0 ? '#10b981' : '#34d399',
        });
      }
      // Node of Ranvier NaV1.6 ring
      if (seg < 3) {
        const nx = sx + 1.09;
        for (let k = 0; k < 20; k++) {
          const a = (k / 20) * TWO_PI;
          axon.push({ x: nx, y: Math.cos(a) * 0.24, z: Math.sin(a) * 0.24, r: 0.095, color: '#fde047', emissive: 0.65 });
        }
      }
    }
    // Synaptic terminal arbor
    for (let b = 0; b < 4; b++) {
      const dy = (b - 1.5) * 0.45;
      for (let k = 0; k < 44; k++) {
        const f = k / 43;
        axon.push({ x: 3.85 + f * 0.68, y: dy * f, z: Math.sin(f * 3 + b) * 0.25, r: 0.095 + f * 0.09, color: k > 32 ? '#e879f9' : '#38bdf8', emissive: k > 34 ? 0.55 : 0 });
      }
    }
    const somaDom = engine.createAtomDomain('neu_soma', soma, {
      aoProbeRadius: 0.46,
      hoverInfo: { name: 'Neural Soma & Dendrites', category: 'Input', role: 'Integrates incoming synaptic potentials around the central violet nucleus.', accent: '#f59e0b' },
    });
    const axonDom = engine.createAtomDomain('neu_axon', axon, {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Myelinated Axon & Nodes of Ranvier', category: 'Conduit', role: 'Emerald Schwann sheaths jump action potentials node-to-node at up to 120 m/s.', accent: '#10b981' },
    });
    const stream = engine.createSubstrateStream('ap_pulse', 24);
    root.add(somaDom.group, axonDom.group, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.6) % (TWO_PI * 1000);
          const b = Math.floor(phase / TWO_PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const pulseX = -1.35 + n * 5.8;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * TWO_PI + phase * 3;
          const dist = Math.abs((i % 3) * 0.15);
          stream.setParticle(i, pulseX - dist, Math.cos(ang) * 0.46, Math.sin(ang) * 0.46, 0.105, 0xfde047, 1.0);
        }
        for (let i = 16; i < 24; i++) {
          const f = ((i - 16) / 8 + n) % 1;
          stream.setParticle(i, 4.45 + f * 1.15, Math.sin(i * 2.1) * 0.65, Math.cos(i * 1.7) * 0.55, 0.085, 0xe879f9, 0.95);
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 480),
          fluxPerSec: params.manualPhase !== null ? 0 : Math.round(drive * 120),
          fluxLabel: 'm/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'ap', label: 'Impulse', state: 'Saltatory Wave', accent: '#fde047' },
            { id: 'synapse', label: 'Terminal', state: n > 0.78 ? 'Release ACh' : 'Primed', accent: '#e879f9' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 3. OSTEOBLAST (~2,650 atoms)
// ============================================================================
export const OSTEOBLAST_MACHINE: BioMachineDefinition = {
  id: 'osteoblast',
  name: 'Osteoblast',
  subtitle: 'Bone-Forming Cell • Runx2 Nucleus & Collagen Secretion',
  description:
    'Cuboidal secretory bone cell packed with concentric Rough ER whorls and a golden Golgi stack exocytosing triple-helix Type-I collagen and hydroxyapatite mineral clusters.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(56,189,248,0.18), rgba(245,158,11,0.12) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.8, 7.2], target: [0, 0, 0] },
    { id: 'golgi', label: 'Golgi Stack', position: [1.8, 0.7, 3.6], target: [0.7, 0.1, 0] },
    { id: 'matrix', label: 'Secretion', position: [-2.2, 1.4, 4.4], target: [0, 0.9, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('ost_bg', { count: 300, palette: ['#38bdf8', '#22d3ee', '#fbbf24', '#10b981'], opacity: 0.3, seed: 903 }));
    const body: KinematicAtom[] = [];
    for (let i = 0; i < 1200; i++) {
      const u = pseudoRand(i * 11.1) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 17.9) - 1);
      const r = 1.88 * (0.94 + 0.08 * Math.sin(u * 4 + v * 3));
      const px = Math.sin(v) * Math.cos(u) * r * 1.1;
      const py = Math.sin(v) * Math.sin(u) * r * 0.95;
      const pz = Math.cos(v) * r;
      body.push({ x: px, y: py, z: pz, bx: px * 1.04, by: py * 0.97, bz: pz * 1.03, r: 0.14, color: i % 2 === 0 ? '#38bdf8' : '#0284c7', cutaway: pz > 0.2 && px > -0.6 });
    }
    const organelles: KinematicAtom[] = [];
    for (let i = 0; i < 320; i++) {
      const u = pseudoRand(i * 7.7) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 13.3) - 1);
      organelles.push({ x: -0.45 + Math.sin(v) * Math.cos(u) * 0.65, y: Math.sin(v) * Math.sin(u) * 0.62, z: Math.cos(v) * 0.62, r: 0.12, color: '#6366f1' });
    }
    // Concentric Rough ER whorls + golden Golgi ribbons
    for (let ring = 1; ring <= 4; ring++) {
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * Math.PI * 1.5 - 0.6;
        organelles.push({ x: -0.35 + Math.cos(a) * (0.78 + ring * 0.18), y: Math.sin(a) * (0.68 + ring * 0.14), z: (ring % 2 === 0 ? 0.2 : -0.2), r: 0.095, color: ring < 3 ? '#10b981' : '#fbbf24', emissive: ring === 4 ? 0.35 : 0 });
      }
    }
    // Hydroxyapatite crystal granules
    for (let i = 0; i < 320; i++) {
      const a = pseudoRand(i * 19.3) * TWO_PI;
      const r = 1.0 + pseudoRand(i * 29.7) * 0.72;
      organelles.push({ x: Math.cos(a) * r * 0.85, y: 1.05 + pseudoRand(i * 41.3) * 0.5, z: Math.sin(a) * r * 0.7, r: 0.088, color: '#e0f2fe', emissive: 0.4 });
    }
    const shell = engine.createAtomDomain('ost_shell', body, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Osteoblast Secretory Membrane', category: 'Bone Cell', role: 'Cuboidal membrane interfacing directly with the growing mineralizing osteoid front.', accent: '#38bdf8' },
    });
    const inner = engine.createAtomDomain('ost_inner', organelles, {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Runx2 Nucleus, ER & Golgi', category: 'Factory', role: 'Packs triple-helix Type-I collagen and hydroxyapatite granules for exocytosis.', accent: '#fbbf24' },
    });
    const stream = engine.createSubstrateStream('ost_vesicles', 24);
    root.add(shell.group, inner.group, stream.mesh);

    let phase = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.6) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        shell.setMorph(0.5 + 0.5 * Math.sin(phase));
        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          stream.setCluster(i * 3, 0.55 + Math.sin(i * 1.9) * 0.8, 0.4 + f * 2.2, Math.cos(i * 2.1) * 0.65, [[0, 0, 0, 0.095, 0xfde047, 0.9], [0.1, 0.06, 0, 0.072, 0x38bdf8, 0.85], [-0.09, -0.04, 0.05, 0.072, 0xe0f2fe, 0.9]], clock * 1.8 + i);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 140),
          fluxPerSec: Number((drive * 1.8).toFixed(1)),
          fluxLabel: 'µm/d',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'col', label: 'Pro-Collagen', state: 'Exocytosing', accent: '#38bdf8' },
            { id: 'mineral', label: 'Mineral', state: 'Ca₁₀(PO₄)₆', accent: '#fbbf24' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 4. HEPATOCYTE / PNEUMOCYTE (~2,680 atoms)
// ============================================================================
export const HEPATOCYTE_MACHINE: BioMachineDefinition = {
  id: 'hepatocyte',
  name: 'Hepatocyte & Pneumocyte',
  subtitle: 'Visceral Metabolic Cell • Detox ER & Gas-Exchange Core',
  description:
    'Polyhedral emerald-teal visceral cell containing a central metabolic nucleus, dense amber detoxification mitochondria, smooth ER labyrinths, and streaming O₂/metabolite clusters.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(16,185,129,0.18), rgba(14,165,233,0.14) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.5, 0.8, 7.2], target: [0, 0, 0] },
    { id: 'detox', label: 'Detox ER', position: [2.2, 0.5, 3.8], target: [0.6, 0, 0] },
    { id: 'nucleus', label: 'Core', position: [0.1, 0.2, 3.4], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('hep_bg', { count: 300, palette: ['#10b981', '#34d399', '#f59e0b', '#38bdf8'], opacity: 0.3, seed: 904 }));
    const shell: KinematicAtom[] = [];
    for (let i = 0; i < 1260; i++) {
      const u = pseudoRand(i * 13.7) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 19.3) - 1);
      // Slightly faceted polyhedral hepatocyte silhouette
      const facet = 1.0 + 0.1 * (Math.abs(Math.cos(u * 3)) + Math.abs(Math.sin(v * 3)));
      const r = 1.82 * facet;
      const px = Math.sin(v) * Math.cos(u) * r;
      const py = Math.sin(v) * Math.sin(u) * r * 0.92;
      const pz = Math.cos(v) * r;
      shell.push({ x: px, y: py, z: pz, bx: px * 1.03, by: py * 0.97, bz: pz * 1.03, r: 0.14, color: i % 2 === 0 ? '#10b981' : '#059669', cutaway: pz > 0.2 && px > -0.5 });
    }
    const core: KinematicAtom[] = [];
    for (let i = 0; i < 340; i++) {
      const u = pseudoRand(i * 9.1) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 15.7) - 1);
      core.push({ x: Math.sin(v) * Math.cos(u) * 0.68, y: Math.sin(v) * Math.sin(u) * 0.64, z: Math.cos(v) * 0.64, r: 0.125, color: '#6366f1' });
    }
    for (let m = 0; m < 10; m++) {
      const a = (m / 10) * TWO_PI;
      const mx = Math.cos(a) * 1.18;
      const my = Math.sin(a) * 1.0;
      const mz = ((m % 3) - 1) * 0.45;
      for (let k = 0; k < 76; k++) {
        const u = pseudoRand(m * 71 + k) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(m * 97 + k) - 1);
        core.push({ x: mx + Math.sin(v) * Math.cos(u) * 0.26, y: my + Math.sin(v) * Math.sin(u) * 0.18, z: mz + Math.cos(v) * 0.18, r: 0.095, color: m % 2 === 0 ? '#f59e0b' : '#22d3ee', emissive: k % 12 === 0 ? 0.35 : 0 });
      }
    }
    const shellDom = engine.createAtomDomain('hep_shell', shell, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Polyhedral Visceral Membrane', category: 'Epithelium', role: 'High-surface metabolic wall driving gas exchange and nutrient absorption.', accent: '#10b981' },
    });
    const coreDom = engine.createAtomDomain('hep_core', core, {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'CYP450 Mitochondria & Core', category: 'Metabolism', role: 'Abundant detoxification organelles and respiratory ATP engines.', accent: '#f59e0b' },
    });
    const stream = engine.createSubstrateStream('hep_flux', 24);
    root.add(shellDom.group, coreDom.group, stream.mesh);

    let phase = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.7) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        shellDom.setMorph(0.5 + 0.5 * Math.sin(phase));
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TWO_PI + n * TWO_PI;
          stream.setCluster(i * 3, Math.cos(a) * 2.45, Math.sin(a * 1.5) * 1.15, Math.sin(a) * 1.25, [[0, 0, 0, 0.095, 0x38bdf8, 0.85], [0.1, 0, 0, 0.075, 0x34d399, 0.85], [-0.08, 0.08, 0, 0.07, 0xfbbf24, 0.9]], clock * 1.6 + i);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 190),
          fluxPerSec: Number((drive * 12.6).toFixed(1)),
          fluxLabel: 'mmol/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'cyp', label: 'CYP450 ER', state: 'Detoxifying', accent: '#34d399' },
            { id: 'o2', label: 'O₂ Exchange', state: 'Nominal', accent: '#38bdf8' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 5. VASCULAR ENDOTHELIAL & RBC (~2,720 atoms)
// ============================================================================
export const ENDOTHELIAL_CELL_MACHINE: BioMachineDefinition = {
  id: 'endothelial_cell',
  name: 'Endothelial & Erythrocyte',
  subtitle: 'Vascular Lumen • Biconcave RBCs & Hemoglobin Cargo',
  description:
    'Anti-thrombotic coral vascular endothelial lining cradling tumbling biconcave ruby red blood cells packed with glowing Fe²⁺ heme cargo transporting diatomic O₂ through the capillary lumen.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(239,68,68,0.18), rgba(244,63,94,0.14) 42%, rgba(8,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.5, 0.6, 7.6], target: [0, 0, 0] },
    { id: 'rbc', label: 'Erythrocyte', position: [0.2, 0.5, 3.6], target: [0, 0, 0] },
    { id: 'wall', label: 'Lumen Wall', position: [3.8, 0.4, 4.4], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('endo_bg', { count: 300, palette: ['#ef4444', '#f43f5e', '#38bdf8', '#fbbf24'], opacity: 0.3, seed: 905 }));
    const wall: KinematicAtom[] = [];
    for (let r = 0; r < 24; r++) {
      const x = -3.1 + (r / 23) * 6.2;
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * TWO_PI + r * 0.14;
        const py = Math.cos(a) * 1.95;
        const pz = Math.sin(a) * 1.95;
        wall.push({ x, y: py, z: pz, r: 0.145, color: (r + i) % 3 === 0 ? '#fda4af' : '#fb7185', cutaway: pz > 0.1 });
      }
    }
    // 3 biconcave ruby erythrocytes packed with glowing Fe2+ heme specks
    const rbcs: KinematicAtom[] = [];
    const centers: Array<[number, number, number]> = [[-1.55, 0.2, 0.1], [0.1, -0.15, 0.25], [1.7, 0.22, -0.15]];
    centers.forEach(([cx, cy, cz], idx) => {
      for (let i = 0; i < 450; i++) {
        const u = pseudoRand(idx * 311 + i * 7.1) * TWO_PI;
        const rad = Math.sqrt(pseudoRand(idx * 419 + i * 11.3)) * 0.92;
        const rNorm = rad / 0.92;
        // Authentic biconcave disc height profile
        const halfH = 0.08 + 0.34 * Math.sin(rNorm * Math.PI);
        const side = i % 2 === 0 ? 1 : -1;
        const lx = Math.cos(u) * rad;
        const ly = Math.sin(u) * rad;
        const lz = side * halfH;
        const isHeme = i % 24 === 0;
        rbcs.push({
          x: cx + lx,
          y: cy + ly,
          z: cz + lz,
          bx: cx + lx,
          by: cy + ly * 0.92,
          bz: cz + lz * 1.15,
          r: isHeme ? 0.105 : 0.115,
          color: isHeme ? '#fde047' : i % 3 === 0 ? '#ef4444' : '#be123c',
          emissive: isHeme ? 0.6 : 0,
        });
      }
    });
    const wallDom = engine.createAtomDomain('endo_wall', wall, {
      aoProbeRadius: 0.48,
      waveAmp: 0.03,
      hoverInfo: { name: 'Endothelial Lumen Wall', category: 'Vessel', role: 'Anti-thrombotic monolayer regulating capillary tone and permeability.', accent: '#fb7185' },
    });
    const rbcDom = engine.createAtomDomain('endo_rbcs', rbcs, {
      aoProbeRadius: 0.4,
      hoverInfo: { name: 'Biconcave Erythrocytes (RBCs)', category: 'O₂ Carrier', role: 'Packed with golden Fe²⁺ heme tetramers delivering O₂ to perfused tissues.', accent: '#ef4444' },
    });
    const stream = engine.createSubstrateStream('endo_o2', 24);
    root.add(wallDom.group, rbcDom.group, stream.mesh);

    let phase = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.9) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        rbcDom.setMorph(0.5 + 0.5 * Math.sin(phase));
        rbcDom.group.position.x = Math.sin(phase) * 0.35;

        for (let i = 0; i < 12; i++) {
          const f = (i / 12 + n) % 1;
          stream.setCluster(i * 2, -2.8 + f * 5.6, Math.sin(f * 8 + i) * 1.05, Math.cos(f * 6 + i) * 0.9, [[0, 0, 0, 0.088, 0x38bdf8, 0.95], [0.12, 0, 0, 0.088, 0x7dd3fc, 0.95]], clock * 2.3 + i);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 210),
          fluxPerSec: Number((drive * 8.4).toFixed(1)),
          fluxLabel: 'mL/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'rbc', label: 'RBCs', state: 'Biconcave Flow', accent: '#ef4444' },
            { id: 'o2', label: 'Hb-O₂', state: '98% Saturated', accent: '#38bdf8' },
          ],
        };
      },
    };
  },
};

export const CELL_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  CARDIOMYOCYTE_MACHINE,
  MOTOR_NEURON_MACHINE,
  OSTEOBLAST_MACHINE,
  HEPATOCYTE_MACHINE,
  ENDOTHELIAL_CELL_MACHINE,
];
