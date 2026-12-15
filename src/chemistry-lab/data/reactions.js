import { MOLECULE_RECIPES } from '../../constants/moleculeRecipes.js';
import { PARTICLE_TYPES, PARTICLE_INFO, PARTICLE_NAMES } from '../../constants/particles.js';

export const REACTION_CATEGORIES = [
  { id: 'all', label: 'All', icon: '⚗️' },
  { id: 'acid_base', label: 'Acid-Base & Salts', icon: '🧪' },
  { id: 'redox_metals', label: 'Metals & Redox', icon: '🔥' },
  { id: 'catalysis', label: 'Catalysis & Gas', icon: '⚡' },
  { id: 'organic', label: 'Organic & Fuels', icon: '🌿' },
  { id: 'biochem', label: 'Prebiotic & Bio', icon: '🧬' },
  { id: 'materials', label: 'Semiconductors', icon: '💎' },
];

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
  // Esterification: Ethanol + Vinegar -> Ethyl Acetate (Fischer acid-catalyzed)
  {
    inputs: { 'ethanol': 1, 'vinegar': 1 },
    conditions: { tempMin: 60 },
    outputs: { 'ethyl-acetate': 1, 'water': 1 },
    catalyst: 'sulfuric-acid',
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
  // Artificial Photosynthesis: CO2 + Water -> Glucose + Oxygen (TiO2 Photocatalysis)
  {
    inputs: { 'carbon-dioxide': 6, 'water': 6 },
    conditions: { tempMin: 100, pressureMin: 20 }, // High energy required
    outputs: { 'glucose': 1, 'oxygen': 6 },
    catalyst: 'titanium-dioxide',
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
    category: 'materials',
    name: 'Copper Electro-Refining',
    discoveryHint: 'Purify raw copper in warm sulfuric acid electrolyte.',
    eaKjMol: 32,
    deltaHKjMol: -25,
    deltaSJmolK: -10,
    visual: 'bubble',
    heat: 25
  },

  // --- PHASE 14 CANTERA-LITE EXPANSION (Alkali, Alkaline Earth, Metallurgy, Catalysis & 4-Base Biochem) ---

  // Alkali Metals + Water (Li, Na, K)
  {
    id: 'lithium_hydrolysis',
    name: 'Lithium Water Hydrolysis',
    category: 'redox_metals',
    discoveryHint: 'Drop metallic lithium into water to release H₂ gas and LiOH.',
    inputs: { 'lithium': 2, 'water': 2 },
    conditions: {},
    outputs: { 'lithium-hydroxide': 2, 'hydrogen': 1 },
    eaKjMol: 22,
    deltaHKjMol: -445,
    deltaSJmolK: 85,
    visual: 'bubble',
    heat: 140
  },
  {
    id: 'sodium_hydrolysis',
    name: 'Sodium Water Exothermic Hydrolysis',
    category: 'redox_metals',
    discoveryHint: 'Drop metallic sodium into water for vigorous hydrogen evolution.',
    inputs: { 'sodium': 2, 'water': 2 },
    conditions: {},
    outputs: { 'sodium-hydroxide': 2, 'hydrogen': 1 },
    eaKjMol: 16,
    deltaHKjMol: -368,
    deltaSJmolK: 92,
    visual: 'bubble',
    heat: 180
  },
  {
    id: 'potassium_hydrolysis',
    name: 'Potassium Violet-Flame Hydrolysis',
    category: 'redox_metals',
    discoveryHint: 'Drop metallic potassium into water for rapid alkali ignition.',
    inputs: { 'potassium': 2, 'water': 2 },
    conditions: {},
    outputs: { 'potassium-hydroxide': 2, 'hydrogen': 1 },
    eaKjMol: 12,
    deltaHKjMol: -392,
    deltaSJmolK: 98,
    visual: 'white_flare',
    heat: 210
  },

  // Alkaline Earth Metals (Mg, Ca, Ba)
  {
    id: 'magnesium_combustion',
    name: 'Magnesium Ribbon White-Flare',
    category: 'redox_metals',
    discoveryHint: 'Ignite magnesium in oxygen above 250°C for blinding actinic light.',
    inputs: { 'magnesium': 2, 'oxygen': 1 },
    conditions: { tempMin: 250 },
    outputs: { 'magnesium-oxide': 2 },
    eaKjMol: 88,
    deltaHKjMol: -1203,
    deltaSJmolK: -217,
    visual: 'white_flare',
    heat: 260
  },
  {
    id: 'calcium_oxidation',
    name: 'Quicklime (CaO) Synthesis',
    category: 'redox_metals',
    discoveryHint: 'Oxidize metallic calcium in oxygen at elevated temperature.',
    inputs: { 'calcium': 2, 'oxygen': 1 },
    conditions: { tempMin: 200 },
    outputs: { 'calcium-oxide': 2 },
    eaKjMol: 76,
    deltaHKjMol: -1270,
    deltaSJmolK: -209,
    visual: 'solidify',
    heat: 190
  },
  {
    id: 'lime_slaking',
    name: 'Slaked Lime Hydration',
    category: 'acid_base',
    discoveryHint: 'Hydrate quicklime (CaO) with water to form alkaline limewater.',
    inputs: { 'calcium-oxide': 1, 'water': 1 },
    conditions: {},
    outputs: { 'calcium-hydroxide': 1 },
    eaKjMol: 24,
    deltaHKjMol: -65.2,
    deltaSJmolK: -115,
    visual: 'steam',
    heat: 65
  },
  {
    id: 'limewater_carbonation',
    name: 'Limewater CO₂ Precipitation',
    category: 'acid_base',
    discoveryHint: 'Bubble CO₂ through calcium hydroxide to precipitate limestone.',
    inputs: { 'calcium-hydroxide': 1, 'carbon-dioxide': 1 },
    conditions: {},
    outputs: { 'calcium-carbonate': 1, 'water': 1 },
    eaKjMol: 28,
    deltaHKjMol: -113,
    deltaSJmolK: -138,
    visual: 'solidify',
    heat: 40
  },
  {
    id: 'limestone_calcination',
    name: 'Limestone Thermal Calcination',
    category: 'redox_metals',
    discoveryHint: 'Roast calcium carbonate above 800°C to drive off CO₂.',
    inputs: { 'calcium-carbonate': 1 },
    conditions: { tempMin: 800 },
    outputs: { 'calcium-oxide': 1, 'carbon-dioxide': 1 },
    eaKjMol: 178,
    deltaHKjMol: 178.3,
    deltaSJmolK: 160.5,
    visual: 'fume',
    heat: -85
  },
  {
    id: 'barium_chlorination',
    name: 'Barium Chloride Synthesis',
    category: 'redox_metals',
    discoveryHint: 'React barium metal with chlorine gas.',
    inputs: { 'barium': 1, 'chlorine': 1 },
    conditions: { tempMin: 120 },
    outputs: { 'barium-chloride': 1 },
    eaKjMol: 52,
    deltaHKjMol: -858.6,
    deltaSJmolK: -162,
    visual: 'solidify',
    heat: 110
  },
  {
    id: 'barium_sulfate_test',
    name: 'Barium Sulfate Analytical Precipitation',
    category: 'acid_base',
    discoveryHint: 'Mix barium chloride with sulfuric acid to precipitate dense white BaSO₄.',
    inputs: { 'barium-chloride': 1, 'sulfuric-acid': 1 },
    conditions: {},
    outputs: { 'barium-sulfate': 1, 'hydrochloric-acid': 2 },
    eaKjMol: 18,
    deltaHKjMol: -26,
    deltaSJmolK: -22,
    visual: 'solidify',
    heat: 25
  },

  // Metallurgy, Transition Metals & Analytical Precipitations (Al, Ti, Cr, Co, Ni, Zn, Ag, Sn, Pb, I, U)
  {
    id: 'thermite_reaction',
    name: 'Aluminothermic Thermite',
    category: 'redox_metals',
    discoveryHint: 'Ignite aluminium powder with iron(III) oxide above 600°C.',
    inputs: { 'aluminium': 2, 'iron-oxide': 1 },
    conditions: { tempMin: 600 },
    outputs: { 'aluminium-oxide': 1, 'iron': 2 },
    eaKjMol: 145,
    deltaHKjMol: -851.5,
    deltaSJmolK: -38,
    visual: 'thermite_molten',
    heat: 350
  },
  {
    id: 'aluminium_passivation',
    name: 'Corundum (Al₂O₃) Oxidation',
    category: 'materials',
    discoveryHint: 'Oxidize aluminium in oxygen to form ceramic corundum.',
    inputs: { 'aluminium': 4, 'oxygen': 3 },
    conditions: { tempMin: 220 },
    outputs: { 'aluminium-oxide': 2 },
    eaKjMol: 92,
    deltaHKjMol: -3351,
    deltaSJmolK: -626,
    visual: 'solidify',
    heat: 220
  },
  {
    id: 'titanium_dioxide_synthesis',
    name: 'Rutile (TiO₂) Photocatalyst Synthesis',
    category: 'materials',
    discoveryHint: 'Oxidize titanium at 350°C to produce white rutile pigment.',
    inputs: { 'titanium': 1, 'oxygen': 1 },
    conditions: { tempMin: 350 },
    outputs: { 'titanium-dioxide': 1 },
    eaKjMol: 108,
    deltaHKjMol: -944,
    deltaSJmolK: -185,
    visual: 'solidify',
    heat: 150
  },
  {
    id: 'chromium_oxide_synthesis',
    name: 'Viridian (Cr₂O₃) Oxidation',
    category: 'materials',
    discoveryHint: 'Roast chromium metal in oxygen to form emerald-green Cr₂O₃.',
    inputs: { 'chromium': 4, 'oxygen': 3 },
    conditions: { tempMin: 300 },
    outputs: { 'chromium-oxide': 2 },
    eaKjMol: 98,
    deltaHKjMol: -2279,
    deltaSJmolK: -545,
    visual: 'solidify',
    heat: 165
  },
  {
    id: 'cobalt_chloride_synthesis',
    name: 'Cobalt(II) Chloride Hygrometer Salt',
    category: 'redox_metals',
    discoveryHint: 'React cobalt with chlorine gas to synthesize sky-blue CoCl₂.',
    inputs: { 'cobalt': 1, 'chlorine': 1 },
    conditions: { tempMin: 140 },
    outputs: { 'cobalt-chloride': 1 },
    eaKjMol: 58,
    deltaHKjMol: -312.5,
    deltaSJmolK: -144,
    visual: 'solidify',
    heat: 75
  },
  {
    id: 'nickel_oxide_synthesis',
    name: 'Nickel(II) Oxide Ceramic',
    category: 'materials',
    discoveryHint: 'Oxidize nickel in oxygen above 280°C.',
    inputs: { 'nickel': 2, 'oxygen': 1 },
    conditions: { tempMin: 280 },
    outputs: { 'nickel-oxide': 2 },
    eaKjMol: 94,
    deltaHKjMol: -479.4,
    deltaSJmolK: -189,
    visual: 'solidify',
    heat: 95
  },
  {
    id: 'zinc_acid_displacement',
    name: 'Zinc-Acid Hydrogen Generator',
    category: 'acid_base',
    discoveryHint: 'Dissolve zinc granules in hydrochloric acid to generate H₂.',
    inputs: { 'zinc': 1, 'hydrochloric-acid': 2 },
    conditions: {},
    outputs: { 'zinc-chloride': 1, 'hydrogen': 1 },
    eaKjMol: 26,
    deltaHKjMol: -153,
    deltaSJmolK: 18,
    visual: 'bubble',
    heat: 60
  },
  {
    id: 'bronze_smelting',
    name: 'Bronze Age Metallurgy',
    category: 'materials',
    discoveryHint: 'Alloy 3 parts copper with 1 part tin at 450°C.',
    inputs: { 'copper': 3, 'tin': 1 },
    conditions: { tempMin: 450 },
    outputs: { 'bronze': 1 },
    eaKjMol: 112,
    deltaHKjMol: -38,
    deltaSJmolK: -12,
    visual: 'solidify',
    heat: 20
  },
  {
    id: 'silver_nitrate_dissolution',
    name: 'Silver Nitrate Preparation',
    category: 'redox_metals',
    discoveryHint: 'React silver metal with warm nitric acid.',
    inputs: { 'silver': 2, 'nitric-acid': 2 },
    conditions: { tempMin: 80 },
    outputs: { 'silver-nitrate': 2, 'hydrogen': 1 },
    eaKjMol: 48,
    deltaHKjMol: -42,
    deltaSJmolK: 28,
    visual: 'dissolve',
    heat: 25
  },
  {
    id: 'silver_chloride_precipitate',
    name: 'Silver Chloride Halide Test',
    category: 'acid_base',
    discoveryHint: 'Add NaCl to silver nitrate to precipitate photosensitive white AgCl.',
    inputs: { 'silver-nitrate': 1, 'sodium-chloride': 1 },
    conditions: {},
    outputs: { 'silver-chloride': 1, 'sodium-nitrate': 1 },
    eaKjMol: 14,
    deltaHKjMol: -65.5,
    deltaSJmolK: -31,
    visual: 'solidify',
    heat: 30
  },
  {
    id: 'potassium_iodide_synthesis',
    name: 'Potassium Iodide Halide Synthesis',
    category: 'redox_metals',
    discoveryHint: 'Combine potassium metal with iodine.',
    inputs: { 'potassium': 2, 'iodine': 1 },
    conditions: { tempMin: 40 },
    outputs: { 'potassium-iodide': 2 },
    eaKjMol: 30,
    deltaHKjMol: -655.8,
    deltaSJmolK: -128,
    visual: 'solidify',
    heat: 120
  },
  {
    id: 'lead_nitrate_preparation',
    name: 'Lead(II) Nitrate Preparation',
    category: 'redox_metals',
    discoveryHint: 'Dissolve lead metal in warm nitric acid.',
    inputs: { 'lead': 1, 'nitric-acid': 2 },
    conditions: { tempMin: 75 },
    outputs: { 'lead-nitrate': 1, 'hydrogen': 1 },
    eaKjMol: 46,
    deltaHKjMol: -54,
    deltaSJmolK: 34,
    visual: 'dissolve',
    heat: 30
  },
  {
    id: 'golden_rain_precipitation',
    name: 'Golden Rain (PbI₂) Crystallization',
    category: 'acid_base',
    discoveryHint: 'Mix lead(II) nitrate with 2× potassium iodide for shimmering gold crystals.',
    inputs: { 'lead-nitrate': 1, 'potassium-iodide': 2 },
    conditions: {},
    outputs: { 'lead-iodide': 1, 'potassium-nitrate': 2 },
    eaKjMol: 16,
    deltaHKjMol: -48.2,
    deltaSJmolK: -25,
    visual: 'solidify',
    heat: 25
  },
  {
    id: 'uranium_dioxide_fuel',
    name: 'Nuclear Fuel Ceramic (UO₂)',
    category: 'materials',
    discoveryHint: 'Oxidize uranium metal at 320°C to produce reactor-grade UO₂.',
    inputs: { 'uranium': 1, 'oxygen': 1 },
    conditions: { tempMin: 320 },
    outputs: { 'uranium-dioxide': 1 },
    eaKjMol: 115,
    deltaHKjMol: -1085,
    deltaSJmolK: -178,
    visual: 'solidify',
    heat: 195
  },

  // Catalysis, Oxidizers & Atmospheric Chemistry (Pt, Au, O3, H2O2, NH4NO3)
  {
    id: 'peroxide_decomposition',
    name: 'Catalytic Hydrogen Peroxide Decomposition',
    category: 'catalysis',
    discoveryHint: 'Decompose H₂O₂ rapidly with an iron-oxide catalyst to release O₂.',
    inputs: { 'hydrogen-peroxide': 2 },
    conditions: { tempMin: 25 },
    outputs: { 'water': 2, 'oxygen': 1 },
    catalyst: 'iron-oxide',
    eaKjMol: 75,
    deltaHKjMol: -196,
    deltaSJmolK: 125.6,
    visual: 'bubble',
    heat: 95
  },
  {
    id: 'ozone_spark_synthesis',
    name: 'Stratospheric Ozone Arc Synthesis',
    category: 'catalysis',
    discoveryHint: 'Fire a high-voltage spark through oxygen gas to synthesize O₃.',
    inputs: { 'oxygen': 3 },
    conditions: { requiresSpark: true },
    outputs: { 'ozone': 2 },
    eaKjMol: 118,
    deltaHKjMol: 285.4,
    deltaSJmolK: -137,
    visual: 'fume',
    heat: -45
  },
  {
    id: 'ammonium_nitrate_synthesis',
    name: 'Ammonium Nitrate Neutralization',
    category: 'acid_base',
    discoveryHint: 'Neutralize nitric acid with ammonia gas to form fertilizer salt.',
    inputs: { 'ammonia': 1, 'nitric-acid': 1 },
    conditions: {},
    outputs: { 'ammonium-nitrate': 1 },
    eaKjMol: 15,
    deltaHKjMol: -146,
    deltaSJmolK: -168,
    visual: 'solidify',
    heat: 70
  },
  {
    id: 'ammonium_chloride_neutralization',
    name: 'Sal Ammoniac Neutralization',
    category: 'acid_base',
    discoveryHint: 'Neutralize aqueous ammonium hydroxide with hydrochloric acid.',
    inputs: { 'ammonium-hydroxide': 1, 'hydrochloric-acid': 1 },
    conditions: {},
    outputs: { 'ammonium-chloride': 1, 'water': 1 },
    eaKjMol: 14,
    deltaHKjMol: -52.2,
    deltaSJmolK: -18,
    visual: 'steam',
    heat: 45
  },
  {
    id: 'gold_methanol_oxidation',
    name: 'Gold-Catalyzed Methanol Oxidation',
    category: 'catalysis',
    discoveryHint: 'Oxidize methanol over a gold nanoparticle catalyst to formaldehyde.',
    inputs: { 'methanol': 2, 'oxygen': 1 },
    conditions: { tempMin: 180 },
    outputs: { 'formaldehyde': 2, 'water': 2 },
    catalyst: 'gold',
    eaKjMol: 78,
    deltaHKjMol: -312,
    deltaSJmolK: 32,
    visual: 'fume',
    heat: 110
  },
  {
    id: 'platinum_catalytic_converter',
    name: 'Platinum Catalytic Converter (CO → CO₂)',
    category: 'catalysis',
    discoveryHint: 'Oxidize toxic carbon monoxide over a platinum catalyst.',
    inputs: { 'carbon-monoxide': 2, 'oxygen': 1 },
    conditions: { tempMin: 150 },
    outputs: { 'carbon-dioxide': 2 },
    catalyst: 'platinum',
    eaKjMol: 84,
    deltaHKjMol: -566,
    deltaSJmolK: -173,
    visual: 'fume',
    heat: 145
  },

  // 4-Base Nucleotides & Dipeptide Condensation (Biochem)
  {
    id: 'nucleotide_g_synthesis',
    name: 'GMP (Guanosine Monophosphate) Condensation',
    category: 'biochem',
    discoveryHint: 'Condense guanine, ribose, and phosphoric acid at 50°C.',
    inputs: { 'guanine': 1, 'ribose': 1, 'phosphoric-acid': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'nucleotide-g': 1, 'water': 2 },
    eaKjMol: 42,
    deltaHKjMol: -18,
    deltaSJmolK: 14,
    visual: 'solidify',
    heat: 8
  },
  {
    id: 'nucleotide_c_synthesis',
    name: 'CMP (Cytidine Monophosphate) Condensation',
    category: 'biochem',
    discoveryHint: 'Condense cytosine, ribose, and phosphoric acid at 50°C.',
    inputs: { 'cytosine': 1, 'ribose': 1, 'phosphoric-acid': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'nucleotide-c': 1, 'water': 2 },
    eaKjMol: 42,
    deltaHKjMol: -17,
    deltaSJmolK: 14,
    visual: 'solidify',
    heat: 8
  },
  {
    id: 'nucleotide_u_synthesis',
    name: 'UMP (Uridine Monophosphate) Condensation',
    category: 'biochem',
    discoveryHint: 'Condense uracil, ribose, and phosphoric acid for RNA synthesis.',
    inputs: { 'uracil': 1, 'ribose': 1, 'phosphoric-acid': 1 },
    conditions: { tempMin: 50 },
    outputs: { 'nucleotide-u': 1, 'water': 2 },
    eaKjMol: 42,
    deltaHKjMol: -16,
    deltaSJmolK: 14,
    visual: 'solidify',
    heat: 8
  },
  {
    id: 'nucleotide_t_synthesis',
    name: 'dTMP (Thymidine Monophosphate) Condensation',
    category: 'biochem',
    discoveryHint: 'Condense thymine, deoxyribose, and phosphoric acid for DNA synthesis.',
    inputs: { 'thymine': 1, 'deoxyribose': 1, 'phosphoric-acid': 1 },
    conditions: { tempMin: 55 },
    outputs: { 'nucleotide-t': 1, 'water': 2 },
    eaKjMol: 44,
    deltaHKjMol: -19,
    deltaSJmolK: 15,
    visual: 'solidify',
    heat: 9
  },
  {
    id: 'glycylglycine_condensation',
    name: 'Glycylglycine Dipeptide Bond',
    category: 'biochem',
    discoveryHint: 'Dehydrate 2 glycine molecules at 85°C to forge a peptide bond.',
    inputs: { 'glycine': 2 },
    conditions: { tempMin: 85 },
    outputs: { 'glycylglycine': 1, 'water': 1 },
    eaKjMol: 64,
    deltaHKjMol: 14,
    deltaSJmolK: 22,
    visual: 'condense',
    heat: -8
  },
  {
    id: 'glycyl_alanine_condensation',
    name: 'Glycyl-Alanine Heterodipeptide Bond',
    category: 'biochem',
    discoveryHint: 'Condense glycine + alanine at 85°C to forge a heterodipeptide.',
    inputs: { 'glycine': 1, 'alanine': 1 },
    conditions: { tempMin: 85 },
    outputs: { 'glycyl-alanine': 1, 'water': 1 },
    eaKjMol: 66,
    deltaHKjMol: 15,
    deltaSJmolK: 24,
    visual: 'condense',
    heat: -8
  },
  // Bosch-Meiser Urea Synthesis: 2 NH3 + CO2 -> CH4N2O + H2O
  {
    id: 'urea_bosch_meiser',
    name: 'Bosch-Meiser Urea Synthesis',
    inputs: { 'ammonia': 2, 'carbon-dioxide': 1 },
    conditions: { tempMin: 160, pressureMin: 10 },
    outputs: { 'urea': 1, 'water': 1 },
    eaKjMol: 62,
    deltaHKjMol: -102,
    deltaSJmolK: -165,
    visual: 'condense',
    heat: 28
  },
  // Methane Thermal Pyrolysis (Arc Cracking): 2 CH4 -> C2H2 + 3 H2
  {
    id: 'methane_pyrolysis_acetylene',
    name: 'Methane Thermal Pyrolysis (Acetylene)',
    inputs: { 'methane': 2 },
    conditions: { tempMin: 400 },
    outputs: { 'acetylene': 1, 'hydrogen': 3 },
    eaKjMol: 96,
    deltaHKjMol: 376,
    deltaSJmolK: 220,
    visual: 'fume',
    heat: -35
  },
  // Protometabolic Citric Acid Condensation: 6 CH3COOH + 3 O2 -> 2 C6H8O7 + 4 H2O
  {
    id: 'citric_acid_condensation',
    name: 'Protometabolic Citric Acid Condensation',
    inputs: { 'acetic-acid': 6, 'oxygen': 3 },
    conditions: { tempMin: 120, pressureMin: 2 },
    outputs: { 'citric-acid': 2, 'water': 4 },
    eaKjMol: 58,
    deltaHKjMol: -215,
    deltaSJmolK: -120,
    visual: 'condense',
    heat: 42
  },
  // Butlerow Formose Hexose Reaction: 6 HCHO -> C6H12O6 (Ca(OH)2 catalyzed)
  {
    id: 'formose_hexose_synthesis',
    name: 'Butlerow Formose Hexose Reaction',
    inputs: { 'formaldehyde': 6 },
    conditions: { tempMin: 60 },
    catalyst: 'calcium-hydroxide',
    outputs: { 'glucose': 1 },
    eaKjMol: 48,
    deltaHKjMol: -185,
    deltaSJmolK: -210,
    visual: 'solidify',
    heat: 18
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

function formatSpeciesLabel(id) {
  return PARTICLE_NAMES[id] || id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildReactionEquation(inputs, outputs, reversible = false) {
  const fmt = (obj) =>
    Object.entries(obj || {})
      .map(([id, n]) => `${n > 1 ? `${n} ` : ''}${formatSpeciesLabel(id)}`)
      .join(' + ');
  return `${fmt(inputs)} ${reversible ? '⇌' : '→'} ${fmt(outputs)}`;
}

function inferReactionCategory(r) {
  if (r.category) return r.category;
  const keys = [...Object.keys(r.inputs || {}), ...Object.keys(r.outputs || {})];
  if (keys.some((k) => ['ultrapure-silicon', 'n-doped-silicon', 'p-doped-silicon', 'silicon-dioxide', 'steel', 'bronze', 'refined-copper'].includes(k))) {
    return 'materials';
  }
  if (keys.some((k) => ['glycine', 'ribose', 'adenine', 'nucleotide-a', 'rna', 'dna', 'nadh', 'heme', 'arginine', 'glutamic-acid', 'phospholipid', 'lipid', 'glucose', 'glycerol', 'fatty-acid'].includes(k))) {
    return 'biochem';
  }
  if (r.catalyst || r.conditions?.requiresSpark || r.conditions?.requiresVoltage || r.reversible) {
    return 'catalysis';
  }
  if (keys.some((k) => ['vinegar', 'hydrochloric-acid', 'sulfuric-acid', 'nitric-acid', 'sodium-hydroxide', 'baking-soda', 'ammonium-hydroxide', 'carbonic-acid'].includes(k))) {
    return 'acid_base';
  }
  if (keys.some((k) => ['ethanol', 'methanol', 'ethylene', 'polyethylene', 'acetone', 'ethyl-acetate', 'methane', 'formaldehyde'].includes(k))) {
    return 'organic';
  }
  return 'redox_metals';
}

function normalizeReaction(r, index) {
  const primaryOut = Object.keys(r.outputs || {})[0] || `rxn_${index}`;
  const id = r.id || `rxn_${primaryOut.replace(/[^a-z0-9]+/gi, '_')}_${index}`;
  const name = r.name || `${formatSpeciesLabel(primaryOut)} Synthesis`;
  const category = inferReactionCategory(r);
  const equation = r.equation || buildReactionEquation(r.inputs, r.outputs, Boolean(r.reversible));
  const tempHint = r.conditions?.tempMin ? ` at ≥${r.conditions.tempMin}°C` : '';
  const pressHint = r.conditions?.pressureMin > 1 ? ` (${r.conditions.pressureMin} atm)` : '';
  const catHint = r.catalyst ? ` with ${formatSpeciesLabel(r.catalyst)} catalyst` : '';
  const discoveryHint =
    r.discoveryHint ||
    `Combine ${Object.keys(r.inputs || {}).map(formatSpeciesLabel).join(' + ')}${tempHint}${pressHint}${catHint}.`;
  const heat = Number(r.heat ?? 0);
  const deltaHKjMol = r.deltaHKjMol !== undefined ? r.deltaHKjMol : Number((-heat * 2.1).toFixed(1));
  const eaKjMol = r.eaKjMol !== undefined ? r.eaKjMol : Math.max(12, Math.round(22 + (r.conditions?.tempMin || 0) * 0.22));
  const deltaSJmolK = r.deltaSJmolK !== undefined ? r.deltaSJmolK : -45;

  return {
    ...r,
    id,
    name,
    category,
    equation,
    discoveryHint,
    eaKjMol,
    deltaHKjMol,
    deltaSJmolK,
  };
}

export const REACTIONS = [...MANUAL_REACTIONS, ...generatedReactions].map(normalizeReaction);