/**
 * USV Demiurge Ark — Diegetic Starship Deck Registry & 10-Step Campaign Resolver
 *
 * Replaces physical 3D hallway walking with instantaneous 0.55s bulkhead airlock
 * transitions across 6 specialized spacecraft decks while keeping only 1 heavy 3D
 * WebGL scene mounted in VRAM at a time.
 */

export const STARSHIP_DECKS = [
  {
    id: 'universe',
    stage: '01',
    deckCode: 'DECK 01',
    section: 'FORE-BRIDGE',
    name: 'Bridge & Astrogation Cockpit',
    shortLabel: 'Bridge',
    badge: '✨',
    color: '#c084fc',
    hotkey: 'Alt+1',
    hullX: 12,
    role: '13.8 Ga Cosmic Chronometer, Deep-Space Spectrometer & Planetary Target Lock',
  },
  {
    id: 'particle',
    stage: '02',
    deckCode: 'DECK 02',
    section: 'PORT-COLLIDER',
    name: 'Bussard Ramscoop & Collider Bay',
    shortLabel: 'Ramscoop',
    badge: '⚛️',
    color: '#38bdf8',
    hotkey: 'Alt+2',
    hullX: 28,
    role: 'Quark-Gluon Confinement, Stellar Nucleosynthesis & 3D Quantum Orbitals',
  },
  {
    id: 'chemistry',
    stage: '03',
    deckCode: 'DECK 03',
    section: 'MID-SYNTH',
    name: 'Wet-Chem Synthesis Deck',
    shortLabel: 'Wet-Chem',
    badge: '⚗️',
    color: '#34d399',
    hotkey: 'Alt+3',
    hullX: 44,
    role: 'Stoichiometric Prebiotic Reactor, VSEPR 3D Geometry & Monomer Feedstock',
  },
  {
    id: 'biology',
    stage: '04',
    deckCode: 'DECK 04',
    section: 'CORE-BIOREACTOR',
    name: 'Cryo-Bioreactor Bay',
    shortLabel: 'Bioreactor',
    badge: '🧫',
    color: '#2dd4bf',
    hotkey: 'Alt+4',
    hullX: 60,
    role: '5-Stop Top-Down Organogenesis, AlphaFold Ribosome & LUCA Viability Trial',
  },
  {
    id: 'anatomy',
    stage: '05',
    deckCode: 'DECK 05',
    section: 'AFT-MEDBAY',
    name: 'Med-Bay & 206-Bone Bioprinter',
    shortLabel: 'Med-Bay',
    badge: '🦴',
    color: '#f43f5e',
    hotkey: 'Alt+5',
    hullX: 76,
    role: '2,200-Structure Z-Anatomy Chassis, Systemic Homeostasis & DNA Seed Compiler',
  },
  {
    id: 'planetary',
    stage: '06',
    deckCode: 'DECK 06',
    section: 'VENTRAL-DROPPOD',
    name: 'Orbital Drop-Pod & Biosphere Bay',
    shortLabel: 'Drop-Pod',
    badge: '🌍',
    color: '#60a5fa',
    hotkey: 'Alt+6',
    hullX: 90,
    role: 'Atmospheric Terraforming, Cambrian Morphogenesis & Anthropocene Lineage',
  },
];

export function getStarshipDeckById(viewId) {
  return STARSHIP_DECKS.find((d) => d.id === viewId) || STARSHIP_DECKS[0];
}

/**
 * Deterministically resolves the player's next atomic Campaign milestone (Steps 1–10)
 * from live multi-store telemetry so the top HUD always gives one crystal-clear objective.
 */
export function computeNextStarshipObjective(snapshot = {}) {
  const {
    cosmicAgeYears = 380000,
    elements = {},
    compounds = {},
    discoveredItems = [],
    foldedProteins = [],
    assembledOrganelles = [],
    differentiatedCells = [],
    engineeredTissues = [],
    assembledBonesCount = 0,
    bioprintedTissues = {},
    compiledGenome = null,
    targetPlanet = {},
    seededOrganism = null,
    atmosphere = {},
    cladogram = [],
    campaignCompleted = false,
  } = snapshot;

  if (campaignCompleted) {
    return {
      stepIndex: 10,
      totalSteps: 10,
      deckId: 'anatomy',
      deckCode: 'ALL DECKS',
      title: 'Sovereign Science Sandbox Unlocked',
      detail: 'Homo sapiens consciousness awakened. All 6 starship labs open in full scientific mode.',
      ctaLabel: '📜 View Birth Certificate',
      isReadyForBirth: true,
      isCampaignComplete: true,
    };
  }

  // Step 1: Advance Cosmic Chronometer to Supernova Epoch (>= 1.0 Ga)
  if (cosmicAgeYears < 1e9) {
    return {
      stepIndex: 1,
      totalSteps: 10,
      deckId: 'universe',
      deckCode: 'DECK 01',
      title: 'Ignite Stars & Supernovae (≥ 1.0 Ga)',
      detail: 'Advance cosmic time on the Bridge to unlock heavy biogenic elements (C, N, O, Ca, P, Fe).',
      ctaLabel: 'Go to Bridge (01)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 2: Harvest or fuse C, O, Fe in Bussard Ramscoop
  const hasCoreElements =
    (elements.carbon || 0) >= 1 &&
    (elements.oxygen || 0) >= 1 &&
    (elements.iron || 0) >= 1;
  if (!hasCoreElements) {
    return {
      stepIndex: 2,
      totalSteps: 10,
      deckId: 'particle',
      deckCode: 'DECK 02',
      title: 'Harvest Carbon, Oxygen & Iron',
      detail: 'Collect or synthesize C, O, and Fe nuclei inside the Bussard Ramscoop & Collider Bay.',
      ctaLabel: 'Go to Ramscoop (02)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 3: Wet-Chem Prebiotic Synthesis
  const discoveredSet = new Set(Array.isArray(discoveredItems) ? discoveredItems : []);
  const bioPrecursors = ['water', 'glycine', 'phospholipid', 'dna', 'heme', 'glucose'];
  const bioCompoundCount = bioPrecursors.filter(
    (id) => (compounds[id] || 0) >= 1 || discoveredSet.has(id)
  ).length;
  if (bioCompoundCount < 2) {
    return {
      stepIndex: 3,
      totalSteps: 10,
      deckId: 'chemistry',
      deckCode: 'DECK 03',
      title: 'Synthesize Prebiotic Feedstock',
      detail: 'Run Miller-Urey & prebiotic reactions for H₂O, Glycine, Phospholipids, or DNA precursors.',
      ctaLabel: 'Go to Wet-Chem (03)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 4: Bio Stop 1 & 2 (Proteins & Organelles)
  if (foldedProteins.length < 1 || assembledOrganelles.length < 1) {
    return {
      stepIndex: 4,
      totalSteps: 10,
      deckId: 'biology',
      deckCode: 'DECK 04',
      title: 'Fold Proteins & Assemble Organelles',
      detail: 'Complete Stop 1 (80S Ribosome / AlphaFold) & Stop 2 (Mitochondrion / Nucleus).',
      ctaLabel: 'Go to Bioreactor (04)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 5: Bio Stop 3–5 (Cells & Tissues)
  if (differentiatedCells.length < 1 || engineeredTissues.length < 1) {
    return {
      stepIndex: 5,
      totalSteps: 10,
      deckId: 'biology',
      deckCode: 'DECK 04',
      title: 'Differentiate Cells & Bio-Print Tissues',
      detail: 'Differentiate specialized lineages (Stop 3) & scaffold vascular/osteoid tissue (Stop 4).',
      ctaLabel: 'Go to Bioreactor (04)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 6: Bridge Target Lock & LUCA Panspermia Drop
  const planetHabit = targetPlanet?.habitabilityScore ?? 0;
  if (planetHabit < 50 || !seededOrganism) {
    return {
      stepIndex: 6,
      totalSteps: 10,
      deckId: seededOrganism ? 'universe' : 'biology',
      deckCode: seededOrganism ? 'DECK 01' : 'DECK 04',
      title: seededOrganism ? 'Lock Habitable Exoplanet Target' : 'Drop Certified LUCA Seed to Ocean',
      detail: !seededOrganism
        ? 'Deploy your engineered LUCA organism from Cryo-Bioreactor Bay into the Archean sea.'
        : 'Scan Solar System / Exoplanet worlds on the Bridge to confirm ≥ 50% habitability.',
      ctaLabel: !seededOrganism ? 'Seed from Bioreactor (04)' : 'Scan on Bridge (01)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 7: Great Oxidation & Cambrian Morphogenesis
  const cambrianUnlocked = cladogram.some(
    (c) => (c.id === 'cambrian' || c.id === 'chordata' || c.id === 'tetrapoda') && c.unlocked
  );
  if ((atmosphere.oxygen || 0) < 12 || !cambrianUnlocked) {
    return {
      stepIndex: 7,
      totalSteps: 10,
      deckId: 'planetary',
      deckCode: 'DECK 06',
      title: 'Drive Great Oxidation & Cambrian Body-Plan',
      detail: 'Reach ≥ 12% O₂ and unlock Cambrian/Chordate body plans in the Orbital Drop-Pod Bay.',
      ctaLabel: 'Go to Drop-Pod (06)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 8: Evolve Hominini / Homo sapiens
  const homininiUnlocked = cladogram.some((c) => c.id === 'hominini' && c.unlocked);
  if (!homininiUnlocked) {
    return {
      stepIndex: 8,
      totalSteps: 10,
      deckId: 'planetary',
      deckCode: 'DECK 06',
      title: 'Guide Evolution to Homo sapiens',
      detail: 'Sustain biosphere homeostasis until Encephalization Quotient reaches 7.50 (Hominini).',
      ctaLabel: 'Go to Drop-Pod (06)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 9: Assemble All 206 Bones & 5 Organ Systems + Compile Seed in Med-Bay
  const activeOrgans = Object.values(bioprintedTissues).filter(Boolean).length;
  if (assembledBonesCount < 206 || activeOrgans < 5 || !compiledGenome) {
    return {
      stepIndex: 9,
      totalSteps: 10,
      deckId: 'anatomy',
      deckCode: 'DECK 05',
      title: `Assemble Human Vessel (${assembledBonesCount}/206 Bones • ${activeOrgans}/5 Organs)`,
      detail: 'Complete all 206 bones, 5 organ systems & Compile DNA Seed in Med-Bay.',
      ctaLabel: 'Go to Med-Bay (05)',
      isReadyForBirth: false,
      isCampaignComplete: false,
    };
  }

  // Step 10: Ready for Human Birth & Awakening Ceremony!
  return {
    stepIndex: 10,
    totalSteps: 10,
    deckId: 'anatomy',
    deckCode: 'DECK 05',
    title: 'Initiate Human Birth & Consciousness Awakening',
    detail: 'All prerequisites verified! Awaken Homo sapiens on your seeded world to unlock Full Science Mode.',
    ctaLabel: '🌟 Initiate Human Birth',
    isReadyForBirth: true,
    isCampaignComplete: false,
  };
}
