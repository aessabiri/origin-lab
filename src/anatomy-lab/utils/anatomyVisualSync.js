import * as THREE from 'three';
import { ALL_206_BONES } from '../data/humanSkeletalDatabase.js';
import { WEIGHT_BEARING_SUBGROUPS } from '../data/skeletalSubAssemblies.js';
import { matchMeshToBone } from './boneMatcher.js';
import { loadHuBMAPClinicalOrgan } from './hubmapOrganSuiteLoader.js';

/**
 * Applies assembled/ghost/selected/overload/X-Ray/peeled visual states across
 * skeletal and soft-tissue anatomical meshes.
 */
export function syncAnatomyMeshVisualStates({
  materials,
  skeletalMeshes,
  allInteractiveMeshes,
  assembledBones,
  selectedBoneId,
  selectedStructure,
  xrayMeshKeys,
  peeledMeshKeys,
  isOverloaded,
}) {
  if (!materials) return;
  const xraySet = new Set(xrayMeshKeys || []);
  const peeledSet = new Set(peeledMeshKeys || []);

  // 1. Update Skeletal Bone Materials + X-Ray / Peel / Gravity Overload State
  (skeletalMeshes || []).forEach((mesh) => {
    const key = mesh.userData.meshKey || mesh.name;
    if (peeledSet.has(key)) {
      mesh.visible = false;
      return;
    }
    if (!mesh.userData.hiddenCartilage) {
      mesh.visible = true;
    }

    const boneId = mesh.userData.boneId;
    const matchedBone = boneId
      ? ALL_206_BONES.find((b) => b.id === boneId)
      : matchMeshToBone(mesh.name);
    const isAssembled = matchedBone
      ? assembledBones.includes(matchedBone.id)
      : assembledBones.length > 50;
    const isSelected =
      (matchedBone && matchedBone.id === selectedBoneId) ||
      (selectedStructure && selectedStructure.meshKey === key);

    if (xraySet.has(key)) {
      mesh.material = materials.ghostBone;
    } else if (isSelected) {
      mesh.material = materials.boneSelected;
    } else if (isAssembled) {
      if (isOverloaded && matchedBone && WEIGHT_BEARING_SUBGROUPS.has(matchedBone.subgroup)) {
        if (!materials.boneOverload) {
          materials.boneOverload = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xdc2626,
            emissiveIntensity: 0.65,
            roughness: 0.35,
            metalness: 0.1,
          });
        }
        mesh.material = materials.boneOverload;
      } else {
        mesh.material = materials.corticalBone;
      }
    } else {
      mesh.material = materials.ghostBone;
    }
  });

  // 2. Update Non-Skeletal HD Structures (Organs, Heart/Vessels, Brain/Nerves, Muscles, Ligaments)
  (allInteractiveMeshes || []).forEach((mesh) => {
    if (mesh.userData.isBoneMesh) return;
    const key = mesh.userData.meshKey || mesh.name;

    if (peeledSet.has(key)) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const baseMat = mesh.userData.baseMaterial;
    if (!baseMat) return;

    const isSelected = selectedStructure && selectedStructure.meshKey === key;
    const isXRay = xraySet.has(key);

    if (isSelected) {
      mesh.material = materials.boneSelected;
    } else if (isXRay) {
      if (!mesh.userData.xrayMaterial) {
        const xm = baseMat.clone();
        xm.transparent = true;
        xm.opacity = 0.2;
        xm.depthWrite = false;
        xm.side = THREE.DoubleSide;
        mesh.userData.xrayMaterial = xm;
      }
      mesh.material = mesh.userData.xrayMaterial;
    } else {
      mesh.material = baseMat;
    }
  });
}

/**
 * Advances per-frame cardiac systole pulse, synaptic particle rotation,
 * and selection shockwave ring animation.
 */
export function stepAnatomyFrameAnimations({
  delta,
  time,
  hdHeartNodes,
  heartRate,
  synPoints,
  shockwaveMesh,
  shockwaveTimeRef,
}) {
  if (hdHeartNodes && hdHeartNodes.length > 0) {
    const bpm = heartRate > 0 ? heartRate : 60;
    const freq = (bpm / 60) * Math.PI * 2;
    const pulse = Math.sin(time * 0.001 * freq);
    const systole = Math.max(0, pulse);
    const s = 1.0 + systole * 0.055;
    const cx = 0.018;
    const cy = 1.285;
    const cz = 0.035;
    hdHeartNodes.forEach((node) => {
      const rp = node.userData.restPos || { x: 0, y: 0, z: 0 };
      node.scale.set(s, s, s);
      node.position.set(
        rp.x + (1 - s) * cx,
        rp.y + (1 - s) * cy,
        rp.z + (1 - s) * cz
      );
    });
  }

  if (synPoints) {
    synPoints.rotation.y += delta * 0.15;
  }

  if (shockwaveMesh && shockwaveMesh.visible) {
    shockwaveTimeRef.current += delta;
    const t = shockwaveTimeRef.current;
    const currentScale = 1.0 + t * 3.5;
    shockwaveMesh.scale.set(currentScale, currentScale, currentScale);
    shockwaveMesh.material.opacity = Math.max(0, 0.85 - t * 2.1);
    if (t > 0.42) {
      shockwaveMesh.visible = false;
    }
  }
}

/**
 * Mounts or clears an isolated NIH HuBMAP HRA clinical 3D organ specimen
 * inside the Anatomy viewport for high-magnification valve/segment/gyrus inspection.
 */
export async function syncFocusedClinicalOrgan({
  scene,
  humanGroup,
  camera,
  cameraTargetRef,
  focusedOrganRef,
  focusedClinicalOrgan,
  isMountedRef,
  applyMeshVisualStates,
}) {
  if (!scene || !humanGroup) return;

  if (focusedOrganRef.current) {
    scene.remove(focusedOrganRef.current);
    focusedOrganRef.current.traverse((child) => {
      if (child.isMesh && child.material && typeof child.material.dispose === 'function') {
        child.material.dispose();
      }
    });
    focusedOrganRef.current = null;
  }

  if (!focusedClinicalOrgan) {
    humanGroup.visible = true;
    cameraTargetRef?.current?.set(0, 0.9, 0);
    applyMeshVisualStates?.();
    return;
  }

  humanGroup.visible = false;
  const organGroup = await loadHuBMAPClinicalOrgan(focusedClinicalOrgan, {
    targetScale: 1.45,
    isFocusedView: true,
  });
  if (!isMountedRef?.current || !organGroup) return;

  organGroup.position.set(0, 1.1, 0);
  scene.add(organGroup);
  focusedOrganRef.current = organGroup;
  cameraTargetRef?.current?.set(0, 1.1, 0);
  if (camera) {
    camera.position.set(0, 1.2, 2.35);
  }
  applyMeshVisualStates?.();
}
