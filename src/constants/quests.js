import { PARTICLE_TYPES } from './particles.js';

export const QUEST_CATEGORIES = {
  PHYSICS: 'Physics',
  CHEMISTRY: 'Chemistry',
  BIOLOGY: 'Biology',
  ANATOMY: 'Anatomy',
  PLANETARY: 'Planetary',
  ENGINEERING: 'Engineering',
  COSMIC: 'Cosmic'
};

export const QUESTS = [
  // --- PHYSICS: PARTICLE ASSEMBLY ---
  {
    id: 'phys_proton',
    title: 'The First Nucleon',
    description: 'Fuse Quarks to create a Proton.',
    category: QUEST_CATEGORIES.PHYSICS,
    deckId: 'particle',
    requirements: { [PARTICLE_TYPES.PROTON]: 1 },
    rewards: { xp: 100, message: 'Proton created! The foundation of matter.' }
  },
  {
    id: 'phys_neutron',
    title: 'Neutral Balance',
    description: 'Create a Neutron to stabilize your future nuclei.',
    category: QUEST_CATEGORIES.PHYSICS,
    deckId: 'particle',
    requirements: { [PARTICLE_TYPES.NEUTRON]: 1 },
    rewards: { xp: 100 }
  },
  {
    id: 'phys_hydrogen',
    title: 'Atomic Dawn',
    description: 'Combine a Proton and Electron to form Hydrogen.',
    category: QUEST_CATEGORIES.PHYSICS,
    deckId: 'particle',
    requirements: { [PARTICLE_TYPES.HYDROGEN]: 1 },
    rewards: { xp: 200, message: 'Hydrogen created! The universe lights up.' }
  },
  {
    id: 'phys_helium',
    title: 'Stellar Fuel',
    description: 'Fuse Hydrogen atoms to create Helium.',
    category: QUEST_CATEGORIES.PHYSICS,
    deckId: 'particle',
    requirements: { [PARTICLE_TYPES.HELIUM]: 1 },
    rewards: { xp: 500, message: 'Helium created! Stars can now burn.' }
  },
  {
    id: 'phys_carbon',
    title: 'The Life Element',
    description: 'Form a Carbon atom using the Triple-Alpha process.',
    category: QUEST_CATEGORIES.PHYSICS,
    deckId: 'particle',
    requirements: { [PARTICLE_TYPES.CARBON]: 1 },
    rewards: { xp: 1000 }
  },

  // --- CHEMISTRY: MOLECULAR SYNTHESIS ---
  {
    id: 'chem_co2',
    title: 'Welcome to the Lab',
    description: 'Create Carbon Dioxide (CO2) by mixing Vinegar and Baking Soda.',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.CARBON_DIOXIDE]: 1 },
    rewards: {
      xp: 500,
      unlockChemicals: ['hydrogen', 'oxygen'],
      unlockEquipment: ['flask_volumetric'],
      message: 'Unlocks: Hydrogen, Oxygen, Indicator, Reaction Flask'
    },
    hint: 'Pour Vinegar and Baking Soda into an open beaker.'
  },
  {
    id: 'chem_water',
    title: 'Combustion',
    description: 'Burn Hydrogen and Oxygen together to create Water (H2O). Watch the temperature!',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.WATER]: 1 },
    rewards: {
      xp: 800,
      unlockChemicals: ['iron', 'sulfur'],
      message: 'Unlocks: Iron, Sulfur'
    },
    hint: 'Heat Hydrogen (2x) and Oxygen (1x) in a sealed flask to >100°C.'
  },
  {
    id: 'chem_rust',
    title: 'Oxidation',
    description: 'Expose Iron to Oxygen to create Rust (Iron Oxide).',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.IRON_OXIDE]: 1 },
    rewards: {
      xp: 1000,
      unlockChemicals: ['nitrogen'],
      unlockEquipment: ['reactor_reinforced'],
      message: 'Unlocks: Nitrogen, High-Pressure Reactor'
    }
  },
  {
    id: 'chem_ammonia',
    title: 'Industrial Ammonia',
    description: 'Synthesize Ammonia using Nitrogen and Hydrogen (Haber Process).',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.AMMONIA]: 1 },
    rewards: {
      xp: 1500,
      unlockChemicals: ['chlorine'],
      message: 'Unlocks: Chlorine'
    }
  },
  {
    id: 'chem_methane',
    title: 'The Sabatier Process',
    description: 'Convert CO2 and Hydrogen into Methane gas. Rocket fuel!',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.METHANE]: 1 },
    rewards: { xp: 2000 }
  },
  {
    id: 'chem_urea',
    title: 'Wöhler & Bosch-Meiser Urea',
    description: 'Synthesize Urea from Ammonia and CO₂ at elevated pressure.',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { urea: 1 },
    rewards: { xp: 2200, unlockChemicals: ['carbon', 'nitrogen'] },
    hint: 'Combine Ammonia (2×) and CO₂ in a pressurized vessel at ≥ 150°C.'
  },
  {
    id: 'chem_phospholipid',
    title: 'Amphiphilic Bilayer Precursor',
    description: 'Synthesize Phospholipids for self-assembling protocell membranes.',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { phospholipid: 1 },
    rewards: { xp: 2600 },
    hint: 'Esterify Glycerol, Fatty Acids, and Phosphoric Acid in Wet-Chem.'
  },
  {
    id: 'chem_citric',
    title: 'Krebs Cycle Citric Acid',
    description: 'Oxidize Glucose to synthesize Citric Acid for mitochondrial respiration.',
    category: QUEST_CATEGORIES.CHEMISTRY,
    deckId: 'chemistry',
    requirements: { 'citric-acid': 1 },
    rewards: { xp: 2800 },
    hint: 'React Glucose with O₂ in Wet-Chem to produce Citric Acid + H₂O.'
  },

  // --- BIOLOGY: THE ROAD TO DNA & ORGANOGENESIS ---
  {
    id: 'bio_glycine',
    title: 'Building Blocks',
    description: 'Synthesize the amino acid Glycine.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.GLYCINE]: 1 },
    rewards: { xp: 2500 }
  },
  {
    id: 'bio_membrane',
    title: 'Cellular Structure',
    description: 'Assemble a Cell Membrane from phospholipids.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'biology',
    requirements: { [PARTICLE_TYPES.MEMBRANE]: 1 },
    rewards: { xp: 3000, message: 'Membrane created! A container for life.' }
  },
  {
    id: 'bio_atp',
    title: 'Energy Source',
    description: 'Synthesize ATP to power your cell.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'biology',
    requirements: { [PARTICLE_TYPES.ATP]: 1 },
    rewards: { xp: 4000, message: 'ATP created! The spark of life.' }
  },
  {
    id: 'bio_dna',
    title: 'Genetic Code',
    description: 'Assemble a DNA strand.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'chemistry',
    requirements: { [PARTICLE_TYPES.DNA]: 1 },
    rewards: { xp: 5000, message: 'DNA created! The blueprint of life.' }
  },
  {
    id: 'bio_mitochondrion',
    title: 'Endosymbiotic Powerhouse',
    description: 'Assemble a Cryo-EM Mitochondrion in Biology Stop 2.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'biology',
    requirements: { mitochondrion: 1 },
    rewards: { xp: 5500 }
  },
  {
    id: 'bio_ribosome',
    title: '80S Translation Ribosome',
    description: 'Complete Ribosome assembly to power protein translation.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'biology',
    requirements: { ribosome: 1 },
    rewards: { xp: 6000 }
  },
  {
    id: 'bio_luca',
    title: 'It Lives!',
    description: 'Ensure your LUCA (Last Universal Common Ancestor) cell survives and replicates.',
    category: QUEST_CATEGORIES.BIOLOGY,
    deckId: 'biology',
    requirements: { LUCA_SURVIVAL: 1 },
    rewards: { xp: 10000, message: 'LUCA is stable! Evolution can begin.' }
  },

  // --- ANATOMY: 206-BONE VESSEL & PHYSIOLOGY ---
  {
    id: 'anat_axial_spine',
    title: 'Vertebral & Cranial Pillar',
    description: 'Assemble at least 50 articulated human bones in the Med-Bay.',
    category: QUEST_CATEGORIES.ANATOMY,
    deckId: 'anatomy',
    requirements: { minBones: 50 },
    rewards: { xp: 6500 },
    hint: 'Snap skeletal sub-assemblies in Deck 05 Med-Bay.'
  },
  {
    id: 'anat_full_skeleton',
    title: '206-Bone Osteogenesis',
    description: 'Complete the full 206-bone Homo sapiens skeletal chassis.',
    category: QUEST_CATEGORIES.ANATOMY,
    deckId: 'anatomy',
    requirements: { minBones: 206 },
    rewards: { xp: 12000 }
  },
  {
    id: 'anat_five_organs',
    title: '5-System Clinical Integration',
    description: 'Integrate all 5 organ systems (Osteoid, Myofibril, Visceral, Heart, Brain).',
    category: QUEST_CATEGORIES.ANATOMY,
    deckId: 'anatomy',
    requirements: { minOrgans: 5 },
    rewards: { xp: 14000 }
  },

  // --- COSMIC & ASTROGATION ---
  {
    id: 'cos_pop3_jump',
    title: 'First Hyperspace Transit',
    description: 'Complete your first astrogation jump across the galactic route.',
    category: QUEST_CATEGORIES.COSMIC,
    deckId: 'universe',
    requirements: { astrogationJumps: 1 },
    rewards: { xp: 1200 },
    hint: 'Open Galaxy Map [M] or steer through a Waypoint Gate [F].'
  },
  {
    id: 'cos_anomaly_harvest',
    title: 'Deep-Space Anomaly Survey',
    description: 'Chart and harvest a deep-space AGB Carbon Star or Kilonova anomaly.',
    category: QUEST_CATEGORIES.COSMIC,
    deckId: 'universe',
    requirements: { claimedAnomalies: 1 },
    rewards: { xp: 3200 }
  },
  {
    id: 'cos_terminus_reach',
    title: 'Eden Terminus Arrival',
    description: 'Reach Sector 10 (Eden Terminus, 0.0 kly) to lock your colonization world.',
    category: QUEST_CATEGORIES.COSMIC,
    deckId: 'universe',
    requirements: { sectorVisited: 'sec_10_eden_terminus' },
    rewards: { xp: 9000 }
  },

  // --- ENGINEERING & SEMICONDUCTOR SYNTHESIS ---
  {
    id: 'eng_ultrapure_si',
    title: 'Arc-Furnace Silicon (9N)',
    description: 'Reduce Silica (SiO₂) with Carbon at ≥ 400°C to produce Ultrapure Silicon.',
    category: QUEST_CATEGORIES.ENGINEERING,
    deckId: 'chemistry',
    requirements: { 'ultrapure-silicon': 1 },
    rewards: { xp: 1800, message: 'Semiconductor-grade silicon forged!' }
  },
  {
    id: 'eng_n_doped_si',
    title: 'N-Type Semiconductor Wafer',
    description: 'Dope Ultrapure Silicon with Phosphorus at ≥ 300°C to create n-type silicon.',
    category: QUEST_CATEGORIES.ENGINEERING,
    deckId: 'chemistry',
    requirements: { 'n-doped-silicon': 1 },
    rewards: { xp: 2400, message: 'N-type semiconductor carrier lattice ready!' }
  },
  {
    id: 'eng_half_adder_ic',
    title: 'Starship Half-Adder IC',
    description: 'Verify and emit a 1-bit Half-Adder IC in the Payload Expansion Bay.',
    category: QUEST_CATEGORIES.ENGINEERING,
    deckId: 'module:silicon-logic-template',
    requirements: { 'silicon-logic-template.half_adder_ic': 1 },
    rewards: { xp: 3500, message: 'First community module artifact verified!' }
  },

  // --- PLANETARY BIOSPHERE ---
  {
    id: 'plan_panspermia',
    title: 'Panspermia Inoculation',
    description: 'Deploy your certified LUCA organism into primordial oceans.',
    category: QUEST_CATEGORIES.PLANETARY,
    deckId: 'planetary',
    requirements: { LUCA: 1 },
    rewards: { xp: 4000, message: 'Planetary biosphere evolution initiated!' }
  },
  {
    id: 'plan_great_ox',
    title: 'Great Oxidation Event',
    description: 'Drive atmospheric oxygen to ≥ 12% through cyanobacterial photosynthesis.',
    category: QUEST_CATEGORIES.PLANETARY,
    deckId: 'planetary',
    requirements: { milestoneReq: 'great_oxidation' },
    rewards: { xp: 7500 }
  },
  {
    id: 'plan_hominini',
    title: 'Anthropocene Sapience',
    description: 'Guide biosphere evolution to Hominini / Homo sapiens (EQ 7.50).',
    category: QUEST_CATEGORIES.PLANETARY,
    deckId: 'planetary',
    requirements: { milestoneReq: 'anthropocene' },
    rewards: { xp: 15000 }
  }
];
