import * as THREE from 'three';
import type {
  OriginCraftEngine,
  BioKinematicsParams,
  BioMachineDefinition,
  KinematicAtom,
} from './OriginCraftEngine';

/**
 * OriginChemistryEngine — ClockworkBio CPK & VSEPR Molecular Renderer
 *
 * Converts any PubChem MMFF94s / VSEPR conformer (or elemental atom count map)
 * into a dense, AO-creviced, backlit-rim OriginCraftEngine machine with:
 *  - Per-element hoverInfo metadata (name, category, chemical role, accent)
 *  - Packed-bead single/double/triple covalent bond bridges (no harsh cylinders)
 *  - Space-Filling (vdW) & Ball-and-Stick dual modes
 *  - Crowded aqueous/solvent bokeh backdrop matching the ClockworkBio aesthetic
 */

export interface CpkElementMeta {
  color: string;
  radius: number;
  vdw: number;
  name: string;
  category: string;
  role: string;
  emissive?: number;
}

export const CPK_META: Record<string, CpkElementMeta> = {
  H: { color: '#f1f5f9', radius: 0.30, vdw: 0.56, name: 'Hydrogen (H)', category: 'Nonmetal', role: 'Monovalent electron donor forming polar hydrogen-bonding bridges.' },
  B: { color: '#fbbf24', radius: 0.44, vdw: 0.78, name: 'Boron (B)', category: 'Metalloid', role: 'Electron-deficient semiconductor dopant (p-type hole carrier).' },
  C: { color: '#475569', radius: 0.46, vdw: 0.80, name: 'Carbon Backbone (C)', category: 'Organic Core', role: 'Tetravalent covalent scaffold forming chains, rings, and chiral centers.' },
  N: { color: '#3b82f6', radius: 0.44, vdw: 0.76, name: 'Nitrogen (N)', category: 'Heteroatom', role: 'Lone-pair base driving amines, peptide bonds, and nucleobase pairing.', emissive: 0.08 },
  O: { color: '#f43f5e', radius: 0.42, vdw: 0.74, name: 'Oxygen (O)', category: 'Polar Acceptor', role: 'Electronegative dipole driver powering water, carbonyls, and H-bonds.', emissive: 0.08 },
  F: { color: '#2dd4bf', radius: 0.38, vdw: 0.70, name: 'Fluorine (F)', category: 'Halogen', role: 'Most electronegative element; pulls electron density strongly along bonds.' },
  Na: { color: '#a855f7', radius: 0.54, vdw: 0.94, name: 'Sodium (Na⁺)', category: 'Alkali Cation', role: 'Extracellular action-potential ion and ionic salt counter-cation.', emissive: 0.14 },
  Mg: { color: '#10b981', radius: 0.52, vdw: 0.92, name: 'Magnesium (Mg²⁺)', category: 'Cofactor', role: 'Stabilizes ATP phosphate triads and chlorophyll porphyrin centers.' },
  Si: { color: '#94a3b8', radius: 0.52, vdw: 0.92, name: 'Silicon (Si)', category: 'Semiconductor', role: 'Diamond-cubic lattice backbone for CMOS wafers and silicate minerals.' },
  P: { color: '#f97316', radius: 0.50, vdw: 0.88, name: 'Phosphorus (P)', category: 'High-Energy Group', role: 'Forms ATP phosphoanhydride bonds, DNA backbones, and lipid headgroups.', emissive: 0.16 },
  S: { color: '#eab308', radius: 0.50, vdw: 0.88, name: 'Sulfur (S)', category: 'Thiol / Bridge', role: 'Builds disulfide protein locks, CoA thioesters, and Fe-S clusters.', emissive: 0.1 },
  Cl: { color: '#22c55e', radius: 0.48, vdw: 0.84, name: 'Chlorine (Cl⁻)', category: 'Halogen Anion', role: 'Key physiological electrolyte and polar leaving group.' },
  K: { color: '#8b5cf6', radius: 0.58, vdw: 0.98, name: 'Potassium (K⁺)', category: 'Alkali Cation', role: 'Intracellular resting-potential cation regulated by Na⁺/K⁺ ATPase.' },
  Ca: { color: '#38bdf8', radius: 0.56, vdw: 0.96, name: 'Calcium (Ca²⁺)', category: 'Signaling Ion', role: 'Triggers sarcomere contraction, synaptic release, and bone mineral.' },
  Fe: { color: '#ef4444', radius: 0.56, vdw: 0.96, name: 'Iron Core (Fe²⁺)', category: 'Transition Metal', role: 'Coordinates reversible O₂ binding in heme and redox electron transfer.', emissive: 0.28 },
  Cu: { color: '#d97706', radius: 0.54, vdw: 0.92, name: 'Copper (Cu)', category: 'Transition Metal', role: 'High-conductivity metal and cytochrome c oxidase catalytic cofactor.' },
};

export interface MoleculeSpec {
  id: string;
  name: string;
  formula?: string;
  geometry?: string;
  atoms: ReadonlyArray<{ el: string; pos: ReadonlyArray<number> }>;
  bonds?: ReadonlyArray<ReadonlyArray<number>>;
}

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates a balanced 3D spherical molecule layout from a raw element count map
 * when no PubChem MMFF94s conformer is available.
 */
export function buildLayoutFromAtomMap(
  id: string,
  name: string,
  atomMap: Record<string, number>
): MoleculeSpec {
  const atoms: Array<{ el: string; pos: [number, number, number] }> = [];
  const entries = Object.entries(atomMap || {}).filter(([, c]) => c > 0);
  if (entries.length === 0) {
    atoms.push({ el: 'C', pos: [0, 0, 0] });
    return { id, name, atoms, bonds: [] };
  }

  // Put heaviest/core atom near center, distribute others in a golden-spiral shell
  const expanded: string[] = [];
  entries
    .sort((a, b) => (a[0] === 'H' ? 1 : b[0] === 'H' ? -1 : b[1] - a[1]))
    .forEach(([el, count]) => {
      const capped = Math.min(count, 18);
      for (let i = 0; i < capped; i++) expanded.push(el);
    });

  const bonds: Array<[number, number, number]> = [];
  const total = expanded.length;
  for (let i = 0; i < total; i++) {
    if (i === 0) {
      atoms.push({ el: expanded[i], pos: [0, 0, 0] });
      continue;
    }
    const phi = Math.acos(1 - 2 * ((i - 0.5) / Math.max(1, total - 1)));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const rad = total <= 5 ? 1.15 : 1.05 + (i % 2) * 0.45 + Math.floor(i / 8) * 0.35;
    atoms.push({
      el: expanded[i],
      pos: [
        Math.sin(phi) * Math.cos(theta) * rad,
        Math.cos(phi) * rad,
        Math.sin(phi) * Math.sin(theta) * rad,
      ],
    });
    const parent = i < 5 ? 0 : Math.floor((i - 1) / 3);
    bonds.push([parent, i, 1]);
  }
  return { id, name, atoms, bonds };
}

/**
 * Converts a MoleculeSpec into a ClockworkBio OriginCraftEngine BioMachineDefinition.
 */
export function buildChemistryMoleculeMachine(
  spec: MoleculeSpec,
  opts: { vdw?: boolean; showBackdrop?: boolean; scale?: number } = {}
): BioMachineDefinition {
  const isVdw = Boolean(opts.vdw);
  const showBackdrop = opts.showBackdrop !== false;

  // Normalize bounding radius so small (H2O) and large (ATP/glucose) molecules fill viewport nicely
  let cx = 0, cy = 0, cz = 0;
  const n = Math.max(1, spec.atoms.length);
  spec.atoms.forEach((a) => {
    cx += a.pos[0] || 0;
    cy += a.pos[1] || 0;
    cz += a.pos[2] || 0;
  });
  cx /= n;
  cy /= n;
  cz /= n;

  let maxDist = 0.6;
  spec.atoms.forEach((a) => {
    const d = Math.hypot((a.pos[0] || 0) - cx, (a.pos[1] || 0) - cy, (a.pos[2] || 0) - cz);
    if (d > maxDist) maxDist = d;
  });
  const fitScale = (opts.scale ?? 1.95) / Math.max(1.0, maxDist);

  return {
    id: spec.id,
    name: spec.name,
    subtitle: `${spec.formula || spec.id}${spec.geometry ? ` • ${spec.geometry}` : ''}`,
    description: `${spec.name} rendered in ClockworkBio packed-sphere CPK shading.`,
    backdropGradient:
      'radial-gradient(circle at 50% 44%, rgba(56,189,248,0.16), rgba(99,102,241,0.12) 45%, rgba(4,10,22,1) 80%)',
    cameraPresets: [
      { id: 'overview', label: 'Overview', position: [0.3, 0.5, 5.8], target: [0, 0, 0] },
    ],
    build(engine: OriginCraftEngine) {
      const root = new THREE.Group();
      root.name = `chem_machine_${spec.id}`;

      if (showBackdrop) {
        root.add(
          engine.createCrowdedBackdrop(`solvent_${spec.id}`, {
            count: 140,
            minRadius: 3.6,
            maxRadius: 7.4,
            minZ: -7.5,
            maxZ: -2.6,
            palette: ['#38bdf8', '#a855f7', '#10b981', '#f43f5e', '#fbbf24'],
            opacity: 0.24,
            seed: spec.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 17),
          })
        );
      }

      // Group atoms by element so hovering any Oxygen / Carbon / Phosphorus lights up that element family!
      const byElement = new Map<string, KinematicAtom[]>();
      const scaledCoords: Array<[number, number, number]> = [];

      spec.atoms.forEach((a, idx) => {
        const meta = CPK_META[a.el] || CPK_META.C;
        const px = ((a.pos[0] || 0) - cx) * fitScale;
        const py = ((a.pos[1] || 0) - cy) * fitScale;
        const pz = ((a.pos[2] || 0) - cz) * fitScale;
        scaledCoords.push([px, py, pz]);

        const baseR = (isVdw ? meta.vdw : meta.radius) * Math.min(1.15, Math.max(0.68, fitScale * 0.72));
        let bucket = byElement.get(a.el);
        if (!bucket) {
          bucket = [];
          byElement.set(a.el, bucket);
        }

        // Core CPK sphere
        bucket.push({
          x: px,
          y: py,
          z: pz,
          r: baseR,
          color: meta.color,
          emissive: meta.emissive ?? 0.04,
          phase: pseudoRand(idx * 7.3),
        });

        // Subtle ClockworkBio sculpted micro-shell halo for larger space-filling atoms
        if (isVdw && spec.atoms.length <= 24) {
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + idx;
            bucket.push({
              x: px + Math.cos(ang) * baseR * 0.24,
              y: py + Math.sin(ang * 1.5) * baseR * 0.2,
              z: pz + Math.sin(ang) * baseR * 0.24,
              r: baseR * 0.84,
              color: meta.color,
              emissive: 0,
              phase: (k / 6 + idx * 0.13) % 1,
            });
          }
        }
      });

      byElement.forEach((atoms, el) => {
        const meta = CPK_META[el] || CPK_META.C;
        const dom = engine.createAtomDomain(`el_${el}`, atoms, {
          aoProbeRadius: 0.75,
          thermalScale: 0.55,
          hoverInfo: {
            name: meta.name,
            category: meta.category,
            role: meta.role,
            accent: meta.color,
          },
        });
        root.add(dom.group);
      });

      // Packed-bead covalent bond bridges in Ball-and-Stick mode
      if (!isVdw && spec.bonds && spec.bonds.length > 0) {
        const bondAtoms: KinematicAtom[] = [];
        spec.bonds.forEach(([i, j, order = 1], bIdx) => {
          const p1 = scaledCoords[i];
          const p2 = scaledCoords[j];
          if (!p1 || !p2) return;
          const dx = p2[0] - p1[0];
          const dy = p2[1] - p1[1];
          const dz = p2[2] - p1[2];
          const len = Math.hypot(dx, dy, dz);
          if (len < 0.05) return;

          // Perpendicular offset vector for double/triple bonds
          let px = -dy;
          let py = dx;
          let pz = 0;
          const pLen = Math.hypot(px, py, pz);
          if (pLen < 1e-4) {
            px = 0;
            py = -dz;
            pz = dy;
          }
          const norm = Math.hypot(px, py, pz) || 1;
          px /= norm;
          py /= norm;
          pz /= norm;

          const offsets = order === 3 ? [-0.14, 0, 0.14] : order === 2 ? [-0.09, 0.09] : [0];
          const steps = Math.max(4, Math.min(10, Math.round(len / 0.16)));
          offsets.forEach((off) => {
            for (let s = 1; s < steps; s++) {
              const f = s / steps;
              bondAtoms.push({
                x: p1[0] + dx * f + px * off,
                y: p1[1] + dy * f + py * off,
                z: p1[2] + dz * f + pz * off,
                r: order > 1 ? 0.075 : 0.095,
                color: order === 3 ? '#fbbf24' : order === 2 ? '#38bdf8' : '#94a3b8',
                emissive: order > 1 ? 0.16 : 0,
                phase: pseudoRand(bIdx * 31 + s),
              });
            }
          });
        });

        if (bondAtoms.length > 0) {
          const bondDom = engine.createAtomDomain('covalent_bonds', bondAtoms, {
            aoProbeRadius: 0.45,
            thermalScale: 0.45,
            interactive: false,
          });
          root.add(bondDom.group);
        }
      }

      let clock = 0;
      return {
        root,
        update(dtSec: number, params: BioKinematicsParams) {
          clock += dtSec;
          if (!params.paused) {
            root.rotation.y += dtSec * 0.42;
            root.rotation.x = Math.sin(clock * 0.55) * 0.16;
          }
          const phase = (clock * 0.07) % 1;
          return {
            rpm: 0,
            fluxPerSec: spec.atoms.length,
            fluxLabel: 'Atoms',
            rotorAngleDeg: Math.round(phase * 360),
            cyclePhase: phase,
            states: [
              { id: 'formula', label: spec.formula || 'Molecule', state: `${spec.atoms.length} Atoms`, accent: '#38bdf8' },
              { id: 'mode', label: 'View', state: isVdw ? 'vdW Space-Fill' : 'Ball & Stick', accent: '#2dd4bf' },
            ],
          };
        },
      };
    },
  };
}
