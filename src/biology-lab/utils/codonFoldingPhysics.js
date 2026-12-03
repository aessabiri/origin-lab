import { GENETIC_CODE } from './geneticCode.js';
import { generateFolded3DModel, analyzeProteinBiophysics } from './biophysicsFolding.js';

export const CODON_TABLE_RNA = GENETIC_CODE;
export { generateFolded3DModel as generateFoldedStructure, analyzeProteinBiophysics };

/**
 * Curated 8-codon reference mRNA templates for Stop-1 proteins.
 * Index positions map to biologically iconic functional motifs.
 */
export const REFERENCE_MRNA_TEMPLATES = {
  hemoglobin: {
    geneSymbol: 'HBB',
    motifLabel: 'β-Globin N-Terminal Helix (Codon 6 = Glu)',
    codons: ['AUG', 'GUG', 'CAU', 'CUG', 'ACU', 'CCU', 'GAG', 'GAG'],
  },
  collagen_i: {
    geneSymbol: 'COL1A1',
    motifLabel: 'Gly-X-Y Triple-Helix Repeat',
    codons: ['GGU', 'CCU', 'GCU', 'GGU', 'CCU', 'CGC', 'GGU', 'GCU'],
  },
  actin_myosin: {
    geneSymbol: 'MYH7',
    motifLabel: 'Myosin S1 ATPase Lever Arm',
    codons: ['AUG', 'GCU', 'GAG', 'AAG', 'CUG', 'GAU', 'CGC', 'GUG'],
  },
  ion_channel: {
    geneSymbol: 'SCN9A',
    motifLabel: 'S4 Voltage-Sensor Arg-Repeat',
    codons: ['AUG', 'CGC', 'GUG', 'CUG', 'CGC', 'UUU', 'CGC', 'GCU'],
  },
  atp_synthase: {
    geneSymbol: 'MT-ATP6',
    motifLabel: 'F₀ Proton-Channel α-Helix',
    codons: ['AUG', 'CUG', 'GCU', 'CGC', 'GUG', 'UUU', 'GAG', 'GGU'],
  },
};

export const CLINICAL_MUTATION_PRESETS = {
  hemoglobin: [
    {
      id: 'wt',
      label: 'Wild-Type (HbA)',
      codons: ['AUG', 'GUG', 'CAU', 'CUG', 'ACU', 'CCU', 'GAG', 'GAG'],
      note: 'Normal polar Glutamate (GAG) at β6 prevents deoxy-Hb aggregation.',
    },
    {
      id: 'hbs',
      label: 'Sickle-Cell (HbS: GAG→GUG)',
      codons: ['AUG', 'GUG', 'CAU', 'CUG', 'ACU', 'CCU', 'GUG', 'GAG'],
      note: 'Glu6Val hydrophobic patch drives hemoglobin fiber polymerization & ↓O₂ delivery.',
    },
  ],
  collagen_i: [
    {
      id: 'wt',
      label: 'Wild-Type (Gly-X-Y)',
      codons: ['GGU', 'CCU', 'GCU', 'GGU', 'CCU', 'CGC', 'GGU', 'GCU'],
      note: 'Small Glycine (GGU) every 3rd residue packs tightly into the triple-helix core.',
    },
    {
      id: 'oi',
      label: 'Osteogenesis Imperfecta (GGU→GAU)',
      codons: ['GGU', 'CCU', 'GCU', 'GAU', 'CCU', 'CGC', 'GGU', 'GCU'],
      note: 'Bulky Aspartate (GAU) steric clash kinks collagen fibrils → brittle bone matrix.',
    },
  ],
  actin_myosin: [
    {
      id: 'wt',
      label: 'Wild-Type (MYH7)',
      codons: ['AUG', 'GCU', 'GAG', 'AAG', 'CUG', 'GAU', 'CGC', 'GUG'],
      note: 'Balanced salt-bridge lever arm for sarcomere powerstroke.',
    },
    {
      id: 'hcm',
      label: 'Cardiomyopathy (CGC→CAG)',
      codons: ['AUG', 'GCU', 'GAG', 'AAG', 'CUG', 'GAU', 'CAG', 'GUG'],
      note: 'Loss of positively charged Arg disrupts actin-binding electrostatic interface.',
    },
  ],
  ion_channel: [
    {
      id: 'wt',
      label: 'Wild-Type (S4 Sensor)',
      codons: ['AUG', 'CGC', 'GUG', 'CUG', 'CGC', 'UUU', 'CGC', 'GCU'],
      note: 'Periodic Arginine (+1) gating charges sense membrane depolarization.',
    },
    {
      id: 'channelopathy',
      label: 'Channelopathy (CGC→UGC)',
      codons: ['AUG', 'CGC', 'GUG', 'CUG', 'UGC', 'UUU', 'CGC', 'GCU'],
      note: 'Neutral Cysteine substitution reduces gating charge and slows action potential.',
    },
  ],
  atp_synthase: [
    {
      id: 'wt',
      label: 'Wild-Type (MT-ATP6)',
      codons: ['AUG', 'CUG', 'GCU', 'CGC', 'GUG', 'UUU', 'GAG', 'GGU'],
      note: 'Uninterrupted transmembrane α-helix conducts H⁺ gradient cleanly.',
    },
    {
      id: 'leigh',
      label: 'Helix-Breaker (CUG→CCG)',
      codons: ['AUG', 'CCG', 'GCU', 'CGC', 'GUG', 'UUU', 'GAG', 'GGU'],
      note: 'Proline (CCG) kinks the F₀ transmembrane helix, dropping ATP yield.',
    },
  ],
};

export const MUTATION_CYCLE_CODONS = [
  'GAG', // Glu (Acidic)
  'GUG', // Val (Hydrophobic)
  'GGU', // Gly (Small/Core)
  'GAU', // Asp (Acidic/Bulky)
  'CGC', // Arg (Basic)
  'UGC', // Cys (Special)
  'CCG', // Pro (Helix-Breaker)
  'UAG', // STOP (Nonsense)
];

export function cycleMutationCodon(currentCodon) {
  const idx = MUTATION_CYCLE_CODONS.indexOf(currentCodon);
  return MUTATION_CYCLE_CODONS[(idx + 1) % MUTATION_CYCLE_CODONS.length];
}

/**
 * Evaluates point-mutation biophysical consequences against the wild-type mRNA template.
 */
export function evaluateCodonMutationImpact(molId, codons = []) {
  const template = REFERENCE_MRNA_TEMPLATES[molId];
  if (!template || !Array.isArray(codons) || codons.length === 0) {
    return {
      molId,
      isMutated: false,
      severity: 'native',
      purityPenalty: 0,
      deltaGShift: 0,
      clinicalLabel: 'Wild-Type Native Fold',
      mutations: [],
      translatedChain: [],
    };
  }

  const wtCodons = template.codons;
  const mutations = [];
  const translatedChain = [];
  let purityPenalty = 0;
  let deltaGShift = 0;
  let specialDiagnosis = null;

  for (let i = 0; i < wtCodons.length; i++) {
    const wtCodon = wtCodons[i];
    const mutCodon = codons[i] || wtCodon;
    const wtInfo = CODON_TABLE_RNA[wtCodon] || { abbr: '?', class: 'Unknown', type: 'unknown' };
    const mutInfo = CODON_TABLE_RNA[mutCodon] || { abbr: '?', class: 'Unknown', type: 'unknown' };
    translatedChain.push({ index: i, codon: mutCodon, ...mutInfo });

    if (mutCodon === wtCodon) continue;

    if (mutInfo.type === 'STOP') {
      mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: 'STOP', kind: 'nonsense' });
      purityPenalty += 38;
      deltaGShift += 7.5;
      specialDiagnosis = `Premature Nonsense Truncation (${wtInfo.abbr}${i + 1}Ter)`;
    } else if (mutInfo.type === wtInfo.type) {
      mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'silent' });
    } else {
      const classChanged = mutInfo.class !== wtInfo.class;
      const isHbS = molId === 'hemoglobin' && i === 6 && wtCodon === 'GAG' && mutCodon === 'GUG';
      const isColOI = molId === 'collagen_i' && wtInfo.abbr === 'Gly' && mutInfo.abbr !== 'Gly';
      const isProlineKink = mutInfo.abbr === 'Pro' && wtInfo.abbr !== 'Pro';

      if (isHbS) {
        mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'missense_pathogenic' });
        purityPenalty += 28;
        deltaGShift += 4.2;
        specialDiagnosis = 'Sickle-Cell HbS (Glu6Val) — Hydrophobic Polymerization';
      } else if (isColOI) {
        mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'missense_pathogenic' });
        purityPenalty += 30;
        deltaGShift += 5.1;
        specialDiagnosis = `Osteogenesis Imperfecta (Gly${i + 1}${mutInfo.abbr}) — Triple-Helix Clash`;
      } else if (isProlineKink) {
        mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'missense_pathogenic' });
        purityPenalty += 22;
        deltaGShift += 3.4;
        specialDiagnosis = specialDiagnosis || `Proline Helix-Breaker (${wtInfo.abbr}${i + 1}Pro)`;
      } else if (classChanged) {
        mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'missense_pathogenic' });
        purityPenalty += 18;
        deltaGShift += 2.6;
        specialDiagnosis = specialDiagnosis || `Non-Conservative Missense (${wtInfo.abbr}${i + 1}${mutInfo.abbr})`;
      } else {
        mutations.push({ index: i, wtCodon, mutCodon, wtAA: wtInfo.abbr, mutAA: mutInfo.abbr, kind: 'conservative' });
        purityPenalty += 6;
        deltaGShift += 0.8;
      }
    }
  }

  purityPenalty = Math.min(48, purityPenalty);
  deltaGShift = Math.round(deltaGShift * 10) / 10;

  const isMutated = mutations.some((m) => m.kind !== 'silent');
  const severity =
    purityPenalty >= 18 ? 'pathogenic' : purityPenalty > 0 ? 'mild' : 'native';

  const clinicalLabel =
    specialDiagnosis ||
    (severity === 'mild'
      ? `Conservative Substitution (${mutations.map((m) => `${m.wtAA}${m.index + 1}${m.mutAA}`).join(', ')})`
      : mutations.length > 0
      ? 'Synonymous (Silent) Mutation — Native Fold Preserved'
      : 'Wild-Type Native Fold');

  return {
    molId,
    isMutated,
    severity,
    purityPenalty,
    deltaGShift,
    clinicalLabel,
    mutations,
    translatedChain,
  };
}
