import * as THREE from 'three';
import type {
  BioKinematicsEngine,
  BioKinematicsParams,
  BioMachineDefinition,
  BioSubunitState,
  KinematicAtom,
} from '../BioKinematicsEngine';

const TWO_PI = Math.PI * 2;
const THIRD_TURN = TWO_PI / 3;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates a helical α-helix atom ribbon segment between two points/radii.
 */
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
 * Builds a dense annular phospholipid bilayer surrounding the F0 rotor.
 */
function buildMembraneBilayerAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const innerR = 1.62;
  const outerR = 4.35;
  const yCenter = -1.85;
  const rings = 9;

  for (let rIdx = 0; rIdx < rings; rIdx++) {
    const frac = rIdx / (rings - 1);
    const radius = innerR + frac * (outerR - innerR);
    const count = Math.round(24 + frac * 34);
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * TWO_PI + (rIdx % 2) * 0.14;
      const jitterR = (pseudoRand(rIdx * 97 + i) - 0.5) * 0.14;
      const px = Math.cos(baseAngle) * (radius + jitterR);
      const pz = Math.sin(baseAngle) * (radius + jitterR);

      // Upper & lower polar phosphate headgroups
      const topColor = (i + rIdx) % 3 === 0 ? '#f59e0b' : '#38bdf8';
      const botColor = (i + rIdx) % 3 === 0 ? '#fbbf24' : '#0ea5e9';
      atoms.push({
        x: px,
        y: yCenter + 0.58 + (pseudoRand(i * 3.1 + rIdx) - 0.5) * 0.06,
        z: pz,
        r: 0.115,
        color: topColor,
        phase: pseudoRand(i * 11 + rIdx),
      });
      atoms.push({
        x: px,
        y: yCenter - 0.58 + (pseudoRand(i * 4.3 + rIdx) - 0.5) * 0.06,
        z: pz,
        r: 0.115,
        color: botColor,
        phase: pseudoRand(i * 17 + rIdx),
      });

      // Sparse hydrophobic acyl tails inside the core for depth
      if (i % 2 === 0) {
        atoms.push({
          x: px,
          y: yCenter + 0.24,
          z: pz,
          r: 0.088,
          color: '#334155',
          phase: pseudoRand(i * 5 + rIdx),
        });
        atoms.push({
          x: px,
          y: yCenter - 0.24,
          z: pz,
          r: 0.088,
          color: '#1e293b',
          phase: pseudoRand(i * 7 + rIdx),
        });
      }
    }
  }
  return atoms;
}

/**
 * Builds the F0 c10-ring rotor (10 twin alpha-helix hairpins + Glu61 proton sites).
 */
function buildCRingAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const subunits = 10;
  for (let s = 0; s < subunits; s++) {
    const theta = (s / subunits) * TWO_PI;
    const innerX = Math.cos(theta) * 0.72;
    const innerZ = Math.sin(theta) * 0.72;
    const outerX = Math.cos(theta) * 1.12;
    const outerZ = Math.sin(theta) * 1.12;

    pushAlphaHelix(atoms, innerX, innerZ, -2.55, -1.05, 0.11, 3.6, 0.115, '#14b8a6', 24, theta);
    pushAlphaHelix(atoms, outerX, outerZ, -2.55, -1.05, 0.11, 3.6, 0.115, s % 2 === 0 ? '#0d9488' : '#2dd4bf', 24, theta + 1.1);

    // Highlighted Glutamate-61 proton-binding pocket on outer rim
    atoms.push({
      x: Math.cos(theta) * 1.24,
      y: -1.85,
      z: Math.sin(theta) * 1.24,
      r: 0.11,
      color: '#fde047',
      emissive: 0.35,
      phase: s / subunits,
    });
  }
  return atoms;
}

/**
 * Builds the asymmetric central gamma/epsilon cam shaft connecting F0 to F1.
 */
function buildGammaAxleAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // Main eccentric coiled-coil rising from c-ring (-1.15) through F1 cavity (+2.45)
  for (let i = 0; i < 110; i++) {
    const t = i / 109;
    const y = -1.15 + t * 3.65;
    // Noticeable eccentric cam bulge inside F1 catalytic crown (y = 0.8..2.2)
    const camBulge = t > 0.45 ? Math.sin(((t - 0.45) / 0.55) * Math.PI) * 0.34 : 0.08;
    const twist = t * TWO_PI * 1.6;
    const cx = Math.cos(twist) * camBulge;
    const cz = Math.sin(twist) * camBulge;

    atoms.push({
      x: cx + Math.cos(twist * 2.5) * 0.16,
      y,
      z: cz + Math.sin(twist * 2.5) * 0.16,
      r: 0.145,
      color: t > 0.45 ? '#e879f9' : '#c084fc',
      emissive: t > 0.5 ? 0.25 : 0.08,
      phase: pseudoRand(i * 4.7),
    });
    atoms.push({
      x: cx - Math.cos(twist * 2.5) * 0.16,
      y,
      z: cz - Math.sin(twist * 2.5) * 0.16,
      r: 0.135,
      color: '#a855f7',
      phase: pseudoRand(i * 6.3),
    });
  }
  // Epsilon footplate coupling base
  for (let i = 0; i < 65; i++) {
    const a = (i / 65) * TWO_PI * 3;
    const rad = 0.22 + (i / 65) * 0.52;
    atoms.push({
      x: Math.cos(a) * rad,
      y: -1.02 + Math.sin(a * 0.5) * 0.18,
      z: Math.sin(a) * rad,
      r: 0.125,
      color: '#d946ef',
      phase: pseudoRand(i * 9.1),
    });
  }
  return atoms;
}

/**
 * Builds one catalytic beta or structural alpha F1 subunit lobe with optional Open<->Tight morph pose.
 */
function buildF1LobeAtoms(
  angleRad: number,
  isBeta: boolean,
  cutaway: boolean
): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  const baseR = isBeta ? 1.18 : 1.12;
  const dirX = Math.cos(angleRad);
  const dirZ = Math.sin(angleRad);
  const tanX = -dirZ;
  const tanZ = dirX;
  const centerX = dirX * baseR;
  const centerZ = dirZ * baseR;

  const layers = isBeta ? 11 : 10;
  for (let ly = 0; ly < layers; ly++) {
    const v = ly / (layers - 1); // 0 = bottom jaw, 1 = crown cap
    const y = 0.58 + v * 2.08;
    const profile = Math.sin(v * Math.PI * 0.92 + 0.15);
    const rx = (isBeta ? 0.56 : 0.48) * profile + 0.18;
    const ringCount = Math.round(14 + profile * 20);

    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * TWO_PI + ly * 0.37;
      const localR = rx * (0.72 + 0.28 * pseudoRand(ly * 73 + i));
      const offR = Math.cos(a) * localR;
      const offT = Math.sin(a) * localR * 0.9;

      const xOpen = centerX + dirX * offR + tanX * offT;
      const zOpen = centerZ + dirZ * offR + tanZ * offT;
      const yOpen = y + (pseudoRand(ly * 19 + i) - 0.5) * 0.08;

      // Conformational jaw clamping for catalytic beta subunits (Open -> Tight)
      let bx = xOpen;
      let by = yOpen;
      let bz = zOpen;
      if (isBeta) {
        const jawWeight = Math.max(0, 1.0 - v * 1.45); // Bottom catalytic domain moves most
        const clampDist = -0.34 * jawWeight;
        bx = xOpen + dirX * clampDist;
        bz = zOpen + dirZ * clampDist;
        by = yOpen + 0.14 * jawWeight;
      }

      const isActivePocket = isBeta && v > 0.22 && v < 0.58 && Math.cos(a) < -0.25;
      const baseColor = isBeta
        ? isActivePocket
          ? '#fb923c'
          : ly % 2 === 0
          ? '#0ea5e9'
          : '#38bdf8'
        : ly % 2 === 0
        ? '#1d4ed8'
        : '#3b82f6';

      atoms.push({
        x: xOpen,
        y: yOpen,
        z: zOpen,
        bx,
        by,
        bz,
        r: isBeta ? 0.138 : 0.132,
        color: baseColor,
        emissive: isActivePocket ? 0.22 : 0,
        cutaway,
        phase: pseudoRand(ly * 41 + i + angleRad),
      });
    }
  }
  return atoms;
}

/**
 * Builds the a-subunit proton half-channel + peripheral b2/delta stator stalk.
 */
function buildStatorStalkAtoms(): KinematicAtom[] {
  const atoms: KinematicAtom[] = [];
  // a-subunit transmembrane half-channel sitting beside the c10-ring
  const ax = -1.58;
  for (let h = 0; h < 4; h++) {
    const offZ = (h - 1.5) * 0.28;
    const offX = (h % 2 === 0 ? -0.14 : 0.14) + ax;
    pushAlphaHelix(atoms, offX, offZ, -2.62, -1.02, 0.12, 3.8, 0.13, '#f97316', 24, h * 0.9);
  }
  // Twin rising peripheral b-stalk coiled helices connecting F0 membrane to delta crown
  pushAlphaHelix(atoms, -1.82, -0.18, -1.05, 2.55, 0.13, 4.5, 0.125, '#fb923c', 56, 0.0);
  pushAlphaHelix(atoms, -1.82, 0.18, -1.05, 2.55, 0.13, 4.5, 0.125, '#f59e0b', 56, Math.PI);

  // Delta / OSCP crown clamp arch bridging top of F1 hexamer
  for (let i = 0; i < 95; i++) {
    const t = i / 94;
    const x = -1.82 + t * 2.15;
    const y = 2.58 + Math.sin(t * Math.PI) * 0.42;
    const z = Math.sin(t * TWO_PI * 2.5) * 0.24;
    atoms.push({
      x,
      y,
      z,
      r: 0.14,
      color: i % 3 === 0 ? '#fde047' : '#f59e0b',
      emissive: 0.12,
      phase: pseudoRand(i * 15.1),
    });
  }
  return atoms;
}

const PROTON_COUNT = 18;
const NUCLEOTIDE_COUNT = 6; // 3 beta pockets * (1 ADP/ATP core + 1 Pi/gamma-phosphate orb)

export const ATP_SYNTHASE_MACHINE: BioMachineDefinition = {
  id: 'atp_synthase',
  name: 'F₀F₁ ATP Synthase',
  subtitle: 'Mitochondrial Rotary Nanomotor • Boyer Binding-Change Cycle',
  description:
    'A proton-motive rotary engine (~6,800 RPM) embedded in the inner mitochondrial membrane. Streaming H⁺ ions spin the c₁₀-ring and eccentric γ-axle, driving 3 catalytic β-subunits through Open → Loose → Tight conformations to phosphorylate ADP + Pi → ATP.',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.6, 8.8], target: [0, 0.15, 0] },
    { id: 'crown', label: 'F₁ Crown', position: [0.0, 4.8, 5.2], target: [0, 1.65, 0] },
    { id: 'rotor', label: 'F₀ Rotor', position: [2.2, -1.6, 5.6], target: [-0.2, -1.8, 0] },
    { id: 'cleft', label: 'Active Cleft', position: [2.4, 1.45, 2.7], target: [0.4, 1.35, 0.2] },
  ],
  build(engine: BioKinematicsEngine) {
    const root = new THREE.Group();
    root.name = 'machine_atp_synthase';

    // 1. Living phospholipid bilayer membrane
    const membrane = engine.createAtomDomain('membrane_bilayer', buildMembraneBilayerAtoms(), {
      waveAmp: 0.055,
      thermalScale: 0.7,
      aoProbeRadius: 0.5,
    });
    root.add(membrane.group);

    // 2. Stationary stator (a-subunit proton channel + b2-stalk + delta crown)
    const stator = engine.createAtomDomain('stator_stalk', buildStatorStalkAtoms(), {
      thermalScale: 0.9,
      aoProbeRadius: 0.45,
    });
    root.add(stator.group);

    // 3. Rotating F0 c10-ring + eccentric gamma/epsilon cam shaft
    const rotorPivot = new THREE.Group();
    rotorPivot.name = 'atp_synthase_rotor_pivot';
    const cRing = engine.createAtomDomain('f0_c_ring', buildCRingAtoms(), {
      thermalScale: 1.0,
      aoProbeRadius: 0.36,
    });
    const gammaAxle = engine.createAtomDomain('gamma_axle', buildGammaAxleAtoms(), {
      thermalScale: 1.0,
      aoProbeRadius: 0.36,
    });
    rotorPivot.add(cRing.group);
    rotorPivot.add(gammaAxle.group);
    root.add(rotorPivot);

    // 4. F1 Hexamer: 3 conformational catalytic beta subunits + 3 structural alpha subunits
    const betaAngles = [0.0, THIRD_TURN, THIRD_TURN * 2];
    const betaDomains = betaAngles.map((angle, idx) => {
      // Tag front-facing beta_0 (angle = 0) with cutaway so Cutaway reveals gamma cam
      const dom = engine.createAtomDomain(`beta_${idx}`, buildF1LobeAtoms(angle, true, idx === 0), {
        thermalScale: 1.05,
        aoProbeRadius: 0.42,
      });
      root.add(dom.group);
      return dom;
    });

    const alphaAngles = [THIRD_TURN * 0.5, THIRD_TURN * 1.5, THIRD_TURN * 2.5];
    alphaAngles.forEach((angle, idx) => {
      // Tag front-right alpha_0 with cutaway for a clean 120° wedge view
      const dom = engine.createAtomDomain(`alpha_${idx}`, buildF1LobeAtoms(angle, false, idx === 0), {
        thermalScale: 0.85,
        aoProbeRadius: 0.42,
      });
      root.add(dom.group);
    });

    // 5. Zero-allocation dynamic H+ proton & ADP/Pi/ATP substrate stream
    const stream = engine.createSubstrateStream('substrates', PROTON_COUNT + NUCLEOTIDE_COUNT);
    root.add(stream.mesh);

    let rotorAngle = 0;
    let lastStepBucket = 0;
    let animClock = 0;

    return {
      root,
      update(dtSec: number, params: BioKinematicsParams, onCatalyticStep?: () => void) {
        animClock += dtSec;

        // Genuine ΔpH coupling: stalls below threshold, accelerates up to ~6,800 RPM
        const effectiveDrive = Math.max(0, Math.min(1.6, (params.deltaPh - 0.15) / 1.65));
        const rpm = params.manualPhase !== null ? 0 : Math.round(effectiveDrive * 6800);
        const atpPerSec = Number(((rpm / 60) * 3).toFixed(1));

        if (params.manualPhase !== null) {
          rotorAngle = params.manualPhase * TWO_PI;
        } else if (effectiveDrive > 0.001 && dtSec > 0) {
          // Subtle 3x120° catalytic ratchet hesitation gives authentic mechanical feel
          const ratchetMod = 0.78 + 0.36 * Math.pow(Math.sin(rotorAngle * 1.5), 2);
          const angularVel = effectiveDrive * 2.65 * ratchetMod;
          rotorAngle = (rotorAngle + angularVel * dtSec) % (TWO_PI * 1000);

          const stepBucket = Math.floor(rotorAngle / THIRD_TURN);
          if (stepBucket > lastStepBucket) {
            lastStepBucket = stepBucket;
            onCatalyticStep?.();
          }
        }

        const normPhase = ((rotorAngle % TWO_PI) + TWO_PI) % TWO_PI / TWO_PI;
        rotorPivot.rotation.y = rotorAngle;

        // Update 3 catalytic beta-subunits (Boyer Binding-Change: OPEN -> LOOSE -> TIGHT)
        const states: BioSubunitState[] = [];
        for (let i = 0; i < 3; i++) {
          const localPhase = (normPhase + i / 3) % 1;
          // Morph 0 = OPEN (relaxed outward jaw), Morph 1 = TIGHT (clamped synthesis jaw)
          let morph = 0;
          let stateLabel = 'OPEN';
          let accent = '#34d399';
          if (localPhase < 0.333) {
            // OPEN -> releasing synthesized ATP
            morph = 0.0 + (localPhase / 0.333) * 0.25;
            stateLabel = 'OPEN • Release ATP';
            accent = '#34d399';
          } else if (localPhase < 0.666) {
            // LOOSE -> binding ADP + Pi
            morph = 0.25 + ((localPhase - 0.333) / 0.333) * 0.55;
            stateLabel = 'LOOSE • Bind ADP+Pi';
            accent = '#38bdf8';
          } else {
            // TIGHT -> mechanical compression synthesizing ATP
            morph = 0.8 + ((localPhase - 0.666) / 0.334) * 0.2;
            stateLabel = 'TIGHT • Synthesize';
            accent = '#f59e0b';
          }
          betaDomains[i].setMorph(morph);
          states.push({
            id: `beta_${i + 1}`,
            label: `β${i + 1}`,
            state: stateLabel,
            accent,
          });

          // Animate nucleotide & Pi orb for this beta pocket
          const bAngle = betaAngles[i];
          const px = Math.cos(bAngle);
          const pz = Math.sin(bAngle);
          const nucBaseIdx = PROTON_COUNT + i * 2;
          if (localPhase < 0.333) {
            // Eject newly formed bright gold-emerald ATP upward out of cleft
            const eject = localPhase / 0.333;
            const rad = 1.15 + eject * 0.95;
            const y = 1.28 + eject * 1.45;
            stream.setParticle(nucBaseIdx, px * rad, y, pz * rad, 0.14, 0xfde047, 1.0);
            stream.setParticle(nucBaseIdx + 1, px * (rad + 0.16), y + 0.08, pz * (rad + 0.16), 0.085, 0x34d399, 1.0);
          } else if (localPhase < 0.666) {
            // Diffuse ADP + Pi into the Loose binding cleft
            const enter = (localPhase - 0.333) / 0.333;
            const rad = 2.05 - enter * 1.05;
            const y = 0.95 + enter * 0.32;
            stream.setParticle(nucBaseIdx, px * rad, y, pz * rad, 0.125, 0x38bdf8, 0.65);
            stream.setParticle(nucBaseIdx + 1, px * (rad + 0.22), y - 0.12, pz * (rad + 0.22), 0.08, 0xf97316, 0.85);
          } else {
            // Compressing ADP + Pi tightly inside active site
            const squeeze = (localPhase - 0.666) / 0.334;
            const rad = 0.96;
            const sep = (1.0 - squeeze) * 0.18 + 0.02;
            stream.setParticle(nucBaseIdx, px * rad, 1.28, pz * rad, 0.135, 0xf59e0b, 0.8 + squeeze * 0.35);
            stream.setParticle(nucBaseIdx + 1, px * (rad + sep), 1.28 + sep * 0.5, pz * (rad + sep), 0.085, 0xfde047, 0.9);
          }
        }

        // Animate 18 H+ protons flowing through the a-subunit half-channel around the c10-ring
        for (let p = 0; p < PROTON_COUNT; p++) {
          const pPhase = (p / PROTON_COUNT + normPhase * 0.95 + (params.manualPhase === null ? animClock * 0.0 : 0)) % 1;
          if (pPhase < 0.18) {
            // Approach from IMS (lower side) into a-subunit entry half-channel
            const f = pPhase / 0.18;
            stream.setParticle(p, -1.62 + f * 0.34, -3.55 + f * 1.65, Math.sin(p * 1.7) * 0.18, 0.075, 0x22d3ee, 1.0);
          } else if (pPhase < 0.82) {
            // Latch onto Glu61 of the spinning c10-ring for ~290° ride
            const f = (pPhase - 0.18) / 0.64;
            const theta = Math.PI + f * Math.PI * 1.72;
            stream.setParticle(p, Math.cos(theta) * 1.32, -1.85, Math.sin(theta) * 1.32, 0.08, 0x67e8f9, 0.95);
          } else {
            // Release into mitochondrial matrix (upper side)
            const f = (pPhase - 0.82) / 0.18;
            stream.setParticle(p, -1.32 - f * 0.45, -1.82 + f * 1.95, Math.cos(p * 2.1) * 0.25, 0.075, 0x34d399, 0.9);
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
