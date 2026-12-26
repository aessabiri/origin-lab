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

/**
 * Incoming parent B-DNA double helix (~1,280 atoms) advancing toward the DnaB helicase fork.
 */
function buildParentDnaAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const pairs = 64;
  const xStart = -5.0;
  const xEnd = -0.35;
  const helixR = 0.66;

  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const x = xStart + (xEnd - xStart) * t;
    const theta = t * 4.8 * TWO_PI;

    for (let strand = 0; strand < 2; strand++) {
      const a = theta + strand * Math.PI;
      const sy = Math.cos(a) * helixR;
      const sz = Math.sin(a) * helixR;
      // Sculpted dense phosphate-sugar-ribose backbone ribbon (4 beads per strand/step)
      atoms.push({
        x,
        y: sy,
        z: sz,
        r: 0.135,
        color: strand === 0 ? '#38bdf8' : '#f43f5e',
        phase: t,
      });
      atoms.push({
        x: x + 0.06,
        y: sy * 0.94,
        z: sz * 0.94,
        r: 0.115,
        color: strand === 0 ? '#0284c7' : '#e11d48',
        phase: (t + 0.25) % 1,
      });
      atoms.push({
        x: x - 0.04,
        y: sy * 0.78,
        z: sz * 0.78,
        r: 0.10,
        color: strand === 0 ? '#818cf8' : '#fb7185',
        phase: (t + 0.5) % 1,
      });
      atoms.push({
        x: x + 0.02,
        y: sy * 1.05,
        z: sz * 1.05,
        r: 0.092,
        color: strand === 0 ? '#7dd3fc' : '#fda4af',
        phase: (t + 0.75) % 1,
      });
    }

    // Color-coded A=T (2 H-bonds, amber/rose) and G≡C (3 H-bonds, emerald/cyan) stepped base-pair rungs
    const isGC = (i * 7) % 3 !== 0;
    const colA = isGC ? '#10b981' : '#f59e0b';
    const colB = isGC ? '#22d3ee' : '#fb7185';
    const rungSteps = 7;
    for (let k = 1; k < rungSteps; k++) {
      const f = k / rungSteps;
      const lerp = -1 + f * 2;
      const by = Math.cos(theta) * helixR * 0.68 * lerp;
      const bz = Math.sin(theta) * helixR * 0.68 * lerp;
      atoms.push({
        x,
        y: by,
        z: bz,
        r: 0.088,
        color: f < 0.5 ? colA : colB,
        emissive: k === 3 || k === 4 ? 0.18 : 0,
        phase: pseudoRand(i * 19 + k),
      });
      // Explicit H-bond bridge beads (3 for G≡C, 2 for A=T)
      if (k === 3 && isGC) {
        atoms.push({ x: x + 0.04, y: by, z: bz, r: 0.06, color: '#e0f2fe', emissive: 0.45, phase: t });
      }
    }
  }
  return atoms;
}

/**
 * Leading (upper) and lagging (lower) splayed daughter duplexes exiting the fork (~1,080 atoms).
 */
function buildDaughterStrandsAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const pairs = 42;
  for (let branch = 0; branch < 2; branch++) {
    const dirY = branch === 0 ? 1 : -1;
    const templateColor = branch === 0 ? '#38bdf8' : '#f43f5e';
    const newColor = branch === 0 ? '#34d399' : '#a78bfa';

    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1);
      const x = 0.42 + t * 4.45;
      const cy = dirY * (0.64 + t * 1.52 + Math.sin(t * Math.PI) * 0.25);
      const cz = Math.sin(t * 2.5 + branch) * 0.26;
      const theta = t * 3.4 * TWO_PI + branch * 1.3;
      const helixR = 0.48;

      // Dense template backbone beads
      atoms.push({ x, y: cy + Math.cos(theta) * helixR, z: cz + Math.sin(theta) * helixR, r: 0.125, color: templateColor, phase: t });
      atoms.push({ x: x + 0.05, y: cy + Math.cos(theta) * helixR * 0.86, z: cz + Math.sin(theta) * helixR * 0.86, r: 0.098, color: templateColor, phase: (t + 0.2) % 1 });

      // Newly synthesized complementary strand
      atoms.push({ x, y: cy - Math.cos(theta) * helixR, z: cz - Math.sin(theta) * helixR, r: 0.125, color: newColor, emissive: i % 4 === 0 ? 0.22 : 0, phase: (t + 0.5) % 1 });
      atoms.push({ x: x - 0.05, y: cy - Math.cos(theta) * helixR * 0.86, z: cz - Math.sin(theta) * helixR * 0.86, r: 0.098, color: newColor, phase: (t + 0.7) % 1 });

      // Okazaki nick gap highlight on lagging strand
      if (branch === 1 && (i === 18 || i === 19)) continue;

      const isGC = (i + branch) % 2 === 0;
      for (let k = 1; k <= 5; k++) {
        const lerp = -0.68 + (k / 6) * 1.36;
        atoms.push({
          x,
          y: cy + Math.cos(theta) * helixR * lerp,
          z: cz + Math.sin(theta) * helixR * lerp,
          r: 0.084,
          color: k <= 2 ? (isGC ? '#10b981' : '#f59e0b') : isGC ? '#22d3ee' : '#fb7185',
          phase: pseudoRand(i * 11 + k + branch * 50),
        });
      }
    }
  }
  return atoms;
}

/**
 * Hexameric golden-amber DnaB helicase ring (~1,140 atoms) unzipping the parent duplex.
 */
function buildHelicaseRingAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const lobes = 6;
  for (let l = 0; l < lobes; l++) {
    const baseAngle = (l / lobes) * TWO_PI;
    const isCutaway = l === 1 || l === 2;
    const cx = 0.05;
    const cy = Math.cos(baseAngle) * 1.02;
    const cz = Math.sin(baseAngle) * 1.02;

    for (let i = 0; i < 190; i++) {
      const u = pseudoRand(l * 211 + i * 3.1) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(l * 313 + i * 5.7) - 1);
      const rad = 0.40 + 0.16 * Math.sin(v * 3.2 + u * 2.4);
      const px = cx + Math.sin(v) * Math.cos(u) * rad * 1.34;
      const py = cy + Math.sin(v) * Math.sin(u) * rad;
      const pz = cz + Math.cos(v) * rad;
      const dirY = Math.cos(baseAngle);
      const dirZ = Math.sin(baseAngle);

      atoms.push({
        x: px,
        y: py,
        z: pz,
        bx: px + 0.12 * (l % 2 === 0 ? 1 : -1),
        by: py - dirY * 0.15,
        bz: pz - dirZ * 0.15,
        r: 0.124,
        color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f59e0b' : '#d97706',
        emissive: i % 9 === 0 ? 0.28 : 0,
        cutaway: isCutaway,
        phase: pseudoRand(l * 17 + i),
      });
    }
    // Inner β-hairpin DNA-gripping fingers pulling the parent strand inward
    for (let f = 0; f < 6; f++) {
      const frac = f / 5;
      atoms.push({
        x: cx + (l % 2 === 0 ? -0.14 : 0.14),
        y: Math.cos(baseAngle) * (0.76 - frac * 0.26),
        z: Math.sin(baseAngle) * (0.76 - frac * 0.26),
        r: 0.092,
        color: '#fde047',
        emissive: 0.45,
        cutaway: isCutaway,
        phase: frac,
      });
    }
  }
  return atoms;
}

/**
 * Cyan/teal DNA Polymerase III + β-sliding clamp (leading) or Violet lagging Pol/Primase (~1,020 atoms each).
 */
function buildPolymeraseClampAtoms(
  cx: number,
  cy: number,
  cz: number,
  palette: [string, string, string],
  cutawayFront: boolean
): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Sliding clamp donut surrounding daughter DNA
  for (let i = 0; i < 320; i++) {
    const a = (i / 320) * TWO_PI * 2;
    const tubeA = (i / 320) * TWO_PI * 13;
    const majR = 0.72;
    const minR = 0.20 + 0.055 * Math.sin(a * 4.0);
    const localX = Math.sin(tubeA) * minR;
    const localY = (majR + Math.cos(tubeA) * minR) * Math.cos(a);
    const localZ = (majR + Math.cos(tubeA) * minR) * Math.sin(a);
    atoms.push({
      x: cx - 0.58 + localX,
      y: cy + localY,
      z: cz + localZ,
      bx: cx - 0.44 + localX,
      by: cy + localY * 0.92,
      bz: cz + localZ * 0.92,
      r: 0.118,
      color: i % 3 === 0 ? palette[0] : palette[1],
      cutaway: cutawayFront && localZ > 0.25,
      phase: pseudoRand(i * 4.3 + cy),
    });
  }
  // Palm / fingers / thumb catalytic polymerase shell
  for (let i = 0; i < 700; i++) {
    const u = pseudoRand(i * 11.7 + cy * 3) * TWO_PI;
    const v = Math.acos(2 * pseudoRand(i * 19.3 + cx * 5) - 1);
    const rad = 0.66 + 0.24 * Math.sin(u * 3.2) * Math.cos(v * 2.7);
    const lx = Math.sin(v) * Math.cos(u) * rad * 1.18;
    const ly = Math.sin(v) * Math.sin(u) * rad * 0.94;
    const lz = Math.cos(v) * rad * 0.96;
    atoms.push({
      x: cx + 0.24 + lx,
      y: cy + ly,
      z: cz + lz,
      bx: cx + 0.36 + lx * 0.9,
      by: cy + ly * 0.86,
      bz: cz + lz * 0.9,
      r: 0.128,
      color: i % 4 === 0 ? palette[2] : i % 2 === 0 ? palette[0] : palette[1],
      emissive: i % 16 === 0 ? 0.26 : 0,
      cutaway: cutawayFront && lz > 0.32,
      phase: pseudoRand(i * 7.1 + cy),
    });
  }
  return atoms;
}

/**
 * Single-Stranded Binding (SSB) protein tetramers guarding the unzipped fork junction (~360 atoms).
 */
function buildSsbProtectorsAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const centers: Array<[number, number, number]> = [
    [0.92, 0.86, 0.42],
    [0.98, -0.88, -0.35],
    [1.45, -0.58, 0.48],
  ];
  centers.forEach(([cx, cy, cz], cIdx) => {
    for (let i = 0; i < 120; i++) {
      const u = pseudoRand(cIdx * 313 + i * 7.3) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(cIdx * 409 + i * 11.7) - 1);
      const r = 0.26 + 0.08 * Math.sin(u * 3 + v * 2);
      atoms.push({
        x: cx + Math.sin(v) * Math.cos(u) * r,
        y: cy + Math.sin(v) * Math.sin(u) * r,
        z: cz + Math.cos(v) * r,
        r: 0.105,
        color: i % 3 === 0 ? '#34d399' : i % 2 === 0 ? '#10b981' : '#059669',
        emissive: i % 10 === 0 ? 0.22 : 0,
        phase: pseudoRand(cIdx * 19 + i),
      });
    }
  });
  return atoms;
}

const DNTP_CLUSTERS = 10;
const ATOMS_PER_DNTP = 3;
const DNTP_PALETTE: ReadonlyArray<[number, number, number]> = [
  [0x10b981, 0x34d399, 0x6ee7b7], // G
  [0x22d3ee, 0x38bdf8, 0x7dd3fc], // C
  [0xf59e0b, 0xfbbf24, 0xfde047], // A
  [0xf43f5e, 0xfb7185, 0xfda4af], // T
];

export const DNA_REPLICATION_MACHINE: BioMachineDefinition = {
  id: 'bdna_chromatin',
  name: 'DNA Replication Fork',
  subtitle: 'Replisome Copy Engine • DnaB Helicase + Pol III Holoenzyme',
  description:
    'The high-fidelity molecular copy machine (~1,000 bp/s). The golden hexameric DnaB helicase unzips the incoming B-DNA helix while leading cyan Pol III and lagging violet Pol III/Primase snap streaming dNTP nucleotides onto both daughter templates.',
  backdropGradient:
    'radial-gradient(circle at 48% 45%, rgba(245,158,11,0.15), rgba(14,165,233,0.18) 38%, rgba(6,10,28,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.2, 0.8, 9.2], target: [0.1, 0.0, 0] },
    { id: 'helicase', label: 'Helicase Fork', position: [-0.8, 1.3, 4.4], target: [0.05, 0, 0] },
    { id: 'pol3', label: 'Pol III Clamp', position: [2.8, 2.2, 4.5], target: [1.85, 1.35, 0] },
    { id: 'helix', label: 'Base-Pair Zip', position: [-3.4, 0.6, 4.6], target: [-2.2, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.name = 'machine_dna_replication';

    // 0. Crowded nuclear chromatin bokeh backdrop
    root.add(
      engine.createCrowdedBackdrop('nucleus_chromatin', {
        count: 360,
        palette: ['#6366f1', '#0ea5e9', '#14b8a6', '#a855f7', '#f59e0b'],
        opacity: 0.34,
        seed: 202,
      })
    );

    const parentHelix = engine.createAtomDomain('parent_bdna', buildParentDnaAtoms(), {
      aoProbeRadius: 0.42,
      thermalScale: 0.72,
      hoverInfo: {
        name: 'Parent B-DNA Double Helix',
        category: 'Template',
        role: 'Antiparallel sugar-phosphate backbones linked by A=T (2 H-bonds) and G≡C (3 H-bonds).',
        accent: '#38bdf8',
      },
    });
    const daughters = engine.createAtomDomain('daughter_strands', buildDaughterStrandsAtoms(), {
      aoProbeRadius: 0.42,
      thermalScale: 0.78,
      hoverInfo: {
        name: 'Leading & Lagging Daughter Strands',
        category: 'Synthesis',
        role: 'Continuous leading duplex (top) and discontinuous Okazaki lagging duplex (bottom).',
        accent: '#34d399',
      },
    });
    const ssb = engine.createAtomDomain('ssb_tetramers', buildSsbProtectorsAtoms(), {
      aoProbeRadius: 0.42,
      thermalScale: 0.86,
      hoverInfo: {
        name: 'SSB Single-Strand Protectors',
        category: 'Stabilizer',
        role: 'Coats exposed single-stranded DNA behind helicase to prevent re-annealing or cleavage.',
        accent: '#10b981',
      },
    });
    const helicasePivot = new THREE.Group();
    const helicase = engine.createAtomDomain('dnab_helicase', buildHelicaseRingAtoms(), {
      aoProbeRadius: 0.45,
      thermalScale: 0.96,
      hoverInfo: {
        name: 'DnaB Hexameric Helicase',
        category: 'Unzipper',
        role: 'ATP-powered 6-lobe ring whose β-hairpins pry apart the parent duplex at ~1,000 bp/s.',
        accent: '#fbbf24',
      },
    });
    helicasePivot.add(helicase.group);

    const leadPol = engine.createAtomDomain(
      'pol3_leading',
      buildPolymeraseClampAtoms(1.85, 1.32, 0.0, ['#06b6d4', '#22d3ee', '#0284c7'], true),
      {
        aoProbeRadius: 0.44,
        thermalScale: 0.92,
        hoverInfo: {
          name: 'Leading DNA Polymerase III + β-Clamp',
          category: 'Polymerase',
          role: 'Slides continuously on the upper strand pairing incoming dNTPs into a new duplex.',
          accent: '#22d3ee',
        },
      }
    );
    const lagPol = engine.createAtomDomain(
      'pol3_lagging',
      buildPolymeraseClampAtoms(2.05, -1.36, 0.0, ['#8b5cf6', '#a78bfa', '#6366f1'], true),
      {
        aoProbeRadius: 0.44,
        thermalScale: 0.92,
        hoverInfo: {
          name: 'Lagging Pol III / Primase Complex',
          category: 'Polymerase',
          role: 'Reloads periodically to synthesize discrete Okazaki fragments along the lower strand.',
          accent: '#a78bfa',
        },
      }
    );

    const stream = engine.createSubstrateStream('dntp_stream', DNTP_CLUSTERS * ATOMS_PER_DNTP);

    root.add(parentHelix.group);
    root.add(daughters.group);
    root.add(ssb.group);
    root.add(helicasePivot);
    root.add(leadPol.group);
    root.add(lagPol.group);
    root.add(stream.mesh);

    let phaseAngle = 0;
    let lastTick = 0;
    let animClock = 0;

    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onCatalyticStep?: () => void) {
        animClock += dtSec;
        const drive = Math.max(0, Math.min(1.6, (params.deltaPh - 0.12) / 1.55));
        const rpm = params.manualPhase !== null ? 0 : Math.round(drive * 5200);
        const bpPerSec = params.manualPhase !== null ? 0 : Math.round(drive * 1000);

        if (params.manualPhase !== null) {
          phaseAngle = params.manualPhase * TWO_PI;
        } else if (drive > 0.001 && dtSec > 0) {
          phaseAngle = (phaseAngle + dtSec * drive * 2.4) % (TWO_PI * 1000);
          const bucket = Math.floor(phaseAngle / (TWO_PI / 3));
          if (bucket > lastTick) {
            lastTick = bucket;
            onCatalyticStep?.();
          }
        }

        const normPhase = (((phaseAngle % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        helicasePivot.rotation.x = phaseAngle;
        parentHelix.group.rotation.x = phaseAngle * 0.45;
        parentHelix.group.position.x = Math.sin(phaseAngle * 0.8) * 0.12;

        const helMorph = 0.5 + 0.5 * Math.sin(phaseAngle * 3.0);
        const leadMorph = 0.5 + 0.5 * Math.sin(phaseAngle * 2.0);
        const lagMorph = 0.5 + 0.5 * Math.cos(phaseAngle * 2.0 + 1.1);
        helicase.setMorph(helMorph);
        leadPol.setMorph(leadMorph);
        lagPol.setMorph(lagMorph);

        for (let c = 0; c < DNTP_CLUSTERS; c++) {
          const isLead = c % 2 === 0;
          const f = (c / DNTP_CLUSTERS + normPhase) % 1;
          const targetX = isLead ? 1.85 : 2.05;
          const targetY = isLead ? 1.32 : -1.36;
          const startX = targetX + 2.4;
          const startY = targetY + (isLead ? 1.9 : -1.9) * (0.6 + 0.4 * Math.sin(c * 2.3));
          const x = startX + (targetX - startX) * f;
          const y = startY + (targetY - startY) * f;
          const z = Math.sin(f * Math.PI * 2 + c) * 0.85;
          const [c0, c1, c2] = DNTP_PALETTE[c % DNTP_PALETTE.length];
          stream.setCluster(
            c * ATOMS_PER_DNTP,
            x,
            y,
            z,
            [
              [0, 0, 0, 0.105, c0, 0.85],
              [0.11, 0.05, 0.04, 0.075, c1, 0.85],
              [-0.1, -0.05, 0.06, 0.075, c2, 0.9],
            ],
            animClock * 2.1 + c
          );
        }
        stream.commit();

        const states: BioSubunitState[] = [
          {
            id: 'helicase',
            label: 'DnaB',
            state: normPhase < 0.5 ? 'UNZIP • Step A' : 'UNZIP • Step B',
            accent: '#fbbf24',
          },
          {
            id: 'pol3_lead',
            label: 'Lead Pol III',
            state: leadMorph > 0.5 ? 'CLOSE • Pair dNTP' : 'ADVANCE • 3′→5′',
            accent: '#22d3ee',
          },
          {
            id: 'pol3_lag',
            label: 'Lag Pol III',
            state: lagMorph > 0.5 ? 'SYNTH • Okazaki' : 'RELOAD • Clamp',
            accent: '#a78bfa',
          },
        ];

        return {
          rpm,
          fluxPerSec: bpPerSec,
          fluxLabel: 'bp/s',
          rotorAngleDeg: Math.round(normPhase * 360),
          cyclePhase: normPhase,
          states,
        };
      },
    };
  },
};
