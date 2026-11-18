export const BIO_SUB_INGREDIENTS = [
  { id: 'glycerol', name: 'Glycerol', formula: 'C₃H₈O₃', category: 'Lipid', color: '#38bdf8' },
  { id: 'fatty-acid', name: 'Fatty Acid', formula: 'C₁₆H₃₂O₂', category: 'Lipid', color: '#0ea5e9' },
  { id: 'phosphoric-acid', name: 'Phosphate', formula: 'PO₄³⁻', category: 'Inorganic', color: '#f97316' },
  { id: 'adenine', name: 'Bases (A/T/G/C)', formula: 'C₅H₅N₅', category: 'Nucleotide', color: '#a855f7' },
  { id: 'ribose', name: 'Deoxyribose', formula: 'C₅H₁₀O₄', category: 'Sugar', color: '#22d3ee' },
  { id: 'glycine', name: 'Glycine & Proline', formula: 'C₂H₅NO₂', category: 'Amino Acid', color: '#2dd4bf' },
  { id: 'glutamic-acid', name: 'Glutamic Acid', formula: 'C₅H₉NO₄', category: 'Amino Acid', color: '#f43f5e' },
  { id: 'arginine', name: 'Arginine', formula: 'C₆H₁₄N₄O₂', category: 'Amino Acid', color: '#eab308' },
  { id: 'iron', name: 'Iron Core', formula: 'Fe²⁺', category: 'Metal Ion', color: '#ef4444' },
  { id: 'nucleotide-a', name: 'ADP / ATP Core', formula: 'C₁₀H₁₅N₅', category: 'Coenzyme', color: '#f59e0b' },
];

// Maps each Stop 1 finished macromolecule to its required sub-ingredients
export const PROTEIN_RECIPES = {
  phospholipid_bilayer: ['glycerol', 'fatty-acid', 'phosphoric-acid'],
  bdna_chromatin: ['adenine', 'ribose', 'phosphoric-acid'],
  atp_synthase: ['nucleotide-a', 'phosphoric-acid', 'glycine'],
  collagen_i: ['glycine'],
  actin_myosin: ['glutamic-acid', 'nucleotide-a'],
  hemoglobin: ['glycine', 'iron'],
  ion_channel: ['arginine', 'glutamic-acid'],
};
