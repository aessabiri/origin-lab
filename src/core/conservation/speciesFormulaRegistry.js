import { PARTICLE_INFO } from '../../constants/particles.js';
import { MOLECULE_RECIPES } from '../../constants/moleculeRecipes.js';

export const DIATOMIC_GAS_ELEMENTS = new Set([
  'hydrogen',
  'oxygen',
  'nitrogen',
  'chlorine',
  'fluorine',
  'bromine',
  'iodine',
]);

export const ELEMENTAL_ATOM_SET = new Set(
  Object.entries(PARTICLE_INFO)
    .filter(([, info]) => info?.category === 'Atom')
    .map(([id]) => id)
);

/**
 * Canonical IUPAC / repeat-unit elemental atom vectors for condensed macromolecules,
 * alloys, semiconductor lattice cells, and chemistry aliases.
 */
const CANONICAL_SPECIES_ATOMS = {
  'vinegar': { carbon: 2, hydrogen: 4, oxygen: 2 },
  'acetic-acid': { carbon: 2, hydrogen: 4, oxygen: 2 },
  'sodium-acetate': { carbon: 2, hydrogen: 3, oxygen: 2, sodium: 1 },
  'ammonium-chloride': { nitrogen: 1, hydrogen: 4, chlorine: 1 },
  'sodium-chloride': { sodium: 1, chlorine: 1 },
  'hydrochloric-acid': { hydrogen: 1, chlorine: 1 },
  'ammonium-hydroxide': { nitrogen: 1, hydrogen: 5, oxygen: 1 },
  'nitric-acid': { hydrogen: 1, nitrogen: 1, oxygen: 3 },
  'sulfuric-acid': { hydrogen: 2, sulfur: 1, oxygen: 4 },
  'sodium-hydroxide': { sodium: 1, oxygen: 1, hydrogen: 1 },
  'hydrogen-peroxide': { hydrogen: 2, oxygen: 2 },
  'ozone': { oxygen: 3 },
  'lithium-hydroxide': { lithium: 1, oxygen: 1, hydrogen: 1 },
  'potassium-hydroxide': { potassium: 1, oxygen: 1, hydrogen: 1 },
  'magnesium-oxide': { magnesium: 1, oxygen: 1 },
  'calcium-oxide': { calcium: 1, oxygen: 1 },
  'calcium-hydroxide': { calcium: 1, oxygen: 2, hydrogen: 2 },
  'calcium-carbonate': { calcium: 1, carbon: 1, oxygen: 3 },
  'barium-chloride': { barium: 1, chlorine: 2 },
  'barium-sulfate': { barium: 1, sulfur: 1, oxygen: 4 },
  'aluminium-oxide': { aluminium: 2, oxygen: 3 },
  'titanium-dioxide': { titanium: 1, oxygen: 2 },
  'chromium-oxide': { chromium: 2, oxygen: 3 },
  'cobalt-chloride': { cobalt: 1, chlorine: 2 },
  'nickel-oxide': { nickel: 1, oxygen: 1 },
  'zinc-chloride': { zinc: 1, chlorine: 2 },
  'silver-nitrate': { silver: 1, nitrogen: 1, oxygen: 3 },
  'silver-chloride': { silver: 1, chlorine: 1 },
  'sodium-nitrate': { sodium: 1, nitrogen: 1, oxygen: 3 },
  'ammonium-nitrate': { nitrogen: 2, hydrogen: 4, oxygen: 3 },
  'potassium-iodide': { potassium: 1, iodine: 1 },
  'potassium-nitrate': { potassium: 1, nitrogen: 1, oxygen: 3 },
  'lead-nitrate': { lead: 1, nitrogen: 2, oxygen: 6 },
  'lead-iodide': { lead: 1, iodine: 2 },
  'uranium-dioxide': { uranium: 1, oxygen: 2 },
  'glycylglycine': { carbon: 4, hydrogen: 8, nitrogen: 2, oxygen: 3 },
  'glycyl-alanine': { carbon: 5, hydrogen: 10, nitrogen: 2, oxygen: 3 },
  'baking-soda': { sodium: 1, hydrogen: 1, carbon: 1, oxygen: 3 },
  'glucose': { carbon: 6, hydrogen: 12, oxygen: 6 },
  'fructose': { carbon: 6, hydrogen: 12, oxygen: 6 },
  'cellulose': { carbon: 6, hydrogen: 10, oxygen: 5 },
  // Tricaprylin (glycerol + 3 C8H16O2 - 3 H2O)
  'lipid': { carbon: 27, hydrogen: 50, oxygen: 6 },
  // Diacylglycerophosphate (glycerol + 2 C8H16O2 + H3PO4 - 2 H2O)
  'phospholipid': { carbon: 19, hydrogen: 39, oxygen: 9, phosphorus: 1 },
  // Ribonucleotide & Deoxyribonucleotide monophosphates (dehydrated condensation forms)
  'nucleotide-a': { carbon: 10, hydrogen: 14, nitrogen: 5, oxygen: 7, phosphorus: 1 },
  'nucleotide-g': { carbon: 10, hydrogen: 14, nitrogen: 5, oxygen: 8, phosphorus: 1 },
  'nucleotide-c': { carbon: 9, hydrogen: 14, nitrogen: 3, oxygen: 8, phosphorus: 1 },
  'nucleotide-u': { carbon: 9, hydrogen: 13, nitrogen: 2, oxygen: 9, phosphorus: 1 },
  'nucleotide-t': { carbon: 10, hydrogen: 15, nitrogen: 2, oxygen: 8, phosphorus: 1 },
  'atp': { carbon: 10, hydrogen: 16, nitrogen: 5, oxygen: 13, phosphorus: 3 },
  // Polymerized RNA repeat unit (AMP - H2O) & DNA 2'-deoxyadenosine unit (AMP + H2 - H2O)
  'rna': { carbon: 10, hydrogen: 12, nitrogen: 5, oxygen: 6, phosphorus: 1 },
  'dna': { carbon: 10, hydrogen: 14, nitrogen: 5, oxygen: 6, phosphorus: 1 },
  // Reduced NADH (C21H29N7O14P2) & Heme B (C34H32FeN4O4)
  'nadh': { carbon: 21, hydrogen: 29, nitrogen: 7, oxygen: 14, phosphorus: 2 },
  'heme': { carbon: 34, hydrogen: 32, iron: 1, nitrogen: 4, oxygen: 4 },
  // Metallurgy & Semiconductor unit cells
  'silicon-dioxide': { silicon: 1, oxygen: 2 },
  'ultrapure-silicon': { silicon: 1 },
  'n-doped-silicon': { silicon: 2, phosphorus: 1 },
  'p-doped-silicon': { silicon: 2, boron: 1 },
  'refined-copper': { copper: 1 },
  'steel': { iron: 5, carbon: 1 },
  'bronze': { copper: 3, tin: 1 },
};

const RECIPE_ELEMENTAL_MAP = {};
for (const recipe of MOLECULE_RECIPES) {
  if (!recipe?.type || !recipe?.atoms) continue;
  const keys = Object.keys(recipe.atoms);
  if (keys.length > 0 && keys.every((k) => ELEMENTAL_ATOM_SET.has(k))) {
    RECIPE_ELEMENTAL_MAP[recipe.type] = { ...recipe.atoms };
  }
}

export const SPECIES_ATOM_VECTORS = {
  ...RECIPE_ELEMENTAL_MAP,
  ...CANONICAL_SPECIES_ATOMS,
};

export function getSpeciesAtomVector(speciesId) {
  if (!speciesId) return null;
  if (SPECIES_ATOM_VECTORS[speciesId]) {
    return SPECIES_ATOM_VECTORS[speciesId];
  }
  if (ELEMENTAL_ATOM_SET.has(speciesId)) {
    return { [speciesId]: DIATOMIC_GAS_ELEMENTS.has(speciesId) ? 2 : 1 };
  }
  return null;
}

export function verifyReactionConservation(reaction) {
  const reactantAtoms = {};
  const productAtoms = {};
  const unmapped = [];

  for (const [id, coeff] of Object.entries(reaction?.inputs || {})) {
    const vec = getSpeciesAtomVector(id);
    if (!vec) {
      unmapped.push(id);
      continue;
    }
    for (const [el, count] of Object.entries(vec)) {
      reactantAtoms[el] = (reactantAtoms[el] || 0) + coeff * count;
    }
  }

  for (const [id, coeff] of Object.entries(reaction?.outputs || {})) {
    const vec = getSpeciesAtomVector(id);
    if (!vec) {
      unmapped.push(id);
      continue;
    }
    for (const [el, count] of Object.entries(vec)) {
      productAtoms[el] = (productAtoms[el] || 0) + coeff * count;
    }
  }

  const allElements = new Set([...Object.keys(reactantAtoms), ...Object.keys(productAtoms)]);
  const delta = {};
  for (const el of allElements) {
    const d = (productAtoms[el] || 0) - (reactantAtoms[el] || 0);
    if (Math.abs(d) > 1e-6) {
      delta[el] = Number(d.toFixed(6));
    }
  }

  return {
    balanced: unmapped.length === 0 && Object.keys(delta).length === 0,
    delta,
    reactantAtoms,
    productAtoms,
    unmapped,
  };
}
