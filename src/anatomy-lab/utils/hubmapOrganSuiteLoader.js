import * as THREE from 'three';
import { cloneCachedGLTFScene } from '../../utils/glbAssetCache.js';
import { loadHuBMAPClinicalKidneys } from './hubmapKidneyLoader.js';
import { classifyMeshToOrganSubPart } from '../../biology-lab/utils/zAnatomyOrganLoader.js';
import {
  create3DCardiovascularOrgan,
  create3DVisceralOrgan,
  create3DNervousOrgan,
} from '../../biology-lab/utils/proceduralOrganModels.js';

export const HUBMAP_ORGAN_CATALOG = {
  heart: {
    url: '/models/hubmap_heart.glb',
    label: 'Human Heart (NIH HuBMAP HRA v1.3)',
    systemId: 'cardiovascular_system',
    license: 'CC-BY-4.0 (NIH HuBMAP HRA v1.3)',
  },
  lungs: {
    url: '/models/hubmap_lungs.glb',
    label: 'Human Lungs & Bronchial Tree (NIH HuBMAP HRA v1.2)',
    systemId: 'visceral_system',
    license: 'CC-BY-4.0 (NIH HuBMAP HRA v1.2)',
  },
  liver: {
    url: '/models/hubmap_liver.glb',
    label: 'Human Liver (NIH HuBMAP HRA v1.2)',
    systemId: 'visceral_system',
    license: 'CC-BY-4.0 (NIH HuBMAP HRA v1.2)',
  },
  brain: {
    url: '/models/hubmap_brain.glb',
    label: 'Human Brain (NIH HuBMAP / Allen Brain Atlas v1.4)',
    systemId: 'nervous_system',
    license: 'CC-BY-4.0 (NIH HuBMAP HRA / Allen Brain v1.4)',
  },
  kidneys: {
    url: '/models/hubmap_kidney_l.glb',
    label: 'Human Kidneys & Vasculature (NIH HuBMAP HRA v1.2)',
    systemId: 'visceral_system',
    license: 'CC-BY-4.0 (NIH HuBMAP HRA v1.2)',
  },
};

export function humanizeClinicalNodeName(rawName = '', organLabel = '') {
  if (!rawName) return organLabel || 'Clinical Anatomical Structure';
  const cleaned = rawName
    .replace(/^VH_[MF]_/i, '')
    .replace(/^Allen_/i, '')
    .replace(/_L(_([a-z0-9]+))?$/i, (_, _g1, sub) => ` (Left${sub ? ` ${sub.toUpperCase()}` : ''})`)
    .replace(/_R(_([a-z0-9]+))?$/i, (_, _g1, sub) => ` (Right${sub ? ` ${sub.toUpperCase()}` : ''})`)
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned
    .split(' ')
    .map((w) => (w.startsWith('(') ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function createClinicalOrganMaterial(organKey, nodeName = '') {
  const n = nodeName.toLowerCase();

  if (organKey === 'heart') {
    if (n.includes('valve') || n.includes('cusp') || n.includes('chordae')) {
      return new THREE.MeshPhysicalMaterial({
        color: 0xfef3c7,
        emissive: 0x78350f,
        emissiveIntensity: 0.24,
        roughness: 0.22,
        clearcoat: 0.85,
        side: THREE.DoubleSide,
      });
    }
    if (n.includes('papillary') || n.includes('septum') || n.includes('trabecul')) {
      return new THREE.MeshPhysicalMaterial({
        color: 0x991b1b,
        emissive: 0x450a0a,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        clearcoat: 0.65,
        side: THREE.DoubleSide,
      });
    }
    if (n.includes('right atrium') || n.includes('right ventricle') || n.includes('vena') || n.includes('pulmonary')) {
      return new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.24,
        roughness: 0.28,
        clearcoat: 0.72,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.26,
      roughness: 0.26,
      clearcoat: 0.78,
      side: THREE.DoubleSide,
    });
  }

  if (organKey === 'lungs') {
    if (n.includes('trachea') || n.includes('bronch') && !n.includes('segment') || n.includes('hilum')) {
      return new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: 0x0369a1,
        emissiveIntensity: 0.28,
        roughness: 0.26,
        clearcoat: 0.7,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      emissive: 0x831843,
      emissiveIntensity: 0.18,
      roughness: 0.3,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
  }

  if (organKey === 'liver') {
    if (n.includes('capsule')) {
      return new THREE.MeshPhysicalMaterial({
        color: 0xd97706,
        emissive: 0x451a03,
        emissiveIntensity: 0.14,
        roughness: 0.22,
        clearcoat: 0.85,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: 0x853525,
      emissive: 0x3b130c,
      emissiveIntensity: 0.22,
      roughness: 0.26,
      clearcoat: 0.72,
      side: THREE.DoubleSide,
    });
  }

  // Brain (Allen Human Brain Atlas v1.4)
  if (n.includes('caudate') || n.includes('putamen') || n.includes('thalam') || n.includes('pallid')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
  }
  if (n.includes('hippocamp') || n.includes('amygdala') || n.includes('olfactory') || n.includes('piriform')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
  }
  if (n.includes('cerebell') || n.includes('pons') || n.includes('medulla') || n.includes('ventricle')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.26,
      roughness: 0.3,
      clearcoat: 0.6,
      side: THREE.DoubleSide,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: 0xd8b4bc,
    emissive: 0x4a2232,
    emissiveIntensity: 0.18,
    roughness: 0.34,
    clearcoat: 0.48,
    side: THREE.DoubleSide,
  });
}

function buildProceduralFallback(organKey) {
  let fallback;
  if (organKey === 'heart') {
    fallback = create3DCardiovascularOrgan();
  } else if (organKey === 'brain') {
    fallback = create3DNervousOrgan();
  } else {
    fallback = create3DVisceralOrgan();
  }
  fallback.name = `ProceduralClinicalFallback_${organKey}`;
  fallback.userData.license = 'MIT-Procedural';
  fallback.traverse((child) => {
    if (child.isMesh) {
      child.userData.license = 'MIT-Procedural';
      child.userData.baseMaterial = child.material;
    }
  });
  return fallback;
}

/**
 * Unified clinical 3D organ loader for NIH HuBMAP HRA (CC-BY 4.0) Draco-compressed GLBs.
 * Supports: 'heart' | 'lungs' | 'liver' | 'brain' | 'kidneys'.
 * Gracefully falls back to Origin Lab MIT procedural organ models in offline/Vitest runs.
 */
export async function loadHuBMAPClinicalOrgan(
  organKey,
  { targetScale = null, isFocusedView = true } = {}
) {
  if (organKey === 'kidneys') {
    return loadHuBMAPClinicalKidneys({ isFocusedView });
  }

  const entry = HUBMAP_ORGAN_CATALOG[organKey];
  if (!entry) {
    return buildProceduralFallback('heart');
  }

  try {
    const gltf = await cloneCachedGLTFScene(entry.url, { safe: true });
    if (!gltf?.scene) {
      return buildProceduralFallback(organKey);
    }

    const root = new THREE.Group();
    root.name = `HuBMAPClinical_${organKey}`;
    root.userData.license = entry.license;
    root.userData.organKey = organKey;

    const rawContainer = new THREE.Group();
    const combinedBox = new THREE.Box3();
    let meshCount = 0;

    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((child) => {
      if (!child.isMesh) return;
      meshCount++;
      const prettyName = humanizeClinicalNodeName(child.name || child.parent?.name, entry.label);
      child.name = prettyName;
      const mat = createClinicalOrganMaterial(organKey, prettyName);
      child.material = mat;
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = true;
      child.userData.baseMaterial = mat;
      child.userData.license = entry.license;
      child.userData.system = entry.label;
      child.userData.subPartId = classifyMeshToOrganSubPart(entry.systemId, prettyName);
      child.userData.meshKey = `hubmap_${organKey}_${prettyName}_${child.uuid.slice(0, 6)}`;
    });

    rawContainer.add(gltf.scene);
    combinedBox.expandByObject(gltf.scene);

    if (meshCount === 0 || combinedBox.isEmpty()) {
      return buildProceduralFallback(organKey);
    }

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    combinedBox.getCenter(center);
    combinedBox.getSize(size);

    rawContainer.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    const desiredExtent = targetScale || (isFocusedView ? 1.95 : 0.28);
    root.scale.setScalar(desiredExtent / maxDim);
    root.add(rawContainer);

    return root;
  } catch {
    return buildProceduralFallback(organKey);
  }
}
