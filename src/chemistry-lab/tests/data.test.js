import { describe, it, expect } from 'vitest';
import { REACTIONS } from '../data/reactions';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { verifyReactionConservation } from '../../core/conservation/speciesFormulaRegistry';

describe('Chemistry Data Integrity', () => {
  it('should have valid chemicals for all reaction inputs', () => {
    REACTIONS.forEach((reaction, index) => {
      Object.keys(reaction.inputs).forEach(chemId => {
        expect(MATTER_DEFINITIONS[chemId], `Reaction #${index} input ${chemId} not found in Matter Registry`).toBeDefined();
      });
    });
  });

  it('should have valid chemicals for all reaction outputs', () => {
    REACTIONS.forEach((reaction, index) => {
      Object.keys(reaction.outputs).forEach(chemId => {
        expect(MATTER_DEFINITIONS[chemId], `Reaction #${index} output ${chemId} not found in Matter Registry`).toBeDefined();
      });
    });
  });

  it('should have valid visual effects', () => {
    const validVisuals = ['bubble', 'solidify', 'fume', 'steam', 'dissolve', 'condense', 'distill', 'white_flare', 'thermite_molten'];
    REACTIONS.forEach((reaction, index) => {
      if (reaction.visual) {
        expect(validVisuals, `Reaction #${index} has invalid visual '${reaction.visual}'`).toContain(reaction.visual);
      }
    });
  });

  it('should enforce Lavoisier elemental conservation of mass across 100% of reactions', () => {
    REACTIONS.forEach((reaction, index) => {
      expect(Object.keys(reaction.inputs).length).toBeGreaterThan(0);
      expect(Object.keys(reaction.outputs).length).toBeGreaterThan(0);
      const res = verifyReactionConservation(reaction);
      expect(
        res.balanced,
        `Reaction #${index} violates Lavoisier conservation: unmapped=${JSON.stringify(res.unmapped)} delta=${JSON.stringify(res.delta)}`
      ).toBe(true);
    });
  });
});
