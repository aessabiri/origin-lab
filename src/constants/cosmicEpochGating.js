export const ASTROPHYSICAL_GATES = {
  PRIMORDIAL: {
    minYears: 0,
    epochName: 'Quark-Gluon & Recombination',
    elements: ['hydrogen', 'helium', 'lithium', 'helium-3']
  },
  STELLAR_FUSION: {
    minYears: 100e6,
    epochName: 'Cosmic Dawn (Pop III Stars)',
    elements: ['beryllium', 'boron', 'carbon', 'nitrogen', 'oxygen', 'fluorine', 'neon', 'carbon-14']
  },
  SUPERNOVA_NUCLEOSYNTHESIS: {
    minYears: 1e9,
    epochName: 'Galactic Noon & Supernovae',
    elements: [
      'sodium',
      'magnesium',
      'aluminium',
      'silicon',
      'phosphorus',
      'sulfur',
      'chlorine',
      'argon',
      'potassium',
      'calcium',
      'iron'
    ]
  }
};

/**
 * Checks whether an element can be nucleosynthesized / harvested at the given cosmic age.
 */
export function checkAstrophysicalElementGate(elementId, cosmicAgeYears = 0) {
  const id = String(elementId || '').toLowerCase();

  if (ASTROPHYSICAL_GATES.PRIMORDIAL.elements.includes(id)) {
    return {
      unlocked: true,
      requiredAgeYears: 0,
      requiredEpochName: ASTROPHYSICAL_GATES.PRIMORDIAL.epochName,
      message: `${id} forged in Primordial Big Bang Nucleosynthesis.`
    };
  }

  if (ASTROPHYSICAL_GATES.STELLAR_FUSION.elements.includes(id)) {
    const unlocked = cosmicAgeYears >= ASTROPHYSICAL_GATES.STELLAR_FUSION.minYears;
    return {
      unlocked,
      requiredAgeYears: ASTROPHYSICAL_GATES.STELLAR_FUSION.minYears,
      requiredEpochName: ASTROPHYSICAL_GATES.STELLAR_FUSION.epochName,
      message: unlocked
        ? `${id} forged via Population III core fusion.`
        : `Awaiting ${ASTROPHYSICAL_GATES.STELLAR_FUSION.epochName} (≥ 100 Ma) for ${id}.`
    };
  }

  const unlocked = cosmicAgeYears >= ASTROPHYSICAL_GATES.SUPERNOVA_NUCLEOSYNTHESIS.minYears;
  return {
    unlocked,
    requiredAgeYears: ASTROPHYSICAL_GATES.SUPERNOVA_NUCLEOSYNTHESIS.minYears,
    requiredEpochName: ASTROPHYSICAL_GATES.SUPERNOVA_NUCLEOSYNTHESIS.epochName,
    message: unlocked
      ? `${id} forged in Supernova & Neutron-Star Nucleosynthesis.`
      : `Awaiting ${ASTROPHYSICAL_GATES.SUPERNOVA_NUCLEOSYNTHESIS.epochName} (≥ 1.0 Ga) for ${id}.`
  };
}
