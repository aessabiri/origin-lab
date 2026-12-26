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
// 1. ACTIN-MYOSIN CROSS-BRIDGE MOTOR (~2,900 atoms)
// ============================================================================
function buildFActinAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let strand = 0; strand < 2; strand++) {
    for (let m = 0; m < 16; m++) {
      const cx = -3.8 + m * 0.51;
      const a = m * 0.62 + strand * Math.PI;
      const cy = 0.85 + Math.cos(a) * 0.36;
      const cz = Math.sin(a) * 0.36;
      for (let k = 0; k < 44; k++) {
        const u = pseudoRand(strand * 500 + m * 31 + k) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(strand * 700 + m * 17 + k) - 1);
        const rad = 0.24 + 0.06 * Math.sin(u * 3 + v * 2);
        atoms.push({
          x: cx + Math.sin(v) * Math.cos(u) * rad,
          y: cy + Math.sin(v) * Math.sin(u) * rad,
          z: cz + Math.cos(v) * rad,
          r: 0.112,
          color: k % 3 === 0 ? '#fb7185' : strand === 0 ? '#f43f5e' : '#e11d48',
          phase: pseudoRand(m * 7 + k),
        });
      }
    }
  }
  return atoms;
}

function buildMyosinHeadAtoms(offsetX: number, cutawayFront: boolean): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Lever arm + coiled tail
  for (let i = 0; i < 120; i++) {
    const t = i / 119;
    const x = offsetX - t * 1.15;
    const y = -1.65 + t * 1.45;
    const z = Math.sin(t * TWO_PI * 2.5) * 0.12;
    atoms.push({
      x,
      y,
      z,
      bx: x - 0.52 * t,
      by: y + 0.28 * t,
      bz: z,
      r: 0.13,
      color: i % 2 === 0 ? '#6366f1' : '#818cf8',
      phase: t,
    });
  }
  // Catalytic myosin motor head morphing during power stroke
  for (let i = 0; i < 360; i++) {
    const u = pseudoRand(i * 11.3 + offsetX * 19) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 17.9 + offsetX * 23) - 1);
    const rad = 0.54 + 0.14 * Math.sin(u * 3 + v * 2);
    const px = offsetX + Math.sin(v) * Math.cos(u) * rad * 1.25;
    const py = 0.08 + Math.sin(v) * Math.sin(u) * rad * 0.92;
    const pz = Math.cos(v) * rad * 0.88;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      bx: px + 0.85,
      by: py + 0.42,
      bz: pz,
      r: 0.125,
      color: i % 4 === 0 ? '#22d3ee' : i % 2 === 0 ? '#06b6d4' : '#0284c7',
      emissive: i % 15 === 0 ? 0.28 : 0,
      cutaway: cutawayFront && pz > 0.26,
      phase: pseudoRand(i * 5.7 + offsetX),
    });
  }
  return atoms;
}

export const ACTIN_MYOSIN_MACHINE: BioMachineDefinition = {
  id: 'actin_myosin',
  name: 'Actin–Myosin Motor',
  subtitle: 'Sarcomere Cross-Bridge Engine • ATP-Driven Power Stroke',
  description:
    'Twin Myosin-II catalytic heads ratchet along the coral F-Actin double filament, cycling through Detach → Cock → Power Stroke powered by ATP hydrolysis and Ca²⁺ gating.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(244,63,94,0.16), rgba(6,182,212,0.15) 40%, rgba(5,10,22,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.3, 0.3, 8.2], target: [0, 0.1, 0] },
    { id: 'head', label: 'Myosin Head', position: [1.4, 0.2, 4.3], target: [0.3, 0.25, 0] },
    { id: 'actin', label: 'F-Actin', position: [-1.5, 2.2, 4.6], target: [-0.4, 0.85, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('sarcomere_bg', {
        count: 300,
        palette: ['#f43f5e', '#06b6d4', '#6366f1', '#f59e0b'],
        opacity: 0.3,
        seed: 303,
      })
    );
    const actin = engine.createAtomDomain('f_actin', buildFActinAtoms(), {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'F-Actin Double Filament', category: 'Track', role: 'Polarized rail pulled forward during myosin power strokes.', accent: '#f43f5e' },
    });
    const headA = engine.createAtomDomain('myosin_a', buildMyosinHeadAtoms(-0.9, true), {
      aoProbeRadius: 0.44,
      hoverInfo: { name: 'Myosin-II Motor Head A', category: 'Cross-Bridge', role: 'Hydrolyzes ATP to detach, cock, and ratchet along F-Actin.', accent: '#22d3ee' },
    });
    const headB = engine.createAtomDomain('myosin_b', buildMyosinHeadAtoms(1.35, false), {
      aoProbeRadius: 0.44,
      hoverInfo: { name: 'Myosin-II Motor Head B', category: 'Cross-Bridge', role: 'Alternates out of phase with Head A for continuous sarcomere tension.', accent: '#818cf8' },
    });
    const stream = engine.createSubstrateStream('ca_atp', 24);
    root.add(actin.group, headA.group, headB.group, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.5) % (TWO_PI * 1000);
          const b = Math.floor(phase / (TWO_PI / 2));
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const mA = 0.5 + 0.5 * Math.sin(phase);
        const mB = 0.5 + 0.5 * Math.sin(phase + Math.PI);
        headA.setMorph(mA);
        headB.setMorph(mB);
        actin.group.position.x = -Math.sin(phase) * 0.35;

        for (let i = 0; i < 16; i++) {
          const f = (i / 16 + n) % 1;
          stream.setParticle(i, -3.2 + f * 6.4, 1.55 + Math.sin(f * 12 + i) * 0.35, Math.cos(f * 9 + i) * 0.8, 0.075, 0x34d399, 0.95);
        }
        for (let i = 0; i < 2; i++) {
          const f = (n + i * 0.5) % 1;
          const base = 16 + i * 4;
          stream.setCluster(
            base,
            (i === 0 ? -0.9 : 1.35) + (f - 0.5) * 1.4,
            -0.5 + Math.sin(f * Math.PI) * 0.75,
            0.85,
            [
              [0, 0, 0, 0.11, 0xfde047, 1.0],
              [0.12, 0.06, 0.03, 0.08, 0xf59e0b, 0.9],
              [-0.1, 0.04, -0.05, 0.078, 0xfbbf24, 0.95],
              [0.03, -0.09, 0.07, 0.075, 0x38bdf8, 0.85],
            ],
            clock * 2.2 + i
          );
        }
        stream.commit();

        const states: BioSubunitState[] = [
          { id: 'head_a', label: 'Head A', state: mA > 0.6 ? 'POWER STROKE' : 'COCKED', accent: '#22d3ee' },
          { id: 'head_b', label: 'Head B', state: mB > 0.6 ? 'POWER STROKE' : 'DETACH', accent: '#818cf8' },
        ];
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 320),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((drive * 18.4).toFixed(1)),
          fluxLabel: 'strokes/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states,
        };
      },
    };
  },
};

// ============================================================================
// 2. HEMOGLOBIN α₂β₂ TETRAMER (~2,850 atoms)
// ============================================================================
function buildGlobinAtoms(cx: number, cy: number, cz: number, colorA: string, colorB: string, cutaway: boolean): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let i = 0; i < 580; i++) {
    const u = pseudoRand(i * 13.3 + cx * 7 + cy * 11) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 17.7 + cz * 9 + cx * 5) - 1);
    const rad = 0.88 + 0.19 * Math.sin(u * 4.0 + v * 3.0);
    const lx = Math.sin(v) * Math.cos(u) * rad;
    const ly = Math.sin(v) * Math.sin(u) * rad;
    const lz = Math.cos(v) * rad;
    // Breathing T <-> R conformational shift
    atoms.push({
      x: cx + lx,
      y: cy + ly,
      z: cz + lz,
      bx: cx * 0.86 + lx * 0.96,
      by: cy * 0.86 + ly * 0.96,
      bz: cz * 0.86 + lz * 0.96,
      r: 0.132,
      color: i % 2 === 0 ? colorA : colorB,
      cutaway,
      phase: pseudoRand(i * 3.7 + cx),
    });
  }
  // Golden-orange Fe²⁺ porphyrin heme core inside each globin
  for (let h = 0; h < 28; h++) {
    const a = (h / 28) * TWO_PI;
    atoms.push({
      x: cx * 0.92 + Math.cos(a) * 0.34,
      y: cy * 0.92 + Math.sin(a) * 0.34,
      z: cz + 0.15,
      r: h === 0 ? 0.18 : 0.095,
      color: h === 0 ? '#fde047' : '#f59e0b',
      emissive: h === 0 ? 0.95 : 0.45,
      phase: h / 28,
    });
  }
  return atoms;
}

export const HEMOGLOBIN_MACHINE: BioMachineDefinition = {
  id: 'hemoglobin',
  name: 'Hemoglobin α₂β₂',
  subtitle: 'Allosteric O₂ Carrier • T-State ↔ R-State Breathing Tetramer',
  description:
    'Four tightly-packed globin domains surrounding luminous Fe²⁺ porphyrin heme rings cooperatively inhale and exhale diatomic O₂ across the T-State (Deoxy) and R-State (Oxy) conformations.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(225,29,72,0.18), rgba(245,158,11,0.12) 42%, rgba(8,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.4, 7.6], target: [0, 0, 0] },
    { id: 'heme', label: 'Heme Core', position: [1.8, 1.4, 3.8], target: [0.85, 0.8, 0.2] },
    { id: 'side', label: 'Quaternary', position: [6.8, 0.8, 3.4], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('erythrocyte_bg', {
        count: 300,
        palette: ['#e11d48', '#f43f5e', '#f59e0b', '#0ea5e9'],
        opacity: 0.3,
        seed: 404,
      })
    );
    const specs: Array<[string, number, number, number, string, string, boolean]> = [
      ['alpha_1', -0.95, 0.86, 0.38, '#f43f5e', '#e11d48', false],
      ['alpha_2', 0.95, -0.86, 0.38, '#fb7185', '#f43f5e', true],
      ['beta_1', 0.95, 0.86, -0.38, '#be123c', '#e11d48', false],
      ['beta_2', -0.95, -0.86, -0.38, '#9f1239', '#fb7185', false],
    ];
    const domains = specs.map(([id, x, y, z, c1, c2, cut]) => {
      const d = engine.createAtomDomain(id, buildGlobinAtoms(x, y, z, c1, c2, cut), {
        aoProbeRadius: 0.46,
        hoverInfo: {
          name: `Globin ${id.replace('_', ' ').toUpperCase()} + Fe²⁺ Heme`,
          category: 'Tetramer',
          role: 'Cooperatively shifts T-State ↔ R-State as O₂ binds its golden porphyrin heme core.',
          accent: c1,
        },
      });
      root.add(d.group);
      return d;
    });
    const stream = engine.createSubstrateStream('o2_stream', 24);
    root.add(stream.mesh);

    let phase = 0;
    let lastTick = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 1.9) % (TWO_PI * 1000);
          const b = Math.floor(phase / Math.PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const morph = 0.5 + 0.5 * Math.sin(phase);
        domains.forEach((d) => d.setMorph(morph));
        root.rotation.y = Math.sin(clock * 0.25) * 0.25;

        // 12 diatomic O₂ clusters docking & diffusing
        for (let i = 0; i < 4; i++) {
          const [, hx, hy, hz] = specs[i];
          const reach = 1.0 + morph * 1.75;
          stream.setCluster(
            i * 2,
            hx * reach,
            hy * reach,
            hz + 0.45 + Math.sin(clock * 1.5 + i) * 0.2,
            [
              [0, 0, 0, 0.10, 0x38bdf8, 0.95],
              [0.14, 0, 0, 0.10, 0x7dd3fc, 0.95],
            ],
            clock * 2.5 + i
          );
        }
        for (let i = 4; i < 12; i++) {
          const a = (i / 8) * TWO_PI + clock * 0.4;
          stream.setCluster(
            i * 2,
            Math.cos(a) * 3.1,
            Math.sin(a * 1.3) * 2.1,
            Math.sin(a) * 1.4,
            [
              [0, 0, 0, 0.088, 0x38bdf8, 0.8],
              [0.12, 0, 0, 0.088, 0x67e8f9, 0.8],
            ],
            clock * 1.8 + i
          );
        }
        stream.commit();

        const isR = morph > 0.5;
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 240),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((drive * 48.0).toFixed(1)),
          fluxLabel: 'O₂/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'state', label: 'Quaternary', state: isR ? 'R-STATE • Oxy' : 'T-STATE • Deoxy', accent: isR ? '#38bdf8' : '#fb7185' },
            { id: 'heme', label: 'Fe²⁺ Heme', state: `${Math.round(morph * 100)}% Sat`, accent: '#fbbf24' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 3. VOLTAGE-GATED Na⁺/K⁺ ION CHANNEL (~3,200 atoms)
// ============================================================================
function buildChannelMembraneAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let rIdx = 0; rIdx < 7; rIdx++) {
    const rad = 1.42 + (rIdx / 6) * 2.8;
    const count = Math.round(24 + rIdx * 6);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TWO_PI;
      const px = Math.cos(a) * rad;
      const pz = Math.sin(a) * rad;
      const cut = pz > 0.15 && px > -0.8 && px < 2.8;
      atoms.push({ x: px, y: 0.62, z: pz, r: 0.125, color: i % 2 === 0 ? '#10b981' : '#34d399', cutaway: cut });
      atoms.push({ x: px, y: -0.62, z: pz, r: 0.125, color: i % 2 === 0 ? '#059669' : '#14b8a6', cutaway: cut });
      if (i % 2 === 0) {
        atoms.push({ x: px, y: 0.18, z: pz, r: 0.088, color: '#d97706', cutaway: cut });
        atoms.push({ x: px, y: -0.18, z: pz, r: 0.088, color: '#b45309', cutaway: cut });
      }
    }
  }
  return atoms;
}

function buildChannelDomainAtoms(angle: number, cutaway: boolean): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const dx = Math.cos(angle);
  const dz = Math.sin(angle);
  for (let h = 0; h < 6; h++) {
    const isS4 = h === 5;
    const hAngle = angle + (h - 2.5) * 0.22;
    const baseR = isS4 ? 1.26 : 0.92 + (h % 2) * 0.18;
    const cx = Math.cos(hAngle) * baseR;
    const cz = Math.sin(hAngle) * baseR;
    for (let s = 0; s < 48; s++) {
      const t = s / 47;
      const y = -1.65 + t * 3.3;
      const tw = t * TWO_PI * 4.5 + h;
      const px = cx + Math.cos(tw) * 0.14;
      const pz = cz + Math.sin(tw) * 0.14;
      atoms.push({
        x: px,
        y,
        z: pz,
        bx: px + dx * (isS4 ? 0.28 : 0.24),
        by: y + (isS4 ? 0.48 : 0.0),
        bz: pz + dz * (isS4 ? 0.28 : 0.24),
        r: 0.125,
        color: isS4 ? '#fbbf24' : h % 2 === 0 ? '#38bdf8' : '#6366f1',
        emissive: isS4 ? 0.35 : 0,
        cutaway,
        phase: pseudoRand(s * 7.3 + h),
      });
    }
  }
  return atoms;
}

export const ION_CHANNEL_MACHINE: BioMachineDefinition = {
  id: 'ion_channel',
  name: 'Voltage-Gated Na⁺/K⁺ Channel',
  subtitle: 'Action Potential Gate • S4 Arginine Voltage Sensor',
  description:
    'Four transmembrane helix domains embedded in a living emerald lipid bilayer. Shifting golden S4 voltage-sensor paddles iris the central selectivity filter open to pulse golden Na⁺ and violet K⁺ ions.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.14), rgba(16,185,129,0.16) 40%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.5, 1.3, 8.2], target: [0, 0, 0] },
    { id: 'pore', label: 'Selectivity Pore', position: [0, 5.4, 2.2], target: [0, 0, 0] },
    { id: 's4', label: 'S4 Sensor', position: [3.2, 0.8, 3.6], target: [0.8, 0.2, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('axon_bg', {
        count: 300,
        palette: ['#10b981', '#fbbf24', '#38bdf8', '#a855f7'],
        opacity: 0.3,
        seed: 505,
      })
    );
    const mem = engine.createAtomDomain('chan_mem', buildChannelMembraneAtoms(), {
      waveAmp: 0.052,
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Excitable Axon Bilayer', category: 'Membrane', role: 'Insulates intra- vs extracellular charge to sustain membrane potential.', accent: '#10b981' },
    });
    const domains = [0, 1, 2, 3].map((idx) => {
      const d = engine.createAtomDomain(`dom_${idx}`, buildChannelDomainAtoms((idx / 4) * TWO_PI + 0.4, idx === 0), {
        aoProbeRadius: 0.42,
        hoverInfo: { name: `Voltage Domain ${idx + 1} (S4 Sensor)`, category: 'Ion Gate', role: 'Golden S4 arginine helices shift upward to iris open the selectivity pore.', accent: '#fbbf24' },
      });
      root.add(d.group);
      return d;
    });
    const stream = engine.createSubstrateStream('ions', 24);
    root.add(mem.group, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.1) % (TWO_PI * 1000);
          const b = Math.floor(phase / Math.PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const gate = Math.max(0, Math.sin(phase));
        domains.forEach((d) => d.setMorph(gate));

        for (let i = 0; i < 24; i++) {
          const isNa = i < 12;
          const f = (i / 12 + n * (gate > 0.25 ? 1.0 : 0.25)) % 1;
          const y = isNa ? 2.8 - f * 5.6 : -2.8 + f * 5.6;
          const radial = gate > 0.35 ? 0.14 : 0.65;
          const ang = i * 1.9 + phase;
          stream.setParticle(i, Math.cos(ang) * radial, y, Math.sin(ang) * radial, 0.095, isNa ? 0xfde047 : 0xc084fc, 1.0);
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 1200),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((gate * drive * 120).toFixed(0)),
          fluxLabel: 'ions/ms',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 's4', label: 'S4 Gate', state: gate > 0.35 ? 'OPEN • Depolarize' : 'CLOSED • Rest', accent: gate > 0.35 ? '#fbbf24' : '#38bdf8' },
            { id: 'flux', label: 'Selectivity', state: gate > 0.35 ? 'Na⁺ IN / K⁺ OUT' : 'Blocked', accent: '#c084fc' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 4. TYPE-I TRIPLE-HELIX COLLAGEN FIBRIL (~2,600 atoms)
// ============================================================================
function buildCollagenAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const palette = ['#22d3ee', '#0ea5e9', '#34d399'];
  for (let chain = 0; chain < 3; chain++) {
    const cOff = (chain / 3) * TWO_PI;
    for (let i = 0; i < 680; i++) {
      const t = i / 679;
      const x = -4.2 + t * 8.4;
      const majorA = t * 3.8 * TWO_PI + cOff;
      const minorA = t * 18.0 * TWO_PI + cOff;
      const py = Math.cos(majorA) * 0.42 + Math.cos(minorA) * 0.14;
      const pz = Math.sin(majorA) * 0.42 + Math.sin(minorA) * 0.14;
      atoms.push({
        x,
        y: py,
        z: pz,
        bx: x * 1.08,
        by: py * 0.88,
        bz: pz * 0.88,
        r: i % 16 === 0 ? 0.14 : 0.112,
        color: i % 16 === 0 ? '#fbbf24' : palette[chain],
        emissive: i % 16 === 0 ? 0.38 : 0,
        cutaway: chain === 2 && pz > 0.18,
        phase: t,
      });
    }
  }
  return atoms;
}

export const COLLAGEN_MACHINE: BioMachineDefinition = {
  id: 'collagen_i',
  name: 'Type-I Collagen Fibril',
  subtitle: 'ECM Tensile Supercoil • Hydroxyproline Cross-Link Rope',
  description:
    'Three supercoiled cyan/emerald polypeptide chains braided around golden hydroxyproline cross-link bridges, flexing rhythmically under extracellular mechanical tension.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(34,211,238,0.16), rgba(16,185,129,0.13) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.3, 0.7, 7.6], target: [0, 0, 0] },
    { id: 'cross', label: 'Cross-Links', position: [0.0, 0.2, 3.8], target: [0, 0, 0] },
    { id: 'end', label: 'Triple Core', position: [6.5, 0.4, 1.5], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('ecm_bg', {
        count: 300,
        palette: ['#22d3ee', '#10b981', '#0ea5e9', '#f59e0b'],
        opacity: 0.3,
        seed: 606,
      })
    );
    const rope = engine.createAtomDomain('collagen_rope', buildCollagenAtoms(), {
      aoProbeRadius: 0.4,
      hoverInfo: { name: 'Type-I Triple-Helix Rope', category: 'ECM Fiber', role: 'Three braided α-chains cross-linked at golden hydroxyproline bridges for tensile strength.', accent: '#22d3ee' },
    });
    const stream = engine.createSubstrateStream('ecm_ions', 18);
    root.add(rope.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.8) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const stretch = 0.5 + 0.5 * Math.sin(phase);
        rope.setMorph(stretch);
        rope.group.rotation.x = phase * 0.22;

        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TWO_PI + phase * 0.5;
          stream.setParticle(i, -3.5 + ((i * 0.9 + n * 7) % 7), Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.075, 0x67e8f9, 0.75);
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 120),
          fluxPerSec: Math.round(80 + stretch * 65),
          fluxLabel: 'MPa',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'braid', label: 'Supercoil', state: stretch > 0.5 ? 'TAUT • Tensile Load' : 'RELAXED', accent: '#22d3ee' },
            { id: 'xlink', label: 'Hyp Bridges', state: 'Intact', accent: '#fbbf24' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 5. LIVING PHOSPHOLIPID BILAYER + AQUAPORIN (~2,900 atoms)
// ============================================================================
function buildFluidMosaicAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let gx = -11; gx <= 11; gx++) {
    for (let gz = -11; gz <= 11; gz++) {
      const x = gx * 0.36;
      const z = gz * 0.36;
      const r = Math.hypot(x, z);
      if (r < 0.86 || r > 4.25) continue;
      const cut = z > 0.2 && x > -0.6 && x < 3.1;
      const chol = (Math.abs(gx * 7 + gz * 13) % 17) === 0;
      atoms.push({ x, y: 0.74, z, r: 0.135, color: (gx + gz) % 2 === 0 ? '#34d399' : '#10b981', cutaway: cut });
      atoms.push({ x, y: -0.74, z, r: 0.135, color: (gx + gz) % 2 === 0 ? '#10b981' : '#0ea5e9', cutaway: cut });
      atoms.push({ x: x + 0.04, y: 0.34, z, r: 0.092, color: chol ? '#fbbf24' : '#d97706', cutaway: cut });
      atoms.push({ x: x - 0.04, y: -0.34, z, r: 0.092, color: chol ? '#f59e0b' : '#b45309', cutaway: cut });
      if ((gx + gz) % 2 === 0) {
        atoms.push({ x, y: 0.0, z: z + 0.03, r: 0.082, color: chol ? '#fde047' : '#92400e', cutaway: cut });
      }
    }
  }
  return atoms;
}

function buildAquaporinAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let sub = 0; sub < 4; sub++) {
    const a = (sub / 4) * TWO_PI + 0.35;
    const cx = Math.cos(a) * 0.56;
    const cz = Math.sin(a) * 0.56;
    for (let i = 0; i < 180; i++) {
      const t = i / 179;
      const y = -1.25 + t * 2.5;
      const tw = t * TWO_PI * 6.0 + sub;
      const px = cx + Math.cos(tw) * 0.23;
      const pz = cz + Math.sin(tw) * 0.23;
      atoms.push({
        x: px,
        y,
        z: pz,
        bx: px * 1.12,
        by: y,
        bz: pz * 1.12,
        r: 0.125,
        color: sub % 2 === 0 ? '#38bdf8' : '#6366f1',
        cutaway: sub === 0,
        phase: t,
      });
    }
  }
  return atoms;
}

export const BILAYER_AQUAPORIN_MACHINE: BioMachineDefinition = {
  id: 'phospholipid_bilayer',
  name: 'Fluid-Mosaic Bilayer',
  subtitle: 'Phospholipid Carpet + Aquaporin Water Channel',
  description:
    'A living undulating emerald phospholipid carpet studded with golden cholesterol stiffeners surrounding a central sapphire Aquaporin pore that streams single-file H₂O clusters.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(16,185,129,0.18), rgba(14,165,233,0.16) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 2.5, 7.6], target: [0, 0, 0] },
    { id: 'pore', label: 'Aquaporin', position: [0, 4.8, 2.5], target: [0, 0, 0] },
    { id: 'slice', label: 'Hydrophobic Core', position: [3.8, 0.2, 4.2], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('bilayer_bg', {
        count: 300,
        palette: ['#10b981', '#0ea5e9', '#6366f1', '#22d3ee'],
        opacity: 0.3,
        seed: 707,
      })
    );
    const mem = engine.createAtomDomain('mosaic_carpet', buildFluidMosaicAtoms(), {
      waveAmp: 0.068,
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Fluid-Mosaic Phospholipid Bilayer', category: 'Membrane', role: 'Self-assembling lipid barrier studded with golden cholesterol fluidity regulators.', accent: '#34d399' },
    });
    const aqp = engine.createAtomDomain('aquaporin', buildAquaporinAtoms(), {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Aquaporin Water Channel', category: 'Pore', role: 'Tetrameric sapphire tunnel conducting single-file H₂O clusters across the membrane.', accent: '#38bdf8' },
    });
    const stream = engine.createSubstrateStream('h2o_stream', 24);
    root.add(mem.group, aqp.group, stream.mesh);

    let phase = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 2.0) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        aqp.setMorph(0.5 + 0.5 * Math.sin(phase * 2));

        // 8 single-file 3-atom H₂O clusters streaming through Aquaporin
        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          const y = 2.4 - f * 4.8;
          stream.setCluster(
            i * 3,
            Math.sin(f * 8 + i) * 0.12,
            y,
            Math.cos(f * 8 + i) * 0.12,
            [
              [0, 0, 0, 0.095, 0x38bdf8, 0.9],
              [0.09, 0.06, 0, 0.06, 0xe0f2fe, 0.9],
              [-0.09, 0.06, 0, 0.06, 0xe0f2fe, 0.9],
            ],
            clock * 2.0 + i
          );
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 180),
          fluxPerSec: Math.round(drive * 280),
          fluxLabel: 'H₂O/ms',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'fluid', label: 'Bilayer', state: 'Fluid Mosaic', accent: '#34d399' },
            { id: 'aqp', label: 'Aquaporin', state: 'Streaming H₂O', accent: '#38bdf8' },
          ],
        };
      },
    };
  },
};
