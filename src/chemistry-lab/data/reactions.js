import { MOLECULE_RECIPES } from '../../constants/moleculeRecipes.js';
import { PARTICLE_TYPES, PARTICLE_INFO } from '../../constants/particles.js';

const MANUAL_REACTIONS = [
  // Vinegar + Baking Soda -> Sodium Acetate + CO2 + Water (CH3COOH + NaHCO3 -> CH3COONa + CO2 + H2O)
  {
    inputs: { 'vinegar': 1, 'baking-soda': 1 },
    conditions: { tempMin: 0, pressureMin: 1 },
    outputs: { 'sodium-acetate': 1, 'carbon-dioxide': 1, 'water': 1 },
    visual: 'bubble',
    heat: -20 // Endothermic (Cooling)
  },
  // Iron + Oxygen -> Iron Oxide (Rust)
  {
    inputs: { 'iron': 4, 'oxygen': 3 },
    conditions: { tempMin: 100 },
    outputs: { 'iron-oxide': 2 }, // 4Fe + 3O2 -> 2Fe2O3
    visual: 'solidify',
    heat: 30 // Exothermic
  },
  // Sulfur + Oxygen -> Sulfur Dioxide
  {
    inputs: { 'sulfur': 1, 'oxygen': 1 },
    conditions: { tempMin: 100 },
    outputs: { 'sulfur-dioxide': 1 },
    visual: 'fume',
    heat: 50
  },
  // Hydrogen + Nitrogen <=> Ammonia (Reversible Haber-Bosch Equilibrium)
  {
    inputs: { 'hydrogen': 3, 'nitrogen': 1 },
    conditions: { tempMin: 200, pressureMin: 50 },
    outputs: { 'ammonia': 2 },
    catalyst: 'iron',
    reversible: true,
    eaKjMol: 68,
    deltaHKjMol: -92.4,
    deltaSJmolK: -198.8,
    visual: 'steam',
    heat: 40
  },
  // Water + CO2 <=> Carbonic Acid (Reversible Ocean Buffer Equilibrium)
  {
    inputs: { 'water': 1, 'carbon-dioxide': 1 },
    conditions: { pressureMin: 5 },
    outputs: { 'carbonic-acid': 1 },
    reversible: true,
    eaKjMol: 24,
    deltaHKjMol: -20.4,
    deltaSJmolK: -85,
    visual: 'dissolve',
    heat: 5
  },
  // Contact Process: 2 H2O + 2 SO2 + O2 -> 2 H2SO4
  {
    inputs: { 'water': 2, 'sulfur-dioxide': 2, 'oxygen': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'sulfuric-acid': 2 },
    visual: 'condense',
    heat: 80 // Highly Exothermic
  },
  // Carbon + Oxygen -> CO2 (Burning Charcoal)
  {
    inputs: { 'carbon': 1, 'oxygen': 1 },
    conditions: { tempMin: 200 },
    outputs: { 'carbon-dioxide': 1 },
    visual: 'fume',
    heat: 100 // Fire
  },
  // Hydrogen + Oxygen -> Water (Combustion)
  {
    inputs: { 'hydrogen': 2, 'oxygen': 1 },
    conditions: { tempMin: 100 },
    outputs: { 'water': 2 },
    visual: 'bubble', // Should be explosion theoretically, but 'bubble' works for now
    heat: 200 // BOOM
  },
  // Iron + Sulfur -> Iron Sulfide
  {
    inputs: { 'iron': 1, 'sulfur': 1 },
    conditions: { tempMin: 150 },
    outputs: { 'iron-sulfide': 1 },
    visual: 'solidify',
    heat: 40
  },
  // Iron + Carbon -> Steel (Fe5C austenitic/cementite alloy cell)
  {
    inputs: { 'iron': 5, 'carbon': 1 },
    conditions: { tempMin: 500 },
    outputs: { 'steel': 1 },
    visual: 'solidify',
    heat: 0
  },
  // Ammonia + Water <=> Ammonium Hydroxide (Reversible Weak Base Equilibrium)
  {
    inputs: { 'ammonia': 1, 'water': 1 },
    conditions: {}, // Spontaneous dissolving
    outputs: { 'ammonium-hydroxide': 1 },
    reversible: true,
    eaKjMol: 16,
    deltaHKjMol: -35.0,
    deltaSJmolK: -110,
    visual: 'dissolve',
    heat: 10
  },
  // Solvay Process: NaCl + H2O + NH3 + CO2 -> NaHCO3 + NH4Cl
  {
    inputs: { 'sodium-chloride': 1, 'water': 1, 'ammonia': 1, 'carbon-dioxide': 1 },
    conditions: { tempMax: 50 },
    outputs: { 'baking-soda': 1, 'ammonium-chloride': 1 },
    visual: 'solidify',
    heat: -10
  },
  // Chloralkali Process: Salt + Water -> NaOH + Chlorine + Hydrogen
  {
    inputs: { 'sodium-chloride': 2, 'water': 2 },
    conditions: { tempMin: 100 },
    outputs: { 'sodium-hydroxide': 2, 'chlorine': 1, 'hydrogen': 1 },
    visual: 'bubble',
    heat: 0 // Powered by external energy usually
  },
  // HCl Synthesis: H2 + Cl2 -> 2 HCl
  {
    inputs: { 'hydrogen': 1, 'chlorine': 1 },
    conditions: { pressureMin: 2 },
    outputs: { 'hydrochloric-acid': 2 },
    visual: 'fume',
    heat: 60
  },
  // Ostwald Process: Ammonia + Oxygen -> Nitric Acid + Water
  {
    inputs: { 'ammonia': 1, 'oxygen': 2 },
    conditions: { tempMin: 200 }, // Platinum catalyst simulated by heat
    outputs: { 'nitric-acid': 1, 'water': 1 },
    visual: 'fume',
    heat: 50
  },
  // Acetone Ketonic Decarboxylation: 2 CH3COOH -> CH3COCH3 + CO2 + H2O
  {
    inputs: { 'vinegar': 2 },
    conditions: { tempMin: 300 },
    outputs: { 'acetone': 1, 'carbon-dioxide': 1, 'water': 1 },
    visual: 'distill',
    heat: -20
  },
  // Esterification: Ethanol + Vinegar -> Ethyl Acetate
  {
    inputs: { 'ethanol': 1, 'vinegar': 1 },
    conditions: { tempMin: 60 },
    outputs: { 'ethyl-acetate': 1, 'water': 1 },
    catalyst: 'lipase',
    visual: 'distill',
    heat: 5
  },
  // Methanol Synthesis: CO2 + Hydrogen -> Methanol
  {
    inputs: { 'carbon-dioxide': 1, 'hydrogen': 3 },
    conditions: { tempMin: 200, pressureMin: 30 },
    outputs: { 'methanol': 1, 'water': 1 },
    visual: 'condense',
    heat: 20
  },
  // Dehydration: Ethanol -> Ethylene
  {
    inputs: { 'ethanol': 1 },
    conditions: { tempMin: 170 },
    outputs: { 'ethylene': 1, 'water': 1 },
    visual: 'fume',
    heat: -10
  },
  // Polymerization: 3 Ethylene (C2H4) -> Polyethylene trimer unit (C6H12)
  {
    inputs: { 'ethylene': 3 },
    conditions: { tempMin: 100, pressureMin: 50 },
    outputs: { 'polyethylene': 1 },
    visual: 'solidify',
    heat: 30
  },
  // Methane Synthesis (Sabatier Process): CO2 + Hydrogen -> Methane + Water
  {
    inputs: { 'carbon-dioxide': 1, 'hydrogen': 4 },
    conditions: { tempMin: 300, pressureMin: 10 },
    outputs: { 'methane': 1, 'water': 2 },
    visual: 'fume',
    heat: 50
  },
  // Photosynthesis (Simplified): CO2 + Water -> Glucose + Oxygen
  {
    inputs: { 'carbon-dioxide': 6, 'water': 6 },
    conditions: { tempMin: 100, pressureMin: 20 }, // High energy required
    outputs: { 'glucose': 1, 'oxygen': 6 },
    catalyst: 'polymerase',
    visual: 'solidify',
    heat: -50 // Endothermic
  },
  // Neutralization: HCl + NaOH -> NaCl + H2O
  {
    inputs: { 'hydrochloric-acid': 1, 'sodium-hydroxide': 1 },
    conditions: {}, // Spontaneous
    outputs: { 'sodium-chloride': 1, 'water': 1 },
    visual: 'steam', // It gets hot!
    heat: 58 // Standard enthalpy of neutralization is ~57 kJ/mol
  },

  // --- PREBIOTIC CHEMISTRY & APPARATUS PATHWAYS (The Origins of Life) ---

  // 1. Miller-Urey Arc: 2 CH4 + NH3 + H2O -> CH2O + HCN + 5 H2 (Spark Discharge)
  {
    inputs: { 'methane': 2, 'ammonia': 1, 'water': 1 },
    conditions: { tempMin: 60, requiresSpark: true },
    outputs: { 'formaldehyde': 1, 'hydrogen-cyanide': 1, 'hydrogen': 5 },
    visual: 'fume',
    heat: 40
  },
  // 2. Strecker Amino Acid Synthesis: Formaldehyde + HCN + Water -> Glycine
  {
    inputs: { 'formaldehyde': 1, 'hydrogen-cyanide': 1, 'water': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'glycine': 1 },
    visual: 'solidify',
    heat: 25
  },
  // 3. Formose Reaction: 5 Formaldehyde -> Ribose (Prebiotic RNA Backbone)
  {
    inputs: { 'formaldehyde': 5 },
    conditions: { tempMin: 70 },
    outputs: { 'ribose': 1 },
    visual: 'dissolve',
    heat: 15
  },
  // 4. Water Electrolysis: 2 H2O -> 2 H2 + O2 (Electrochemical Cell)
  {
    inputs: { 'water': 2 },
    conditions: { requiresVoltage: true },
    outputs: { 'hydrogen': 2, 'oxygen': 1 },
    visual: 'bubble',
    heat: 10
  },
  // 5. Abiotic Fischer-Tropsch: 8 CO + 14 H2 -> C8H16O2 + 6 H2O
  {
    inputs: { 'carbon-monoxide': 8, 'hydrogen': 14 },
    conditions: { tempMin: 180, pressureMin: 20 },
    outputs: { 'fatty-acid': 1, 'water': 6 },
    visual: 'solidify',
    heat: 35
  },

  // Fatty Acid Elemental Shortcut (disabled in strict mode): 8 C + 8 H2 + O2 -> C8H16O2
  {
    inputs: { 'carbon': 8, 'hydrogen': 8, 'oxygen': 1 },
    conditions: { tempMin: 300, pressureMin: 50 },
    outputs: { 'fatty-acid': 1 },
    isElementalShortcut: true,
    visual: 'solidify',
    heat: 40
  },
  // Glycerol Synthesis (Hydrogenolysis of Sugars): C6H12O6 + 2 H2 -> 2 C3H8O3
  {
    inputs: { 'glucose': 1, 'hydrogen': 2 },
    conditions: { tempMin: 150, pressureMin: 20 },
    outputs: { 'glycerol': 2 },
    visual: 'dissolve',
    heat: 20
  },
  // Lipid Assembly (Dehydration): Glycerol + 3 Fatty Acids -> Lipid + 3 Water
  {
    inputs: { 'glycerol': 1, 'fatty-acid': 3 },
    conditions: { tempMin: 80 },
    outputs: { 'lipid': 1, 'water': 3 },
    visual: 'solidify', // Fats are solid/semi-solid
    heat: 10
  },
  // Ribose Synthesis (Formose Reaction): 5 Carbon + 5 Water -> Ribose (Simplified)
  {
    inputs: { 'carbon': 5, 'water': 5 },
    conditions: { tempMin: 100 }, // Catalyzed by minerals usually
    outputs: { 'ribose': 1 },
    visual: 'dissolve',
    heat: -10
  },
  // Adenine Synthesis (Oró HCN Pentamerization): 5 HCN -> C5H5N5
  {
    inputs: { 'hydrogen-cyanide': 5 },
    conditions: { tempMin: 120, pressureMin: 10 },
    outputs: { 'adenine': 1 },
    visual: 'solidify',
    heat: 50
  },
  // Phosphoric Acid Oxidation: 4 P + 5 O2 + 6 H2O -> 4 H3PO4
  {
    inputs: { 'phosphorus': 4, 'oxygen': 5, 'water': 6 },
    conditions: { tempMin: 100 },
    outputs: { 'phosphoric-acid': 4 },
    visual: 'fume',
    heat: 60
  },
  // Nucleotide Synthesis (Adenosine Monophosphate): Adenine + Ribose + Phosphoric Acid -> Nucleotide-A + 2 Water
  {
    inputs: { 'adenine': 1, 'ribose': 1, 'phosphoric-acid': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'nucleotide-a': 1, 'water': 2 },
    visual: 'solidify',
    heat: 5
  },
  // --- BIO-ASSEMBLY LINE ESSENTIAL REACTIONS (Chemistry -> Biology Stage 1) ---
  // 1. Phospholipid Bilayer Precursor: Glycerol + 2 Fatty Acid + Phosphoric Acid -> Phospholipid + 2 Water
  {
    inputs: { 'glycerol': 1, 'fatty-acid': 2, 'phosphoric-acid': 1 },
    conditions: { tempMin: 70 },
    outputs: { 'phospholipid': 1, 'water': 2 },
    visual: 'condense',
    heat: 15
  },
  // 2a. RNA World Polymerization: AMP (C10H14N5O7P) -> RNA Repeat Unit (C10H12N5O6P) + H2O
  {
    inputs: { 'nucleotide-a': 1 },
    conditions: { tempMin: 55 },
    outputs: { 'rna': 1, 'water': 1 },
    visual: 'solidify',
    heat: 10
  },
  // 2b. Ribonucleotide Reductase (2'-OH + H2 -> 2'-H + H2O) B-DNA Synthesis
  {
    inputs: { 'nucleotide-a': 1, 'hydrogen': 1 },
    conditions: { tempMin: 65 },
    outputs: { 'dna': 1, 'water': 1 },
    visual: 'solidify',
    heat: 12
  },
  // 3. High-Energy NADH Dinucleotide Carrier: 2 AMP + CH4 + 3 H2 -> NADH (C21H29N7O14P2) + 3 NH3
  {
    inputs: { 'nucleotide-a': 2, 'methane': 1, 'hydrogen': 3 },
    conditions: { tempMin: 50 },
    outputs: { 'nadh': 1, 'ammonia': 3 },
    visual: 'bubble',
    heat: 25
  },
  // 4. Miller-Urey / Strecker Glycine Synthesis: 2 Methane + 1 Ammonia + 2 Water -> Glycine + 5 Hydrogen
  {
    inputs: { 'methane': 2, 'ammonia': 1, 'water': 2 },
    conditions: { tempMin: 100 },
    outputs: { 'glycine': 1, 'hydrogen': 5 },
    visual: 'bubble',
    heat: 35
  },
  // 5. Oxidative Decarboxylation & Reductive Amination: C6H8O7 + NH3 -> C5H9NO4 + CO2 + H2O (Atom-Balanced)
  {
    inputs: { 'citric-acid': 1, 'ammonia': 1 },
    conditions: { tempMin: 80 },
    outputs: { 'glutamic-acid': 1, 'carbon-dioxide': 1, 'water': 1 },
    visual: 'dissolve',
    heat: 15
  },
  // 6. Porphyrin Heme B Chelation: 4 Glycine + 13 C2H2 + Fe -> Heme B (C34H32FeN4O4) + 4 H2O + 3 H2
  {
    inputs: { 'glycine': 4, 'acetylene': 13, 'iron': 1 },
    conditions: { tempMin: 95 },
    outputs: { 'heme': 1, 'water': 4, 'hydrogen': 3 },
    visual: 'solidify',
    heat: 30
  },
  // 7. S4 Voltage-Sensor Arginine Urea-Cycle Synthesis: Glu + Urea + NH3 + 2 H2 -> Arginine + 3 H2O
  {
    inputs: { 'glutamic-acid': 1, 'urea': 1, 'ammonia': 1, 'hydrogen': 2 },
    conditions: { tempMin: 85 },
    outputs: { 'arginine': 1, 'water': 3 },
    visual: 'dissolve',
    heat: 20
  },

  // --- SEMICONDUCTOR & METALLURGY PIPELINE (Chemistry -> Engineering Bench) ---
  // 1. Silica Oxidation: Si + O2 -> SiO2 (oxygen is diatomic O2 in Chemistry Lab)
  {
    inputs: { 'silicon': 1, 'oxygen': 1 },
    conditions: { tempMin: 200 },
    outputs: { 'silicon-dioxide': 1 },
    visual: 'solidify',
    heat: 45
  },
  // 2. Carbothermic Silica Reduction (Czochralski Feedstock): SiO2 + 2 C -> Ultrapure Si + 2 CO
  {
    inputs: { 'silicon-dioxide': 1, 'carbon': 2 },
    conditions: { tempMin: 400 },
    outputs: { 'ultrapure-silicon': 1, 'carbon-monoxide': 2 },
    visual: 'fume',
    heat: -40
  },
  // 3. N-Type Phosphorus Doping: 2 Ultrapure Si + P -> 1 N-Doped Silicon Lattice Cell (Si2:P)
  {
    inputs: { 'ultrapure-silicon': 2, 'phosphorus': 1 },
    conditions: { tempMin: 300 },
    outputs: { 'n-doped-silicon': 1 },
    visual: 'solidify',
    heat: 15
  },
  // 4. P-Type Boron Doping: 2 Ultrapure Si + B -> 1 P-Doped Silicon Lattice Cell (Si2:B)
  {
    inputs: { 'ultrapure-silicon': 2, 'boron': 1 },
    conditions: { tempMin: 300 },
    outputs: { 'p-doped-silicon': 1 },
    visual: 'solidify',
    heat: 15
  },
  // 5. Copper Electro-Refining: 2 Cu(anode) + H2SO4(electrolyte) -> 2 Refined Cu(cathode) + H2SO4 (conserved electrolyte)
  {
    inputs: { 'copper': 2, 'sulfuric-acid': 1 },
    conditions: { tempMin: 60 },
    outputs: { 'refined-copper': 2, 'sulfuric-acid': 1 },
    visual: 'bubble',
    heat: 25
  }
];

// --- Auto-Generation Logic ---

// Elements that exist as Diatomic Gases in the Chemistry Lab inventory
const DIATOMIC_ELEMENTS = new Set([
  PARTICLE_TYPES.HYDROGEN,
  PARTICLE_TYPES.OXYGEN,
  PARTICLE_TYPES.NITROGEN,
  PARTICLE_TYPES.CHLORINE,
  PARTICLE_TYPES.FLUORINE,
  // Bromine/Iodine omitted as they might be liquid/solid or not in basic list, 
  // but usually treated as diatomic in reaction stochiometry.
]);

// Helper to check if a reaction for this output already exists
const existingOutputs = new Set();
MANUAL_REACTIONS.forEach(r => {
  Object.keys(r.outputs).forEach(out => existingOutputs.add(out));
});

const generatedReactions = [];

const ELEMENTAL_ATOM_SET = new Set(
  Object.entries(PARTICLE_INFO)
    .filter(([, info]) => info?.category === 'Atom')
    .map(([id]) => id)
);

MOLECULE_RECIPES.forEach(recipe => {
  if (existingOutputs.has(recipe.type)) return; // Skip if manually defined

  const atomIngredients = Object.entries(recipe.atoms || {});
  if (atomIngredients.length === 0) return;
  // Only auto-generate elemental synthesis when every ingredient is an actual chemical element
  if (!atomIngredients.every(([atom]) => ELEMENTAL_ATOM_SET.has(atom))) return;

  let multiplier = 1;
  
  // check for odd counts of diatomic elements
  for (const [atom, count] of atomIngredients) {
    if (DIATOMIC_ELEMENTS.has(atom)) {
      if ((count * multiplier) % 2 !== 0) {
        multiplier *= 2;
      }
    }
  }

  const inputs = {};
  
  atomIngredients.forEach(([atom, count]) => {
    const totalAtoms = count * multiplier;
    if (DIATOMIC_ELEMENTS.has(atom)) {
      inputs[atom] = totalAtoms / 2;
    } else {
      inputs[atom] = totalAtoms;
    }
  });

  // Output count
  const outputs = { [recipe.type]: multiplier };

  // Heuristic for Conditions based on complexity
  const conditions = {
    tempMin: 50 + Object.keys(inputs).length * 20, // More ingredients -> more heat needed
    pressureMin: 1 + Object.keys(inputs).length // Slight pressure
  };

  generatedReactions.push({
    inputs,
    conditions,
    outputs,
    isElementalShortcut: true,
    visual: 'fume', // Generic visual
    heat: 10 * multiplier // Generic exothermic
  });
});

export const REACTIONS = [...MANUAL_REACTIONS, ...generatedReactions];