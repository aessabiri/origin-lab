import React, { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MATTER_DEFINITIONS, getMatterInfo } from '../constants/matterRegistry';
import { PARTICLE_TYPES, PARTICLE_INFO } from '../constants/particles';
import { RECIPES } from '../recipes';
import { MOLECULE_RECIPES } from '../constants/moleculeRecipes';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers';
import { NIST_IR_SPECTRA } from '../chemistry-lab/data/nistIrSpectra';
import { getSpectralLinesForItem, wavelengthToHex } from '../constants/nistSpectralLines';
import {
  SPECIES_ATOM_VECTORS,
  ELEMENTAL_ATOM_SET,
} from '../core/conservation/speciesFormulaRegistry';
import {
  buildQuantumAtomDescriptor,
  ELEMENT_SYMBOLS,
} from '../particle-lab/utils/atomicOrbitalGenerator';

const CPK_COLORS = {
  H: 0xf8fafc, Li: 0xcc80ff, Be: 0xc2ff00, B: 0xfbbf24, C: 0x475569, N: 0x3b82f6,
  O: 0xf43f5e, F: 0x90e050, Na: 0xab5cf2, Mg: 0x8aff00, Al: 0xbfa6a6, Si: 0x94a3b8,
  P: 0xf97316, S: 0xeab308, Cl: 0x22c55e, K: 0x8f40d4, Ca: 0x3dff00, Ti: 0xbfc2c7,
  Cr: 0x8a99c7, Mn: 0x9c7ac7, Fe: 0xef4444, Co: 0xf090a0, Ni: 0x50d050, Cu: 0xd97706,
  Zn: 0x7d80b0, Ag: 0xc0c0c0, Sn: 0x668080, I: 0x940094, Ba: 0x00c900, Pt: 0xd0d0e0,
  Au: 0xffd123, Pb: 0x575961, U: 0x008fff,
};

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const toSubscript = (n) =>
  String(n)
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[Number(ch)] || ch)
    .join('');

const SUBATOMIC_CATEGORIES = new Set([
  'Quark',
  'Quark (Fermion)',
  'Antiquark (Fermion)',
  'Lepton',
  'Lepton (Fermion)',
  'Antilepton (Fermion)',
  'Boson',
  'Gauge Boson',
  'Scalar Boson',
  'Hadron',
  'Hadron (Baryon)',
  'Hadron (Meson)',
  'Antibaryon',
  'Baryon',
  'Meson',
  'Radiation',
  'Excited State',
  'Unstable Hadron',
]);

const COMPOSITE_SUBATOMIC_IDS = new Set([
  PARTICLE_TYPES.PROTON,
  PARTICLE_TYPES.NEUTRON,
  PARTICLE_TYPES.ANTI_PROTON,
  PARTICLE_TYPES.ANTI_NEUTRON,
  PARTICLE_TYPES.PION_PLUS,
  PARTICLE_TYPES.PION_MINUS,
  PARTICLE_TYPES.LAMBDA_BARYON,
  PARTICLE_TYPES.J_PSI_MESON,
  PARTICLE_TYPES.ALPHA_PARTICLE,
  PARTICLE_TYPES.DECAYING_NEUTRON,
]);

function classifySpecimenTier(itemId, info) {
  if (!itemId) return 'molecular';
  const cat = info?.category || '';
  if (
    SUBATOMIC_CATEGORIES.has(cat) ||
    /quark|lepton|boson|hadron|baryon|meson|radiation/i.test(cat) ||
    COMPOSITE_SUBATOMIC_IDS.has(itemId) ||
    itemId === PARTICLE_TYPES.BETA_PARTICLE ||
    itemId === PARTICLE_TYPES.GAMMA_RAY ||
    itemId === PARTICLE_TYPES.EXCITED_ELECTRON
  ) {
    return 'subatomic';
  }
  if (ELEMENTAL_ATOM_SET.has(itemId) || cat === 'Atom' || cat === 'Isotope') {
    return 'atomic';
  }
  if (cat === 'Organelle') {
    return 'organelle';
  }
  return 'molecular';
}

function getStandardModelQuantumNumbers(itemId, info) {
  const cat = info?.category || 'Fundamental Particle';
  const isQuark = /quark/i.test(cat);
  const isLepton = /lepton/i.test(cat) || itemId === PARTICLE_TYPES.BETA_PARTICLE || itemId === PARTICLE_TYPES.EXCITED_ELECTRON;
  const isHiggs = itemId === PARTICLE_TYPES.HIGGS_BOSON;
  const isPion = itemId === PARTICLE_TYPES.PION_PLUS || itemId === PARTICLE_TYPES.PION_MINUS;
  const isJPsi = itemId === PARTICLE_TYPES.J_PSI_MESON;
  const isGaugeBoson =
    itemId === PARTICLE_TYPES.PHOTON ||
    itemId === PARTICLE_TYPES.GAMMA_RAY ||
    itemId === PARTICLE_TYPES.GLUON ||
    itemId === PARTICLE_TYPES.W_BOSON ||
    itemId === PARTICLE_TYPES.Z_BOSON;
  const isAlpha = itemId === PARTICLE_TYPES.ALPHA_PARTICLE;

  let spin = '1/2 ℏ (Fermion)';
  if (isHiggs || isPion || isAlpha) spin = '0 ℏ (Scalar Boson)';
  else if (isGaugeBoson || isJPsi) spin = '1 ℏ (Vector Boson)';

  let interaction = 'Electroweak';
  if (isQuark || COMPOSITE_SUBATOMIC_IDS.has(itemId) || itemId === PARTICLE_TYPES.GLUON) {
    interaction = 'Strong (QCD) + Electroweak';
  } else if (itemId === PARTICLE_TYPES.PHOTON || itemId === PARTICLE_TYPES.GAMMA_RAY) {
    interaction = 'Electromagnetic (QED)';
  } else if (isHiggs) {
    interaction = 'Higgs Yukawa Field';
  } else if (/neutrino/i.test(itemId)) {
    interaction = 'Weak Nuclear Force';
  } else if (isLepton) {
    interaction = 'Electromagnetic & Weak';
  }

  let chargeStr = String(info?.charge ?? '0');
  if (chargeStr === '0' || chargeStr === '0e') chargeStr = '0 e';
  else if (!chargeStr.includes('e')) chargeStr = `${chargeStr} e`;

  return {
    classification: cat,
    charge: chargeStr,
    mass: info?.mass || (itemId === PARTICLE_TYPES.PHOTON || itemId === PARTICLE_TYPES.GLUON || itemId === PARTICLE_TYPES.GAMMA_RAY ? '0 MeV/c²' : 'Subatomic'),
    spin,
    interaction,
  };
}

function resolveAtomicTelemetry(itemId) {
  const recipe = RECIPES.find((r) => r.type === itemId);
  if (recipe?.ingredients?.proton) {
    const Z = Number(recipe.ingredients.proton) || 1;
    const N = Number(recipe.ingredients.neutron) || 0;
    const base = buildQuantumAtomDescriptor(Z);
    return {
      ...base,
      Z,
      N,
      A: Z + N,
      baseElementType: base.type,
    };
  }
  const desc = buildQuantumAtomDescriptor(itemId);
  return {
    ...desc,
    baseElementType: desc.type,
  };
}

function getElementAtomCountMap(itemId) {
  if (SPECIES_ATOM_VECTORS[itemId]) {
    return SPECIES_ATOM_VECTORS[itemId];
  }
  const molRecipe = MOLECULE_RECIPES.find((r) => r.type === itemId);
  if (molRecipe?.atoms) {
    return molRecipe.atoms;
  }
  return null;
}

function computeFormulaAndMolarMass(itemId, info, atomMap) {
  if (!atomMap) {
    return {
      formula: info?.formula || info?.symbol || itemId,
      molarMass: null,
      pills: [],
    };
  }
  let mass = 0;
  const pills = [];
  const formulaParts = [];

  for (const [el, count] of Object.entries(atomMap)) {
    const desc = ELEMENTAL_ATOM_SET.has(el) ? buildQuantumAtomDescriptor(el) : null;
    const sym = desc?.symbol || PARTICLE_INFO[el]?.symbol || el.slice(0, 2).toUpperCase();
    const atomicMass = desc ? desc.Z + desc.N : 12;
    mass += atomicMass * count;
    pills.push({ el, sym, count });
    formulaParts.push(`${sym}${count > 1 ? toSubscript(count) : ''}`);
  }

  return {
    formula: info?.formula || formulaParts.join(''),
    molarMass: Number(mass.toFixed(2)),
    pills,
  };
}

function disposeSceneObjects(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

function createBondCylinder(p1, p2, radius, mat) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len <= 0.001) return null;
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
  cyl.position.copy(mid);
  cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return cyl;
}

// --- TIER 1: SUBATOMIC 3D BUILDER ---
function buildSubatomicGroup(itemId, info) {
  const group = new THREE.Group();
  const baseColor = new THREE.Color(info?.color || '#38bdf8');
  const recipe = RECIPES.find((r) => r.type === itemId);

  if (COMPOSITE_SUBATOMIC_IDS.has(itemId) && recipe?.ingredients) {
    // Translucent QCD confinement shell
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 24, 24),
      new THREE.MeshStandardMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.14,
        roughness: 0.4,
        metalness: 0.1,
        depthWrite: false,
      })
    );
    group.add(shell);

    // Valence quark / nucleon list
    const constituents = [];
    Object.entries(recipe.ingredients).forEach(([cType, cnt]) => {
      for (let i = 0; i < Math.min(cnt, 6); i++) {
        constituents.push(cType);
      }
    });

    const colorChargePalette = [0xf43f5e, 0x22c55e, 0x3b82f6, 0xf59e0b];
    const positions = [];
    const quarkGroup = new THREE.Group();
    quarkGroup.name = 'spinGroup';

    constituents.forEach((cType, idx) => {
      const angle = (idx / Math.max(1, constituents.length)) * Math.PI * 2;
      const r = constituents.length === 2 ? 1.15 : 1.25;
      const pos = new THREE.Vector3(
        Math.cos(angle) * r,
        Math.sin(angle * 1.5) * 0.45,
        Math.sin(angle) * r
      );
      positions.push(pos);

      const cInfo = PARTICLE_INFO[cType];
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 20, 20),
        new THREE.MeshStandardMaterial({
          color: cInfo?.color ? new THREE.Color(cInfo.color) : colorChargePalette[idx % 4],
          emissive: colorChargePalette[idx % 4],
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.2,
        })
      );
      sphere.position.copy(pos);
      quarkGroup.add(sphere);
    });

    // Gluon flux-tube cylinders connecting valence constituents
    const fluxMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.72,
      roughness: 0.3,
    });
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const tube = createBondCylinder(positions[i], positions[j], 0.08, fluxMat);
        if (tube) quarkGroup.add(tube);
      }
    }
    group.add(quarkGroup);
    return group;
  }

  // Elementary particle: Quantum Spinor Core + Orthogonal Gauge-Field Rings + Wave-Packet Ribbon
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 2),
    new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: baseColor,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.35,
    })
  );
  group.add(core);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: baseColor,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    metalness: 0.5,
  });

  const ringsGroup = new THREE.Group();
  ringsGroup.name = 'spinGroup';
  [
    [0, 0, 0, 1.85],
    [Math.PI / 2, 0.35, 0, 2.2],
    [Math.PI / 3, Math.PI / 2, 0.4, 2.55],
  ].forEach(([rx, ry, rz, rad]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 10, 48), ringMat);
    ring.rotation.set(rx, ry, rz);
    ringsGroup.add(ring);
  });

  // Helical wave-packet curve
  const wavePts = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 4 - Math.PI * 2;
    wavePts.push(new THREE.Vector3(t * 0.55, Math.sin(t * 2) * 0.45, Math.cos(t * 2) * 0.45));
  }
  const waveCurve = new THREE.CatmullRomCurve3(wavePts);
  const waveMesh = new THREE.Mesh(
    new THREE.TubeGeometry(waveCurve, 48, 0.05, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: baseColor,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    })
  );
  ringsGroup.add(waveMesh);
  group.add(ringsGroup);
  return group;
}

// --- TIER 2: ATOM & ISOTOPE 3D BUILDER ---
function buildAtomGroup(atomDesc, atomViewMode) {
  const group = new THREE.Group();
  const protonMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.25,
  });
  const neutronMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x1e293b,
    emissiveIntensity: 0.2,
    roughness: 0.4,
    metalness: 0.3,
  });

  // Packed 3D Nucleus (capped visually at 36 spheres for heavy nuclei for 60fps performance)
  const totalNucleons = Math.max(1, Math.min(36, atomDesc.Z + atomDesc.N));
  const protonCountVis = Math.max(1, Math.round((atomDesc.Z / Math.max(1, atomDesc.Z + atomDesc.N)) * totalNucleons));
  const nucleonGeo = new THREE.SphereGeometry(totalNucleons === 1 ? 0.52 : 0.26, 14, 14);
  const phi = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < totalNucleons; i++) {
    const isProton = i < protonCountVis;
    const mesh = new THREE.Mesh(nucleonGeo, isProton ? protonMat : neutronMat);
    if (totalNucleons > 1) {
      const y = 1 - (i / (totalNucleons - 1)) * 2;
      const rShell = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const rad = 0.22 + 0.42 * Math.cbrt((i + 1) / totalNucleons);
      mesh.position.set(Math.cos(theta) * rShell * rad, y * rad, Math.sin(theta) * rShell * rad);
    }
    group.add(mesh);
  }

  if (atomViewMode === 'cloud') {
    const ptsCount = Math.min(2400, 500 + atomDesc.Z * 25);
    const pos = new Float32Array(ptsCount * 3);
    const col = new Float32Array(ptsCount * 3);
    const baseCol = new THREE.Color(atomDesc.color || '#38bdf8');
    let seed = atomDesc.Z * 997 + 13;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < ptsCount; i++) {
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const r = 1.1 + (-Math.log(Math.max(0.02, rand()))) * 1.15;
      const lobe = atomDesc.Z > 2 ? 0.65 + 0.55 * Math.abs(Math.cos(v)) : 1.0;
      pos[i * 3] = Math.sin(v) * Math.cos(u) * r * lobe;
      pos[i * 3 + 1] = Math.cos(v) * r;
      pos[i * 3 + 2] = Math.sin(v) * Math.sin(u) * r * lobe;
      col[i * 3] = baseCol.r;
      col[i * 3 + 1] = baseCol.g;
      col[i * 3 + 2] = baseCol.b;
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cloud = new THREE.Points(
      cloudGeo,
      new THREE.PointsMaterial({
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    cloud.name = 'spinGroup';
    group.add(cloud);
    return group;
  }

  // Concentric Bohr / Aufbau 3D Electron Shells
  const shells = atomDesc.shells || [1];
  const shellRingMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.35,
    roughness: 0.4,
  });
  const electronGeo = new THREE.SphereGeometry(0.14, 12, 12);
  const electronMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const shellsContainer = new THREE.Group();
  shellsContainer.name = 'spinGroup';
  shells.forEach((count, shellIdx) => {
    if (count <= 0) return;
    const shellPivot = new THREE.Group();
    const radius = 1.25 + shellIdx * 0.62;
    shellPivot.rotation.set(shellIdx * 0.48, shellIdx * 0.65, shellIdx * 0.25);

    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 8, 56), shellRingMat);
    shellPivot.add(orbitRing);

    const visibleElectrons = Math.min(count, 18);
    for (let e = 0; e < visibleElectrons; e++) {
      const a = (e / visibleElectrons) * Math.PI * 2;
      const eMesh = new THREE.Mesh(electronGeo, electronMat);
      eMesh.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      shellPivot.add(eMesh);
    }
    shellsContainer.add(shellPivot);
  });

  // Normalize radius
  const maxR = 1.25 + Math.max(0, shells.length - 1) * 0.62;
  if (maxR > 3.6) {
    shellsContainer.scale.setScalar(3.6 / maxR);
  }
  group.add(shellsContainer);
  return group;
}

// --- TIER 3A: ORGANELLE 3D BUILDER ---
function buildOrganelleGroup(itemId, info) {
  const group = new THREE.Group();
  group.name = 'spinGroup';
  const accent = new THREE.Color(info?.color || '#10b981');

  if (itemId === 'mitochondrion') {
    const outer = new THREE.Mesh(
      new THREE.CapsuleGeometry(1.3, 2.6, 12, 24),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.38,
        roughness: 0.35,
        depthWrite: false,
      })
    );
    outer.rotation.z = Math.PI / 2;
    group.add(outer);

    const cristaeMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xc2410c,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    for (let i = -3; i <= 3; i++) {
      const fold = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.14, 10, 24), cristaeMat);
      fold.position.x = i * 0.42;
      fold.rotation.y = Math.PI / 2;
      group.add(fold);
    }
    return group;
  }

  if (itemId === 'nucleus') {
    const env = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.32,
        roughness: 0.35,
        depthWrite: false,
      })
    );
    group.add(env);
    const nucleolus = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    group.add(nucleolus);
    const poreMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    for (let i = 0; i < 16; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const pore = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14), poreMat);
      pore.position.set(
        2.08 * Math.sin(phi) * Math.cos(theta),
        2.08 * Math.cos(phi),
        2.08 * Math.sin(phi) * Math.sin(theta)
      );
      pore.lookAt(0, 0, 0);
      group.add(pore);
    }
    return group;
  }

  if (itemId === 'ribosome') {
    const largeSub = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 22, 22),
      new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.35, metalness: 0.15 })
    );
    largeSub.scale.set(1.2, 0.85, 1.0);
    largeSub.position.y = 0.6;
    const smallSub = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.15 })
    );
    smallSub.scale.set(1.15, 0.72, 0.9);
    smallSub.position.y = -0.85;
    group.add(largeSub, smallSub);
    return group;
  }

  if (itemId === 'membrane') {
    const headMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 });
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        const topHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), headMat);
        topHead.position.set(x * 0.65, 0.85, z * 0.65);
        const botHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), headMat);
        botHead.position.set(x * 0.65, -0.85, z * 0.65);
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), tailMat);
        tail.position.set(x * 0.65, 0, z * 0.65);
        group.add(topHead, botHead, tail);
      }
    }
    return group;
  }

  if (itemId === 'chloroplast') {
    const outer = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 22, 18),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, transparent: true, opacity: 0.32, depthWrite: false })
    );
    outer.scale.set(1.4, 0.75, 0.95);
    group.add(outer);
    const discMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x14532d, emissiveIntensity: 0.4 });
    [-1.1, 0, 1.1].forEach((xPos) => {
      for (let s = -2; s <= 2; s++) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16), discMat);
        disc.position.set(xPos, s * 0.2, 0);
        group.add(disc);
      }
    });
    return group;
  }

  // Flagellum / Vacuole / CRISPR-Array procedural forms
  if (itemId === 'flagellum') {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i * 0.25;
      pts.push(new THREE.Vector3(-2.5 + i * 0.14, Math.sin(t) * 0.65, Math.cos(t) * 0.65));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.14, 10, false),
        new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.35 })
      )
    );
    const motor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 0.9, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
    );
    motor.rotation.z = Math.PI / 2;
    motor.position.x = -2.6;
    group.add(motor);
    return group;
  }

  // Default biological organelle capsule
  const vesicle = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 24, 24),
    new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.5,
      roughness: 0.3,
    })
  );
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.9, 1),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  group.add(vesicle, core);
  return group;
}

// --- TIER 3B: MOLECULE / COMPOUND 3D BUILDER (PubChem OR Deterministic CPK VSEPR/Lattice) ---
function buildMolecularGroup(itemId, atomMap, molViewMode) {
  const group = new THREE.Group();
  group.name = 'spinGroup';
  const radiusScale = molViewMode === 'vdw' ? 2.15 : 1.0;

  // 1. Exact PubChem 3D MMFF94s Conformer
  const conformer = PUBCHEM_3D_CONFORMERS[itemId];
  if (conformer) {
    const atomGeoCache = {};
    conformer.atoms.forEach((a) => {
      const r = (a.el === 'H' ? 0.24 : 0.4) * radiusScale;
      const key = `${a.el}-${radiusScale}`;
      if (!atomGeoCache[key]) atomGeoCache[key] = new THREE.SphereGeometry(r, 18, 18);
      const col = CPK_COLORS[a.el] || 0x38bdf8;
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.28,
        metalness: 0.18,
      });
      const mesh = new THREE.Mesh(atomGeoCache[key], mat);
      mesh.position.set(a.pos[0], a.pos[1], a.pos[2]);
      group.add(mesh);
    });

    if (molViewMode !== 'vdw') {
      const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.38, metalness: 0.4 });
      (conformer.bonds || []).forEach(([i, j, order = 1]) => {
        const a1 = conformer.atoms[i];
        const a2 = conformer.atoms[j];
        if (!a1 || !a2) return;
        const p1 = new THREE.Vector3(...a1.pos);
        const p2 = new THREE.Vector3(...a2.pos);
        const offsets = order === 3 ? [-0.09, 0, 0.09] : order === 2 ? [-0.06, 0.06] : [0];
        offsets.forEach((off) => {
          const cyl = createBondCylinder(p1, p2, 0.06, bondMat);
          if (cyl) {
            cyl.position.y += off;
            group.add(cyl);
          }
        });
      });
    }

    const box = new THREE.Box3().setFromObject(group);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 1.5);
    group.scale.setScalar(6.2 / maxDim);
    return group;
  }

  // 2. Deterministic CPK Ball-and-Stick / Lattice built from MOLECULE_RECIPES or SPECIES_ATOM_VECTORS
  const atomsList = [];
  if (atomMap) {
    // Place heavier / lower-count central atoms first, hydrogen ligands last
    const entries = Object.entries(atomMap).sort((a, b) => {
      if (a[0] === 'hydrogen') return 1;
      if (b[0] === 'hydrogen') return -1;
      return a[1] - b[1];
    });
    for (const [el, count] of entries) {
      const desc = ELEMENTAL_ATOM_SET.has(el) ? buildQuantumAtomDescriptor(el) : null;
      const sym = desc?.symbol || PARTICLE_INFO[el]?.symbol || 'C';
      const capped = Math.min(count, 28);
      for (let i = 0; i < capped && atomsList.length < 48; i++) {
        atomsList.push({ el, sym });
      }
    }
  }
  if (atomsList.length === 0) {
    atomsList.push({ el: 'carbon', sym: 'C' });
  }

  const positions = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const heavyCount = atomsList.filter((a) => a.sym !== 'H').length;

  atomsList.forEach((a, idx) => {
    let pos;
    if (atomsList.length === 1) {
      pos = new THREE.Vector3(0, 0, 0);
    } else if (atomsList.length === 2) {
      pos = new THREE.Vector3(idx === 0 ? -0.9 : 0.9, 0, 0);
    } else if (atomsList.length === 3) {
      pos = idx === 0 ? new THREE.Vector3(0, 0.35, 0) : new THREE.Vector3(idx === 1 ? -1.15 : 1.15, -0.45, 0);
    } else if (idx === 0) {
      pos = new THREE.Vector3(0, 0, 0);
    } else if (idx < heavyCount) {
      // Backbone / inner shell of heavy atoms on deterministic Fibonacci sphere
      const t = idx / Math.max(1, heavyCount);
      const y = 1 - 2 * t;
      const rRing = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * idx;
      const rad = heavyCount <= 5 ? 1.5 : 1.3 + 0.55 * Math.cbrt(idx);
      pos = new THREE.Vector3(Math.cos(theta) * rRing * rad, y * rad, Math.sin(theta) * rRing * rad);
    } else {
      // Outer hydrogen / ligand shell anchored near parent heavy atom
      const parentIdx = (idx - heavyCount) % Math.max(1, heavyCount);
      const parentPos = positions[parentIdx] || new THREE.Vector3();
      const t = (idx + 0.5) / atomsList.length;
      const y = 1 - 2 * t;
      const rRing = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * (idx + 3);
      const offset = new THREE.Vector3(Math.cos(theta) * rRing, y, Math.sin(theta) * rRing).multiplyScalar(1.05);
      pos = parentPos.clone().add(offset);
    }
    positions.push(pos);

    const r = (a.sym === 'H' ? 0.26 : 0.42) * radiusScale;
    const col = CPK_COLORS[a.sym] || 0x38bdf8;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, 16, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0.2 })
    );
    mesh.position.copy(pos);
    group.add(mesh);
  });

  if (molViewMode !== 'vdw' && positions.length > 1) {
    const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.4 });
    for (let i = 1; i < positions.length; i++) {
      // Connect each atom to its nearest previously placed neighbor
      let nearest = 0;
      let bestDist = Infinity;
      for (let j = 0; j < i; j++) {
        const d = positions[i].distanceTo(positions[j]);
        if (d < bestDist) {
          bestDist = d;
          nearest = j;
        }
      }
      const cyl = createBondCylinder(positions[nearest], positions[i], 0.065, bondMat);
      if (cyl) group.add(cyl);
    }
  }

  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1.5);
  group.scale.setScalar(6.0 / maxDim);
  return group;
}

export default function Spectroscope3D({ itemId }) {
  const mountRef = useRef(null);
  const [atomViewMode, setAtomViewMode] = useState('shells'); // 'shells' | 'cloud'
  const [molViewMode, setMolViewMode] = useState('ball-stick'); // 'ball-stick' | 'vdw'
  const [spectrumMode, setSpectrumMode] = useState('emission'); // 'emission' | 'absorption'
  const [hoveredLine, setHoveredLine] = useState(null);

  const info = useMemo(
    () => MATTER_DEFINITIONS[itemId] || getMatterInfo(itemId) || { name: itemId || 'Specimen', color: '#38bdf8' },
    [itemId]
  );

  const tier = useMemo(() => classifySpecimenTier(itemId, info), [itemId, info]);

  const quantumNumbers = useMemo(
    () => (tier === 'subatomic' ? getStandardModelQuantumNumbers(itemId, info) : null),
    [tier, itemId, info]
  );

  const atomDesc = useMemo(
    () => (tier === 'atomic' ? resolveAtomicTelemetry(itemId) : null),
    [tier, itemId]
  );

  const atomMap = useMemo(
    () => (tier === 'molecular' ? getElementAtomCountMap(itemId) : null),
    [tier, itemId]
  );

  const molMetrics = useMemo(
    () => (tier === 'molecular' ? computeFormulaAndMolarMass(itemId, info, atomMap) : null),
    [tier, itemId, info, atomMap]
  );

  const spectralData = useMemo(() => {
    if (tier === 'atomic') {
      const elKey = atomDesc?.baseElementType || itemId;
      return getSpectralLinesForItem(elKey, [elKey]);
    }
    if (tier === 'molecular' && atomMap) {
      return getSpectralLinesForItem(itemId, Object.keys(atomMap));
    }
    return null;
  }, [tier, itemId, atomDesc, atomMap]);

  const irBands = useMemo(() => NIST_IR_SPECTRA[itemId] || null, [itemId]);

  useEffect(() => {
    if (!itemId || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 2.2, 8.2);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 18;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    keyLight.position.set(8, 10, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.65);
    rimLight.position.set(-8, -6, -6);
    scene.add(rimLight);

    let rootGroup;
    if (tier === 'subatomic') {
      rootGroup = buildSubatomicGroup(itemId, info);
    } else if (tier === 'atomic' && atomDesc) {
      rootGroup = buildAtomGroup(atomDesc, atomViewMode);
    } else if (tier === 'organelle') {
      rootGroup = buildOrganelleGroup(itemId, info);
    } else {
      rootGroup = buildMolecularGroup(itemId, atomMap, molViewMode);
    }
    scene.add(rootGroup);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const spinner = rootGroup.getObjectByName('spinGroup') || rootGroup;
      spinner.rotation.y += 0.0065;
      if (tier === 'subatomic') {
        spinner.rotation.x += 0.0035;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      disposeSceneObjects(rootGroup);
      scene.clear();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [itemId, info, tier, atomDesc, atomViewMode, atomMap, molViewMode]);

  if (!itemId) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
        Select a specimen from the Universal Codex to begin 3D spectroscopy.
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#050914] rounded-2xl overflow-hidden border border-cyan-500/20">
      {/* 3D Viewport */}
      <div className="relative flex-1 min-h-[240px] w-full bg-[radial-gradient(circle_at_center,_#0b162a_0%,_#04070e_75%)]">
        <div ref={mountRef} className="w-full h-full" />

        {/* Top-Left Specimen Badge */}
        <div className="absolute top-3 left-3 pointer-events-none flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-wider">
              {tier === 'subatomic'
                ? 'Tier 1 • Standard Model'
                : tier === 'atomic'
                ? 'Tier 2 • Quantum Atom'
                : tier === 'organelle'
                ? 'Tier 3 • Sub-Cellular Organelle'
                : PUBCHEM_3D_CONFORMERS[itemId]
                ? 'Tier 3 • PubChem MMFF94s 3D'
                : 'Tier 3 • CPK Molecular Geometry'}
            </span>
          </div>
          <h3 className="text-lg font-black text-white tracking-tight">
            {info.name}
            {molMetrics?.formula ? (
              <span className="ml-2 text-cyan-300 font-mono text-sm">{molMetrics.formula}</span>
            ) : atomDesc?.symbol ? (
              <span className="ml-2 text-amber-300 font-mono text-sm">
                ({atomDesc.symbol}, Z={atomDesc.Z})
              </span>
            ) : null}
          </h3>
        </div>

        {/* Top-Right View Mode Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {tier === 'atomic' && (
            <div className="flex bg-[#070d1a]/90 border border-cyan-500/30 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setAtomViewMode('shells')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  atomViewMode === 'shells' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Orbiting Shells
              </button>
              <button
                type="button"
                onClick={() => setAtomViewMode('cloud')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  atomViewMode === 'cloud' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Quantum Cloud
              </button>
            </div>
          )}

          {tier === 'molecular' && (
            <div className="flex bg-[#070d1a]/90 border border-cyan-500/30 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setMolViewMode('ball-stick')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  molViewMode === 'ball-stick' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Ball &amp; Stick
              </button>
              <button
                type="button"
                onClick={() => setMolViewMode('vdw')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  molViewMode === 'vdw' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Space-Filling (vdW)
              </button>
            </div>
          )}
        </div>

        <div className="absolute bottom-2 right-3 text-[9px] font-mono text-slate-500 pointer-events-none">
          Drag to orbit • Scroll to zoom
        </div>
      </div>

      {/* Bottom Tier-Accurate Telemetry Panel */}
      <div className="shrink-0 bg-[#070d1a] border-t border-cyan-500/20 p-4">
        {/* TIER 1: STANDARD MODEL QUANTUM NUMBERS (Zero fake optical bars!) */}
        {tier === 'subatomic' && quantumNumbers && (
          <div className="space-y-3" data-testid="spectroscope-tier1-quantum">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-300">
                ⚛️ Standard Model Quantum Numbers
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Subatomic regime — no atomic optical emission transitions
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
              <TelemetryBox label="Classification" value={quantumNumbers.classification} accent="text-cyan-300" />
              <TelemetryBox label="Electric Charge (Q)" value={quantumNumbers.charge} accent="text-amber-300" />
              <TelemetryBox label="Rest Mass" value={quantumNumbers.mass} accent="text-emerald-300" />
              <TelemetryBox label="Intrinsic Spin" value={quantumNumbers.spin} accent="text-indigo-300" />
              <TelemetryBox label="Interaction" value={quantumNumbers.interaction} accent="text-rose-300" />
            </div>
          </div>
        )}

        {/* TIER 2: ATOMIC QUANTUM SHELLS + NIST ASD OPTICAL SPECTRUM */}
        {tier === 'atomic' && atomDesc && (
          <div className="space-y-3" data-testid="spectroscope-tier2-atomic">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-200 font-bold">
                  Z = {atomDesc.Z} Protons
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  N = {atomDesc.N} Neutrons
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                  A = {atomDesc.A}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-indigo-200">
                  {atomDesc.electronConfig}
                </span>
              </div>

              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setSpectrumMode('emission')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    spectrumMode === 'emission' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400'
                  }`}
                >
                  Emission Lines
                </button>
                <button
                  type="button"
                  onClick={() => setSpectrumMode('absorption')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    spectrumMode === 'absorption' ? 'bg-amber-500/25 text-amber-200 font-bold' : 'text-slate-400'
                  }`}
                >
                  Absorption (Fraunhofer)
                </button>
              </div>
            </div>

            {/* Authentic NIST ASD 380–750 nm Optical Bar */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>
                  NIST ASD Optical Spectrum (380–750 nm) — {spectralData?.source || 'Atomic Transition Signature'}
                </span>
                {hoveredLine && (
                  <span className="text-cyan-300 font-bold">
                    {hoveredLine.nm} nm • {hoveredLine.label}
                  </span>
                )}
              </div>
              <div
                className="relative h-9 w-full rounded-lg overflow-hidden border border-slate-700"
                style={{
                  background:
                    spectrumMode === 'absorption'
                      ? 'linear-gradient(to right, #4c1d95 0%, #2563eb 18%, #06b6d4 35%, #22c55e 52%, #eab308 68%, #f97316 82%, #dc2626 100%)'
                      : '#02050b',
                }}
              >
                {(spectralData?.lines || []).map((line, idx) => {
                  const pct = Math.max(0, Math.min(100, ((line.nm - 380) / (750 - 380)) * 100));
                  const hex = wavelengthToHex(line.nm);
                  return (
                    <div
                      key={`${line.nm}-${idx}`}
                      onMouseEnter={() => setHoveredLine(line)}
                      onMouseLeave={() => setHoveredLine(null)}
                      title={`${line.nm} nm (${line.label})`}
                      style={{
                        left: `${pct}%`,
                        backgroundColor: spectrumMode === 'absorption' ? '#02050b' : hex,
                        boxShadow: spectrumMode === 'absorption' ? 'none' : `0 0 8px ${hex}`,
                        opacity: Math.max(0.45, line.intensity || 0.8),
                      }}
                      className="absolute top-0 bottom-0 w-[3px] -translate-x-1/2 cursor-crosshair transition-transform hover:scale-x-150"
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                <span>380 nm (UV)</span>
                <span>480 nm (Blue)</span>
                <span>560 nm (Green)</span>
                <span>650 nm (Red)</span>
                <span>750 nm (IR)</span>
              </div>
            </div>
          </div>
        )}

        {/* TIER 3: MOLECULAR FORMULA, MOLAR MASS, COMPOSITION & NIST FTIR */}
        {tier === 'molecular' && molMetrics && (
          <div className="space-y-3" data-testid="spectroscope-tier3-molecular">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-950/90 border border-cyan-400/40 text-cyan-200 font-bold">
                  Formula: {molMetrics.formula}
                </span>
                {molMetrics.molarMass !== null && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-400/35 text-emerald-200 font-bold">
                    Molar Mass: {molMetrics.molarMass} g/mol
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {molMetrics.pills.map((p) => (
                  <span
                    key={p.el}
                    className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-200"
                  >
                    {p.sym} ×{p.count}
                  </span>
                ))}
              </div>
            </div>

            {irBands ? (
              <div>
                <div className="text-[10px] font-mono text-teal-300 font-bold uppercase mb-1.5">
                  NIST SRD 69 FTIR Vibrational Bands (4000–500 cm⁻¹)
                </div>
                <div className="flex flex-wrap gap-2">
                  {irBands.map((band, i) => (
                    <div
                      key={`${band.cm1}-${i}`}
                      className="px-2.5 py-1 rounded-lg bg-[#0b1526] border border-teal-500/30 text-[10px] font-mono"
                    >
                      <span className="text-teal-300 font-bold">{band.cm1} cm⁻¹</span>
                      <span className="text-slate-400 mx-1">•</span>
                      <span className="text-white font-semibold">{band.bond}</span>
                      <span className="text-slate-400 ml-1">({band.mode})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-[11px] font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Constituent Elemental Optical Signature:{' '}
                  <strong className="text-cyan-300">
                    {molMetrics.pills.map((p) => p.sym).join(' + ') || info.name}
                  </strong>
                </span>
                <span className="text-slate-500">
                  {ELEMENT_SYMBOLS.length > 0 ? info.category || 'Compound' : ''}
                </span>
              </div>
            )}
          </div>
        )}

        {/* TIER 3B: ORGANELLE TELEMETRY */}
        {tier === 'organelle' && (
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs" data-testid="spectroscope-tier3-organelle">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-black">
                🧬 Sub-Cellular Organelle Structural Model
              </div>
              <p className="text-slate-300 text-xs mt-1">{info.description || 'Specialized eukaryotic sub-cellular machinery.'}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold uppercase">
              Biology Stop 2–3 Asset
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

const TelemetryBox = ({ label, value, accent }) => (
  <div className="p-2.5 rounded-xl bg-[#0b1222] border border-white/[0.06] flex flex-col gap-0.5">
    <span className="text-[9px] uppercase tracking-wider text-slate-500">{label}</span>
    <span className={`font-bold truncate ${accent}`} title={String(value)}>
      {value}
    </span>
  </div>
);
