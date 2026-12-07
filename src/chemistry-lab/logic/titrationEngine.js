import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';

/**
 * Authentic NIST 25°C acid-base & buffer dissociation parameters.
 * Preserves 100% compatibility with existing strong acid/base neutralization tests
 * while adding true Henderson-Hasselbalch weak-acid/weak-base buffering & S-curves.
 */
export const ACID_BASE_SPECIES = {
  // Strong acids
  'hydrochloric-acid': { type: 'strong_acid', normality: 0.1 },
  'sulfuric-acid': { type: 'strong_acid', normality: 0.2 },
  'nitric-acid': { type: 'strong_acid', normality: 0.1 },

  // Strong bases
  'sodium-hydroxide': { type: 'strong_base', normality: 1.0 },
  'calcium-hydroxide': { type: 'strong_base', normality: 0.2 },
  'potassium-hydroxide': { type: 'strong_base', normality: 1.0 },

  // Weak acids (monoprotic / dominant pKa1)
  vinegar: { type: 'weak_acid', pKa: 4.76, molarity: 0.1 },
  'acetic-acid': { type: 'weak_acid', pKa: 4.76, molarity: 0.1 },
  'carbonic-acid': { type: 'weak_acid', pKa: 6.35, molarity: 0.05 },
  'phosphoric-acid': { type: 'weak_acid', pKa: 2.15, pKa2: 7.2, molarity: 0.1 },
  'citric-acid': { type: 'weak_acid', pKa: 3.13, molarity: 0.1 },
  'glutamic-acid': { type: 'weak_acid', pKa: 4.25, molarity: 0.08 },
  'hydrogen-cyanide': { type: 'weak_acid', pKa: 9.21, molarity: 0.05 },
  'hydrogen-sulfide': { type: 'weak_acid', pKa: 7.05, molarity: 0.05 },

  // Weak bases (conjugate acid pKa)
  ammonia: { type: 'weak_base', pKa: 9.25, molarity: 0.1 },
  'ammonium-hydroxide': { type: 'weak_base', pKa: 9.25, molarity: 0.1 },
  'baking-soda': { type: 'weak_base', pKa: 8.3, molarity: 0.1 },
  'sodium-bicarbonate': { type: 'weak_base', pKa: 8.3, molarity: 0.1 },

  // Zwitterions
  glycine: { type: 'zwitterion', pI: 5.97, molarity: 0.05 },
};

export const PH_INDICATORS = {
  'universal-indicator': {
    id: 'universal-indicator',
    name: 'Universal Indicator',
    range: 'pH 1–14 (Full Rainbow)',
    getColor: (ph) => {
      if (ph < 3.5) return '#ef4444';
      if (ph < 5.5) return '#f97316';
      if (ph < 6.6) return '#eab308';
      if (ph < 7.6) return '#22c55e';
      if (ph < 9.8) return '#3b82f6';
      return '#a855f7';
    },
  },
  phenolphthalein: {
    id: 'phenolphthalein',
    name: 'Phenolphthalein',
    range: 'pH 8.2–10.0 (Colorless → Magenta)',
    getColor: (ph) => {
      if (ph < 8.2) return null;
      if (ph < 9.6) return '#f472b6';
      return '#db2777';
    },
  },
  'bromothymol-blue': {
    id: 'bromothymol-blue',
    name: 'Bromothymol Blue',
    range: 'pH 6.0–7.6 (Yellow → Emerald → Cobalt)',
    getColor: (ph) => {
      if (ph < 6.0) return '#eab308';
      if (ph <= 7.6) return '#10b981';
      return '#2563eb';
    },
  },
};

/**
 * Resolves optical indicator color if any supported pH indicator is present in the vessel.
 */
export function resolveIndicatorColor(contents = {}, currentPH = 7.0) {
  for (const indId of ['phenolphthalein', 'bromothymol-blue', 'universal-indicator']) {
    if ((contents[indId] || 0) > 0) {
      const color = PH_INDICATORS[indId].getColor(currentPH);
      if (color) return { indicatorId: indId, color };
    }
  }
  return null;
}

/**
 * Computes buffered aqueous pH using Henderson-Hasselbalch weak acid/base equilibria
 * combined with strong acid/base charge balance.
 */
export function computeBufferedPH(contents = {}) {
  let totalVol = 0;
  let strongH = 0;
  let strongOH = 0;
  const weakAcids = [];
  const weakBases = [];
  let hasAcidBaseSpecies = false;

  Object.entries(contents || {}).forEach(([id, rawAmt]) => {
    const amount = Number(rawAmt) || 0;
    if (amount <= 0) return;
    const chem = MATTER_DEFINITIONS[id];
    const spec = ACID_BASE_SPECIES[id];
    if (!chem && !spec) return;
    totalVol += amount;

    if (spec) {
      hasAcidBaseSpecies = true;
      if (spec.type === 'strong_acid') {
        strongH += amount * spec.normality;
      } else if (spec.type === 'strong_base') {
        strongOH += amount * spec.normality;
      } else if (spec.type === 'weak_acid') {
        weakAcids.push({ moles: amount * spec.molarity, pKa: spec.pKa });
      } else if (spec.type === 'weak_base') {
        weakBases.push({ moles: amount * spec.molarity, pKa: spec.pKa });
      } else if (spec.type === 'zwitterion') {
        weakAcids.push({ moles: amount * spec.molarity * 0.25, pKa: spec.pI });
      }
      return;
    }

    const ph = chem?.ph !== undefined ? chem.ph : 7.0;
    if (ph < 6.95) {
      hasAcidBaseSpecies = true;
      strongH += amount * Math.pow(10, -ph);
    } else if (ph > 7.05) {
      hasAcidBaseSpecies = true;
      strongOH += amount * Math.pow(10, -(14 - ph));
    }
  });

  if (totalVol <= 0 || !hasAcidBaseSpecies) return 7.0;

  // 1. Weak acid buffer / titration with strong base (Henderson-Hasselbalch)
  if (weakAcids.length > 0 && strongH === 0 && weakBases.length === 0) {
    const totalWaMoles = weakAcids.reduce((s, w) => s + w.moles, 0);
    const weightedPKa =
      weakAcids.reduce((s, w) => s + w.pKa * w.moles, 0) / Math.max(1e-9, totalWaMoles);
    const Ka = Math.pow(10, -weightedPKa);

    if (strongOH <= 0) {
      // Pure weak acid: [H+] = sqrt(Ka * C)
      const conc = totalWaMoles / totalVol;
      const hConc = Math.sqrt(Ka * conc);
      return Number(Math.max(0.5, Math.min(6.95, -Math.log10(Math.max(1e-14, hConc)))).toFixed(2));
    }
    if (strongOH < totalWaMoles * 0.995) {
      // Buffer region: pH = pKa + log10([A-] / [HA])
      const aMinus = strongOH;
      const ha = Math.max(1e-9, totalWaMoles - strongOH);
      const ph = weightedPKa + Math.log10(aMinus / ha);
      return Number(Math.max(0.5, Math.min(13.5, ph)).toFixed(2));
    }
    if (strongOH <= totalWaMoles * 1.005) {
      // Equivalence point (weak conjugate base hydrolysis): pH = 7 + 0.5*(pKa + log10(C))
      const conc = totalWaMoles / totalVol;
      const ph = 7 + 0.5 * (weightedPKa + Math.log10(Math.max(1e-7, conc)));
      return Number(Math.max(7.0, Math.min(11.5, ph)).toFixed(2));
    }
    // Excess strong base past equivalence
    const excessOH = (strongOH - totalWaMoles) / totalVol;
    const pOH = -Math.log10(Math.max(1e-14, excessOH));
    return Number(Math.max(7.0, Math.min(14.0, 14 - pOH)).toFixed(2));
  }

  // 2. Weak base buffer / titration with strong acid
  if (weakBases.length > 0 && strongOH === 0 && weakAcids.length === 0) {
    const totalWbMoles = weakBases.reduce((s, w) => s + w.moles, 0);
    const weightedPKa =
      weakBases.reduce((s, w) => s + w.pKa * w.moles, 0) / Math.max(1e-9, totalWbMoles);
    const Kb = Math.pow(10, -(14 - weightedPKa));

    if (strongH <= 0) {
      const conc = totalWbMoles / totalVol;
      const ohConc = Math.sqrt(Kb * conc);
      const pOH = -Math.log10(Math.max(1e-14, ohConc));
      return Number(Math.max(7.05, Math.min(13.5, 14 - pOH)).toFixed(2));
    }
    if (strongH < totalWbMoles * 0.995) {
      const bhPlus = strongH;
      const b = Math.max(1e-9, totalWbMoles - strongH);
      const ph = weightedPKa + Math.log10(b / bhPlus);
      return Number(Math.max(0.5, Math.min(13.5, ph)).toFixed(2));
    }
    if (strongH <= totalWbMoles * 1.005) {
      const conc = totalWbMoles / totalVol;
      const ph = 0.5 * (weightedPKa - Math.log10(Math.max(1e-7, conc)));
      return Number(Math.max(2.5, Math.min(7.0, ph)).toFixed(2));
    }
    const excessH = (strongH - totalWbMoles) / totalVol;
    return Number(Math.max(0.0, Math.min(7.0, -Math.log10(Math.max(1e-14, excessH)))).toFixed(2));
  }

  // 3. General mixed strong/weak neutralization
  const weakH = weakAcids.reduce((s, w) => s + w.moles * Math.pow(10, -w.pKa / 2), 0);
  const weakOH = weakBases.reduce((s, w) => s + w.moles * Math.pow(10, -(14 - w.pKa) / 2), 0);
  const netH = strongH + weakH - (strongOH + weakOH);

  if (Math.abs(netH) <= 1e-12) return 7.0;
  if (netH > 0) {
    return Number(Math.max(0.0, Math.min(7.0, -Math.log10(netH / totalVol))).toFixed(2));
  }
  const pOH = -Math.log10(Math.abs(netH) / totalVol);
  return Number(Math.max(7.0, Math.min(14.0, 14 - pOH)).toFixed(2));
}

/**
 * Generates a live titration S-curve (pH vs. added titrant mL) for the Analytical Dock.
 */
export function simulateTitrationCurve(
  baseContents = {},
  titrantId = 'sodium-hydroxide',
  maxMl = 40,
  steps = 25
) {
  const points = [];
  const baseSeed =
    Object.keys(baseContents || {}).length > 0 ? baseContents : { water: 100, vinegar: 50 };

  for (let i = 0; i <= steps; i++) {
    const ml = Number(((i / steps) * maxMl).toFixed(1));
    const trial = { ...baseSeed };
    if (ml > 0) {
      trial[titrantId] = (trial[titrantId] || 0) + ml;
    }
    points.push({ ml, ph: computeBufferedPH(trial) });
  }
  return points;
}
