import * as THREE from 'three';
import type {
  OriginCraftEngine,
  BioKinematicsParams,
  BioMachineDefinition,
  BioSubunitState,
  KinematicAtom,
} from '../../../core/OriginCraftEngine';

const TWO_PI = Math.PI * 2;
const THIRD_TURN = TWO_PI / 3;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function pushAlphaHelix(
  out: KinematicAtom[],
  cx: number,
  cz: number,
  yStart: number,
  yEnd: number,
  helixRadius: number,
  turns: number,
  atomRadius: number,
  color: string | number,
  steps: number,
  phaseOffset = 0,
  cutaway = false,
  emissive = 0
) {
  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(1, steps - 1);
    const angle = t * turns * TWO_PI + phaseOffset;
    out.push({
      x: cx + Math.cos(angle) * helixRadius,
      y: yStart + (yEnd - yStart) * t,
      z: cz + Math.sin(angle) * helixRadius,
      r: atomRadius,
      color,
      cutaway,
      emissive,
      phase: pseudoRand(i + phaseOffset * 13.7),
    });
  }
}

/**
 * Dense emerald-mint phospholipid bilayer (~2,100 atoms) with warm amber acyl tails.
 * Front wedge (z > 0.25 && x > -0.6 && x < 2.2) is tagged cutaway so Cutaway slices into F0.
 */
function buildMembraneBilayerAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const innerR = 1.56;
  const outerR = 4.65;
  const yCenter = -1.85;
  const rings = 11;

  for (let rIdx = 0; rIdx < rings; rIdx++) {
    const frac = rIdx / (rings - 1);
    const radius = innerR + frac * (outerR - innerR);
    const count = Math.round(28 + frac * 42);
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * TWO_PI + (rIdx % 2) * 0.13;
      const jitterR = (pseudoRand(rIdx * 97 + i) - 0.5) * 0.12;
      const px = Math.cos(baseAngle) * (radius + jitterR);
      const pz = Math.sin(baseAngle) * (radius + jitterR);
      const isCutaway = pz > 0.15 && px > -0.35 && px < 3.6 && Math.abs(Math.atan2(pz, px) - 0.65) < 0.72;

      // Highlighted cardiolipin / polar phosphate headgroups (distinct gold-mint rim inside mitochondrial membrane)
      const isCardiolipin = (i + rIdx * 3) % 13 === 0;
      const pick = (i + rIdx) % 4;
      const topColor = isCardiolipin ? '#fde047' : pick === 0 ? '#6ee7b7' : pick === 1 ? '#34d399' : pick === 2 ? '#10b981' : '#2dd4bf';
      const botColor = isCardiolipin ? '#fbbf24' : pick === 0 ? '#34d399' : pick === 1 ? '#10b981' : pick === 2 ? '#059669' : '#14b8a6';

      atoms.push({
        x: px,
        y: yCenter + 0.60 + (pseudoRand(i * 3.1 + rIdx) - 0.5) * 0.06,
        z: pz,
        r: 0.12,
        color: topColor,
        cutaway: isCutaway,
        phase: pseudoRand(i * 11 + rIdx),
      });
      atoms.push({
        x: px,
        y: yCenter - 0.60 + (pseudoRand(i * 4.3 + rIdx) - 0.5) * 0.06,
        z: pz,
        r: 0.12,
        color: botColor,
        cutaway: isCutaway,
        phase: pseudoRand(i * 17 + rIdx),
      });

      // Warm amber-gold hydrophobic acyl tail forest inside bilayer core
      if (i % 2 === 0 || rIdx < 5) {
        atoms.push({
          x: px + (pseudoRand(i * 2.1 + rIdx) - 0.5) * 0.07,
          y: yCenter + 0.25,
          z: pz + (pseudoRand(i * 2.9 + rIdx) - 0.5) * 0.07,
          r: 0.088,
          color: (i + rIdx) % 2 === 0 ? '#d97706' : '#b45309',
          cutaway: isCutaway,
          phase: pseudoRand(i * 5 + rIdx),
        });
        atoms.push({
          x: px + (pseudoRand(i * 3.7 + rIdx) - 0.5) * 0.07,
          y: yCenter - 0.25,
          z: pz + (pseudoRand(i * 4.1 + rIdx) - 0.5) * 0.07,
          r: 0.088,
          color: (i + rIdx) % 2 === 0 ? '#b45309' : '#92400e',
          cutaway: isCutaway,
          phase: pseudoRand(i * 7 + rIdx),
        });
      }
    }
  }
  return atoms;
}

/**
 * Royal-indigo & turquoise F0 c10-ring rotor + 10 glowing Glu61 proton-carrier sites.
 */
function buildCRingAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const subunits = 10;
  for (let s = 0; s < subunits; s++) {
    const theta = (s / subunits) * TWO_PI;
    const innerX = Math.cos(theta) * 0.72;
    const innerZ = Math.sin(theta) * 0.72;
    const outerX = Math.cos(theta) * 1.14;
    const outerZ = Math.sin(theta) * 1.14;

    pushAlphaHelix(atoms, innerX, innerZ, -2.62, -1.02, 0.12, 4.0, 0.118, s % 2 === 0 ? '#6366f1' : '#3b82f6', 32, theta);
    pushAlphaHelix(atoms, outerX, outerZ, -2.62, -1.02, 0.125, 4.0, 0.12, s % 2 === 0 ? '#22d3ee' : '#0ea5e9', 32, theta + 1.1);

    // Highlighted Glutamate-61 proton-binding pocket on outer rim
    atoms.push({
      x: Math.cos(theta) * 1.28,
      y: -1.85,
      z: Math.sin(theta) * 1.28,
      r: 0.118,
      color: '#fde047',
      emissive: 0.55,
      phase: s / subunits,
    });
    // Bottom cytoplasmic loop cap + inter-subunit salt-bridge collar
    atoms.push({
      x: Math.cos(theta) * 0.93,
      y: -2.66,
      z: Math.sin(theta) * 0.93,
      r: 0.125,
      color: '#38bdf8',
      phase: (s + 0.5) / subunits,
    });
    atoms.push({
      x: Math.cos(theta + 0.16) * 0.92,
      y: -1.02,
      z: Math.sin(theta + 0.16) * 0.92,
      r: 0.115,
      color: '#818cf8',
      phase: s / subunits,
    });
  }
  return atoms;
}

/**
 * Asymmetric magenta/violet eccentric gamma/epsilon cam shaft coupling F0 to F1 crown.
 */
function buildGammaAxleAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  for (let i = 0; i < 145; i++) {
    const t = i / 144;
    const y = -1.18 + t * 3.75;
    const camBulge = t > 0.42 ? Math.sin(((t - 0.42) / 0.58) * Math.PI) * 0.37 : 0.08;
    const twist = t * TWO_PI * 1.7;
    const cx = Math.cos(twist) * camBulge;
    const cz = Math.sin(twist) * camBulge;

    atoms.push({
      x: cx + Math.cos(twist * 2.6) * 0.17,
      y,
      z: cz + Math.sin(twist * 2.6) * 0.17,
      r: 0.15,
      color: t > 0.42 ? '#e879f9' : '#c084fc',
      emissive: t > 0.5 ? 0.30 : 0.10,
      phase: pseudoRand(i * 4.7),
    });
    atoms.push({
      x: cx - Math.cos(twist * 2.6) * 0.17,
      y,
      z: cz - Math.sin(twist * 2.6) * 0.17,
      r: 0.14,
      color: '#a855f7',
      phase: pseudoRand(i * 6.3),
    });
  }
  // Epsilon footplate coupling base
  for (let i = 0; i < 88; i++) {
    const a = (i / 88) * TWO_PI * 3.5;
    const rad = 0.22 + (i / 88) * 0.56;
    atoms.push({
      x: Math.cos(a) * rad,
      y: -1.04 + Math.sin(a * 0.5) * 0.19,
      z: Math.sin(a) * rad,
      r: 0.13,
      color: i % 3 === 0 ? '#f0abfc' : '#d946ef',
      emissive: i % 5 === 0 ? 0.2 : 0,
      phase: pseudoRand(i * 9.1),
    });
  }
  return atoms;
}

/**
 * ClockworkBio sculpted F1 crown lobe:
 *  - beta (catalytic): vibrant coral-crimson (#f43f5e / #fb7185 / #e11d48) + glowing amber Walker-A cleft + Open<->Tight jaw morph
 *  - alpha (structural): sky/cerulean-blue (#38bdf8 / #0284c7 / #0ea5e9)
 */
function buildF1LobeAtoms(
  angleRad: number,
  isBeta: boolean,
  cutaway: boolean
): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const baseR = isBeta ? 1.22 : 1.14;
  const dirX = Math.cos(angleRad);
  const dirZ = Math.sin(angleRad);
  const tanX = -dirZ;
  const tanZ = dirX;
  const centerX = dirX * baseR;
  const centerZ = dirZ * baseR;

  const layers = isBeta ? 14 : 13;
  for (let ly = 0; ly < layers; ly++) {
    const v = ly / (layers - 1);
    const y = 0.50 + v * 2.22;
    const profile = Math.sin(v * Math.PI * 0.92 + 0.14);
    const rx = (isBeta ? 0.58 : 0.50) * profile + 0.19;
    const ringCount = Math.round(18 + profile * 26);

    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * TWO_PI + ly * 0.39;
      // Sculpted alpha-helix surface ridges for dramatic cavity AO
      const ridge = 1.0 + 0.13 * Math.sin(a * 4.0 + v * 7.2);
      const localR = rx * ridge * (0.76 + 0.24 * pseudoRand(ly * 73 + i));
      const offR = Math.cos(a) * localR;
      const offT = Math.sin(a) * localR * 0.92;

      const xOpen = centerX + dirX * offR + tanX * offT;
      const zOpen = centerZ + dirZ * offR + tanZ * offT;
      const yOpen = y + (pseudoRand(ly * 19 + i) - 0.5) * 0.08;

      let bx = xOpen;
      let by = yOpen;
      let bz = zOpen;
      if (isBeta) {
        const jawWeight = Math.max(0, 1.0 - v * 1.42);
        const clampDist = -0.38 * jawWeight;
        bx = xOpen + dirX * clampDist;
        bz = zOpen + dirZ * clampDist;
        by = yOpen + 0.16 * jawWeight;
      }

      const isActivePocket = isBeta && v > 0.20 && v < 0.56 && Math.cos(a) < -0.22;
      const stripe = (ly + (i % 2)) % 3;
      const baseColor = isBeta
        ? isActivePocket
          ? '#fbbf24'
          : stripe === 0
          ? '#f43f5e'
          : stripe === 1
          ? '#fb7185'
          : '#e11d48'
        : stripe === 0
        ? '#38bdf8'
        : stripe === 1
        ? '#0284c7'
        : '#0ea5e9';

      atoms.push({
        x: xOpen,
        y: yOpen,
        z: zOpen,
        bx,
        by,
        bz,
        r: isBeta ? 0.136 : 0.130,
        color: baseColor,
        emissive: isActivePocket ? 0.36 : 0,
        cutaway,
        phase: pseudoRand(ly * 41 + i + angleRad),
      });
    }
  }
  // N-terminal beta-barrel crown collar cap connecting the hexamer top
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TWO_PI;
    const rad = isBeta ? 0.42 : 0.36;
    const cx = centerX + dirX * Math.cos(a) * rad + tanX * Math.sin(a) * rad;
    const cz = centerZ + dirZ * Math.cos(a) * rad + tanZ * Math.sin(a) * rad;
    atoms.push({
      x: cx,
      y: 2.74,
      z: cz,
      bx: cx,
      by: 2.74,
      bz: cz,
      r: 0.118,
      color: isBeta ? '#fda4af' : '#7dd3fc',
      cutaway,
      phase: i / 24,
    });
  }
  return atoms;
}

/**
 * Deep amber/orange a-subunit proton half-channel + twin coiled-coil b2 stalk + OSCP/delta cap.
 */
function buildStatorStalkAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const ax = -1.62;
  for (let h = 0; h < 5; h++) {
    const offZ = (h - 2) * 0.25;
    const offX = (h % 2 === 0 ? -0.16 : 0.16) + ax;
    pushAlphaHelix(atoms, offX, offZ, -2.68, -0.96, 0.125, 4.2, 0.132, h % 2 === 0 ? '#f97316' : '#ea580c', 28, h * 0.85);
  }
  // Twin peripheral b2 coiled-coil helices rising from F0 to OSCP crown
  pushAlphaHelix(atoms, -1.88, -0.19, -1.02, 2.66, 0.135, 5.0, 0.128, '#fb923c', 72, 0.0);
  pushAlphaHelix(atoms, -1.88, 0.19, -1.02, 2.66, 0.135, 5.0, 0.128, '#f59e0b', 72, Math.PI);

  // Sculpted OSCP / delta crown clamp arch bridging top of F1 hexamer
  for (let i = 0; i < 120; i++) {
    const t = i / 119;
    const x = -1.88 + t * 2.24;
    const y = 2.68 + Math.sin(t * Math.PI) * 0.44;
    const z = Math.sin(t * TWO_PI * 3.0) * 0.28;
    atoms.push({
      x,
      y,
      z,
      r: 0.142,
      color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#f59e0b' : '#fb923c',
      emissive: i % 4 === 0 ? 0.16 : 0,
      phase: pseudoRand(i * 15.1),
    });
  }
  return atoms;
}

const PROTON_COUNT = 20;
const NUCLEOTIDE_CLUSTER_COUNT = 6; // 3 beta clefts * 2 states / clusters
const ATOMS_PER_CLUSTER = 4; // Real 4-sphere ADP+Pi / ATP clusters
const STREAM_MAX = PROTON_COUNT + NUCLEOTIDE_CLUSTER_COUNT * ATOMS_PER_CLUSTER;

const ATP_CLUSTER: ReadonlyArray<[number, number, number, number, number, number]> = [
  [0.0, 0.0, 0.0, 0.125, 0xfde047, 1.0],
  [0.14, 0.07, 0.05, 0.088, 0xf59e0b, 0.95],
  [-0.12, 0.05, -0.07, 0.084, 0xfef08a, 1.0],
  [0.04, -0.11, 0.1, 0.082, 0x34d399, 0.95],
];

const ADP_CLUSTER: ReadonlyArray<[number, number, number, number, number, number]> = [
  [0.0, 0.0, 0.0, 0.118, 0x38bdf8, 0.72],
  [0.14, -0.05, 0.06, 0.084, 0x0ea5e9, 0.65],
  [-0.13, 0.06, -0.06, 0.078, 0xf97316, 0.85],
  [0.24, 0.11, -0.05, 0.075, 0xfb923c, 0.9],
];

const TIGHT_CLUSTER: ReadonlyArray<[number, number, number, number, number, number]> = [
  [0.0, 0.0, 0.0, 0.13, 0xf59e0b, 1.05],
  [0.09, 0.06, 0.04, 0.088, 0xfde047, 1.0],
  [-0.09, 0.03, -0.05, 0.082, 0xfbbf24, 0.95],
  [0.02, -0.08, 0.07, 0.078, 0xfef08a, 1.0],
];

export const ATP_SYNTHASE_MACHINE: BioMachineDefinition = {
  id: 'atp_synthase',
  name: 'F₀F₁ ATP Synthase',
  subtitle: 'Mitochondrial Rotary Nanomotor • Boyer Binding-Change Cycle',
  description:
    'A proton-motive rotary engine (~7,800 RPM) embedded in the inner mitochondrial membrane. Streaming H⁺ ions spin the c₁₀-ring and eccentric γ-axle, driving 3 coral β-subunits through Open → Loose → Tight conformations to phosphorylate ADP + Pi → ATP.',
  backdropGradient:
    'radial-gradient(circle at 50% 42%, rgba(244,63,94,0.16), rgba(16,185,129,0.14) 36%, rgba(4,16,28,1) 76%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.45, 0.65, 8.9], target: [0, 0.15, 0] },
    { id: 'crown', label: 'F₁ Crown', position: [0.0, 4.9, 5.1], target: [0, 1.65, 0] },
    { id: 'rotor', label: 'F₀ Rotor', position: [2.2, -1.6, 5.5], target: [-0.2, -1.8, 0] },
    { id: 'cleft', label: 'Active Cleft', position: [2.4, 1.45, 2.7], target: [0.4, 1.35, 0.2] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.name = 'machine_atp_synthase';

    // 0. Crowded mitochondrial matrix bokeh backdrop (1 draw call)
    root.add(
      engine.createCrowdedBackdrop('atp_matrix', {
        count: 340,
        palette: ['#10b981', '#0ea5e9', '#14b8a6', '#f43f5e', '#f59e0b'],
        opacity: 0.34,
        seed: 101,
      })
    );

    // 1. Living emerald-mint phospholipid bilayer membrane
    const membrane = engine.createAtomDomain('membrane_bilayer', buildMembraneBilayerAtoms(), {
      waveAmp: 0.058,
      thermalScale: 0.72,
      aoProbeRadius: 0.50,
      hoverInfo: {
        name: 'Inner Mitochondrial Bilayer',
        category: 'Membrane',
        role: 'Impermeable cardiolipin-rich lipid carpet sustaining the H⁺ electrochemical gradient.',
        accent: '#10b981',
      },
    });
    root.add(membrane.group);

    // 2. Stationary amber/orange stator (a-channel + b2 stalk + OSCP cap)
    const stator = engine.createAtomDomain('stator_stalk', buildStatorStalkAtoms(), {
      thermalScale: 0.88,
      aoProbeRadius: 0.44,
      hoverInfo: {
        name: 'a-Channel & b₂/OSCP Stator',
        category: 'Stator',
        role: 'Guides H⁺ protons onto the c₁₀-ring and anchors the stationary F₁ crown against torque.',
        accent: '#f97316',
      },
    });
    root.add(stator.group);

    // 3. Rotating royal-indigo F0 c10-ring + eccentric magenta gamma/epsilon cam shaft
    const rotorPivot = new THREE.Group();
    rotorPivot.name = 'atp_synthase_rotor_pivot';
    const cRing = engine.createAtomDomain('f0_c_ring', buildCRingAtoms(), {
      thermalScale: 0.96,
      aoProbeRadius: 0.38,
      hoverInfo: {
        name: 'F₀ c₁₀-Ring Proton Turbine',
        category: 'Rotor',
        role: '10 twin-helix hairpins with Glu61 pockets driven to spin by streaming H⁺ protons.',
        accent: '#22d3ee',
      },
    });
    const gammaAxle = engine.createAtomDomain('gamma_axle', buildGammaAxleAtoms(), {
      thermalScale: 0.96,
      aoProbeRadius: 0.38,
      hoverInfo: {
        name: 'Asymmetric γ/ε Cam Axle',
        category: 'Shaft',
        role: 'Eccentric rotary camshaft pushing the three β-subunits through Open → Loose → Tight.',
        accent: '#e879f9',
      },
    });
    rotorPivot.add(cRing.group);
    rotorPivot.add(gammaAxle.group);
    root.add(rotorPivot);

    // 4. F1 Hexamer: 3 coral-crimson beta subunits + 3 cerulean alpha subunits
    const betaAngles = [0.0, THIRD_TURN, THIRD_TURN * 2];
    const betaDomains = betaAngles.map((angle, idx) => {
      const dom = engine.createAtomDomain(`beta_${idx}`, buildF1LobeAtoms(angle, true, idx === 0), {
        thermalScale: 1.02,
        aoProbeRadius: 0.44,
        hoverInfo: {
          name: `Catalytic β${idx + 1} Subunit (Boyer Jaw)`,
          category: 'Active Site',
          role: 'Clamps ADP + Pᵢ together inside the golden Walker-A cleft to synthesize ATP.',
          accent: '#f43f5e',
        },
      });
      root.add(dom.group);
      return dom;
    });

    const alphaAngles = [THIRD_TURN * 0.5, THIRD_TURN * 1.5, THIRD_TURN * 2.5];
    alphaAngles.forEach((angle, idx) => {
      const dom = engine.createAtomDomain(`alpha_${idx}`, buildF1LobeAtoms(angle, false, idx === 0), {
        thermalScale: 0.85,
        aoProbeRadius: 0.44,
        hoverInfo: {
          name: `Structural α${idx + 1} Subunit`,
          category: 'F₁ Crown',
          role: 'Non-catalytic scaffold subunit stabilizing the α₃β₃ hexameric ring and binding regulatory ATP.',
          accent: '#38bdf8',
        },
      });
      root.add(dom.group);
    });

    // 5. Multi-atom zero-allocation H+ proton & ADP/Pi/ATP cluster stream
    const stream = engine.createSubstrateStream('substrates', STREAM_MAX);
    root.add(stream.mesh);

    let rotorAngle = 0;
    let lastStepBucket = 0;
    let animClock = 0;

    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onCatalyticStep?: () => void) {
        animClock += dtSec;

        // Genuine ΔpH coupling: stalls below threshold, accelerates up to ~7,800 RPM
        const effectiveDrive = Math.max(0, Math.min(1.6, (params.deltaPh - 0.15) / 1.65));
        const rpm = params.manualPhase !== null ? 0 : Math.round(effectiveDrive * 7800);
        const atpPerSec = Number(((rpm / 60) * 3).toFixed(1));

        if (params.manualPhase !== null) {
          rotorAngle = params.manualPhase * TWO_PI;
        } else if (effectiveDrive > 0.001 && dtSec > 0) {
          const ratchetMod = 0.78 + 0.36 * Math.pow(Math.sin(rotorAngle * 1.5), 2);
          const angularVel = effectiveDrive * 2.75 * ratchetMod;
          rotorAngle = (rotorAngle + angularVel * dtSec) % (TWO_PI * 1000);

          const stepBucket = Math.floor(rotorAngle / THIRD_TURN);
          if (stepBucket > lastStepBucket) {
            lastStepBucket = stepBucket;
            onCatalyticStep?.();
          }
        }

        const normPhase = (((rotorAngle % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        rotorPivot.rotation.y = rotorAngle;

        const states: BioSubunitState[] = [];
        for (let i = 0; i < 3; i++) {
          const localPhase = (normPhase + i / 3) % 1;
          let morph = 0;
          let stateLabel = 'OPEN';
          let accent = '#34d399';
          if (localPhase < 0.333) {
            morph = (localPhase / 0.333) * 0.25;
            stateLabel = 'OPEN • Release ATP';
            accent = '#34d399';
          } else if (localPhase < 0.666) {
            morph = 0.25 + ((localPhase - 0.333) / 0.333) * 0.55;
            stateLabel = 'LOOSE • Bind ADP+Pi';
            accent = '#38bdf8';
          } else {
            morph = 0.8 + ((localPhase - 0.666) / 0.334) * 0.2;
            stateLabel = 'TIGHT • Synthesize';
            accent = '#fbbf24';
          }
          betaDomains[i].setMorph(morph);
          states.push({
            id: `beta_${i + 1}`,
            label: `β${i + 1}`,
            state: stateLabel,
            accent,
          });

          // Primary docking nucleotide cluster + ambient cytosolic twin cluster
          const bAngle = betaAngles[i];
          const px = Math.cos(bAngle);
          const pz = Math.sin(bAngle);
          const clusterBaseA = PROTON_COUNT + i * 2 * ATOMS_PER_CLUSTER;
          const clusterBaseB = clusterBaseA + ATOMS_PER_CLUSTER;

          if (localPhase < 0.333) {
            const eject = localPhase / 0.333;
            const rad = 1.2 + eject * 1.15;
            const y = 1.28 + eject * 1.65;
            stream.setCluster(clusterBaseA, px * rad, y, pz * rad, ATP_CLUSTER, animClock * 2.2 + i);
            stream.setCluster(
              clusterBaseB,
              px * (rad + 0.85),
              y - 0.45,
              pz * (rad + 0.85) + Math.sin(animClock + i) * 0.35,
              ADP_CLUSTER,
              -animClock * 1.4
            );
          } else if (localPhase < 0.666) {
            const enter = (localPhase - 0.333) / 0.333;
            const rad = 2.25 - enter * 1.18;
            const y = 0.92 + enter * 0.36;
            stream.setCluster(clusterBaseA, px * rad, y, pz * rad, ADP_CLUSTER, animClock * 1.6 + i);
            stream.setCluster(
              clusterBaseB,
              px * (2.55 - enter * 0.2),
              2.6 + Math.sin(animClock * 1.3 + i) * 0.25,
              pz * (2.55 - enter * 0.2),
              ATP_CLUSTER,
              animClock * 1.1
            );
          } else {
            const rad = 0.98;
            stream.setCluster(clusterBaseA, px * rad, 1.28, pz * rad, TIGHT_CLUSTER, animClock * 3.8 + i);
            stream.setCluster(
              clusterBaseB,
              px * 2.35,
              1.65 + Math.cos(animClock * 1.5 + i) * 0.4,
              pz * 2.35,
              ADP_CLUSTER,
              -animClock * 1.2
            );
          }
        }

        // 20 streaming H+ protons flowing through the a-subunit half-channel around c10-ring
        for (let p = 0; p < PROTON_COUNT; p++) {
          const pPhase = (p / PROTON_COUNT + normPhase * 0.95) % 1;
          if (pPhase < 0.18) {
            const f = pPhase / 0.18;
            stream.setParticle(p, -1.66 + f * 0.36, -3.65 + f * 1.72, Math.sin(p * 1.7) * 0.20, 0.082, 0x22d3ee, 1.0);
          } else if (pPhase < 0.82) {
            const f = (pPhase - 0.18) / 0.64;
            const theta = Math.PI + f * Math.PI * 1.72;
            stream.setParticle(p, Math.cos(theta) * 1.36, -1.85, Math.sin(theta) * 1.36, 0.085, 0x67e8f9, 0.95);
          } else {
            const f = (pPhase - 0.82) / 0.18;
            stream.setParticle(p, -1.36 - f * 0.52, -1.82 + f * 2.02, Math.cos(p * 2.1) * 0.28, 0.082, 0x34d399, 0.95);
          }
        }

        stream.commit();

        return {
          rpm,
          fluxPerSec: atpPerSec,
          fluxLabel: 'ATP/s',
          rotorAngleDeg: Math.round(normPhase * 360),
          cyclePhase: normPhase,
          states,
        };
      },
    };
  },
};
