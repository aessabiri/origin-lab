import { REACTIONS } from '../src/chemistry-lab/data/reactions.js';
import { verifyReactionConservation } from '../src/core/conservation/speciesFormulaRegistry.js';

let violations = 0;
for (let i = 0; i < REACTIONS.length; i++) {
  const rxn = REACTIONS[i];
  const res = verifyReactionConservation(rxn);
  if (!res.balanced) {
    violations++;
    console.error(
      `❌ Lavoisier violation #${i}: ${JSON.stringify(rxn.inputs)} -> ${JSON.stringify(rxn.outputs)} | unmapped=${JSON.stringify(res.unmapped)} | delta=${JSON.stringify(res.delta)}`
    );
  }
}

if (violations > 0) {
  console.error(`\n❌ Stoichiometry CI Gate FAILED: ${violations}/${REACTIONS.length} reactions violated conservation of mass.`);
  process.exit(1);
}

console.log(`✅ Lavoisier Stoichiometry CI Gate PASSED: ${REACTIONS.length}/${REACTIONS.length} reactions conserve 100% of elemental atoms (Δ = 0).`);
