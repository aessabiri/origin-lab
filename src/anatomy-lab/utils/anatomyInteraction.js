import * as THREE from 'three';
import { ALL_206_BONES } from '../data/humanSkeletalDatabase.js';
import { matchMeshToBone } from './boneMatcher.js';

/**
 * Raycasts a pointer click against visible anatomical layers and returns
 * the focused 3D center plus normalized bone or soft-tissue structure metadata.
 */
export function pickAnatomyStructureFromPointer({
  clientX,
  clientY,
  containerRect,
  camera,
  visibleLayerRoots,
}) {
  const mouse = new THREE.Vector2(
    ((clientX - containerRect.left) / containerRect.width) * 2 - 1,
    -((clientY - containerRect.top) / containerRect.height) * 2 + 1
  );

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(visibleLayerRoots, true);

  const hitEntry = intersects.find(
    (item) =>
      item.object &&
      item.object.isMesh &&
      item.object.visible &&
      item.object.name !== 'SynapticActionPotentials'
  );
  if (!hitEntry) return null;

  const hit = hitEntry.object;
  const meshKey = hit.userData.meshKey || hit.name;
  const boneId = hit.userData.boneId;
  const bone = boneId
    ? ALL_206_BONES.find((b) => b.id === boneId)
    : hit.userData.isBoneMesh
    ? matchMeshToBone(hit.name)
    : null;

  const box = new THREE.Box3().setFromObject(hit);
  const center = box.getCenter(new THREE.Vector3());

  if (bone) {
    return {
      center,
      bone,
      structure: {
        name: bone.name,
        latinName: bone.latinName,
        system: 'Skeletal System (206 Bones)',
        meshKey: bone.id,
        boneId: bone.id,
        isBone: true,
      },
    };
  }

  const rawLabel = (hit.userData.za_name || hit.name || 'Anatomical Structure')
    .replace(/\.r$/i, ' (Right)')
    .replace(/\.l$/i, ' (Left)')
    .replace(/_/g, ' ');

  return {
    center,
    bone: null,
    structure: {
      name: rawLabel,
      system: hit.userData.system || 'Anatomical System',
      meshKey,
      isBone: false,
    },
  };
}

/**
 * Projects a drag-and-drop pointer event onto the coronal z=0 anatomical plane.
 */
export function resolveAnatomicalDropPoint({ clientX, clientY, containerRect, camera }) {
  const mouse = new THREE.Vector2(
    ((clientX - containerRect.left) / containerRect.width) * 2 - 1,
    -((clientY - containerRect.top) / containerRect.height) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);

  const anatomicalPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const intersected = raycaster.ray.intersectPlane(anatomicalPlane, hitPoint);
  return intersected ? { x: hitPoint.x, y: hitPoint.y, z: hitPoint.z } : null;
}
