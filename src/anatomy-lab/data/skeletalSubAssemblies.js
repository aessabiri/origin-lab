import { ALL_206_BONES } from './humanSkeletalDatabase.js';

/**
 * 8 Functional Skeletal Sub-Assemblies partitioning all 206 bones of Homo sapiens
 * without overlap or omission (22 + 7 + 26 + 25 + 10 + 54 + 10 + 52 = 206).
 */
const SUB_ASSEMBLY_DEFS = [
  {
    id: 'cranial_vault',
    name: 'Cranial Vault & Viscerocranium',
    shortName: 'Cranium & Face',
    icon: '💀',
    subgroups: ['cranium', 'face'],
    expectedCount: 22,
    isWeightBearing: false,
    biomechanicalRole: 'Encases brain and sensory organs; anchors masticatory musculature.',
  },
  {
    id: 'hyoid_auditory',
    name: 'Hyoid & Auditory Ossicles',
    shortName: 'Hyoid & Ear',
    icon: '👂',
    subgroups: ['auditory', 'hyoid'],
    expectedCount: 7,
    isWeightBearing: false,
    biomechanicalRole: 'Impedance-matching middle ear levers (malleus, incus, stapes) & lingual anchor.',
  },
  {
    id: 'vertebral_column',
    name: 'Vertebral Column & Sacrum',
    shortName: 'Spine & Sacrum',
    icon: '🦴',
    subgroups: ['vertebrae_cervical', 'vertebrae_thoracic', 'vertebrae_lumbar', 'sacrum_coccyx'],
    expectedCount: 26,
    isWeightBearing: true,
    biomechanicalRole: 'Primary axial load column transmitting torso mass to the pelvic ring.',
  },
  {
    id: 'thoracic_cage',
    name: 'Thoracic Cage (Sternum & Ribs)',
    shortName: 'Thoracic Cage',
    icon: '🫁',
    subgroups: ['sternum', 'ribs'],
    expectedCount: 25,
    isWeightBearing: false,
    biomechanicalRole: 'Elastic cardiopulmonary shield and negative-pressure ventilatory bellows.',
  },
  {
    id: 'pectoral_upper_limb',
    name: 'Pectoral Girdle & Upper Limbs',
    shortName: 'Shoulders & Arms',
    icon: '💪',
    subgroups: ['pectoral', 'arm_upper', 'forearm'],
    expectedCount: 10,
    isWeightBearing: false,
    biomechanicalRole: 'High-DOF prehensile lever chains suspended from the clavicular strut.',
  },
  {
    id: 'manus_hands',
    name: 'Manus (Carpals, Metacarpals & Phalanges)',
    shortName: 'Hands (Manus)',
    icon: '🖐️',
    subgroups: ['carpals', 'metacarpals', 'hand_phalanges'],
    expectedCount: 54,
    isWeightBearing: false,
    biomechanicalRole: 'Precision opposable manipulator array for tool-making and fine motor tasks.',
  },
  {
    id: 'pelvic_lower_limb',
    name: 'Pelvic Girdle & Lower Limbs',
    shortName: 'Pelvis & Legs',
    icon: '🦵',
    subgroups: ['pelvis', 'thigh', 'patella', 'leg_lower'],
    expectedCount: 10,
    isWeightBearing: true,
    biomechanicalRole: 'Primary bipedal weight-bearing columns resisting compressive & bending loads.',
  },
  {
    id: 'pes_arched_feet',
    name: 'Pes (Tarsals, Metatarsals & Toes)',
    shortName: 'Arched Feet (Pes)',
    icon: '🦶',
    subgroups: ['tarsals', 'metatarsals', 'foot_phalanges'],
    expectedCount: 52,
    isWeightBearing: true,
    biomechanicalRole: 'Elastic longitudinal and transverse arches absorbing bipedal ground reaction force.',
  },
];

export const SKELETAL_SUB_ASSEMBLIES = SUB_ASSEMBLY_DEFS.map((def) => {
  const subgroupSet = new Set(def.subgroups);
  const boneIds = ALL_206_BONES.filter((b) => subgroupSet.has(b.subgroup)).map((b) => b.id);
  return {
    ...def,
    boneIds,
    count: boneIds.length,
  };
});

export const WEIGHT_BEARING_SUBGROUPS = new Set([
  'vertebrae_cervical',
  'vertebrae_thoracic',
  'vertebrae_lumbar',
  'sacrum_coccyx',
  'pelvis',
  'thigh',
  'patella',
  'leg_lower',
  'tarsals',
  'metatarsals',
  'foot_phalanges',
]);

export const GRAVITY_PRESETS = [
  { id: 'moon', label: '0.16G Moon', gravityG: 0.16, note: 'Micro-loading: gradual osteopenia risk' },
  { id: 'mars', label: '0.38G Mars', gravityG: 0.38, note: 'Reduced axial compression' },
  { id: 'earth', label: '1.0G Earth', gravityG: 1.0, note: 'Nominal Homo sapiens reference gravity' },
  { id: 'high_g', label: '2.53G Super-Earth', gravityG: 2.53, note: 'Chronic trabecular fatigue & +Gz hydrostatic load regime (G-LOC risk ~4–5G)' },
];

/**
 * Computes real-time gravitational skeletal load capacity and overload state.
 */
export function computeGravitationalBoneStress({
  gravityG = 1.0,
  assembledBones = [],
  boneMineralDensityScore = 100,
  collagenPurity = 100,
} = {}) {
  const assembledSet = new Set(assembledBones || []);
  const weightBearingBones = ALL_206_BONES.filter((b) => WEIGHT_BEARING_SUBGROUPS.has(b.subgroup));
  const assembledWBCount = weightBearingBones.filter((b) => assembledSet.has(b.id)).length;
  const wbRatio = weightBearingBones.length > 0 ? assembledWBCount / weightBearingBones.length : 1;

  const bmdFactor = Math.max(0.35, Math.min(1.2, (boneMineralDensityScore ?? 100) / 100));
  const collagenFactor = Math.max(0.4, Math.min(1.1, (collagenPurity ?? 100) / 100));
  const structuralFactor = 0.45 + 0.55 * wbRatio;

  // Healthy complete 100% BMD + 100% Collagen skeleton sustains up to ~2.15G chronic ambulatory
  // trabecular loading (acute cortical bone ultimate yield is ~15-20G, while +Gz G-LOC occurs ~4-5G).
  const skeletalLoadCapacityG = Math.round(2.15 * bmdFactor * collagenFactor * structuralFactor * 100) / 100;
  const stressRatio = skeletalLoadCapacityG > 0 ? Math.round((gravityG / skeletalLoadCapacityG) * 100) / 100 : 9.99;
  const isOverloaded = gravityG > skeletalLoadCapacityG;

  let statusLabel = 'Nominal Load';
  if (isOverloaded) {
    statusLabel = 'OVERLOAD — Chronic Trabecular Fatigue & +Gz Hydrostatic Strain';
  } else if (gravityG < 0.25) {
    statusLabel = 'Hypogravity — Bone Resorption Drift';
  } else if (stressRatio >= 0.8) {
    statusLabel = 'Elevated Axial Stress';
  }

  return {
    gravityG,
    skeletalLoadCapacityG,
    stressRatio,
    isOverloaded,
    statusLabel,
  };
}
