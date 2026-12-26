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
// 1. MITOCHONDRION (~3,450 atoms)
// ============================================================================
function buildMitoOuterAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Elongated stadium-bean outer phospholipid capsule; front hemisphere cutaway
  const rings = 30;
  for (let r = 0; r < rings; r++) {
    const u = r / (rings - 1);
    const x = -2.85 + u * 5.7;
    const endProfile = Math.sin(u * Math.PI);
    const radY = 0.25 + 1.18 * Math.pow(endProfile, 0.55);
    const radZ = 0.25 + 1.12 * Math.pow(endProfile, 0.55);
    const count = Math.max(16, Math.round(18 + endProfile * 42));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TWO_PI + r * 0.22;
      const py = Math.cos(a) * radY;
      const pz = Math.sin(a) * radZ;
      const isCut = pz > 0.12;
      atoms.push({
        x,
        y: py,
        z: pz,
        r: 0.145,
        color: (i + r) % 3 === 0 ? '#fbbf24' : (i + r) % 2 === 0 ? '#f59e0b' : '#ea580c',
        cutaway: isCut,
        phase: pseudoRand(r * 41 + i),
      });
    }
  }
  return atoms;
}

function buildMitoCristaeAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Serpentine folded inner cristae baffles + embedded golden F0F1 ATP Synthase studs
  const baffles = 9;
  for (let b = 0; b < baffles; b++) {
    const t = (b + 0.5) / baffles;
    const cx = -2.15 + t * 4.3;
    const env = Math.sin(t * Math.PI);
    const maxR = 0.42 + env * 0.62;
    const fromTop = b % 2 === 0;
    const pts = 115;
    for (let i = 0; i < pts; i++) {
      const f = i / (pts - 1);
      const a = (f - 0.5) * Math.PI * 1.45;
      const py = (fromTop ? 1 : -1) * (0.12 + Math.cos(a) * maxR * 0.85);
      const pz = Math.sin(a) * maxR * 0.86;
      const foldX = cx + Math.sin(f * Math.PI * 3.0) * 0.16;
      const isAtpStud = i % 11 === 0;
      atoms.push({
        x: foldX,
        y: py,
        z: pz,
        bx: foldX * 1.03,
        by: py * 0.94,
        bz: pz * 1.05,
        r: isAtpStud ? 0.12 : 0.115,
        color: isAtpStud ? '#fde047' : i % 3 === 0 ? '#34d399' : i % 2 === 0 ? '#10b981' : '#059669',
        emissive: isAtpStud ? 0.65 : 0,
        phase: pseudoRand(b * 97 + i),
      });
    }
  }
  // Circular violet mtDNA ring tucked inside matrix
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * TWO_PI;
    const px = 0.85 + Math.cos(a) * 0.48;
    const py = Math.sin(a) * 0.42;
    const pz = Math.sin(a * 4.0) * 0.08;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      r: 0.09,
      color: i % 2 === 0 ? '#c084fc' : '#a855f7',
      emissive: 0.35,
      phase: i / 84,
    });
  }
  return atoms;
}

export const MITOCHONDRION_MACHINE: BioMachineDefinition = {
  id: 'mitochondrion',
  name: 'Mitochondrion',
  subtitle: 'Oxidative ATP Powerhouse • Folded Cristae & F₀F₁ Arrays',
  description:
    'Double-membrane cellular engine. Folded emerald cristae maximize inner surface area, studded with glowing golden F₀F₁ ATP Synthase turbines powered by proton gradients and a circular mtDNA genome.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(245,158,11,0.18), rgba(16,185,129,0.16) 40%, rgba(5,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.6, 0.8, 7.6], target: [0, 0, 0] },
    { id: 'cristae', label: 'Cristae', position: [-0.8, 0.9, 3.9], target: [-0.4, 0, 0] },
    { id: 'mtdna', label: 'mtDNA', position: [1.5, 0.5, 3.1], target: [0.85, 0, 0] },
    { id: 'matrix', label: 'Matrix End', position: [5.4, 0.8, 3.2], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('mito_bg', {
        count: 320,
        palette: ['#f59e0b', '#10b981', '#22d3ee', '#a855f7'],
        opacity: 0.32,
        seed: 801,
      })
    );
    const outer = engine.createAtomDomain('mito_outer', buildMitoOuterAtoms(), {
      aoProbeRadius: 0.48,
      waveAmp: 0.025,
      hoverInfo: { name: 'Outer Porin Membrane', category: 'Envelope', role: 'Permeable lipid capsule studded with VDAC channels for metabolites.', accent: '#f59e0b' },
    });
    const cristae = engine.createAtomDomain('mito_cristae', buildMitoCristaeAtoms(), {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Inner Cristae & F₀F₁ Arrays', category: 'Power Core', role: 'Folded emerald baffles holding golden ATP Synthase turbines and circular mtDNA.', accent: '#10b981' },
    });
    const stream = engine.createSubstrateStream('mito_atp_stream', 32);
    root.add(outer.group, cristae.group, stream.mesh);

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
          phase = (phase + dtSec * drive * 2.0) % (TWO_PI * 1000);
          const b = Math.floor(phase / (TWO_PI / 3));
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        cristae.setMorph(0.5 + 0.5 * Math.sin(phase));

        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          const x = -2.2 + f * 4.4;
          const y = Math.sin(f * Math.PI * 3 + i) * 0.65;
          const z = Math.cos(f * Math.PI * 2 + i) * 0.55;
          stream.setCluster(
            i * 4,
            x,
            y,
            z,
            [
              [0, 0, 0, 0.1, 0xfde047, 1.0],
              [0.11, 0.05, 0.04, 0.072, 0xf59e0b, 0.9],
              [-0.1, 0.04, -0.05, 0.072, 0x34d399, 0.9],
              [0.04, -0.09, 0.06, 0.068, 0x22d3ee, 0.9],
            ],
            clock * 2.1 + i
          );
        }
        stream.commit();

        const states: BioSubunitState[] = [
          { id: 'etc', label: 'ETC Chain', state: drive > 0.3 ? 'PUMPING H⁺' : 'IDLE', accent: '#22d3ee' },
          { id: 'cristae', label: 'Cristae', state: 'ATP Arrays Active', accent: '#fde047' },
          { id: 'mtdna', label: 'mtDNA', state: 'Circular 16.6 kb', accent: '#c084fc' },
        ];
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 7200),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((drive * 42.5).toFixed(1)),
          fluxLabel: 'ATP/ms',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states,
        };
      },
    };
  },
};

// ============================================================================
// 2. CELL NUCLEUS (~3,650 atoms)
// ============================================================================
function buildNuclearEnvelopeAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const count = 1350;
  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 2.08;
    const px = r * Math.sin(phi) * Math.cos(theta);
    const py = r * Math.cos(phi);
    const pz = r * Math.sin(phi) * Math.sin(theta);
    const isCut = pz > 0.2 && px > -0.5;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      r: 0.14,
      color: i % 3 === 0 ? '#38bdf8' : i % 2 === 0 ? '#0284c7' : '#6366f1',
      cutaway: isCut,
      phase: pseudoRand(i * 3.3),
    });
  }
  // 14 octagonal golden/cyan Nuclear Pore Complexes on the envelope
  for (let p = 0; p < 14; p++) {
    const phi = Math.acos(1 - 2 * ((p + 0.5) / 14));
    const theta = Math.PI * (1 + Math.sqrt(5)) * p * 1.4;
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    const tx = -nz;
    const tz = nx;
    const tLen = Math.hypot(tx, tz) || 1;
    const ux = tx / tLen;
    const uz = tz / tLen;
    const vx = ny * uz;
    const vy = nz * ux - nx * uz;
    const vz = -ny * ux;
    const isCut = nz * 2.15 > 0.2 && nx * 2.15 > -0.5;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TWO_PI;
      const rad = 0.25;
      atoms.push({
        x: nx * 2.12 + (ux * Math.cos(a) + vx * Math.sin(a)) * rad,
        y: ny * 2.12 + vy * Math.sin(a) * rad,
        z: nz * 2.12 + (uz * Math.cos(a) + vz * Math.sin(a)) * rad,
        r: 0.095,
        color: k % 2 === 0 ? '#fbbf24' : '#22d3ee',
        emissive: 0.5,
        cutaway: isCut,
        phase: k / 16,
      });
    }
  }
  return atoms;
}

function buildNucleolusAndChromatinAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Dense luminous violet rRNA nucleolus core
  for (let i = 0; i < 420; i++) {
    const u = pseudoRand(i * 11.7) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 17.3) - 1);
    const r = Math.cbrt(pseudoRand(i * 23.1)) * 0.72;
    const px = Math.sin(v) * Math.cos(u) * r;
    const py = Math.sin(v) * Math.sin(u) * r;
    const pz = Math.cos(v) * r;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      bx: px * 1.12,
      by: py * 1.12,
      bz: pz * 1.12,
      r: 0.125,
      color: i % 3 === 0 ? '#e879f9' : i % 2 === 0 ? '#a855f7' : '#7e22ce',
      emissive: 0.28,
      phase: pseudoRand(i * 5.9),
    });
  }
  // Swirling B-DNA chromatin ribbons surrounding the nucleolus
  for (let s = 0; s < 5; s++) {
    const off = (s / 5) * TWO_PI;
    const col = s % 2 === 0 ? '#34d399' : '#fb7185';
    for (let i = 0; i < 160; i++) {
      const t = i / 159;
      const a = t * TWO_PI * 3.0 + off;
      const r = 1.05 + 0.52 * Math.sin(t * Math.PI * 3.0 + s);
      atoms.push({
        x: Math.cos(a) * r,
        y: Math.sin(t * TWO_PI * 2.0 + s) * 1.15,
        z: Math.sin(a) * r,
        r: 0.095,
        color: i % 8 === 0 ? '#fde047' : col,
        emissive: i % 8 === 0 ? 0.35 : 0,
        phase: t,
      });
    }
  }
  return atoms;
}

export const NUCLEUS_MACHINE: BioMachineDefinition = {
  id: 'nucleus',
  name: 'Cell Nucleus',
  subtitle: 'Genomic Command Center • Nuclear Pores & Chromatin',
  description:
    'Double lipid envelope perforated by 14 octagonal Nuclear Pore Complexes guarding swirling B-DNA chromatin fibers and a pulsing rRNA nucleolus exporting mature mRNA transcripts.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(168,85,247,0.18), rgba(56,189,248,0.16) 40%, rgba(6,10,26,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.7, 6.8], target: [0, 0, 0] },
    { id: 'pores', label: 'Nuclear Pores', position: [-1.8, 1.5, 3.8], target: [-0.8, 0.6, 0.8] },
    { id: 'nucleolus', label: 'Nucleolus', position: [0.2, 0.2, 3.4], target: [0, 0, 0] },
    { id: 'chromatin', label: 'Chromatin', position: [2.8, 1.8, 3.2], target: [0.4, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('nuc_bg', {
        count: 320,
        palette: ['#6366f1', '#38bdf8', '#a855f7', '#10b981'],
        opacity: 0.32,
        seed: 802,
      })
    );
    const env = engine.createAtomDomain('nuc_envelope', buildNuclearEnvelopeAtoms(), {
      aoProbeRadius: 0.48,
      waveAmp: 0.025,
      hoverInfo: { name: 'Nuclear Envelope & 14 NPCs', category: 'Barrier', role: 'Double membrane perforated by octagonal golden pores exporting mRNA.', accent: '#38bdf8' },
    });
    const core = engine.createAtomDomain('nuc_core', buildNucleolusAndChromatinAtoms(), {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Nucleolus & Chromatin Fibers', category: 'Genome', role: 'Violet rRNA factory surrounded by swirling active euchromatin DNA.', accent: '#e879f9' },
    });
    const stream = engine.createSubstrateStream('mrna_export', 24);
    root.add(env.group, core.group, stream.mesh);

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
          phase = (phase + dtSec * drive * 1.4) % (TWO_PI * 1000);
          const b = Math.floor(phase / Math.PI);
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        core.setMorph(0.5 + 0.5 * Math.sin(phase * 2));
        core.group.rotation.y = phase * 0.25;

        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          const ang = (i / 8) * TWO_PI + 0.4;
          const r = 0.65 + f * 2.55;
          stream.setCluster(
            i * 3,
            Math.cos(ang) * r,
            Math.sin(i * 1.7 + f * 3) * 0.85,
            Math.sin(ang) * r,
            [
              [0, 0, 0, 0.09, 0xfde047, 0.95],
              [0.11, 0.04, 0, 0.072, 0x38bdf8, 0.9],
              [-0.1, -0.04, 0.05, 0.072, 0xf43f5e, 0.9],
            ],
            clock * 2.0 + i
          );
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 240),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((drive * 14.2).toFixed(1)),
          fluxLabel: 'mRNA/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'pores', label: '14 NPCs', state: 'Exporting mRNA', accent: '#fbbf24' },
            { id: 'core', label: 'Nucleolus', state: 'rRNA Synthesis', accent: '#e879f9' },
            { id: 'dna', label: 'Chromatin', state: 'Euchromatin Open', accent: '#34d399' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 3. 80S RIBOSOME & ROUGH ER (~3,150 atoms)
// ============================================================================
function buildRiboSubunitAtoms(isLarge: boolean): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const count = isLarge ? 1200 : 760;
  const cy = isLarge ? 0.62 : -0.18;
  const cx = isLarge ? -0.12 : 0.16;
  const baseRad = isLarge ? 1.18 : 0.88;
  for (let i = 0; i < count; i++) {
    const u = pseudoRand(i * 13.7 + (isLarge ? 1 : 99)) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 19.1 + (isLarge ? 5 : 44)) - 1);
    const lobe = 1.0 + 0.18 * Math.sin(u * 3.0 + v * 2.5);
    const r = baseRad * lobe * (0.76 + 0.24 * pseudoRand(i * 7.3));
    const px = cx + Math.sin(v) * Math.cos(u) * r * 1.16;
    const py = cy + Math.sin(v) * Math.sin(u) * r * 0.78;
    const pz = Math.cos(v) * r * 0.88;
    atoms.push({
      x: px,
      y: py,
      z: pz,
      bx: px + (isLarge ? 0 : 0.16),
      by: py + (isLarge ? 0 : -0.12),
      bz: pz,
      r: 0.135,
      color: isLarge
        ? i % 3 === 0 ? '#fb7185' : i % 2 === 0 ? '#f43f5e' : '#e11d48'
        : i % 3 === 0 ? '#38bdf8' : i % 2 === 0 ? '#0ea5e9' : '#0284c7',
      cutaway: isLarge && pz > 0.22 && px > -0.2,
      phase: pseudoRand(i * 4.7),
    });
  }
  return atoms;
}

function buildRoughErAndMrnaAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Undulating emerald Rough ER bilayer sheet beneath 80S ribosome
  for (let gx = -9; gx <= 9; gx++) {
    for (let gz = -6; gz <= 6; gz++) {
      const x = gx * 0.42;
      const z = gz * 0.42;
      const r = Math.hypot(x, z);
      if (r < 0.55 || r > 3.9) continue;
      atoms.push({ x, y: -1.45, z, r: 0.135, color: (gx + gz) % 2 === 0 ? '#34d399' : '#10b981' });
      atoms.push({ x, y: -1.92, z, r: 0.13, color: '#059669' });
      if ((gx + gz) % 2 === 0) {
        atoms.push({ x, y: -1.68, z, r: 0.085, color: '#d97706' });
      }
    }
  }
  // Golden mRNA ribbon threading between 40S and 60S subunits
  for (let i = 0; i < 84; i++) {
    const t = i / 83;
    const x = -2.85 + t * 5.7;
    atoms.push({
      x,
      y: 0.18 + Math.sin(t * Math.PI * 3.0) * 0.14,
      z: 0.42 + Math.cos(t * Math.PI * 4.0) * 0.12,
      r: 0.09,
      color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#f59e0b' : '#a855f7',
      emissive: 0.42,
      phase: t,
    });
  }
  // Emerging folding nascent polypeptide chain exiting 60S tunnel downward into ER
  for (let i = 0; i < 72; i++) {
    const t = i / 71;
    const y = 1.65 - t * 2.95;
    const a = t * TWO_PI * 3.5;
    atoms.push({
      x: -0.15 + Math.cos(a) * (0.14 + t * 0.3),
      y,
      z: 0.1 + Math.sin(a) * (0.14 + t * 0.3),
      r: 0.1,
      color: i % 2 === 0 ? '#67e8f9' : '#22d3ee',
      emissive: 0.35,
      phase: t,
    });
  }
  return atoms;
}

export const RIBOSOME_MACHINE: BioMachineDefinition = {
  id: 'ribosome',
  name: '80S Ribosome & Rough ER',
  subtitle: 'Polypeptide Translation Factory • 60S/40S + Translocon',
  description:
    'The coral 60S and cerulean 40S ribosomal subunits clamp onto a glowing mRNA strand, ratcheting tRNA amino acids into an emerging polypeptide threaded straight into the Rough ER bilayer.',
  backdropGradient:
    'radial-gradient(circle at 50% 42%, rgba(244,63,94,0.16), rgba(14,165,233,0.16) 40%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.9, 7.6], target: [0, -0.1, 0] },
    { id: 'tunnel', label: '60S Tunnel', position: [1.6, 1.4, 3.6], target: [0, 0.6, 0] },
    { id: 'mrna', label: 'mRNA Cleft', position: [-0.8, 0.4, 3.4], target: [0, 0.18, 0.4] },
    { id: 'er', label: 'Rough ER', position: [2.4, -0.8, 4.8], target: [0, -1.65, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('ribo_bg', {
        count: 320,
        palette: ['#f43f5e', '#38bdf8', '#10b981', '#fbbf24'],
        opacity: 0.32,
        seed: 803,
      })
    );
    const lsu = engine.createAtomDomain('ribo_60s', buildRiboSubunitAtoms(true), {
      aoProbeRadius: 0.46,
      hoverInfo: { name: '60S Large Subunit', category: 'Ribozyme', role: 'Catalyzes peptide bonds and channels the nascent protein chain out its exit tunnel.', accent: '#f43f5e' },
    });
    const ssu = engine.createAtomDomain('ribo_40s', buildRiboSubunitAtoms(false), {
      aoProbeRadius: 0.46,
      hoverInfo: { name: '40S Small Subunit', category: 'Decoder', role: 'Scans mRNA codons and verifies tRNA anticodon base-pairing fidelity.', accent: '#38bdf8' },
    });
    const er = engine.createAtomDomain('ribo_er_mrna', buildRoughErAndMrnaAtoms(), {
      aoProbeRadius: 0.44,
      waveAmp: 0.045,
      hoverInfo: { name: 'Rough ER & mRNA Strand', category: 'Translocon', role: 'Membrane sheet accepting newly translated proteins directly into the ER lumen.', accent: '#10b981' },
    });
    const stream = engine.createSubstrateStream('trna_stream', 24);
    root.add(lsu.group, ssu.group, er.group, stream.mesh);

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
          phase = (phase + dtSec * drive * 2.2) % (TWO_PI * 1000);
          const b = Math.floor(phase / (TWO_PI / 3));
          if (b > lastTick) {
            lastTick = b;
            onStep?.();
          }
        }
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        ssu.setMorph(0.5 + 0.5 * Math.sin(phase * 2));

        // 8 stepping aminoacyl-tRNA clusters
        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          const x = 2.65 - f * 5.3;
          const y = 0.55 + Math.sin(f * Math.PI) * 1.45;
          const z = 0.95 + Math.cos(f * Math.PI * 2 + i) * 0.4;
          stream.setCluster(
            i * 3,
            x,
            y,
            z,
            [
              [0, 0, 0, 0.105, 0xfbbf24, 0.9],
              [0.12, 0.06, 0, 0.08, 0xa855f7, 0.85],
              [-0.1, 0.08, 0.04, 0.075, 0x34d399, 0.9],
            ],
            clock * 2.0 + i
          );
        }
        stream.commit();

        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 480),
          fluxPerSec: params.manualPhase !== null ? 0 : Number((drive * 22.0).toFixed(1)),
          fluxLabel: 'aa/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'site_a', label: 'A-Site', state: 'Bind tRNA', accent: '#fbbf24' },
            { id: 'site_p', label: 'P-Site', state: 'Peptide Bond', accent: '#f43f5e' },
            { id: 'site_e', label: 'E-Site', state: 'Exit Uncharged', accent: '#38bdf8' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 4. EXCITABLE PLASMA MEMBRANE & CORTEX (~3,250 atoms)
// ============================================================================
function buildMembraneCortexAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let gx = -11; gx <= 11; gx++) {
    for (let gz = -11; gz <= 11; gz++) {
      const x = gx * 0.37;
      const z = gz * 0.37;
      if (Math.hypot(x, z) > 4.25) continue;
      // Leave small holes for 3 embedded ion channels
      if (Math.hypot(x - 1.3, z) < 0.5 || Math.hypot(x + 1.3, z - 0.6) < 0.5 || Math.hypot(x, z + 1.45) < 0.5) continue;
      const isCut = z > 0.35 && x > -0.8 && x < 2.8;
      const chol = Math.abs(gx * 5 + gz * 11) % 19 === 0;
      atoms.push({ x, y: 0.72, z, r: 0.135, color: (gx + gz) % 2 === 0 ? '#34d399' : '#10b981', cutaway: isCut });
      atoms.push({ x, y: -0.72, z, r: 0.135, color: (gx + gz) % 2 === 0 ? '#10b981' : '#0ea5e9', cutaway: isCut });
      atoms.push({ x: x + 0.04, y: 0.28, z, r: 0.09, color: chol ? '#fbbf24' : '#d97706', cutaway: isCut });
      atoms.push({ x: x - 0.04, y: -0.28, z, r: 0.09, color: chol ? '#f59e0b' : '#b45309', cutaway: isCut });
    }
  }
  return atoms;
}

function buildCytoskeletonAndChannelsAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Braided coral/rose Actin-Spectrin hexagonal mesh under cytoplasmic face
  const pts = [
    [-2.4, -1.6], [0, -1.6], [2.4, -1.6],
    [-1.2, 0.2], [1.2, 0.2],
    [-2.4, 2.0], [0, 2.0], [2.4, 2.0],
  ];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dist = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (dist > 2.6) continue;
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        atoms.push({
          x: pts[i][0] + (pts[j][0] - pts[i][0]) * f,
          y: -1.42 + Math.sin(f * Math.PI * 4) * 0.08,
          z: pts[i][1] + (pts[j][1] - pts[i][1]) * f,
          r: 0.11,
          color: k % 2 === 0 ? '#f43f5e' : '#fb7185',
          phase: f,
        });
      }
    }
  }
  // 3 embedded golden/indigo transmembrane ion channels & GPCRs
  const pores: Array<[number, number]> = [[1.3, 0], [-1.3, 0.6], [0, -1.45]];
  pores.forEach(([px, pz], pIdx) => {
    for (let h = 0; h < 4; h++) {
      const a = (h / 4) * TWO_PI + 0.3;
      const hx = px + Math.cos(a) * 0.38;
      const hz = pz + Math.sin(a) * 0.38;
      for (let s = 0; s < 22; s++) {
        const t = s / 21;
        atoms.push({
          x: hx,
          y: -1.05 + t * 2.1,
          z: hz,
          bx: hx + Math.cos(a) * 0.12,
          by: -1.05 + t * 2.1,
          bz: hz + Math.sin(a) * 0.12,
          r: 0.115,
          color: h === 0 ? '#fbbf24' : pIdx % 2 === 0 ? '#6366f1' : '#38bdf8',
          emissive: h === 0 ? 0.38 : 0,
          cutaway: pIdx === 0 && h === 1,
          phase: t,
        });
      }
    }
  });
  return atoms;
}

export const PLASMA_MEMBRANE_MACHINE: BioMachineDefinition = {
  id: 'plasma_membrane',
  name: 'Plasma Membrane & Cortex',
  subtitle: 'Selective Barrier • Fluid Mosaic & Actin-Spectrin Mesh',
  description:
    'Dual-leaflet emerald phospholipid carpet studded with golden cholesterol, voltage-gated ion channels, and an anchored coral Actin-Spectrin cytoskeletal mesh maintaining membrane potential.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(16,185,129,0.18), rgba(99,102,241,0.15) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.6, 2.2, 7.6], target: [0, -0.2, 0] },
    { id: 'channels', label: 'Ion Channels', position: [2.5, 0.8, 3.8], target: [1.3, 0, 0] },
    { id: 'cortex', label: 'Cortex Mesh', position: [0.2, -3.6, 5.2], target: [0, -1.2, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(
      engine.createCrowdedBackdrop('pm_bg', {
        count: 320,
        palette: ['#10b981', '#38bdf8', '#f43f5e', '#fbbf24'],
        opacity: 0.3,
        seed: 804,
      })
    );
    const bilayer = engine.createAtomDomain('pm_bilayer', buildMembraneCortexAtoms(), {
      waveAmp: 0.06,
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Plasma Lipid Bilayer', category: 'Membrane', role: 'Selective dual-leaflet boundary enclosing the living cytoplasm.', accent: '#10b981' },
    });
    const cortex = engine.createAtomDomain('pm_cortex', buildCytoskeletonAndChannelsAtoms(), {
      aoProbeRadius: 0.44,
      hoverInfo: { name: 'Actin-Spectrin Cortex & Channels', category: 'Scaffold', role: 'Reinforces membrane elasticity and anchors voltage-gated Na⁺/K⁺ pores.', accent: '#f43f5e' },
    });
    const stream = engine.createSubstrateStream('pm_ions', 24);
    root.add(bilayer.group, cortex.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 2.0) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        cortex.setMorph(0.5 + 0.5 * Math.sin(phase));

        const pores: Array<[number, number]> = [[1.3, 0], [-1.3, 0.6], [0, -1.45]];
        for (let i = 0; i < 24; i++) {
          const [px, pz] = pores[i % 3];
          const f = (i / 24 + n) % 1;
          const up = i % 2 === 0;
          stream.setParticle(i, px + Math.sin(f * 6 + i) * 0.08, up ? -2.3 + f * 4.6 : 2.3 - f * 4.6, pz, 0.088, up ? 0xc084fc : 0xfde047, 0.98);
        }
        stream.commit();

        const mv = Math.round(-70 + Math.sin(phase) * 55);
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 320),
          fluxPerSec: mv,
          fluxLabel: 'mV',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'vmem', label: 'Potential', state: `${mv} mV`, accent: mv > -20 ? '#fde047' : '#38bdf8' },
            { id: 'cortex', label: 'Spectrin', state: 'Anchored', accent: '#fb7185' },
          ],
        };
      },
    };
  },
};

export const ORGANELLE_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  MITOCHONDRION_MACHINE,
  NUCLEUS_MACHINE,
  RIBOSOME_MACHINE,
  PLASMA_MEMBRANE_MACHINE,
];
