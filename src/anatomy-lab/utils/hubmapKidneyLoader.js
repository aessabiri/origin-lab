import * as THREE from 'three';
import { cloneCachedGLTFScene } from '../../utils/glbAssetCache.js';
import { buildRealisticKidneyOrganModel } from '../../biology-lab/utils/zAnatomyOrganLoader.js';

const HUBMAP_KIDNEY_URLS = [
  { url: '/models/hubmap_kidney_l.glb', side: 'Left' },
  { url: '/models/hubmap_kidney_r.glb', side: 'Right' },
  { url: '/models/hubmap_kidney_vasculature.glb', side: 'Renal Vasculature' },
];

export function humanizeHuBMAPNodeName(rawName = '', fallbackSide = '') {
  if (!rawName) return fallbackSide ? `Human Kidney (${fallbackSide})` : 'Human Kidney';
  let cleaned = rawName
    .replace(/^VH_[MF]_/i, '')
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

function createClinicalRenalMaterial(nodeName = '') {
  const n = nodeName.toLowerCase();
  if (n.includes('capsule')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xfda4af,
      emissive: 0x4c0519,
      emissiveIntensity: 0.14,
      roughness: 0.22,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }
  if (n.includes('vascul') || n.includes('artery') || n.includes('vein')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.3,
      roughness: 0.24,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
  }
  if (n.includes('pelvis') || n.includes('calyx') || n.includes('calyces') || n.includes('ureter') || n.includes('papilla')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      emissive: 0x78350f,
      emissiveIntensity: 0.22,
      roughness: 0.3,
      clearcoat: 0.5,
      side: THREE.DoubleSide,
    });
  }
  if (n.includes('pyramid') || n.includes('medulla')) {
    return new THREE.MeshPhysicalMaterial({
      color: 0xbe123c,
      emissive: 0x4c0519,
      emissiveIntensity: 0.26,
      roughness: 0.3,
      clearcoat: 0.55,
      side: THREE.DoubleSide,
    });
  }
  // Default: Renal Cortex / Columns of Bertin / Hilum
  return new THREE.MeshPhysicalMaterial({
    color: 0x9f1239,
    emissive: 0x3b0714,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    clearcoat: 0.62,
    side: THREE.DoubleSide,
  });
}

/**
 * Loads NIH HuBMAP Human Reference Atlas (HRA v1.2, CC-BY 4.0) 3D Clinical Human Kidneys
 * (Left & Right Kidneys with individually inspectable Capsule, Cortex, Columns of Bertin,
 * Medullary Pyramids, Papillae, Calyces & Renal Blood Vasculature).
 * Gracefully falls back to Origin Lab's MIT procedural kidney pair in offline/Node test runs.
 */
export async function loadHuBMAPClinicalKidneys({ targetHeight = 0.135, isFocusedView = false } = {}) {
  try {
    const results = await Promise.all(
      HUBMAP_KIDNEY_URLS.map(({ url }) => cloneCachedGLTFScene(url, { safe: true }))
    );

    const loadedScenes = results.filter((r) => r && r.scene);
    if (loadedScenes.length === 0) {
      return buildRealisticKidneyOrganModel();
    }

    const root = new THREE.Group();
    root.name = 'HuBMAPClinicalRenalSystem';
    root.userData.license = 'CC-BY-4.0 (NIH HuBMAP HRA v1.2)';

    const rawContainer = new THREE.Group();
    const combinedBox = new THREE.Box3();

    results.forEach((gltf, idx) => {
      if (!gltf?.scene) return;
      const sideLabel = HUBMAP_KIDNEY_URLS[idx].side;
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((child) => {
        if (!child.isMesh) return;
        const prettyName = humanizeHuBMAPNodeName(child.name || child.parent?.name, sideLabel);
        child.name = prettyName;
        const mat = createClinicalRenalMaterial(prettyName);
        child.material = mat;
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = true;
        child.userData.baseMaterial = mat;
        child.userData.subPartId = 'visc_gi_renal';
        child.userData.license = 'CC-BY-4.0 (NIH HuBMAP HRA v1.2)';
        child.userData.system = 'Visceral Organs (NIH HuBMAP Clinical Kidneys)';
        child.userData.meshKey = `hubmap_renal_${prettyName}_${child.uuid.slice(0, 6)}`;
      });
      rawContainer.add(gltf.scene);
      combinedBox.expandByObject(gltf.scene);
    });

    if (combinedBox.isEmpty()) {
      return buildRealisticKidneyOrganModel();
    }

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    combinedBox.getCenter(center);
    combinedBox.getSize(size);

    rawContainer.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    const scale = isFocusedView ? 1.95 / maxDim : targetHeight / Math.max(size.y, 0.01);
    root.scale.setScalar(scale);
    root.add(rawContainer);

    return root;
  } catch {
    return buildRealisticKidneyOrganModel();
  }
}
