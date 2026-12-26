import * as THREE from 'three';
import type {
  OriginCraftEngine,
  BioKinematicsParams,
  BioMachineDefinition,
  KinematicAtom,
} from './OriginCraftEngine';
import {
  buildChemistryMoleculeMachine,
  buildLayoutFromAtomMap,
  type MoleculeSpec,
} from './OriginChemistryEngine';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers';

const TWO_PI = Math.PI * 2;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Builds dense ClockworkBio packed-sphere Standard Model Quantum Clusters
 * (protons, neutrons, quarks, electrons, photons, gluons, alpha particles, etc.)
 * with color-charge QCD valence quarks, helical gluon flux tubes, and hover picking.
 */
export function buildSubatomicSpecimenMachine(
  itemId: string,
  info: { name?: string; color?: string; symbol?: string } = {}
): BioMachineDefinition {
  const label = info.name || itemId;
  const accent = info.color || '#38bdf8';

  const isProton = itemId === 'proton';
  const isNeutron = itemId === 'neutron';
  const isAlpha = itemId === 'alpha' || itemId === 'helium_nucleus';
  const isBoson = ['photon', 'gluon', 'w_boson', 'z_boson', 'higgs', 'graviton'].includes(itemId);
  const isQuark = itemId.includes('quark');

  return {
    id: itemId,
    name: label,
    subtitle: isProton
      ? 'Baryon (uud) • QCD Color-Charged Valence Quarks & Gluon Flux'
      : isNeutron
      ? 'Baryon (udd) • Neutral Hadron & Strong Force Exchange'
      : isAlpha
      ? '⁴He²⁺ Nucleus • 2 Protons + 2 Neutrons Tightly Bound'
      : isBoson
      ? 'Standard Model Gauge / Scalar Boson Field Excitation'
      : isQuark
      ? 'Fundamental Fermion • Fractional Electric & Color Charge'
      : 'Fundamental Subatomic Particle • Quantum Field Packet',
    description: `${label} visualized via OriginCraftEngine packed-sphere quantum shading.`,
    backdropGradient:
      'radial-gradient(circle at 50% 45%, rgba(168,85,247,0.18), rgba(56,189,248,0.14) 42%, rgba(4,8,20,1) 80%)',
    cameraPresets: [{ id: 'overview', label: 'Overview', position: [0, 0.3, 6.2], target: [0, 0, 0] }],
    build(engine: OriginCraftEngine) {
      const root = new THREE.Group();
      root.add(
        engine.createCrowdedBackdrop(`qcd_bg_${itemId}`, {
          count: 180,
          minRadius: 3.8,
          maxRadius: 8.2,
          minZ: -8.5,
          maxZ: -2.8,
          palette: ['#a855f7', '#38bdf8', '#f43f5e', '#fbbf24', '#10b981'],
          opacity: 0.28,
          seed: 777 + itemId.length * 13,
        })
      );

      const addClusterSphere = (
        out: KinematicAtom[],
        cx: number,
        cy: number,
        cz: number,
        radius: number,
        color: string,
        count: number,
        emissive = 0.16
      ) => {
        for (let i = 0; i < count; i++) {
          const u = pseudoRand(i * 11.7 + cx * 19 + cy * 7) * TWO_PI;
          const v = Math.acos(2 * pseudoRand(i * 17.3 + cz * 13 + cx * 5) - 1);
          const r = radius * (0.72 + 0.28 * Math.cbrt(pseudoRand(i * 23.1 + cy * 11)));
          out.push({
            x: cx + Math.sin(v) * Math.cos(u) * r,
            y: cy + Math.sin(v) * Math.sin(u) * r,
            z: cz + Math.cos(v) * r,
            r: radius * 0.24,
            color,
            emissive: i % 5 === 0 ? emissive * 1.4 : emissive * 0.5,
            phase: pseudoRand(i * 5.3),
          });
        }
      };

      const addGluonBridge = (
        out: KinematicAtom[],
        p1: [number, number, number],
        p2: [number, number, number]
      ) => {
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const wave = Math.sin(t * Math.PI * 5.0) * 0.16;
          const wave2 = Math.cos(t * Math.PI * 5.0) * 0.16;
          out.push({
            x: p1[0] + (p2[0] - p1[0]) * t + wave,
            y: p1[1] + (p2[1] - p1[1]) * t + wave2,
            z: p1[2] + (p2[2] - p1[2]) * t + Math.sin(t * Math.PI * 4) * 0.12,
            r: 0.11,
            color: i % 2 === 0 ? '#fde047' : '#fb923c',
            emissive: 0.65,
            phase: t,
          });
        }
      };

      const spinGroup = new THREE.Group();
      spinGroup.name = 'spinGroup';
      root.add(spinGroup);

      if (isProton || isNeutron) {
        const qPos: Array<[number, number, number]> = [
          [0, 1.05, 0.2],
          [-0.95, -0.62, -0.18],
          [0.95, -0.62, 0.12],
        ];
        const qSpecs = isProton
          ? [
              { id: 'quark_up_1', name: 'Up Quark (u • +⅔e)', role: 'Carries +⅔ elementary charge and Red QCD color charge.', color: '#f43f5e' },
              { id: 'quark_up_2', name: 'Up Quark (u • +⅔e)', role: 'Carries +⅔ elementary charge and Green QCD color charge.', color: '#10b981' },
              { id: 'quark_down', name: 'Down Quark (d • −⅓e)', role: 'Carries −⅓ elementary charge and Blue QCD color charge.', color: '#38bdf8' },
            ]
          : [
              { id: 'quark_up', name: 'Up Quark (u • +⅔e)', role: 'Carries +⅔ elementary charge and Red QCD color charge.', color: '#f43f5e' },
              { id: 'quark_down_1', name: 'Down Quark (d • −⅓e)', role: 'Carries −⅓ elementary charge and Green QCD color charge.', color: '#10b981' },
              { id: 'quark_down_2', name: 'Down Quark (d • −⅓e)', role: 'Carries −⅓ elementary charge and Blue QCD color charge.', color: '#38bdf8' },
            ];

        qSpecs.forEach((qs, idx) => {
          const atoms: KinematicAtom[] = [];
          const [qx, qy, qz] = qPos[idx];
          addClusterSphere(atoms, qx, qy, qz, 0.72, qs.color, 180, 0.28);
          spinGroup.add(
            engine.createAtomDomain(qs.id, atoms, {
              aoProbeRadius: 0.52,
              hoverInfo: { name: qs.name, category: 'Valence Quark', role: qs.role, accent: qs.color },
            }).group
          );
        });

        const gluons: KinematicAtom[] = [];
        addGluonBridge(gluons, qPos[0], qPos[1]);
        addGluonBridge(gluons, qPos[1], qPos[2]);
        addGluonBridge(gluons, qPos[2], qPos[0]);
        spinGroup.add(
          engine.createAtomDomain('gluon_flux', gluons, {
            aoProbeRadius: 0.36,
            hoverInfo: {
              name: 'Gluon Flux Tubes (Strong Force)',
              category: 'Gauge Boson',
              role: 'Carries 99% of nucleon mass-energy via relativistic strong-force color exchange.',
              accent: '#fde047',
            },
          }).group
        );
      } else if (isAlpha) {
        const nucPos: Array<[number, number, number, boolean]> = [
          [-0.68, 0.45, 0.42, true],
          [0.68, -0.45, 0.42, true],
          [0.68, 0.45, -0.42, false],
          [-0.68, -0.45, -0.42, false],
        ];
        nucPos.forEach(([nx, ny, nz, isP], idx) => {
          const atoms: KinematicAtom[] = [];
          const col = isP ? '#f43f5e' : '#38bdf8';
          addClusterSphere(atoms, nx, ny, nz, 0.85, col, 160, 0.2);
          spinGroup.add(
            engine.createAtomDomain(`nuc_${idx}`, atoms, {
              aoProbeRadius: 0.52,
              hoverInfo: {
                name: isP ? 'Bound Proton (p⁺)' : 'Bound Neutron (n⁰)',
                category: 'Nucleon',
                role: 'Locked by the residual strong nuclear force into an ultra-stable ⁴He core.',
                accent: col,
              },
            }).group
          );
        });
      } else {
        // Boson, lepton, or single quark luminous quantum field cluster
        const core: KinematicAtom[] = [];
        addClusterSphere(core, 0, 0, 0, 1.05, accent, 240, 0.42);
        const halo: KinematicAtom[] = [];
        const rings = isBoson ? 3 : 2;
        for (let r = 0; r < rings; r++) {
          for (let i = 0; i < 64; i++) {
            const a = (i / 64) * TWO_PI;
            const rad = 1.48 + r * 0.28;
            const tx = Math.cos(a) * rad;
            const ty = Math.sin(a) * rad * (r === 1 ? 0.35 : 0.85);
            const tz = Math.sin(a) * rad * (r === 1 ? 0.92 : 0.35);
            halo.push({ x: tx, y: ty, z: tz, r: 0.088, color: '#fde047', emissive: 0.65, phase: i / 64 });
          }
        }
        spinGroup.add(
          engine.createAtomDomain('quantum_core', core, {
            aoProbeRadius: 0.48,
            hoverInfo: { name: label, category: isBoson ? 'Boson' : isQuark ? 'Quark' : 'Lepton / Field', role: 'Localized excitation of its corresponding Standard Model quantum field.', accent },
          }).group
        );
        spinGroup.add(
          engine.createAtomDomain('field_harmonics', halo, {
            aoProbeRadius: 0.32,
            hoverInfo: { name: 'Virtual Field Harmonics', category: 'Quantum Halo', role: 'Continuous vacuum polarization and spin precession envelope.', accent: '#fde047' },
          }).group
        );
      }

      let clock = 0;
      return {
        root,
        update(dtSec: number, params: BioKinematicsParams) {
          clock += dtSec;
          if (!params.paused) {
            spinGroup.rotation.y += dtSec * 0.62;
            spinGroup.rotation.x += dtSec * 0.28;
          }
          const phase = (clock * 0.14) % 1;
          return {
            rpm: 0,
            fluxPerSec: isProton || isNeutron ? 3 : 1,
            fluxLabel: isProton || isNeutron ? 'Quarks' : 'Field',
            rotorAngleDeg: Math.round(phase * 360),
            cyclePhase: phase,
            states: [{ id: 'regime', label: 'QCD/QED', state: 'Active Field', accent }],
          };
        },
      };
    },
  };
}

/**
 * Unified OriginCraft machine resolver for Spectroscope3D.jsx.
 * Returns null for tier === 'atomic' so Quantum Bohr/Cloud shells remain crisp.
 */
export function buildOriginSpecimenMachine(
  tier: string,
  itemId: string,
  info: { name?: string; formula?: string; color?: string; symbol?: string },
  atomMap: Record<string, number> | null,
  molViewMode: 'ball-stick' | 'vdw'
): BioMachineDefinition | null {
  if (tier === 'subatomic') {
    return buildSubatomicSpecimenMachine(itemId, info);
  }
  if (tier === 'molecular') {
    const pub = (PUBCHEM_3D_CONFORMERS as Record<string, MoleculeSpec>)[itemId];
    const spec: MoleculeSpec = pub
      ? pub
      : buildLayoutFromAtomMap(itemId, info?.name || itemId, atomMap || { C: 1, H: 4 });
    return buildChemistryMoleculeMachine(spec, {
      vdw: molViewMode === 'vdw',
      showBackdrop: true,
      scale: 2.35,
    });
  }
  return null;
}
