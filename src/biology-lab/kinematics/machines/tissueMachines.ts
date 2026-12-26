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
// 1. HAVERSIAN BONE TISSUE (~2,900 atoms)
// ============================================================================
export const OSTEOID_TISSUE_MACHINE: BioMachineDefinition = {
  id: 'osteoid',
  name: 'Haversian Bone Tissue',
  subtitle: 'Mineralized Osteon • Lamellar Rings & Central Blood Canal',
  description:
    'Concentric calcified Haversian osteon rings reinforced with braided cyan Type-I collagen and ivory hydroxyapatite surrounding a perfused crimson central vascular canal.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(56,189,248,0.18), rgba(226,232,240,0.12) 42%, rgba(5,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.8, 2.2, 7.2], target: [0, 0, 0] },
    { id: 'canal', label: 'Haversian Canal', position: [0, 4.8, 2.2], target: [0, 0, 0] },
    { id: 'lamellae', label: 'Lamellae', position: [3.2, 0.8, 3.8], target: [1.0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('ost_t_bg', { count: 300, palette: ['#38bdf8', '#e2e8f0', '#ef4444', '#fbbf24'], opacity: 0.28, seed: 1001 }));
    const osteon: KinematicAtom[] = [];
    for (let ring = 1; ring <= 4; ring++) {
      const r = ring * 0.56;
      const count = Math.round(20 + ring * 10);
      for (let ly = 0; ly < 11; ly++) {
        const y = -1.65 + ly * 0.33;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TWO_PI + ring * 0.35 + ly * 0.14;
          const px = Math.cos(a) * r;
          const pz = Math.sin(a) * r;
          osteon.push({
            x: px,
            y,
            z: pz,
            r: 0.138,
            color: (i + ly) % 3 === 0 ? '#e0f2fe' : ring % 2 === 0 ? '#38bdf8' : '#7dd3fc',
            cutaway: pz > 0.15 && px > 0.0,
          });
        }
      }
    }
    const canal: KinematicAtom[] = [];
    for (let ly = 0; ly < 22; ly++) {
      const y = -2.0 + ly * 0.19;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TWO_PI + ly * 0.2;
        canal.push({ x: Math.cos(a) * 0.28, y, z: Math.sin(a) * 0.28, r: 0.105, color: ly % 2 === 0 ? '#ef4444' : '#f43f5e', emissive: 0.25 });
      }
    }
    const ostDom = engine.createAtomDomain('osteon_rings', osteon, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Calcified Haversian Lamellae', category: 'Bone Matrix', role: 'Concentric collagen + hydroxyapatite rings resisting compressive skeletal loads.', accent: '#38bdf8' },
    });
    const canDom = engine.createAtomDomain('osteon_canal', canal, {
      aoProbeRadius: 0.4,
      hoverInfo: { name: 'Central Haversian Blood Canal', category: 'Perfusion', role: 'Delivers O₂, Ca²⁺, and phosphate deep into compact cortical bone.', accent: '#ef4444' },
    });
    const stream = engine.createSubstrateStream('ca_po4', 24);
    root.add(ostDom.group, canDom.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.4) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        for (let i = 0; i < 24; i++) {
          const f = (i / 24 + n) % 1;
          stream.setParticle(i, Math.cos(i * 1.7) * 0.14, -2.0 + f * 4.0, Math.sin(i * 1.7) * 0.14, 0.08, i % 2 === 0 ? 0xfde047 : 0x38bdf8, 0.95);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 110),
          fluxPerSec: Number((18 + drive * 14).toFixed(1)),
          fluxLabel: 'GPa',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'lam', label: 'Osteon', state: 'Calcified', accent: '#38bdf8' },
            { id: 'canal', label: 'Vascular', state: 'Perfusing', accent: '#ef4444' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 2. STRIATED MUSCLE & TENDON (~2,800 atoms)
// ============================================================================
export const MYOFIBRIL_TISSUE_MACHINE: BioMachineDefinition = {
  id: 'myofibril',
  name: 'Striated Muscle Fascicle',
  subtitle: 'Contractile Tissue • Aligned Myofibrils & Collagen Tendon',
  description:
    'Bundled crimson myofibril fascicles synchronized by golden Z-disc rings inside a cyan Type-I collagen sheath, contracting in unison on each ATP-Ca²⁺ wave.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(244,63,94,0.18), rgba(34,211,238,0.12) 42%, rgba(6,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.8, 7.6], target: [0, 0, 0] },
    { id: 'zdisc', label: 'Z-Discs', position: [0.2, 0.4, 3.8], target: [0, 0, 0] },
    { id: 'end', label: 'Cross-Section', position: [5.8, 0.5, 2.2], target: [0, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('myo_t_bg', { count: 300, palette: ['#f43f5e', '#fb7185', '#22d3ee', '#fbbf24'], opacity: 0.3, seed: 1002 }));
    const fibers: KinematicAtom[] = [];
    const offsets: Array<[number, number]> = [[0, 0], [0.85, 0], [-0.85, 0], [0.42, 0.72], [-0.42, 0.72], [0.42, -0.72], [-0.42, -0.72]];
    offsets.forEach(([oy, oz], fIdx) => {
      for (let s = 0; s < 32; s++) {
        const x = -2.85 + (s / 31) * 5.7;
        const isZ = s % 6 === 0;
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * TWO_PI;
          const r = isZ ? 0.36 : 0.28;
          fibers.push({
            x,
            y: oy + Math.cos(a) * r,
            z: oz + Math.sin(a) * r,
            bx: x * 0.84,
            by: oy * 1.06 + Math.cos(a) * (r * 1.08),
            bz: oz * 1.06 + Math.sin(a) * (r * 1.08),
            r: 0.11,
            color: isZ ? '#fbbf24' : fIdx % 2 === 0 ? '#f43f5e' : '#e11d48',
            emissive: isZ ? 0.35 : 0,
            cutaway: fIdx === 3 && oz > 0.3,
          });
        }
      }
    });
    const sheath: KinematicAtom[] = [];
    for (let i = 0; i < 420; i++) {
      const t = (i % 14) / 13;
      const a = Math.floor(i / 14) / 30 * TWO_PI;
      const x = -3.0 + t * 6.0;
      const py = Math.cos(a) * 1.38;
      const pz = Math.sin(a) * 1.38;
      sheath.push({ x, y: py, z: pz, bx: x * 0.88, by: py * 1.06, bz: pz * 1.06, r: 0.11, color: '#22d3ee', cutaway: pz > 0.15 });
    }
    const fDom = engine.createAtomDomain('myo_fibers', fibers, {
      aoProbeRadius: 0.44,
      hoverInfo: { name: 'Myofibril Fascicles & Z-Discs', category: 'Contractile', role: 'Parallel striated fibers firing synchronously for high-force tension.', accent: '#f43f5e' },
    });
    const sDom = engine.createAtomDomain('myo_sheath', sheath, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Endomysial Collagen Sheath', category: 'Tendon', role: 'Elastic Type-I collagen jacket transmitting muscle contraction directly to bone.', accent: '#22d3ee' },
    });
    const stream = engine.createSubstrateStream('myo_atp', 18);
    root.add(fDom.group, sDom.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 2.4) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const c = 0.5 + 0.5 * Math.sin(phase);
        fDom.setMorph(c);
        sDom.setMorph(c);
        for (let i = 0; i < 18; i++) {
          const f = (i / 18 + n) % 1;
          stream.setParticle(i, -2.8 + f * 5.6, Math.sin(f * 10 + i) * 1.25, Math.cos(f * 8 + i) * 1.25, 0.08, 0xfde047, 0.95);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 280),
          fluxPerSec: Math.round(120 + c * 180),
          fluxLabel: 'kN/m²',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'contraction', label: 'Fascicle', state: c > 0.5 ? 'CONTRACTED' : 'EXTENDED', accent: '#f43f5e' },
            { id: 'tendon', label: 'Sheath', state: 'Collagen-I', accent: '#22d3ee' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 3. ALVEOLAR & HEPATIC PARENCHYMA (~2,650 atoms)
// ============================================================================
export const VISCERAL_TISSUE_MACHINE: BioMachineDefinition = {
  id: 'visceral',
  name: 'Alveolar Parenchyma',
  subtitle: 'Gas-Exchange Sacs • Capillary Mesh & O₂/CO₂ Diffusion',
  description:
    'Thin emerald-teal alveolar sacs wrapped in a pulsing crimson pulmonary capillary basket exchanging cyan O₂ and warm amber CO₂ across a 0.2 µm membrane barrier.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(16,185,129,0.18), rgba(244,63,94,0.13) 42%, rgba(4,12,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.7, 7.6], target: [0, 0, 0] },
    { id: 'sac', label: 'Alveolus', position: [1.6, 0.9, 3.8], target: [0.5, 0.3, 0] },
    { id: 'cap', label: 'Capillaries', position: [-2.2, 0.8, 3.8], target: [-0.4, -0.2, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('visc_bg', { count: 300, palette: ['#10b981', '#38bdf8', '#f43f5e', '#fbbf24'], opacity: 0.3, seed: 1003 }));
    const sacs: KinematicAtom[] = [];
    const centers: Array<[number, number, number, number]> = [
      [0, 0.15, 0, 1.05], [-1.35, 0.55, -0.2, 0.85], [1.35, 0.45, -0.25, 0.88],
      [-0.85, -0.95, 0.35, 0.78], [0.95, -0.9, 0.28, 0.82],
    ];
    centers.forEach(([cx, cy, cz, r], idx) => {
      for (let i = 0; i < 360; i++) {
        const u = pseudoRand(idx * 277 + i * 7.3) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(idx * 353 + i * 11.7) - 1);
        const px = cx + Math.sin(v) * Math.cos(u) * r;
        const py = cy + Math.sin(v) * Math.sin(u) * r;
        const pz = cz + Math.cos(v) * r;
        sacs.push({ x: px, y: py, z: pz, bx: cx + (px - cx) * 1.12, by: cy + (py - cy) * 1.12, bz: cz + (pz - cz) * 1.12, r: 0.125, color: i % 2 === 0 ? '#10b981' : '#34d399', cutaway: pz > cz + 0.2 && idx === 0 });
      }
    });
    const caps: KinematicAtom[] = [];
    for (let c = 0; c < 6; c++) {
      for (let i = 0; i < 86; i++) {
        const t = i / 85;
        const a = t * TWO_PI * 1.5 + c * 1.05;
        caps.push({ x: Math.cos(a) * (1.25 + (c % 2) * 0.45), y: -1.1 + t * 2.2, z: Math.sin(a) * 1.05, r: 0.095, color: c % 2 === 0 ? '#ef4444' : '#3b82f6' });
      }
    }
    const sacDom = engine.createAtomDomain('visc_sacs', sacs, {
      aoProbeRadius: 0.46,
      hoverInfo: { name: 'Alveolar Gas-Exchange Sacs', category: 'Parenchyma', role: 'Ultra-thin surfactant-lined sacs expanding to maximize O₂ diffusion area.', accent: '#10b981' },
    });
    const capDom = engine.createAtomDomain('visc_caps', caps, {
      aoProbeRadius: 0.4,
      hoverInfo: { name: 'Pulmonary Capillary Basket', category: 'Perfusion', role: 'Exchanges CO₂ out and loads O₂ onto hemoglobin in < 0.75 s.', accent: '#ef4444' },
    });
    const stream = engine.createSubstrateStream('o2_co2', 24);
    root.add(sacDom.group, capDom.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 1.5) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const breath = 0.5 + 0.5 * Math.sin(phase);
        sacDom.setMorph(breath);
        for (let i = 0; i < 24; i++) {
          const isO2 = i < 12;
          const f = (i / 12 + n) % 1;
          const a = (i / 12) * TWO_PI + phase * 0.4;
          const r = isO2 ? 0.4 + f * 2.2 : 2.6 - f * 2.2;
          stream.setParticle(i, Math.cos(a) * r, Math.sin(a * 1.3) * 1.2, Math.sin(a) * r * 0.65, 0.088, isO2 ? 0x38bdf8 : 0xfbbf24, 0.95);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(12 + drive * 8),
          fluxPerSec: Number((drive * 4.2).toFixed(1)),
          fluxLabel: 'mL O₂/s',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'breath', label: 'Alveoli', state: breath > 0.5 ? 'INHALE' : 'EXHALE', accent: '#34d399' },
            { id: 'gas', label: 'Exchange', state: 'O₂ ↔ CO₂', accent: '#38bdf8' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 4. CARDIAC MYOCARDIUM & VASCULAR WALL (~2,750 atoms)
// ============================================================================
export const ENDOTHELIAL_TISSUE_MACHINE: BioMachineDefinition = {
  id: 'endothelial',
  name: 'Myocardium & Vascular Wall',
  subtitle: 'Syncytial Pump • Pulsing Myocardium & Coronary Lumen',
  description:
    'Interwoven crimson cardiac muscle syncytium driving rhythmic systolic contractions over an elastic coronary arterial wall carrying oxygenated ruby erythrocytes.',
  backdropGradient:
    'radial-gradient(circle at 50% 45%, rgba(225,29,72,0.18), rgba(245,158,11,0.14) 42%, rgba(8,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.5, 0.8, 7.6], target: [0, 0, 0] },
    { id: 'lumen', label: 'Coronary', position: [0.0, 0.2, 4.2], target: [0, 0, 0] },
    { id: 'wall', label: 'Myocardium', position: [3.2, 1.8, 4.2], target: [0.4, 0.4, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('myoc_bg', { count: 300, palette: ['#ef4444', '#f43f5e', '#fbbf24', '#38bdf8'], opacity: 0.3, seed: 1004 }));
    const wall: KinematicAtom[] = [];
    for (let r = 0; r < 26; r++) {
      const x = -3.0 + (r / 25) * 6.0;
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * TWO_PI + r * 0.25;
        const py = Math.cos(a) * 1.45;
        const pz = Math.sin(a) * 1.45;
        wall.push({ x, y: py, z: pz, bx: x, by: py * 0.86, bz: pz * 0.86, r: 0.14, color: (i + r) % 3 === 0 ? '#fb7185' : '#be123c', cutaway: pz > 0.18 });
      }
    }
    const innerLumen: KinematicAtom[] = [];
    for (let r = 0; r < 24; r++) {
      const x = -2.85 + (r / 23) * 5.7;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TWO_PI;
        const py = Math.cos(a) * 0.92;
        const pz = Math.sin(a) * 0.92;
        innerLumen.push({ x, y: py, z: pz, bx: x, by: py * 0.88, bz: pz * 0.88, r: 0.11, color: '#fbbf24', cutaway: pz > 0.12 });
      }
    }
    const wDom = engine.createAtomDomain('myoc_wall', wall, {
      aoProbeRadius: 0.48,
      hoverInfo: { name: 'Syncytial Myocardium Wall', category: 'Pump', role: 'Gap-junction-coupled cardiac wall contracting smoothly as a unified pump.', accent: '#e11d48' },
    });
    const lDom = engine.createAtomDomain('myoc_lumen', innerLumen, {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Elastic Coronary Lumen', category: 'Artery', role: 'Elastin-rich arterial lining cushioning systolic pressure pulses.', accent: '#fbbf24' },
    });
    const stream = engine.createSubstrateStream('coronary_rbcs', 24);
    root.add(wDom.group, lDom.group, stream.mesh);

    let phase = 0;
    let clock = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        clock += dtSec;
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 2.5) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        const beat = Math.pow(Math.max(0, Math.sin(phase)), 2);
        wDom.setMorph(beat);
        lDom.setMorph(beat);
        for (let i = 0; i < 8; i++) {
          const f = (i / 8 + n) % 1;
          stream.setCluster(i * 3, -2.9 + f * 5.8, Math.sin(i * 1.9) * 0.38, Math.cos(i * 2.3) * 0.38, [[0, 0, 0, 0.14, 0xef4444, 0.4], [0.1, 0.06, 0, 0.08, 0xfde047, 0.85], [-0.1, -0.05, 0, 0.075, 0x38bdf8, 0.9]], clock * 2.2 + i);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(58 + drive * 32),
          fluxPerSec: Math.round(80 + beat * 40),
          fluxLabel: 'mmHg',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'bp', label: 'Pressure', state: beat > 0.5 ? '120 mmHg' : '80 mmHg', accent: '#ef4444' },
            { id: 'elastin', label: 'Elastin', state: 'Recoil Active', accent: '#fbbf24' },
          ],
        };
      },
    };
  },
};

// ============================================================================
// 5. CORTICAL GRAY MATTER & MYELINATED TRACTS (~2,680 atoms)
// ============================================================================
export const NEURAL_TISSUE_MACHINE: BioMachineDefinition = {
  id: 'neural',
  name: 'Cortical Neural Network',
  subtitle: 'Neocortical Columns • Pyramidal Somas & Myelinated Tracts',
  description:
    'Multi-layered pyramidal neuron network wired by emerald myelinated white-matter tracts firing propagating golden action-potential bursts across glowing synaptic hubs.',
  backdropGradient:
    'radial-gradient(circle at 50% 44%, rgba(245,158,11,0.16), rgba(99,102,241,0.16) 42%, rgba(5,10,24,1) 78%)',
  cameraPresets: [
    { id: 'overview', label: 'Overview', position: [0.4, 0.8, 7.8], target: [0, 0, 0] },
    { id: 'hub', label: 'Central Hub', position: [0.4, 0.4, 3.8], target: [0, 0.2, 0] },
    { id: 'tracts', label: 'Axon Tracts', position: [2.8, 1.5, 4.2], target: [0.6, 0, 0] },
  ],
  build(engine: OriginCraftEngine) {
    const root = new THREE.Group();
    root.add(engine.createCrowdedBackdrop('neu_t_bg', { count: 300, palette: ['#f59e0b', '#6366f1', '#10b981', '#e879f9'], opacity: 0.3, seed: 1005 }));
    const somas: Array<[number, number, number]> = [
      [0, 0.25, 0], [-1.95, 0.85, 0.35], [1.95, 0.75, -0.35],
      [-1.55, -0.95, -0.25], [1.65, -0.85, 0.45], [0.1, 1.65, -0.4], [-0.15, -1.65, 0.3],
    ];
    const net: KinematicAtom[] = [];
    somas.forEach(([sx, sy, sz], idx) => {
      for (let i = 0; i < 240; i++) {
        const u = pseudoRand(idx * 211 + i * 7.1) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(idx * 307 + i * 11.3) - 1);
        const r = 0.50 + 0.08 * Math.sin(u * 4 + v * 3);
        net.push({ x: sx + Math.sin(v) * Math.cos(u) * r, y: sy + Math.sin(v) * Math.sin(u) * r, z: sz + Math.cos(v) * r, r: 0.118, color: idx % 2 === 0 ? '#f59e0b' : '#a855f7', emissive: i % 16 === 0 ? 0.38 : 0 });
      }
      // Branching local dendritic arbors around each cortical soma
      for (let d = 0; d < 4; d++) {
        const a = (d / 4) * TWO_PI + idx * 0.8;
        for (let k = 1; k <= 10; k++) {
          const f = k / 10;
          net.push({
            x: sx + Math.cos(a) * (0.48 + f * 0.45),
            y: sy + Math.sin(a) * (0.48 + f * 0.45),
            z: sz + Math.sin(f * Math.PI + d) * 0.25,
            r: Math.max(0.06, 0.10 * (1 - f * 0.4)),
            color: idx % 2 === 0 ? '#fbbf24' : '#c084fc',
          });
        }
      }
    });
    // Myelinated axon tracts connecting nodes
    for (let i = 0; i < somas.length; i++) {
      for (let j = i + 1; j < somas.length; j++) {
        const d = Math.hypot(somas[i][0] - somas[j][0], somas[i][1] - somas[j][1], somas[i][2] - somas[j][2]);
        if (d > 3.1) continue;
        for (let k = 1; k < 34; k++) {
          const f = k / 34;
          const x = somas[i][0] + (somas[j][0] - somas[i][0]) * f;
          const y = somas[i][1] + (somas[j][1] - somas[i][1]) * f + Math.sin(f * Math.PI) * 0.18;
          const z = somas[i][2] + (somas[j][2] - somas[i][2]) * f;
          const isNode = k % 10 === 0;
          net.push({ x, y, z, r: isNode ? 0.095 : 0.115, color: isNode ? '#fde047' : '#10b981', emissive: isNode ? 0.65 : 0 });
        }
      }
    }
    const netDom = engine.createAtomDomain('cortical_net', net, {
      aoProbeRadius: 0.42,
      hoverInfo: { name: 'Pyramidal Hubs & Myelinated Tracts', category: 'Network', role: 'Interconnected cortical columns firing synchronized 40 Hz gamma bursts.', accent: '#f59e0b' },
    });
    const stream = engine.createSubstrateStream('spikes', 24);
    root.add(netDom.group, stream.mesh);

    let phase = 0;
    return {
      root,
      update(dtSec: number, params: BioKinematicsParams) {
        const drive = Math.max(0, Math.min(1.5, (params.deltaPh - 0.1) / 1.5));
        if (params.manualPhase !== null) phase = params.manualPhase * TWO_PI;
        else if (drive > 0.001) phase = (phase + dtSec * drive * 2.2) % (TWO_PI * 1000);
        const n = (((phase % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
        for (let i = 0; i < 24; i++) {
          const aIdx = i % (somas.length - 1);
          const f = (i / 24 + n) % 1;
          const sA = somas[0];
          const sB = somas[aIdx + 1];
          stream.setParticle(i, sA[0] + (sB[0] - sA[0]) * f, sA[1] + (sB[1] - sA[1]) * f + Math.sin(f * Math.PI) * 0.18, sA[2] + (sB[2] - sA[2]) * f, 0.095, 0xfde047, 1.0);
        }
        stream.commit();
        return {
          rpm: params.manualPhase !== null ? 0 : Math.round(drive * 320),
          fluxPerSec: Math.round(drive * 40),
          fluxLabel: 'Hz',
          rotorAngleDeg: Math.round(n * 360),
          cyclePhase: n,
          states: [
            { id: 'sync', label: 'Oscillation', state: 'Gamma 40 Hz', accent: '#fde047' },
            { id: 'tracts', label: 'Myelin', state: 'Intact', accent: '#34d399' },
          ],
        };
      },
    };
  },
};

export const TISSUE_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  OSTEOID_TISSUE_MACHINE,
  MYOFIBRIL_TISSUE_MACHINE,
  VISCERAL_TISSUE_MACHINE,
  ENDOTHELIAL_TISSUE_MACHINE,
  NEURAL_TISSUE_MACHINE,
];
