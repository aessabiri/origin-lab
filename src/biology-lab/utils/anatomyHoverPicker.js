/**
 * Clinical Hover Metadata Resolver for Stop 5 Organs & 206-Bone Skeleton Bioreactors.
 * Maps raycasted Three.js mesh names to clean human-readable anatomy cards.
 */
const REGION_RULES = [
  { re: /ventricle|left_vent|right_vent|myocard/i, name: 'Cardiac Ventricle', category: 'Myocardium', role: 'Thick muscular chamber pumping oxygenated blood across systemic/pulmonary circuits.', accent: '#f43f5e' },
  { re: /atrium|auricle/i, name: 'Cardiac Atrium', category: 'Heart Chamber', role: 'Low-pressure receiving chamber priming ventricular filling.', accent: '#fb7185' },
  { re: /aort|artery|coronary|vena|vein|vessel|vascular/i, name: 'Vascular Conduit', category: 'Perfusion', role: 'Elastic arterial/venous vessel delivering oxygenated blood and nutrients.', accent: '#ef4444' },
  { re: /heart|cor_/i, name: 'Human Heart', category: 'Cardiovascular', role: 'Four-chambered autorhythmic pump driven by cardiac myocardium and Na⁺/K⁺ pacemakers.', accent: '#f43f5e' },
  { re: /trachea|bronch/i, name: 'Trachea & Bronchi', category: 'Airway', role: 'Cartilage-reinforced airway conducting inspired O₂ to alveolar sacs.', accent: '#38bdf8' },
  { re: /lung|pulmo|alveol|lobe/i, name: 'Pulmonary Parenchyma', category: 'Respiratory', role: 'High-surface alveolar lobes exchanging O₂ into hemoglobin and venting CO₂.', accent: '#10b981' },
  { re: /cerebell/i, name: 'Cerebellum', category: 'Neural', role: 'Coordinates motor precision, balance, and timing across cortical pathways.', accent: '#a855f7' },
  { re: /brain|cortex|cerebr|hemisphere|gyr/i, name: 'Cerebral Cortex', category: 'Neural', role: '6-layered pyramidal neuron network driving perception, memory, and cognition.', accent: '#f59e0b' },
  { re: /liver|hepat/i, name: 'Hepatic Lobule', category: 'Visceral', role: 'Metabolic command organ driving detoxification, bile synthesis, and glucose homeostasis.', accent: '#d97706' },
  { re: /kidney|renal|nephr/i, name: 'Renal Cortex & Medulla', category: 'Filtration', role: 'Filters blood plasma, balances electrolytes, and regulates systemic blood pressure.', accent: '#ec4899' },
  { re: /intestin|colon|bowel|gut|stomach/i, name: 'GI Tract & Mucosa', category: 'Digestive', role: 'Absorbs amino acids, lipids, sugars, and electrolytes into portal circulation.', accent: '#fb923c' },
  { re: /femur|tibia|humerus|diaphys|epiphys/i, name: 'Long Bone Cortex', category: 'Osteology', role: 'Mineralized Haversian hydroxyapatite + Type-I collagen carrying axial loads.', accent: '#38bdf8' },
  { re: /skull|crani|mandib|maxill|frontal|pariet|occip/i, name: 'Craniofacial Vault', category: 'Osteology', role: 'Protective intramembranous bone shield surrounding the brain and sensory organs.', accent: '#7dd3fc' },
  { re: /rib|stern|thorac|vertebr|spine|sacrum/i, name: 'Axial Skeleton', category: 'Osteology', role: 'Protects cardiopulmonary organs and anchors spinal neural tracts.', accent: '#60a5fa' },
  { re: /marrow|vessel|sprout/i, name: 'Vascular & Marrow Core', category: 'Angiogenesis', role: 'Delivers hematopoietic stem cells, O₂, and Ca²⁺/PO₄³⁻ during ossification.', accent: '#f43f5e' },
];

export function resolveAnatomyHoverInfo(meshName = '', fallbackTitle = 'Anatomical Construct', accentColor = '#38bdf8') {
  const raw = String(meshName || '').trim();
  for (let i = 0; i < REGION_RULES.length; i++) {
    if (REGION_RULES[i].re.test(raw)) {
      return REGION_RULES[i];
    }
  }
  const cleanLabel = raw
    .replace(/^(mesh|group|bio)_+/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const isUseful = cleanLabel.length >= 3 && !/^(sphere|cylinder|box|torus|capsule|tube)/i.test(cleanLabel);
  return {
    name: isUseful ? cleanLabel : fallbackTitle,
    category: 'Stop 5 Tissue',
    role: 'Vascularized 3D construct ready to certify and deploy into Deck 05 Anatomy.',
    accent: accentColor,
  };
}
