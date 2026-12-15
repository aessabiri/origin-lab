import { PARTICLE_TYPES } from '../constants/particles.js';
import { RECIPES } from '../recipes.js';
import { MOLECULE_RECIPES } from '../constants/moleculeRecipes.js';
import { POLYPEPTIDE_RECIPES } from '../constants/polypeptideRecipes.js';
import { getMatterInfo } from '../constants/matterRegistry.js';
import {
  SPECIES_ATOM_VECTORS,
  ELEMENTAL_ATOM_SET,
} from '../core/conservation/speciesFormulaRegistry.js';
import { buildQuantumAtomDescriptor } from '../particle-lab/utils/atomicOrbitalGenerator.js';
import { REACTIONS } from '../chemistry-lab/data/reactions.js';

const ELEMENTARY_TYPES = new Set([
  PARTICLE_TYPES.UP_QUARK,
  PARTICLE_TYPES.DOWN_QUARK,
  PARTICLE_TYPES.CHARM_QUARK,
  PARTICLE_TYPES.STRANGE_QUARK,
  PARTICLE_TYPES.TOP_QUARK,
  PARTICLE_TYPES.BOTTOM_QUARK,
  PARTICLE_TYPES.ANTI_UP_QUARK,
  PARTICLE_TYPES.ANTI_DOWN_QUARK,
  PARTICLE_TYPES.ANTI_CHARM_QUARK,
  PARTICLE_TYPES.ANTI_BOTTOM_QUARK,
  PARTICLE_TYPES.ELECTRON,
  PARTICLE_TYPES.POSITRON,
  PARTICLE_TYPES.MUON,
  PARTICLE_TYPES.TAU,
  PARTICLE_TYPES.ELECTRON_NEUTRINO,
  PARTICLE_TYPES.ELECTRON_ANTINEUTRINO,
  PARTICLE_TYPES.MUON_NEUTRINO,
  PARTICLE_TYPES.TAU_NEUTRINO,
  PARTICLE_TYPES.PHOTON,
  PARTICLE_TYPES.GLUON,
  PARTICLE_TYPES.W_BOSON,
  PARTICLE_TYPES.Z_BOSON,
  PARTICLE_TYPES.HIGGS_BOSON,
]);

const ORGANELLE_AND_RADIATION_FALLBACKS = {
  chloroplast: { phospholipid: 4, heme: 2, atp: 2, dna: 1 },
  flagellum: { 'glycyl-alanine': 4, atp: 2 },
  vacuole: { phospholipid: 4, water: 6 },
  'crispr-array': { dna: 2, rna: 2 },
  'gamma-ray': { [PARTICLE_TYPES.PHOTON]: 1 },
};

// Get direct constituent ingredients for any particle / atom / molecule / organelle
export const getDirectIngredients = (type) => {
  if (!type) return [];

  // 0. Elementary Particles (No sub-constituents)
  if (ELEMENTARY_TYPES.has(type)) {
    return [];
  }

  // 1. Check in RECIPES (Hadrons, Isotopes, Atoms, Organelles, Alloys)
  const recipe = RECIPES.find((r) => r.type === type);
  if (recipe && recipe.ingredients) {
    return Object.entries(recipe.ingredients).map(([childType, count]) => ({
      type: childType,
      count: Number(count),
    }));
  }

  // 2. Check in MOLECULE_RECIPES
  const moleculeRecipe = MOLECULE_RECIPES.find((r) => r.type === type);
  if (moleculeRecipe && moleculeRecipe.atoms) {
    return Object.entries(moleculeRecipe.atoms).map(([atomType, count]) => ({
      type: atomType,
      count: Number(count),
    }));
  }

  // 3. Check in POLYPEPTIDE_RECIPES
  const polypeptideRecipe = POLYPEPTIDE_RECIPES.find((r) => r.type === type);
  if (polypeptideRecipe && polypeptideRecipe.molecules) {
    return Object.entries(polypeptideRecipe.molecules).map(([molType, count]) => ({
      type: molType,
      count: Number(count),
    }));
  }

  // 4. Organelle & Radiation fallbacks
  if (ORGANELLE_AND_RADIATION_FALLBACKS[type]) {
    return Object.entries(ORGANELLE_AND_RADIATION_FALLBACKS[type]).map(([childType, count]) => ({
      type: childType,
      count: Number(count),
    }));
  }

  // 5. Canonical Stoichiometric Atom Vectors (all Phase 13/14 compounds, salts, oxides, biomolecules, alloys)
  if (!ELEMENTAL_ATOM_SET.has(type) && SPECIES_ATOM_VECTORS[type]) {
    return Object.entries(SPECIES_ATOM_VECTORS[type]).map(([el, count]) => ({
      type: el,
      count: Number(count),
    }));
  }

  // 6. All 118 Periodic Elements via deterministic Aufbau/Nucleon descriptor (strictly guarded!)
  if (ELEMENTAL_ATOM_SET.has(type)) {
    const desc = buildQuantumAtomDescriptor(type);
    if (desc && desc.Z > 0) {
      const list = [{ type: PARTICLE_TYPES.PROTON, count: desc.Z }];
      if (desc.N > 0) {
        list.push({ type: PARTICLE_TYPES.NEUTRON, count: desc.N });
      }
      list.push({ type: PARTICLE_TYPES.ELECTRON, count: desc.Z });
      return list;
    }
  }

  return [];
};

// Build recursive lineage tree
export const buildLineageTree = (rootType, count = 1, visited = new Set()) => {
  if (!rootType) return null;

  const info = getMatterInfo(rootType) || {};
  const directIngredients = getDirectIngredients(rootType);

  const node = {
    type: rootType,
    count,
    name: info.name || rootType,
    color: info.color || '#38bdf8',
    category: info.category || 'Matter',
    source: info.source || 'Database',
    description: info.description || '',
    mass: info.mass || '',
    charge: info.charge ?? 0,
    children: [],
  };

  if (directIngredients.length > 0 && !visited.has(rootType)) {
    const nextVisited = new Set(visited).add(rootType);
    node.children = directIngredients.map((ing) =>
      buildLineageTree(ing.type, ing.count, nextVisited)
    );
  }

  return node;
};

// Aggregate total fundamental quarks, leptons, and charge
export const aggregateFundamentalConstituents = (type) => {
  const totals = {
    [PARTICLE_TYPES.UP_QUARK]: 0,
    [PARTICLE_TYPES.DOWN_QUARK]: 0,
    [PARTICLE_TYPES.ELECTRON]: 0,
    other: {},
  };

  let totalCharge = 0;

  function traverse(currentType, multiplier, pathVisited) {
    const children = pathVisited.has(currentType) ? [] : getDirectIngredients(currentType);
    if (children.length === 0) {
      if (totals[currentType] !== undefined) {
        totals[currentType] += multiplier;
      } else {
        totals.other[currentType] = (totals.other[currentType] || 0) + multiplier;
      }

      if (currentType === PARTICLE_TYPES.UP_QUARK) totalCharge += multiplier * (2 / 3);
      else if (currentType === PARTICLE_TYPES.DOWN_QUARK) totalCharge += multiplier * (-1 / 3);
      else if (currentType === PARTICLE_TYPES.ELECTRON) totalCharge += multiplier * -1;
      else if (currentType === PARTICLE_TYPES.POSITRON) totalCharge += multiplier * 1;
      else if (currentType === PARTICLE_TYPES.ANTI_UP_QUARK) totalCharge += multiplier * (-2 / 3);
      else if (currentType === PARTICLE_TYPES.ANTI_DOWN_QUARK) totalCharge += multiplier * (1 / 3);
      else if (currentType === PARTICLE_TYPES.CHARM_QUARK || currentType === PARTICLE_TYPES.TOP_QUARK) {
        totalCharge += multiplier * (2 / 3);
      } else if (
        currentType === PARTICLE_TYPES.STRANGE_QUARK ||
        currentType === PARTICLE_TYPES.BOTTOM_QUARK
      ) {
        totalCharge += multiplier * (-1 / 3);
      } else if (currentType === PARTICLE_TYPES.ANTI_CHARM_QUARK) {
        totalCharge += multiplier * (-2 / 3);
      } else if (currentType === PARTICLE_TYPES.ANTI_BOTTOM_QUARK) {
        totalCharge += multiplier * (1 / 3);
      } else if (currentType === PARTICLE_TYPES.MUON || currentType === PARTICLE_TYPES.TAU) {
        totalCharge += multiplier * -1;
      }
      return;
    }

    const nextVisited = new Set(pathVisited).add(currentType);
    children.forEach((child) => {
      traverse(child.type, multiplier * child.count, nextVisited);
    });
  }

  if (type) {
    traverse(type, 1, new Set());
  }

  return {
    upQuarks: totals[PARTICLE_TYPES.UP_QUARK],
    downQuarks: totals[PARTICLE_TYPES.DOWN_QUARK],
    electrons: totals[PARTICLE_TYPES.ELECTRON],
    other: totals.other,
    netCharge: Math.round(totalCharge * 100) / 100,
  };
};

// Bidirectional Downstream Synthesis Pathways ("Used To Forge ->")
export const getDownstreamPathways = (type, limit = 12) => {
  if (!type) return [];

  const pathways = [];
  const seenKeys = new Set();

  const pushCraft = (targetType, sourceLabel) => {
    if (!targetType || targetType === type) return;
    const key = `craft:${targetType}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    const info = getMatterInfo(targetType) || {};
    pathways.push({
      kind: 'craft',
      targetType,
      name: info.name || targetType,
      category: info.category || sourceLabel,
      color: info.color || '#38bdf8',
      sourceLabel,
    });
  };

  for (const r of RECIPES) {
    if (r?.ingredients && r.ingredients[type] > 0) {
      pushCraft(r.type, 'Nuclear / Particle Forge');
    }
  }

  for (const r of MOLECULE_RECIPES) {
    if (r?.atoms && r.atoms[type] > 0) {
      pushCraft(r.type, 'Molecular Bond');
    }
  }

  for (const r of POLYPEPTIDE_RECIPES) {
    if (r?.molecules && r.molecules[type] > 0) {
      pushCraft(r.type, 'Biopolymer Chain');
    }
  }

  for (const [orgId, ingMap] of Object.entries(ORGANELLE_AND_RADIATION_FALLBACKS)) {
    if (ingMap[type] > 0) {
      pushCraft(orgId, 'Organelle Assembly');
    }
  }

  const matchingReactions = REACTIONS.filter(
    (r) => (r?.inputs && r.inputs[type] > 0) || r?.catalyst === type
  );
  const nonShortcut = matchingReactions.filter((r) => !r.isElementalShortcut);
  const orderedReactions = nonShortcut.length > 0 ? nonShortcut : matchingReactions;

  for (const r of orderedReactions) {
    const outputs = Object.keys(r.outputs || {}).filter((o) => o !== type);
    const primaryTarget = outputs[0] || Object.keys(r.outputs || {})[0];
    const key = `rxn:${r.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    pathways.push({
      kind: 'reaction',
      reactionId: r.id,
      targetType: primaryTarget || null,
      name: r.name,
      equation: r.equation,
      category: r.catalyst === type ? 'Catalyzed Reaction' : r.category || 'Chemical Reaction',
      deltaHKjMol: r.deltaHKjMol,
      outputs,
      isCatalyst: r.catalyst === type,
    });
  }

  return pathways.slice(0, limit);
};
