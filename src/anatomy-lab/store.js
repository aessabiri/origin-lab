import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import { ALL_206_BONES, TOTAL_BONE_COUNT } from './data/humanSkeletalDatabase.js';
import { SKELETAL_SUB_ASSEMBLIES } from './data/skeletalSubAssemblies.js';
import { useProgressionStore } from '../store/progressionStore.js';
import { useInventory } from '../store/inventory.js';
import { useStore } from '../store.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';
import { registerExoplanetListener } from '../constants/exoplanets.js';

export const BIO_TISSUE_RECIPES = {
  osteoid: {
    id: 'osteoid',
    label: 'Osteoid',
    icon: '🦴',
    formula: 'Ca₁₀(PO₄)₆(OH)₂ + Type-I Collagen',
    precursors: [
      { category: 'compounds', id: 'water', amount: 2, label: '2 H₂O' },
      { category: 'elements', id: 'carbon', amount: 2, label: '2 Carbon' },
    ],
    layer: 'skeleton',
  },
  myofibril: {
    id: 'myofibril',
    label: 'Myofibril',
    icon: '💪',
    formula: 'Actin-Myosin Sarcomeres + Tropomyosin',
    precursors: [
      { category: 'compounds', id: 'glycine', amount: 1, label: '1 Glycine' },
      { category: 'compounds', id: 'nadh', amount: 1, label: '1 NADH/ATP' },
    ],
    layer: 'muscles',
  },
  visceral: {
    id: 'visceral',
    label: 'Organs',
    icon: '🫁',
    formula: 'Endodermal Parenchyma + Surfactant Lipids',
    precursors: [
      { category: 'compounds', id: 'glucose', amount: 1, label: '1 Glucose' },
      { category: 'elements', id: 'oxygen', amount: 2, label: '2 O₂' },
    ],
    layer: 'organs',
  },
  endothelial: {
    id: 'endothelial',
    label: 'Vascular',
    icon: '🫀',
    formula: 'Cardiomyocytes + Fe²⁺ Hemoglobin Loop',
    precursors: [
      { category: 'elements', id: 'iron', amount: 1, label: '1 Iron (Heme)' },
      { category: 'elements', id: 'oxygen', amount: 2, label: '2 O₂' },
    ],
    layer: 'circulation',
  },
  neural: {
    id: 'neural',
    label: 'Neural',
    icon: '🧠',
    formula: 'Sphingomyelin Sheath + Synaptic Vesicles',
    precursors: [
      { category: 'compounds', id: 'nadh', amount: 2, label: '2 NADH/ATP' },
      { category: 'compounds', id: 'rna', amount: 1, label: '1 RNA' },
    ],
    layer: 'nerves',
  },
};

export const CLINICAL_PATHOLOGIES = {
  myocardial_ischemia: {
    id: 'myocardial_ischemia',
    label: 'Myocardial Ischemia',
    icon: '🫀',
    targetTissue: 'endothelial',
    repairTherapy: 'Cardiomyocyte + VEGF Coronary Graft',
    description: 'Coronary perfusion deficit reducing left-ventricular ejection fraction.',
    hrDelta: 36,
    spo2Delta: -9
  },
  alveolar_hypoxia: {
    id: 'alveolar_hypoxia',
    label: 'Alveolar Hypoxia',
    icon: '🫁',
    targetTissue: 'visceral',
    repairTherapy: 'Type-II Pneumocyte Surfactant Infusion',
    description: 'Alveolar-capillary diffusion barrier impairment lowering arterial SpO₂.',
    hrDelta: 22,
    spo2Delta: -16
  },
  demyelination: {
    id: 'demyelination',
    label: 'Axonal Demyelination',
    icon: '🧠',
    targetTissue: 'neural',
    repairTherapy: 'Schwann & Oligodendrocyte Remyelination',
    description: 'Saltatory conduction velocity drop across corticospinal tracts.',
    hrDelta: 8,
    spo2Delta: -2
  },
  trabecular_fracture: {
    id: 'trabecular_fracture',
    label: 'Trabecular Micro-Fracture',
    icon: '🦴',
    targetTissue: 'osteoid',
    repairTherapy: 'Osteoblast Hydroxyapatite Callus Graft',
    description: 'Load-bearing femoral neck trabecular lattice micro-fissure.',
    hrDelta: 12,
    spo2Delta: 0
  }
};

/**
 * Nonlinear Hill Oxygen-Hemoglobin Dissociation Curve with Bohr pH & Thermal P50 Shift.
 * Models cooperative tetrameric α2β2 binding (Hill n = 2.7, standard P50 = 26.6 mmHg at pH 7.4, 37°C).
 */
export function computeHillOxygenSaturation({
  pO2MmHg = 95,
  bloodPh = 7.4,
  tempC = 37.0,
  hbPurity = 100,
} = {}) {
  const n = 2.7;
  const safePO2 = Math.max(0, Number(pO2MmHg) || 0);
  const safePh = Math.max(6.8, Math.min(7.8, Number(bloodPh) || 7.4));
  const safeTemp = Math.max(30, Math.min(43, Number(tempC) || 37.0));
  const purityNorm = Math.max(0, Math.min(100, Number(hbPurity) ?? 100)) / 100;

  // Bohr acidosis (pH < 7.4) & hyperthermia (T > 37°C) shift P50 rightward
  const effectiveP50MmHg = Number(
    (26.6 * Math.pow(10, 0.48 * (7.4 - safePh) + 0.024 * (safeTemp - 37.0))).toFixed(2)
  );
  const po2N = Math.pow(safePO2, n);
  const p50N = Math.pow(effectiveP50MmHg, n);
  const rawSaO2 = po2N + p50N > 0 ? po2N / (po2N + p50N) : 0;

  // Misfolded / HbS hemoglobin reduces effective functional carrying capacity
  const arterialSaO2Pct = Number((rawSaO2 * 100 * (0.72 + 0.28 * purityNorm)).toFixed(1));
  return {
    arterialSaO2Pct,
    effectiveP50MmHg,
    hillExponent: n,
  };
}

/**
 * Upgrade #4: Coupled Multi-Organ Systemic Homeostasis Engine
 * Computes real-time O2 Delivery (DO2), Hill SaO2/P50, ATP Flux, and Homeostatic Stability across all 5 organ systems.
 */
export function computeSystemicHomeostasis(state = {}) {
  const tissues = state.bioprintedTissues || {};
  const bonesCount = (state.assembledBones || []).length;
  const boneRatio = Math.min(1, bonesCount / TOTAL_BONE_COUNT);

  const hasHeart = Boolean(tissues.endothelial);
  const hasLungsLiver = Boolean(tissues.visceral);
  const hasBrain = Boolean(tissues.neural);
  const hasMuscles = Boolean(tissues.myofibril);
  const hasSkeleton = Boolean(tissues.osteoid) || boneRatio >= 1;

  const activeOrganCount = [hasHeart, hasLungsLiver, hasBrain, hasMuscles, hasSkeleton].filter(
    Boolean
  ).length;

  const hbRaw = state.proteinPurityScores?.hemoglobin;
  const hemoglobinEfficiency =
    hbRaw !== undefined
      ? Number((0.7 + 0.3 * (Math.max(0, Math.min(100, hbRaw)) / 100)).toFixed(2))
      : 1.0;

  const baseNormoxicPO2 = Number(state.targetPlanet?.alveolarPO2MmHg) || 95;
  const alveolarPO2 = hasLungsLiver
    ? state.activePathology === 'alveolar_hypoxia' || state.activePathology === 'hypoxia'
      ? Math.min(52, baseNormoxicPO2)
      : baseNormoxicPO2
    : 45;
  const bloodPh = state.activePathology ? 7.22 : 7.4;
  const hill = computeHillOxygenSaturation({
    pO2MmHg: alveolarPO2,
    bloodPh,
    tempC: 37.0,
    hbPurity: hbRaw ?? 100,
  });

  const boneMineralNorm = Math.max(0, Math.min(100, state.boneMineralDensityScore ?? 100)) / 100;
  const colRaw = state.proteinPurityScores?.collagen_i;
  const collagenFactor =
    colRaw !== undefined
      ? 0.85 + 0.15 * (Math.max(0, Math.min(100, colRaw)) / 100)
      : 1.0;
  const skeletalLoadCapacityG = Number((0.4 + boneRatio * 1.6 * boneMineralNorm * collagenFactor).toFixed(2));
  const gravityG = state.targetPlanet?.gravityG ?? 1.0;
  const gravitySafe = skeletalLoadCapacityG >= gravityG;

  const pathologyPenalty = state.activePathology ? 28 : 0;
  const baseScore = Math.round(activeOrganCount * 16 + boneRatio * 20);
  const homeostasisScore = Math.max(0, Math.min(100, baseScore - pathologyPenalty));

  // Coupled cardiopulmonary O2 delivery (normal adult resting DO2 ~ 1000 mL O2/min)
  const cardioPulmonaryFactor =
    (hasHeart ? 0.5 : 0.1) + (hasLungsLiver ? 0.5 : 0.1);
  const systemicO2DeliveryMlMin = Math.round(
    1000 * cardioPulmonaryFactor * hemoglobinEfficiency * (state.activePathology ? 0.68 : 1.0)
  );

  // Coupled metabolic ATP synthesis rate
  const systemicAtpFluxMmolMin = Number(
    (65.0 * (homeostasisScore / 100)).toFixed(1)
  );

  const statusLabel = state.activePathology
    ? `PATHOLOGY: ${CLINICAL_PATHOLOGIES[state.activePathology]?.label || state.activePathology}`
    : homeostasisScore >= 90
    ? 'NORMOXIC HOMEOSTASIS'
    : homeostasisScore >= 45
    ? 'PARTIAL ORGAN COUPLING'
    : 'EXTRACORPOREAL SUPPORT';

  return {
    homeostasisScore,
    systemicO2DeliveryMlMin,
    systemicAtpFluxMmolMin,
    arterialSaO2Pct: hill.arterialSaO2Pct,
    effectiveP50MmHg: hill.effectiveP50MmHg,
    activeOrganCount,
    hemoglobinEfficiency,
    skeletalLoadCapacityG,
    gravitySafe,
    statusLabel
  };
}

// Anatomical 3D Drop Zones for Positional Drag-and-Snap Validation (1.75m standing rig: feet y=0.0, pelvis ~0.90, thorax ~1.28, cranium ~1.62)
export const ANATOMICAL_DROP_ZONES = {
  organs: {
    neural: { label: 'Cranium & Spine', x: 0, y: 1.58, radius: 0.44 },
    endothelial: { label: 'Thorax (Heart & Great Vessels)', x: 0, y: 1.28, radius: 0.40 },
    visceral: { label: 'Thoracic / Abdominal Cavity', x: 0, y: 1.08, radius: 0.46 },
    osteoid: { label: 'Axial / Full Body Frame', x: 0, y: 0.92, radius: 1.05 },
    myofibril: { label: 'Musculoskeletal Frame', x: 0, y: 0.92, radius: 1.05 },
  },
  boneRegions: {
    Skull: { label: 'Cranium (Head)', x: 0, y: 1.62, radius: 0.36 },
    Thorax: { label: 'Ribcage / Sternum', x: 0, y: 1.26, radius: 0.38 },
    Spine: { label: 'Vertebral Column', x: 0, y: 1.18, radius: 0.46 },
    'Upper Limb': { label: 'Upper Limb (Shoulder / Arm / Hand)', x: 0, y: 1.12, radius: 0.62 },
    Pelvis: { label: 'Pelvic Girdle', x: 0, y: 0.90, radius: 0.36 },
    'Lower Limb': { label: 'Lower Limb (Thigh / Leg / Foot)', x: 0, y: 0.46, radius: 0.56 },
  },
};

export function resolveBoneDropRegionKey(regionOrSubgroup = '') {
  if (!regionOrSubgroup) return 'Spine';
  if (ANATOMICAL_DROP_ZONES.boneRegions[regionOrSubgroup]) return regionOrSubgroup;
  const s = String(regionOrSubgroup).toLowerCase();
  if (/cran|skull|face|facial|auditory|ossicle|hyoid|mandible|head/.test(s)) return 'Skull';
  if (/thorax|thoracic_cage|rib|sternum/.test(s)) return 'Thorax';
  if (/pelvi|hip|sacr|coccyx/.test(s)) return 'Pelvis';
  if (/upper|pectoral|shoulder|forearm|arm|hand|metacarpal|carpal|clavic|scapul|humer|radi|ulna/.test(s)) return 'Upper Limb';
  if (/lower|thigh|leg|foot|metatarsal|tarsal|femur|tibia|fibula|patella/.test(s)) return 'Lower Limb';
  if (/spine|vertebr|cervic|thoracic|lumbar/.test(s)) return 'Spine';
  return 'Spine';
}

export const useAnatomyStore = create(
  persist(
    (set, get) => ({
      // Assembled Bones (Array of Bone IDs)
      assembledBones: [],

      // Active Inspection & Selection
      selectedBoneId: 'femur_r',
      selectedStructure: null, // { name, system, meshKey, boneId }
      xrayMeshKeys: [],        // Array of meshKeys rendered as 20% translucent X-Ray glass
      peeledMeshKeys: [],      // Array of meshKeys hidden/peeled away to inspect deeper structures
      activeRegion: 'all',
      searchQuery: '',

      // 6 High-Definition Anatomical System Layers
      activeLayer: 'skeleton', // 'skeleton' | 'ligaments' | 'muscles' | 'organs' | 'circulation' | 'nerves'
      layerVisibility: {
        skeleton: true,
        ligaments: true,
        muscles: false,
        organs: false,
        circulation: false,
        nerves: false,
      },

      // Hardware GPU Optimization LOD Ratio (1.0 = Ultra HD, 0.65 = Balanced, 0.35 = Low-Spec)
      meshLodRatio: 1.0,

      // Bio Lab -> 3D Anatomy Lab Tissue Bioprinting Bridge
      bioprintedTissues: {
        osteoid: false,
        myofibril: false,
        visceral: false,
        endothelial: false,
        neural: false,
      },

      // Organs & Bone Systems fabricated in Bio Lab waiting in the Anatomy Drag-and-Snap Tray
      fabricatedOrgans: {
        osteoid: false,
        myofibril: false,
        visceral: false,
        endothelial: false,
        neural: false,
      },

      // Vital Signs & Sentience Telemetry
      vitalSigns: {
        heartRate: 0,
        bloodPressureSys: 0,
        bloodPressureDia: 0,
        oxygenSaturation: 0,
        eegBand: 'Delta (Deep Stasis)',
        eegFrequency: 1.5,
      },
      consciousnessScore: 0,
      isAwakened: false,
      activePathology: null,
      physiologyPreset: 'rest',
      testGravityG: 1.0,
      focusedClinicalOrgan: null,

      // --- Actions ---
      setFocusedClinicalOrgan: (organ) =>
        set({ focusedClinicalOrgan: organ || null, selectedStructure: null }),
      setTestGravityG: (g) =>
        set({ testGravityG: Math.max(0.05, Math.min(5.0, Number(g) || 1.0)) }),
      setPhysiologyActivityPreset: (preset = 'rest') => {
        const PRESETS = {
          rest: {
            vitalSigns: {
              heartRate: 72,
              bloodPressureSys: 118,
              bloodPressureDia: 76,
              oxygenSaturation: 98,
              eegBand: 'Alpha (Restful Focus)',
              eegFrequency: 10.2,
            },
            testGravityG: 1.0,
            activePathology: null,
            msg: '🧘 Physiology Preset: Basal Rest (72 BPM, 1.0G, 98% SpO₂)',
          },
          sprint: {
            vitalSigns: {
              heartRate: 168,
              bloodPressureSys: 165,
              bloodPressureDia: 84,
              oxygenSaturation: 96,
              eegBand: 'Beta (High Motor Drive)',
              eegFrequency: 24.5,
            },
            testGravityG: 1.25,
            activePathology: null,
            msg: '🏃 Physiology Preset: Maximal Sprint (168 BPM, High Cardiac Output)',
          },
          hypoxia: {
            vitalSigns: {
              heartRate: 118,
              bloodPressureSys: 136,
              bloodPressureDia: 88,
              oxygenSaturation: 82,
              eegBand: 'Theta (Hypoxic Stress)',
              eegFrequency: 6.4,
            },
            testGravityG: 1.0,
            activePathology: 'alveolar_hypoxia',
            msg: '🏔️ Physiology Preset: High-Altitude Hypoxia (118 BPM, 82% SpO₂)',
          },
          hypergravity: {
            vitalSigns: {
              heartRate: 132,
              bloodPressureSys: 152,
              bloodPressureDia: 96,
              oxygenSaturation: 94,
              eegBand: 'Beta (Vestibular Load)',
              eegFrequency: 19.0,
            },
            testGravityG: 2.2,
            activePathology: null,
            msg: '🪐 Physiology Preset: 2.2G Super-Earth Hypergravity Load (132 BPM)',
          },
        };
        const cfg = PRESETS[preset] || PRESETS.rest;
        set({
          physiologyPreset: PRESETS[preset] ? preset : 'rest',
          vitalSigns: cfg.vitalSigns,
          testGravityG: cfg.testGravityG,
          activePathology: cfg.activePathology,
        });
        try {
          useStore.getState().showMessage(cfg.msg);
        } catch {
          // Headless-safe
        }
      },

      // Assemble a functional skeletal sub-assembly (one of the 8 units partitioning all 206 bones)
      assembleSubAssembly: (subAssemblyId) => {
        const unit = SKELETAL_SUB_ASSEMBLIES.find((u) => u.id === subAssemblyId);
        if (!unit) return false;

        const { assembledBones } = get();
        const mergedSet = new Set(assembledBones);
        let added = 0;
        unit.boneIds.forEach((id) => {
          if (!mergedSet.has(id)) {
            mergedSet.add(id);
            added += 1;
          }
        });
        if (added === 0) return false;

        const nextAssembled = Array.from(mergedSet);
        const integrityPercent = Math.round((nextAssembled.length / TOTAL_BONE_COUNT) * 100);
        const isComplete = nextAssembled.length >= TOTAL_BONE_COUNT;

        set((state) => ({
          assembledBones: nextAssembled,
          selectedBoneId: unit.boneIds[0] || state.selectedBoneId,
          consciousnessScore: integrityPercent,
          ...(isComplete
            ? {
                isAwakened: true,
                layerVisibility: {
                  skeleton: true,
                  ligaments: true,
                  muscles: true,
                  organs: true,
                  circulation: true,
                  nerves: true,
                },
              }
            : {}),
        }));

        if (isComplete) {
          useProgressionStore.getState().completeMilestone('complete_human_osteogenesis');
          useStore
            .getState()
            .showMessage('🏆 All 206 Human Bones Assembled via 8 Functional Sub-Assemblies!');
        } else {
          useStore
            .getState()
            .showMessage(`🦴 Assembled ${unit.name} (+${added} bones | ${nextAssembled.length}/${TOTAL_BONE_COUNT})`);
        }
        return true;
      },

      // Assemble an individual bone by ID
      assembleBone: (boneId) => {
        const { assembledBones } = get();
        if (assembledBones.includes(boneId)) return false;

        const nextAssembled = [...assembledBones, boneId];
        const integrityPercent = Math.round((nextAssembled.length / TOTAL_BONE_COUNT) * 100);

        set({
          assembledBones: nextAssembled,
          selectedBoneId: boneId,
          consciousnessScore: integrityPercent,
        });

        // Acoustic Snap Resonance via unified singleton cosmicAudioBus (respects mute, zero AudioContext leaks)
        cosmicAudio.playBoneSnap(nextAssembled.length);

        // Check Axial (80) or Appendicular (126) regional completion
        const axialIds = ALL_206_BONES.filter(b => b.region === 'axial').map(b => b.id);
        const appendicularIds = ALL_206_BONES.filter(b => b.region === 'appendicular').map(b => b.id);
        const justFinishedAxial =
          axialIds.includes(boneId) && axialIds.every(id => nextAssembled.includes(id));
        const justFinishedAppendicular =
          appendicularIds.includes(boneId) && appendicularIds.every(id => nextAssembled.includes(id));

        if (justFinishedAxial && nextAssembled.length < TOTAL_BONE_COUNT) {
          useStore.getState().showMessage('🦴 Axial Skeleton Complete (80/80 Bones): Cranium, Spine & Thoracic Cage Locked!');
        } else if (justFinishedAppendicular && nextAssembled.length < TOTAL_BONE_COUNT) {
          useStore.getState().showMessage('🦴 Appendicular Skeleton Complete (126/126 Bones): All Limbs & Girdles Articulated!');
        }

        // Check Milestone Progress (All 206 Bones)
        if (nextAssembled.length === TOTAL_BONE_COUNT) {
          useProgressionStore.getState().completeMilestone('complete_human_osteogenesis');
          useStore.getState().showMessage('🏆 All 206 Human Bones Assembled! Full HD Anatomical Systems Awakened (100%).');
          set({
            layerVisibility: {
              skeleton: true,
              ligaments: true,
              muscles: true,
              organs: true,
              circulation: true,
              nerves: true,
            },
            consciousnessScore: 100,
            isAwakened: true,
            vitalSigns: {
              heartRate: 72,
              bloodPressureSys: 120,
              bloodPressureDia: 80,
              oxygenSaturation: 99,
              eegBand: 'Gamma (Self-Awareness)',
              eegFrequency: 42.5,
            },
          });
        }

        return true;
      },

      // Batch assemble all 206 bones
      assembleAllBones: () => {
        const allIds = ALL_206_BONES.map(b => b.id);
        set({
          assembledBones: allIds,
          consciousnessScore: 100,
          isAwakened: true,
          layerVisibility: {
            skeleton: true,
            ligaments: true,
            muscles: true,
            organs: true,
            circulation: true,
            nerves: true,
          },
          vitalSigns: {
            heartRate: 72,
            bloodPressureSys: 120,
            bloodPressureDia: 80,
            oxygenSaturation: 99,
            eegBand: 'Gamma (Self-Awareness)',
            eegFrequency: 42.5,
          },
        });
        useProgressionStore.getState().completeMilestone('complete_human_osteogenesis');
        useStore.getState().showMessage('🏆 All 206 Bones & 6 HD Anatomical Systems Assembled!');
      },

      // Reset Skeleton
      resetSkeleton: () => {
        set({
          assembledBones: [],
          consciousnessScore: 0,
          isAwakened: false,
          bioprintedTissues: {
            osteoid: false,
            myofibril: false,
            visceral: false,
            endothelial: false,
            neural: false,
          },
          fabricatedOrgans: {
            osteoid: false,
            myofibril: false,
            visceral: false,
            endothelial: false,
            neural: false,
          },
          layerVisibility: {
            skeleton: true,
            ligaments: false,
            muscles: false,
            organs: false,
            circulation: false,
            nerves: false,
          },
          vitalSigns: {
            heartRate: 0,
            bloodPressureSys: 0,
            bloodPressureDia: 0,
            oxygenSaturation: 0,
            eegBand: 'Delta (Deep Stasis)',
            eegFrequency: 1.5,
          },
        });
        useStore.getState().showMessage('Skeletal Assembly Matrix Reset.');
      },

      // Select Bone or Any 3D Anatomical Structure for Inspection, Camera Focus & X-Ray Peel
      setSelectedBoneId: (selectedBoneId) => set({ selectedBoneId }),
      setSelectedStructure: (selectedStructure) => set({ selectedStructure }),
      setActiveRegion: (activeRegion) => set({ activeRegion }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setActiveLayer: (activeLayer) => set({ activeLayer }),

      toggleXRayStructure: (meshKey) => {
        if (!meshKey) return;
        set((state) => {
          const exists = state.xrayMeshKeys.includes(meshKey);
          return {
            xrayMeshKeys: exists
              ? state.xrayMeshKeys.filter((k) => k !== meshKey)
              : [...state.xrayMeshKeys, meshKey],
          };
        });
      },

      peelStructure: (meshKey) => {
        if (!meshKey) return;
        set((state) => ({
          peeledMeshKeys: state.peeledMeshKeys.includes(meshKey)
            ? state.peeledMeshKeys
            : [...state.peeledMeshKeys, meshKey],
        }));
      },

      restoreAllPeeled: () => {
        set({ xrayMeshKeys: [], peeledMeshKeys: [] });
      },

      toggleLayer: (layerKey) => set(state => ({
        layerVisibility: {
          ...state.layerVisibility,
          [layerKey]: !state.layerVisibility[layerKey],
        }
      })),

      setMeshLodRatio: (ratio) => {
        const clamped = Math.max(0.25, Math.min(1.0, Number(ratio) || 1.0));
        set({ meshLodRatio: clamped });
      },

      // Bio Lab -> 3D Anatomy Lab Tissue Bioprinting Bridge (Consumes biochemical precursors when available)
      synthesizeBioTissue: (tissueType) => {
        const state = get();
        const recipe = BIO_TISSUE_RECIPES[tissueType];
        const inv = useInventory.getState();

        // Consume precursors if present in inventory (non-blocking in Sandbox or early exploration)
        if (recipe && Array.isArray(recipe.precursors)) {
          recipe.precursors.forEach((req) => {
            const available = inv[req.category]?.[req.id] || 0;
            if (available >= req.amount && typeof inv.consumeResource === 'function') {
              inv.consumeResource(req.category, req.id, req.amount);
            }
          });
        }

        const nextTissues = {
          ...state.bioprintedTissues,
          [tissueType]: true,
        };
        const nextVis = { ...state.layerVisibility };
        let nextBones = state.assembledBones;
        let nextVitals = { ...state.vitalSigns };
        let msg = '';

        if (tissueType === 'osteoid') {
          nextVis.skeleton = true;
          nextVis.ligaments = true;
          nextBones = ALL_206_BONES.map(b => b.id);
          useProgressionStore.getState().completeMilestone('complete_human_osteogenesis');
          msg = '🦴 Bio-Printed Calcified Osteoid & Hyaline Matrix: All 206 Bones Materialized!';
        } else if (tissueType === 'myofibril') {
          nextVis.muscles = true;
          nextVis.ligaments = true;
          msg = '💪 Bio-Printed Striated Myofibril Slings & 349 Full-Body Joint Capsules/Ligaments Materialized!';
        } else if (tissueType === 'visceral') {
          nextVis.organs = true;
          msg = '🫁 Bio-Printed 276 HD Visceral & Lymphoid Organs (Lungs, Liver, Stomach, Pancreas, Spleen, Thymus, Colon)!';
        } else if (tissueType === 'endothelial') {
          nextVis.circulation = true;
          nextVitals = {
            ...nextVitals,
            heartRate: 72,
            bloodPressureSys: 120,
            bloodPressureDia: 80,
            oxygenSaturation: 99,
          };
          msg = '🫀 Bio-Printed 676 HD 4-Chamber Heart, Valves, Coronary Vessels & Systemic Vascular Tree!';
        } else if (tissueType === 'neural') {
          nextVis.nerves = true;
          nextVitals = {
            ...nextVitals,
            eegBand: 'Gamma (Self-Awareness)',
            eegFrequency: 42.5,
          };
          msg = '🧠 Bio-Printed 580 HD Brain Lobes, Cerebellum, Ventricles, Spinal Cord & Peripheral Nerves!';
        }

        const countActive = Object.values(nextTissues).filter(Boolean).length;
        const nextConsciousness = Math.max(state.consciousnessScore, Math.min(100, countActive * 25));

        set({
          bioprintedTissues: nextTissues,
          fabricatedOrgans: {
            ...state.fabricatedOrgans,
            [tissueType]: false,
          },
          layerVisibility: nextVis,
          assembledBones: nextBones,
          vitalSigns: nextVitals,
          consciousnessScore: nextConsciousness,
          isAwakened: nextConsciousness >= 100 || state.isAwakened,
        });

        if (msg) {
          useStore.getState().showMessage(msg);
        }
        return nextTissues;
      },

      // Upgrade #5: Clinical Pathophysiology & Stem-Cell Regenerative Repair Deck
      triggerPathology: (pathologyId) => {
        const patho = CLINICAL_PATHOLOGIES[pathologyId];
        if (!patho) return;
        set((state) => ({
          activePathology: pathologyId,
          vitalSigns: {
            ...state.vitalSigns,
            heartRate: Math.max(45, (state.vitalSigns.heartRate || 72) + patho.hrDelta),
            oxygenSaturation: Math.max(
              70,
              (state.vitalSigns.oxygenSaturation || 99) + patho.spo2Delta
            )
          }
        }));
        useStore
          .getState()
          .showMessage(`⚠️ Clinical Pathology Simulated: ${patho.label} — ${patho.description}`);
      },

      applyRegenerativeRepair: () => {
        const state = get();
        const patho = CLINICAL_PATHOLOGIES[state.activePathology];
        if (!patho) return false;

        const targetTissue = patho.targetTissue;
        set({
          activePathology: null,
          bioprintedTissues: {
            ...state.bioprintedTissues,
            [targetTissue]: true
          },
          vitalSigns: {
            heartRate: 72,
            bloodPressureSys: 120,
            bloodPressureDia: 80,
            oxygenSaturation: 99,
            eegBand: 'Gamma (Self-Awareness)',
            eegFrequency: 42.5
          }
        });
        useStore
          .getState()
          .showMessage(
            `🧬 Regenerative Repair Complete: ${patho.repairTherapy} restored normoxic homeostasis!`
          );
        return true;
      },

      // Bio Lab Stop 5 -> Fabricate organ/tissue into Anatomy Drag-and-Snap Tray (does NOT auto-snap)
      fabricateOrganForAnatomy: (tissueType) => {
        const state = get();
        set({
          fabricatedOrgans: {
            ...state.fabricatedOrgans,
            [tissueType]: true,
          },
        });
        return true;
      },

      // Positional Drag-and-Snap Validation in 3D Anatomy Lab
      attemptAnatomicalSnap: (partType, partId, worldDropPos, boneRegion = null) => {
        const state = get();
        if (!worldDropPos || typeof worldDropPos.x !== 'number' || typeof worldDropPos.y !== 'number') {
          return { snapped: false, reason: 'Drop directly onto the 3D human silhouette.' };
        }

        if (partType === 'organ') {
          const zone = ANATOMICAL_DROP_ZONES.organs[partId];
          if (!zone) return { snapped: false, reason: `Unknown organ target: ${partId}` };

          const dx = worldDropPos.x - zone.x;
          const dy = worldDropPos.y - zone.y;
          const dist = Math.hypot(dx, dy);

          if (dist > zone.radius) {
            return {
              snapped: false,
              reason: `Wrong position — place ${partId} in the ${zone.label}.`,
            };
          }

          state.synthesizeBioTissue(partId);
          return { snapped: true, reason: `Snapped into ${zone.label}!` };
        }

        if (partType === 'bone') {
          const resolvedKey = resolveBoneDropRegionKey(boneRegion);
          const zone =
            ANATOMICAL_DROP_ZONES.boneRegions[resolvedKey] || ANATOMICAL_DROP_ZONES.boneRegions.Spine;
          const dx = worldDropPos.x - zone.x;
          const dy = worldDropPos.y - zone.y;
          const dist = Math.hypot(dx, dy);

          if (dist > zone.radius) {
            return {
              snapped: false,
              reason: `Wrong position — this bone belongs in the ${zone.label}.`,
            };
          }

          state.assembleBone(partId);
          return { snapped: true, reason: `Bone snapped into ${zone.label}!` };
        }

        return { snapped: false, reason: 'Unsupported anatomical part.' };
      },
    }),
    {
      name: 'origin-lab-anatomy-store',
      storage: createDebouncedStorage(400),
      partialize: (state) => ({
        assembledBones: state.assembledBones,
        bioprintedTissues: state.bioprintedTissues,
        fabricatedOrgans: state.fabricatedOrgans,
        vitalSigns: state.vitalSigns,
        consciousnessScore: state.consciousnessScore,
        layerVisibility: state.layerVisibility,
        isAwakened: state.isAwakened,
        testGravityG: state.testGravityG,
      }),
    }
  )
);

registerExoplanetListener((exoplanet) => {
  if (typeof exoplanet?.gravityG === 'number') {
    useAnatomyStore.getState().setTestGravityG?.(exoplanet.gravityG);
  }
});
