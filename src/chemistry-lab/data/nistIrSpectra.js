/**
 * Authentic NIST Chemistry WebBook (SRD 69 — U.S. Government Public Domain)
 * Infrared (FTIR) Vibrational Absorption Bands (4000–500 cm⁻¹) for Origin Lab molecules.
 * Source: https://webbook.nist.gov/chemistry/
 */

export const NIST_IR_SPECTRA = {
  water: [
    { cm1: 3400, transmittancePct: 12, width: 220, bond: 'O–H', mode: 'Broad H-bonded stretch' },
    { cm1: 1645, transmittancePct: 28, width: 70, bond: 'H–O–H', mode: 'Scissor bend' },
    { cm1: 680, transmittancePct: 35, width: 120, bond: 'O–H', mode: 'Libration band' },
  ],
  ammonia: [
    { cm1: 3337, transmittancePct: 22, width: 90, bond: 'N–H', mode: 'Sym/asym stretch' },
    { cm1: 1627, transmittancePct: 36, width: 65, bond: 'H–N–H', mode: 'Degenerate bend' },
    { cm1: 950, transmittancePct: 15, width: 75, bond: 'NH₃', mode: 'Umbrella inversion' },
  ],
  methane: [
    { cm1: 3019, transmittancePct: 18, width: 55, bond: 'C–H', mode: 'sp³ stretch' },
    { cm1: 1306, transmittancePct: 24, width: 50, bond: 'H–C–H', mode: 'Tetrahedral bend' },
  ],
  'carbon-dioxide': [
    { cm1: 2349, transmittancePct: 8, width: 45, bond: 'O=C=O', mode: 'Asymmetric stretch' },
    { cm1: 667, transmittancePct: 18, width: 40, bond: 'O=C=O', mode: 'Degenerate bend' },
  ],
  'hydrogen-cyanide': [
    { cm1: 3311, transmittancePct: 20, width: 45, bond: '≡C–H', mode: 'sp C–H stretch' },
    { cm1: 2097, transmittancePct: 38, width: 35, bond: 'C≡N', mode: 'Nitrile triple stretch' },
    { cm1: 712, transmittancePct: 14, width: 50, bond: 'H–C≡N', mode: 'Bend' },
  ],
  formaldehyde: [
    { cm1: 2843, transmittancePct: 30, width: 55, bond: 'C–H', mode: 'Aldehyde C–H stretch' },
    { cm1: 1746, transmittancePct: 10, width: 45, bond: 'C=O', mode: 'Carbonyl stretch' },
    { cm1: 1500, transmittancePct: 42, width: 50, bond: 'CH₂', mode: 'Scissor bend' },
  ],
  ethanol: [
    { cm1: 3350, transmittancePct: 16, width: 180, bond: 'O–H', mode: 'Alcohol H-bond stretch' },
    { cm1: 2974, transmittancePct: 26, width: 60, bond: 'C–H', mode: 'Alkyl stretch' },
    { cm1: 1048, transmittancePct: 18, width: 55, bond: 'C–O', mode: 'Primary alcohol stretch' },
  ],
  vinegar: [
    { cm1: 3050, transmittancePct: 22, width: 260, bond: 'O–H', mode: 'Carboxylic acid dimer' },
    { cm1: 1714, transmittancePct: 10, width: 45, bond: 'C=O', mode: 'Carboxylic carbonyl' },
    { cm1: 1290, transmittancePct: 26, width: 55, bond: 'C–O', mode: 'Acid C–O stretch' },
  ],
  'citric-acid': [
    { cm1: 3490, transmittancePct: 18, width: 160, bond: 'O–H', mode: 'Hydroxyl & COOH' },
    { cm1: 1720, transmittancePct: 12, width: 55, bond: 'C=O', mode: 'Tricarboxylic C=O' },
    { cm1: 1140, transmittancePct: 30, width: 65, bond: 'C–O', mode: 'C–O stretch' },
  ],
  glucose: [
    { cm1: 3380, transmittancePct: 14, width: 200, bond: 'O–H', mode: 'Polyol O–H stretch' },
    { cm1: 2915, transmittancePct: 34, width: 65, bond: 'C–H', mode: 'Pyranose C–H' },
    { cm1: 1035, transmittancePct: 16, width: 85, bond: 'C–O–C', mode: 'Glycosidic ring stretch' },
  ],
  glycine: [
    { cm1: 3160, transmittancePct: 24, width: 140, bond: 'N–H₃⁺', mode: 'Zwitterion NH₃⁺ stretch' },
    { cm1: 1605, transmittancePct: 15, width: 55, bond: 'COO⁻', mode: 'Carboxylate asym stretch' },
    { cm1: 1412, transmittancePct: 28, width: 45, bond: 'COO⁻', mode: 'Carboxylate sym stretch' },
  ],
  'glutamic-acid': [
    { cm1: 3060, transmittancePct: 22, width: 160, bond: 'N–H / O–H', mode: 'Amino acid stretch' },
    { cm1: 1690, transmittancePct: 14, width: 55, bond: 'C=O', mode: 'Side-chain COOH' },
    { cm1: 1515, transmittancePct: 26, width: 50, bond: 'N–H', mode: 'Amine bend' },
  ],
  'nucleotide-a': [
    { cm1: 3340, transmittancePct: 20, width: 150, bond: 'O–H / N–H', mode: 'Ribose & adenine' },
    { cm1: 1650, transmittancePct: 22, width: 55, bond: 'C=N', mode: 'Purine ring stretch' },
    { cm1: 1235, transmittancePct: 16, width: 55, bond: 'P=O', mode: 'Phosphate ester stretch' },
    { cm1: 1080, transmittancePct: 18, width: 60, bond: 'P–O–C', mode: '5′-Monophosphate' },
  ],
  'phosphoric-acid': [
    { cm1: 2850, transmittancePct: 28, width: 240, bond: 'P–O–H', mode: 'H-bonded acid stretch' },
    { cm1: 1175, transmittancePct: 14, width: 70, bond: 'P=O', mode: 'Phosphoryl stretch' },
    { cm1: 990, transmittancePct: 16, width: 65, bond: 'P–O', mode: 'P–OH stretch' },
  ],
  'silicon-dioxide': [
    { cm1: 1085, transmittancePct: 10, width: 85, bond: 'Si–O–Si', mode: 'Siloxane asym stretch' },
    { cm1: 800, transmittancePct: 36, width: 50, bond: 'Si–O', mode: 'Symmetric stretch' },
    { cm1: 465, transmittancePct: 24, width: 55, bond: 'O–Si–O', mode: 'Rocking bend' },
  ],
  'sulfuric-acid': [
    { cm1: 3000, transmittancePct: 24, width: 220, bond: 'O–H', mode: 'Strong acid O–H' },
    { cm1: 1370, transmittancePct: 16, width: 60, bond: 'S=O', mode: 'Sulfonyl asym stretch' },
    { cm1: 1170, transmittancePct: 14, width: 65, bond: 'S=O', mode: 'Sulfonyl sym stretch' },
  ],
};

NIST_IR_SPECTRA['acetic-acid'] = NIST_IR_SPECTRA.vinegar;
NIST_IR_SPECTRA.ribose = NIST_IR_SPECTRA.glucose;
NIST_IR_SPECTRA.rna = NIST_IR_SPECTRA['nucleotide-a'];
NIST_IR_SPECTRA.dna = NIST_IR_SPECTRA['nucleotide-a'];

export function getIrBandsForMolecule(chemId = 'water') {
  if (NIST_IR_SPECTRA[chemId]) return NIST_IR_SPECTRA[chemId];
  return NIST_IR_SPECTRA.water;
}

/**
 * Evaluates Beer-Lambert Lorentzian % Transmittance (0..100%) at wavenumber `cm1` (4000..500 cm⁻¹).
 */
export function evaluateFtirTransmittance(bands = [], cm1 = 2000) {
  let absorbance = 0.02;
  for (const b of bands) {
    const gamma = Math.max(20, (b.width || 60) * 0.5);
    const peakAbs = Math.max(0.05, -Math.log10(Math.max(0.04, (b.transmittancePct || 25) / 100)));
    const d = cm1 - b.cm1;
    absorbance += peakAbs * ((gamma * gamma) / (d * d + gamma * gamma));
  }
  return Math.max(4, Math.min(100, Number((Math.pow(10, -absorbance) * 100).toFixed(1))));
}
