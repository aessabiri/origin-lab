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
// BONUS HERO #1: KINESIN-1 WALKING ON A 13-PROTOFILAMENT MICROTUBULE (~4,650 atoms)
// ============================================================================
function buildMicrotubuleAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const protofilaments = 13;
  const dimersPerRow = 18;
  const tubeR = 1.05;

  for (let p = 0; p < protofilaments; p++) {
    const theta = (p / protofilaments) * TWO_PI;
    const isCutaway = Math.sin(theta) > 0.35 && Math.cos(theta) < 0.7;
    const cy = Math.cos(theta) * tubeR - 1.55;
    const cz = Math.sin(theta) * tubeR;

    for (let d = 0; d < dimersPerRow; d++) {
      const isAlpha = d % 2 === 0;
      const x = -4.25 + d * 0.5;
      // Packed dimer cluster (alpha = emerald, beta = teal/cyan)
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TWO_PI + d * 0.4;
        atoms.push({
          x: x + Math.cos(a) * 0.14,
          y: cy + Math.sin(a) * 0.14,
          z: cz + Math.cos(a + p) * 0.14,
          r: 0.145,
          color: isAlpha ? '#10b981' : '#0ea5e9',
          cutaway: isCutaway,
          phase: pseudoRand(p * 37 + d * 11 + k),
        });
      }
    }
  }
  return atoms;
}

function buildKinesinHeadAtoms(colorA: string, colorB: string): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let i = 0; i < 420; i++) {
    const u = pseudoRand(i * 11.7) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 17.3) - 1);
    const lobe = 1.0 + 0.16 * Math.sin(u * 3 + v * 2);
    const px = Math.sin(v) * Math.cos(u) * 0.44 * lobe;
    const py = Math.sin(v) * Math.sin(u) * 0.38 * lobe;
    const pz = Math.cos(v) * 0.34 * lobe;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      bx: px * 1.12,
      by: py * 0.88 + 0.08,
      bz: pz,
      r: 0.105,
      color: i % 3 === 0 ? colorB : colorA,
      emissive: i % 16 === 0 ? 0.32 : 0,
      phase: pseudoRand(i * 5.9),
    });
  }
  return atoms;
}

function buildStalkAndCargoAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Coiled-coil kinesin stalk rising from motor heads to cargo vesicle
  for (let i = 0; i < 140; i++) {
    const t = i / 139;
    const y = 0.05 + t * 2.1;
    const tw = t * TWO_PI * 5.0;
    atoms.push({ x: Math.cos(tw) * 0.14, y, z: Math.sin(tw) * 0.14, r: 0.095, color: '#a855f7', phase: t });
    atoms.push({ x: -Math.cos(tw) * 0.14, y, z: -Math.sin(tw) * 0.14, r: 0.095, color: '#c084fc', phase: (t + 0.5) % 1 });
  }
  // Golden membrane-bound secretory cargo vesicle tethered atop stalk
  for (let i = 0; i < 620; i++) {
    const phi = Math.acos(1 - 2 * ((i + 0.5) / 620));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1.12;
    const px = Math.sin(phi) * Math.cos(theta) * r;
    const py = 2.95 + Math.cos(phi) * r;
    const pz = Math.sin(phi) * Math.sin(theta) * r;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      r: 0.125,
      color: i % 4 === 0 ? '#fde047' : i % 2 === 0 ? '#f59e0b' : '#fb923c',
      emissive: i % 15 === 0 ? 0.25 : 0,
      cutaway: pz > 0.35 && py < 3.4,
      phase: pseudoRand(i * 4.3),
    });
  }
  return atoms;
}

export const KINESIN_MICROTUBULE_MACHINE: BioMachineDefinition = {
  id: 'kinesin_microtubule',
  name: 'Kinesin-1 on Microtubule',
  subtitle: 'Axonal Cargo Walker • 8 nm Hand-Over-Hand ATP Steps',
  description:
    'Dimeric Kinesin-1 motor heads hydrolyze ATP to walk hand-over-hand along a 13-protofilament α/β-tubulin microtubule highway, hauling golden secretory cargo vesicles toward the axon tip.',
  backdropGradient:
    'radial-gradient(circle at 50% 42%, rgba(245,158,11,0.16), rgba(16,185,129,0.16) 40%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.5, 0.9, 8.6], target: [0, 0.4, 0] },
    { id: 'heads', label: 'Motor Heads', position: [0.2, -0.2, 4.0], target: [0, -0.2, 0] },
    { id: 'track', label: 'Microtubule', position: [-3.4, -0.8, 4.2], target: [-0.8, -1.5, 0] },
    { id: 'cargo', label: 'Cargo Vesicle', position: [2.2, 3.2, 4.8], target: [0, 2.8, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('axon_kin_bg', {
        count: 340,
        palette: ['#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#a855f7'],
        opacity: 0.34,
        seed: 1201,
      })
    );

    const track = engine.createAtomDomain('microtubule_track', buildMicrotubuleAtoms(), {
      aoProbeRadius: 0.48,
      thermalScale: 0.65,
      hoverInfo: {
        name: '13-Protofilament Microtubule',
        category: 'Highway',
        role: 'Alternating α (emerald) and β (cyan) tubulin dimers forming the polarized cellular track.',
        accent: '#10b981',
      },
    });
    const walkerGroup = new THREE.Group();
    const headA = engine.createAtomDomain('kinesin_head_a', buildKinesinHeadAtoms('#f43f5e', '#fb7185'), {
      aoProbeRadius: 0.42,
      hoverInfo: {
        name: 'Kinesin-1 Motor Head A',
        category: 'ATPase',
        role: 'Binds β-tubulin and swings forward 16 nm during ATP hydrolysis.',
        accent: '#f43f5e',
      },
    });
    const headB = engine.createAtomDomain('kinesin_head_b', buildKinesinHeadAtoms('#38bdf8', '#7dd3fc'), {
      aoProbeRadius: 0.42,
      hoverInfo: {
        name: 'Kinesin-1 Motor Head B',
        category: 'ATPase',
        role: 'Alternates hand-over-hand with Head A so the motor stays latched to the track.',
        accent: '#38bdf8',
      },
    });
    const stalk = engine.createAtomDomain('kinesin_cargo', buildStalkAndCargoAtoms(), {
      aoProbeRadius: 0.45,
      waveAmp: 0.02,
      hoverInfo: {
        name: 'Coiled Stalk & Secretory Cargo',
        category: 'Payload',
        role: 'Tethers vesicles and neurotransmitters hauled toward the synapse (+ end).',
        accent: '#fbbf24',
      },
    });
    const stream = engine.createSubstrateStream('kinesin_atp', 24);

    walkerGroup.add(headA.group, headB.group, stalk.group);
    root.add(track.group, walkerGroup, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    let clock = 0;

    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.6, (params.deltaPh - 0.1) / 1.55));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.2) % (TWO_PI * 1000);
          const b = Math.floor(phase / Math.PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const stepA = Math.sin(phase);
        const stepB = Math.sin(phase + Math.PI);
        headA.group.position.set(stepA * 0.72, -0.35 + Math.max(0, Math.cos(phase)) * 0.58, 0.25);
        headB.group.position.set(stepB * 0.72, -0.35 + Math.max(0, Math.cos(phase + Math.PI)) * 0.58, -0.25);
        headA.setMorph(Math.max(0, stepA));
        headB.setMorph(Math.max(0, stepB));
        stalk.group.position.y = Math.abs(Math.sin(phase)) * 0.1;
        track.group.position.x = -(n * 1.0) + 0.5;

        for (let i = 0; i < 6; i++) {
          const f = (i / 6 + n) % 1;
          stream.setCluster(
            i * 4,
            -2.4 + f * 4.8,
            0.3 + Math.sin(f * 8 + i) * 0.55,
            0.85,
            [
              [0, 0, 0, 0.1, 0xfde047, 1.0],
              [0.11, 0.05, 0, 0.072, 0xf59e0b, 0.9],
              [-0.1, 0.04, 0, 0.072, 0x34d399, 0.9],
              [0.03, -0.09, 0.04, 0.068, 0x38bdf8, 0.85],
            ],
            clock * 2.2 + i
          );
        }
        stream.commit();

        const states: BioSubunitState[] = [
          { id: 'head_a', label: 'Head A', state: stepA > 0 ? 'LEAD • Bind' : 'TRAIL • ATP', accent: '#f43f5e' },
          { id: 'head_b', label: 'Head B', state: stepB > 0 ? 'LEAD • Bind' : 'TRAIL • ATP', accent: '#38bdf8' },
          { id: 'stride', label: 'Stride', state: '8 nm / ATP', accent: '#fbbf24' },
        ];
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 600),
          fluxPerSec: Number((drive * 100).toFixed(0)),
          fluxLabel: 'steps/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states,
        };
      },
    };
  },
};

// ============================================================================
// BONUS HERO #2: CRISPR-Cas9 GENE EDITOR (~4,750 atoms)
// ============================================================================
function buildCas9LobeAtoms(isRec: boolean): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const count = isRec ? 1920 : 1820;
  const cy = isRec ? 0.92 : -0.82;
  const cx = isRec ? -0.1 : 0.18;
  for (let i = 0; i < count; i++) {
    const u = pseudoRand(i * 11.3 + (isRec ? 17 : 109)) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 19.7 + (isRec ? 29 : 211)) - 1);
    const sculpt = 1.0 + 0.19 * Math.sin(u * 3.0 + v * 2.5);
    const r = (isRec ? 1.48 : 1.38) * sculpt * (0.76 + 0.24 * pseudoRand(i * 7.1));
    const px = cx + Math.sin(v) * Math.cos(u) * r * 1.42;
    const py = cy + Math.sin(v) * Math.sin(u) * r * 0.72;
    const pz = Math.cos(v) * r * 0.92;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      bx: px + (isRec ? 0.08 : -0.08),
      by: py + (isRec ? -0.18 : 0.18),
      bz: pz,
      r: 0.128,
      color: isRec
        ? i % 3 === 0 ? '#818cf8' : i % 2 === 0 ? '#6366f1' : '#38bdf8'
        : i % 3 === 0 ? '#fbbf24' : i % 2 === 0 ? '#f59e0b' : '#d97706',
      emissive: !isRec && i % 18 === 0 ? 0.35 : 0,
      cutaway: isRec && pz > 0.25 && px > -0.8,
      phase: pseudoRand(i * 3.7),
    });
  }
  return atoms;
}

function buildTargetDnaAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const steps = 96;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const x = -4.6 + t * 9.2;
    const inBubble = t > 0.32 && t < 0.68;
    const theta = t * 5.2 * TWO_PI;
    const rad = inBubble ? 0.85 : 0.48;
    // Target strand & non-target strand
    atoms.push({ x, y: Math.cos(theta) * rad + (inBubble ? -0.35 : 0), z: Math.sin(theta) * rad * (inBubble ? 0.4 : 1), r: 0.125, color: '#38bdf8', phase: t });
    atoms.push({ x, y: -Math.cos(theta) * rad + (inBubble ? 0.42 : 0), z: -Math.sin(theta) * rad * (inBubble ? 0.4 : 1), r: 0.125, color: '#f43f5e', phase: (t + 0.5) % 1 });
    if (!inBubble) {
      for (let k = 1; k <= 5; k++) {
        const lerp = -0.68 + (k / 6) * 1.36;
        atoms.push({ x, y: Math.cos(theta) * rad * lerp, z: Math.sin(theta) * rad * lerp, r: 0.08, color: k <= 2 ? '#10b981' : '#fbbf24' });
      }
    }
    // Highlight NGG PAM motif in emerald
    if (i >= 66 && i <= 72) {
      atoms.push({ x, y: 0.52, z: 0.38, r: 0.145, color: '#34d399', emissive: 0.65 });
    }
  }
  return atoms;
}

function buildSgRnaAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let i = 0; i < 260; i++) {
    const t = i / 259;
    const x = -1.6 + t * 3.8;
    const y = t < 0.55 ? -0.1 + Math.sin(t * 14) * 0.12 : 0.1 + Math.sin((t - 0.55) * 18) * 0.72;
    const z = 0.25 + Math.cos(t * 16) * 0.25;
    atoms.push({
      x,
      y,
      z,
      r: 0.105,
      color: i % 2 === 0 ? '#e879f9' : '#a855f7',
      emissive: 0.42,
      phase: t,
    });
  }
  return atoms;
}

export const CRISPR_CAS9_MACHINE: BioMachineDefinition = {
  id: 'crispr_cas9',
  name: 'CRISPR-Cas9 Gene Editor',
  subtitle: 'RNA-Guided Endonuclease • R-Loop & PAM Cleavage',
  description:
    'The programmable molecular scissors. Guided by a glowing violet sgRNA strand, SpCas9 locks onto the green NGG PAM motif and fires its HNH/RuvC nuclease blades to cut both strands of target DNA.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(168,85,247,0.18), rgba(245,158,11,0.14) 40%, rgba(5,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.7, 8.6], target: [0, 0, 0] },
    { id: 'rloop', label: 'R-Loop Guide', position: [0.2, 0.4, 4.1], target: [0, 0, 0.2] },
    { id: 'pam', label: 'PAM Site', position: [2.8, 0.8, 3.8], target: [1.6, 0.3, 0.2] },
    { id: 'nuclease', label: 'HNH/RuvC', position: [-1.4, -1.6, 4.2], target: [0, -0.7, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('crispr_bg', {
        count: 340,
        palette: ['#6366f1', '#f59e0b', '#a855f7', '#38bdf8', '#10b981'],
        opacity: 0.34,
        seed: 1202,
      })
    );
    const rec = engine.createAtomDomain('cas9_rec', buildCas9LobeAtoms(true), {
      aoProbeRadius: 0.46,
      hoverInfo: { name: 'SpCas9 REC Recognition Lobe', category: 'Scanner', role: 'Clamps the sgRNA–DNA R-loop heteroduplex and verifies all 20 guide base pairs.', accent: '#818cf8' },
    });
    const nuc = engine.createAtomDomain('cas9_nuc', buildCas9LobeAtoms(false), {
      aoProbeRadius: 0.46,
      hoverInfo: { name: 'HNH & RuvC Nuclease Lobes', category: 'Scissors', role: 'Synchronized Mg²⁺-dependent catalytic blades that introduce a blunt double-strand break.', accent: '#fbbf24' },
    });
    const dna = engine.createAtomDomain('target_dna', buildTargetDnaAtoms(), {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Target B-DNA & NGG PAM Motif', category: 'Genome', role: 'Unwound locally by Cas9 after recognizing the glowing green NGG PAM sequence.', accent: '#38bdf8' },
    });
    const rna = engine.createAtomDomain('sgrna_guide', buildSgRnaAtoms(), {
      aoProbeRadius: 0.36,
      hoverInfo: { name: 'Programmable sgRNA Guide', category: 'Guide RNA', role: '20-nt spacer directing SpCas9 to the exact genomic target address.', accent: '#e879f9' },
    });
    const stream = engine.createSubstrateStream('cleavage_sparks', 24);
    root.add(rec.group, nuc.group, dna.group, rna.group, stream.mesh);

    let phase = 0;
    let lastTick = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onStep?: () => void) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) {
          phase = (phase + dtSec * drive * 2.0) % (TWO_PI * 1000);
          const b = Math.floor(phase / TWO_PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const clamp = Math.pow(0.5 + 0.5 * Math.sin(phase), 1.6);
        rec.setMorph(clamp);
        nuc.setMorph(clamp);

        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TWO_PI + phase * 1.8;
          const burst = clamp > 0.72 ? 0.3 + ((n * 4) % 1) * 1.65 : 0.25 + (i % 3) * 0.12;
          stream.setParticle(i, 0.95 + Math.cos(a) * burst, Math.sin(a) * burst * 0.7, Math.sin(a * 2) * burst * 0.45, clamp > 0.72 ? 0.095 : 0.068, clamp > 0.72 ? 0xfde047 : 0x34d399, 1.0);
        }
        stream.commit();

        const states: BioSubunitState[] = [
          { id: 'pam', label: 'PAM', state: 'NGG Locked', accent: '#34d399' },
          { id: 'hnh', label: 'HNH/RuvC', state: clamp > 0.72 ? 'CLEAVE • Cut' : 'SCAN • Align', accent: '#fbbf24' },
          { id: 'rna', label: 'sgRNA', state: '20/20 Match', accent: '#e879f9' },
        ];
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 180),
          fluxPerSec: Number((drive * 12.0).toFixed(1)),
          fluxLabel: 'cleaves/min',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states,
        };
      },
    };
  },
};

export const BONUS_HERO_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  KINESIN_MICROTUBULE_MACHINE,
  CRISPR_CAS9_MACHINE,
];
