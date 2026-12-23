import { REACTIONS } from '../../chemistry-lab/data/reactions.js';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry.js';

/**
 * Finds the first precursor ID missing from the Universal Ledger that has
 * a balanced production reaction in Deck 03 Chemistry Lab.
 */
export function findMissingChemPrecursor(precursorIds = [], inventoryState = {}) {
  if (!Array.isArray(precursorIds) || precursorIds.length === 0) return null;
  const elements = inventoryState?.elements || {};
  const compounds = inventoryState?.compounds || {};

  for (const rawId of precursorIds) {
    if (!rawId) continue;
    const stock = (compounds[rawId] ?? 0) + (elements[rawId] ?? 0);
    if (stock > 0) continue;
    const reaction = REACTIONS.find((rxn) => rxn?.outputs && Number(rxn.outputs[rawId]) > 0);
    if (reaction) {
      return {
        compoundId: rawId,
        name: MATTER_DEFINITIONS[rawId]?.name || rawId,
        reaction,
      };
    }
  }
  return null;
}

/**
 * Builds the activeBioOrder payload expected by Deck 03 Chemistry Lab.
 */
export function buildChemOrderFromMissingPrecursor(missing) {
  if (!missing?.compoundId || !missing?.reaction) return null;
  const { compoundId, reaction } = missing;
  return {
    compoundId,
    title: reaction.name || `Synthesize ${missing.name}`,
    equation: reaction.equation || '',
    tempC: reaction.conditions?.tempMin || 25,
    pressureAtm: reaction.conditions?.pressureMin || 1,
    vesselType: reaction.conditions?.requiresSpark ? 'spark_chamber' : 'beaker_std',
  };
}
