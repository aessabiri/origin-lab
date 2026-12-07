import { MOLECULE_RECIPES } from '../../constants/moleculeRecipes.js';
import { PARTICLE_TYPES } from '../../constants/particles.js';

const MANUAL_REACTIONS = [
  // Vinegar + Baking Soda -> CO2 + Water
  {
    inputs: { 'vinegar': 1, 'baking-soda': 1 },
    conditions: { tempMin: 0, pressureMin: 1 },
    outputs: { 'carbon-dioxide': 1, 'water': 1 },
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
  // Water + SO2 + Oxygen -> Sulfuric Acid (Simplified Contact Process)
  {
    inputs: { 'water': 1, 'sulfur-dioxide': 1, 'oxygen': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'sulfuric-acid': 1 },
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
  // Iron + Carbon -> Steel
  {
    inputs: { 'iron': 5, 'carbon': 1 }, // Steel is mostly Iron
    conditions: { tempMin: 500 },
    outputs: { 'steel': 5 },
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
  // Solvay Process: Salt + Water + Ammonia + CO2 -> Baking Soda
  {
    inputs: { 'sodium-chloride': 1, 'water': 1, 'ammonia': 1, 'carbon-dioxide': 1 },
    conditions: { tempMax: 50 }, // Usually done at room temp or cool
    outputs: { 'baking-soda': 1 },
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
  // HCl Synthesis: Hydrogen + Chlorine -> Hydrochloric Acid
  {
    inputs: { 'hydrogen': 1, 'chlorine': 1 },
    conditions: { pressureMin: 2 }, // Requires pressure to force reaction without explosion
    outputs: { 'hydrochloric-acid': 1 },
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
  // Acetone Synthesis (Simplified Cracking): Vinegar + Carbon -> Acetone
  {
    inputs: { 'vinegar': 2, 'carbon': 1 },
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
  // Polymerization: Ethylene -> Polyethylene
  {
    inputs: { 'ethylene': 5 },
    conditions: { tempMin: 100, pressureMin: 50 },
    outputs: { 'polyethylene': 1 }, // Simplified ratio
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

  // 1. Miller-Urey Arc: CH4 + NH3 + H2O -> Formaldehyde + HCN + H2 (Spark Discharge)
  {
    inputs: { 'methane': 1, 'ammonia': 1, 'water': 1 },
    conditions: { tempMin: 60, requiresSpark: true },
    outputs: { 'formaldehyde': 1, 'hydrogen-cyanide': 1, 'hydrogen': 1 },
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
  // 5. Abiotic Fischer-Tropsch: CO + H2 -> Fatty Acid + Water
  {
    inputs: { 'carbon-monoxide': 4, 'hydrogen': 9 },
    conditions: { tempMin: 180, pressureMin: 20 },
    outputs: { 'fatty-acid': 1, 'water': 4 },
    visual: 'solidify',
    heat: 35
  },

  // Fatty Acid Synthesis (Abiotic Fischer-Tropsch): 8 C + 16 H + 2 O -> Fatty Acid
  {
    inputs: { 'carbon': 8, 'hydrogen': 16, 'oxygen': 2 },
    conditions: { tempMin: 300, pressureMin: 50 },
    outputs: { 'fatty-acid': 1 },
    visual: 'solidify',
    heat: 40
  },
  // Glycerol Synthesis (Hydrogenolysis of Sugars): Glucose + 4 H -> 2 Glycerol
  {
    inputs: { 'glucose': 1, 'hydrogen': 4 },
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
  // Adenine Synthesis (HCN Polymerization descendent): 5 C + 5 H + 5 N -> Adenine
  {
    inputs: { 'carbon': 5, 'hydrogen': 5, 'nitrogen': 5 },
    conditions: { tempMin: 400, pressureMin: 100 }, // High energy event
    outputs: { 'adenine': 1 },
    visual: 'solidify',
    heat: 50
  },
  // Phosphoric Acid Extraction: Phosphorus + 2 Oxygen + 2 Water -> Phosphoric Acid + Hydrogen
  {
    inputs: { 'phosphorus': 1, 'oxygen': 2, 'water': 2 },
    conditions: { tempMin: 100 },
    outputs: { 'phosphoric-acid': 1, 'hydrogen': 1 },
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
  // 2a. RNA World Polymerization: Ribonucleotide (AMP) + Phosphoric Acid -> RNA + Water
  {
    inputs: { 'nucleotide-a': 1, 'phosphoric-acid': 1 },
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
  // 3. High-Energy ATP / NADH Carrier: Nucleotide-A + 2 Phosphoric Acid -> NADH + Water
  {
    inputs: { 'nucleotide-a': 1, 'phosphoric-acid': 2 },
    conditions: { tempMin: 50 },
    outputs: { 'nadh': 1, 'water': 1 },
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
  // 6. Porphyrin Heme Chelation: 4 Glycine + 1 Iron -> Heme
  {
    inputs: { 'glycine': 4, 'iron': 1 },
    conditions: { tempMin: 95 },
    outputs: { 'heme': 1 },
    visual: 'solidify',
    heat: 30
  },
  // 7. S4 Voltage-Sensor Arginine Synthesis: Glutamic Acid + 2 Ammonia -> Arginine + 2 Water
  {
    inputs: { 'glutamic-acid': 1, 'ammonia': 2 },
    conditions: { tempMin: 85 },
    outputs: { 'arginine': 1, 'water': 2 },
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
  // 3. N-Type Phosphorus Doping: 2 Ultrapure Si + P -> 2 N-Doped Silicon
  {
    inputs: { 'ultrapure-silicon': 2, 'phosphorus': 1 },
    conditions: { tempMin: 300 },
    outputs: { 'n-doped-silicon': 2 },
    visual: 'solidify',
    heat: 15
  },
  // 4. P-Type Boron Doping: 2 Ultrapure Si + B -> 2 P-Doped Silicon
  {
    inputs: { 'ultrapure-silicon': 2, 'boron': 1 },
    conditions: { tempMin: 300 },
    outputs: { 'p-doped-silicon': 2 },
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

MOLECULE_RECIPES.forEach(recipe => {
  if (existingOutputs.has(recipe.type)) return; // Skip if manually defined

  // Calculate stoichiometry
  // We need to convert Atom counts to Molecule counts.
  // If an atom is diatomic (e.g. H), we need H/2 molecules.
  // If H is odd, we must multiply the entire equation by 2 (or more) to get integer coefficients.
  
  let multiplier = 1;
  const atomIngredients = Object.entries(recipe.atoms);
  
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
    visual: 'fume', // Generic visual
    heat: 10 * multiplier // Generic exothermic
  });
});

export const REACTIONS = [...MANUAL_REACTIONS, ...generatedReactions];