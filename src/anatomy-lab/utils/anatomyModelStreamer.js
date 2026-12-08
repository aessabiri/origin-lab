import * as THREE from 'three';
import {
  matchMeshToBone,
  normalizeGLTFNodeName,
  isRightSideAnatomyNode,
} from './boneMatcher.js';
import { GeometryOptimizer } from './GeometryOptimizer.js';
import {
  createProceduralMicroBones,
  createSynapticParticleCloud,
} from './anatomicalLayers.js';
import { loadHuBMAPClinicalKidneys } from './hubmapKidneyLoader.js';
import { cloneCachedGLTFScene } from '../../utils/glbAssetCache.js';
import { useAnatomyStore } from '../store.js';

const isExcludedGenitalMesh = (name = '') =>
  /\b(penis|glans penis|corpus cavernosum|corpus spongiosum|testis|testicular|epididymis|scrotum|prepuce)\b/i.test(
    name
  );

/**
 * Progressive two-stage anatomical GLB streamer shared by AnatomyCanvas.
 * Uses the cross-lab `glbAssetCache` so switching between Biology Stop 5 and
 * the 3D Anatomy Lab reuses already-decoded Draco geometries instantaneously.
 */
export async function streamAnatomyModels({
  isMountedRef,
  humanGroup,
  layers,
  materials,
  refs,
  callbacks,
}) {
  const {
    layerSkeletal,
    layerLigaments,
    layerMuscles,
    layerOrgans,
    layerNerves,
    layerVascular,
  } = layers;

  const {
    skeletalMeshesRef,
    allInteractiveMeshesRef,
    optimizableMeshesRef,
    hdHeartNodesRef,
    synPointsRef,
  } = refs;

  const { setLoadStatus, setIsLoading, setStreamingSystem, applyMeshVisualStates } = callbacks;

  try {
    // STAGE A: Instant (<0.5s) Primary 206-Bone Skeleton Load
    setLoadStatus('Loading 206-Bone Clinical Skeleton...');
    const skeletonGltf = await cloneCachedGLTFScene('/models/lumc_skeleton.glb');
    if (!isMountedRef.current || !skeletonGltf?.scene) return;

    const skelScene = skeletonGltf.scene;
    const meshes = [];
    const interactiveMeshes = [];
    const optimizableMeshes = [];
    const rawSkelMeshes = [];

    skelScene.traverse((child) => {
      if (child.isMesh) rawSkelMeshes.push(child);
    });

    const mirroredLimbs = new THREE.Group();
    mirroredLimbs.name = 'MirroredLeftSkeleton';
    mirroredLimbs.scale.x = -1;

    const mirroredCartilages = new THREE.Group();
    mirroredCartilages.name = 'MirroredLeftCartilages';
    mirroredCartilages.scale.x = -1;
    layerLigaments.add(mirroredCartilages);

    rawSkelMeshes.forEach((child, idx) => {
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = true;

      const parentName = child.parent?.name || '';
      const isRightSide = isRightSideAnatomyNode(child);
      const normalizedName = normalizeGLTFNodeName(child.name || '', parentName);
      child.name = normalizedName;
      const lowerName = normalizedName.toLowerCase();
      const isCartilage =
        parentName.toLowerCase().includes('cartilage') ||
        lowerName.includes('cart') ||
        lowerName.includes('disc') ||
        lowerName.includes('meniscus');

      optimizableMeshes.push(child);

      if (isCartilage) {
        child.material = materials.hyalineCartilage;
        child.userData.hiddenCartilage = true;
        const rightCart = new THREE.Mesh(child.geometry, materials.hyalineCartilage);
        rightCart.position.copy(child.position);
        rightCart.rotation.copy(child.rotation);
        rightCart.scale.copy(child.scale);
        rightCart.name = normalizedName;
        rightCart.userData.isCachedGeometry = true;
        rightCart.userData.meshKey = `ligament_${normalizedName}_${idx}`;
        rightCart.userData.system = 'Ligaments & Cartilage';
        rightCart.userData.baseMaterial = materials.hyalineCartilage;
        layerLigaments.add(rightCart);
        optimizableMeshes.push(rightCart);
        interactiveMeshes.push(rightCart);
        child.visible = false;

        if (isRightSide) {
          const leftName = normalizedName.replace(/\.r(\.?)$/i, '.l$1').replace(/right/gi, 'left');
          const leftCart = new THREE.Mesh(child.geometry, materials.hyalineCartilage);
          leftCart.position.copy(child.position);
          leftCart.rotation.copy(child.rotation);
          leftCart.scale.copy(child.scale);
          leftCart.name = leftName;
          leftCart.userData.isCachedGeometry = true;
          leftCart.userData.meshKey = `ligament_${leftName}_${idx}`;
          leftCart.userData.system = 'Ligaments & Cartilage';
          leftCart.userData.baseMaterial = materials.hyalineCartilage;
          mirroredCartilages.add(leftCart);
          optimizableMeshes.push(leftCart);
          interactiveMeshes.push(leftCart);
        }
      } else {
        const bone = matchMeshToBone(normalizedName, parentName);
        if (bone) child.userData.boneId = bone.id;
        child.userData.isBoneMesh = true;
        child.userData.meshKey = bone ? bone.id : `bone_${normalizedName}_${idx}`;
        child.userData.system = 'Skeletal System (206 Bones)';
        meshes.push(child);
        interactiveMeshes.push(child);

        if (isRightSide) {
          const leftName = normalizedName.replace(/\.r(\.?)$/i, '.l$1').replace(/right/gi, 'left');
          const clone = new THREE.Mesh(child.geometry, child.material);
          clone.castShadow = true;
          clone.receiveShadow = true;
          clone.frustumCulled = true;
          clone.position.copy(child.position);
          clone.rotation.copy(child.rotation);
          clone.scale.copy(child.scale);
          clone.name = leftName;

          const mirroredBone = matchMeshToBone(clone.name, 'Bones_left');
          if (mirroredBone) clone.userData.boneId = mirroredBone.id;
          clone.userData.isCachedGeometry = true;
          clone.userData.isBoneMesh = true;
          clone.userData.meshKey = mirroredBone ? mirroredBone.id : `bone_${leftName}_${idx}`;
          clone.userData.system = 'Skeletal System (206 Bones)';
          optimizableMeshes.push(clone);
          mirroredLimbs.add(clone);
          meshes.push(clone);
          interactiveMeshes.push(clone);
        }
      }
    });

    layerSkeletal.add(skelScene);
    layerSkeletal.add(mirroredLimbs);

    const microBones = createProceduralMicroBones(materials);
    layerSkeletal.add(microBones.group);
    microBones.meshes.forEach((m) => {
      const bone = matchMeshToBone(m.name);
      if (bone) m.userData.boneId = bone.id;
      m.userData.isBoneMesh = true;
      m.userData.meshKey = m.userData.boneId || m.name;
      m.userData.system = 'Skeletal System (Micro-Ossicles)';
      meshes.push(m);
      interactiveMeshes.push(m);
    });

    skeletalMeshesRef.current = meshes;
    allInteractiveMeshesRef.current = interactiveMeshes;
    optimizableMeshesRef.current = optimizableMeshes;

    // Normalize Scale Using Skeletal Bounding Box to Standard Standing Height (1.75m)
    const skelBbox = new THREE.Box3().setFromObject(layerSkeletal);
    const skelSize = skelBbox.getSize(new THREE.Vector3());
    const scaleFactor = 1.75 / (skelSize.y > 0.1 ? skelSize.y : 1.705);
    humanGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);
    humanGroup.position.set(0, -skelBbox.min.y * scaleFactor, 0);

    applyMeshVisualStates();
    setIsLoading(false);

    // STAGE B: On-Demand Per-Layer Streaming (loads only visible layers instead of 17.1 MB eagerly on boot)
    const ingestHDSystem = (gltfObj, targetLayer, systemLabel) => {
      if (!gltfObj || !gltfObj.scene || !isMountedRef.current) return;
      let count = 0;
      gltfObj.scene.traverse((child) => {
        if (child.userData?.za_name) child.name = child.userData.za_name;
        if (child.isMesh) {
          if (isExcludedGenitalMesh(child.name) || /\bkidney\.(l|r)\b/i.test(child.name || '')) {
            child.visible = false;
            return;
          }
          count++;
          if (child.material) {
            child.material.side = THREE.DoubleSide;
            child.material.roughness = Math.min(child.material.roughness ?? 0.35, 0.38);
            child.userData.baseMaterial = child.material;
          }
          child.castShadow = true;
          child.receiveShadow = true;
          child.frustumCulled = true;
          child.userData.system = systemLabel;
          child.userData.meshKey = `${systemLabel}_${child.name || count}_${child.uuid.slice(0, 6)}`;
          optimizableMeshesRef.current.push(child);
          allInteractiveMeshesRef.current.push(child);
        }
      });
      targetLayer.add(gltfObj.scene);
    };

    const loadedSystems = new Set();
    const inflightSystems = new Set();

    const loadLayerOnDemand = async (layerKey) => {
      if (!isMountedRef.current || loadedSystems.has(layerKey) || inflightSystems.has(layerKey)) {
        return;
      }
      inflightSystems.add(layerKey);
      try {
        if (layerKey === 'ligaments') {
          setStreamingSystem('Streaming HD Joints & Ligaments...');
          const jointsGltf = await cloneCachedGLTFScene('/models/joints.glb', { safe: true });
          if (!isMountedRef.current) return;
          ingestHDSystem(jointsGltf, layerLigaments, 'Articular Joints & Ligaments');
        } else if (layerKey === 'muscles') {
          setStreamingSystem('Streaming HD Muscular System...');
          const fullbodyGltf = await cloneCachedGLTFScene('/models/fullbody.glb', { safe: true });
          if (!isMountedRef.current) return;
          if (fullbodyGltf && fullbodyGltf.scene) {
            const muscleScene = fullbodyGltf.scene;
            muscleScene.scale.set(0.01, 0.01, 0.01);
            let mIdx = 0;
            muscleScene.traverse((child) => {
              if (child.isMesh) {
                mIdx++;
                child.castShadow = true;
                child.receiveShadow = true;
                child.frustumCulled = true;
                child.name = normalizeGLTFNodeName(child.name || '', child.parent?.name || '');
                child.material = materials.striatedMuscle;
                child.userData.baseMaterial = materials.striatedMuscle;
                child.userData.system = 'Muscular System';
                child.userData.meshKey = `muscle_${child.name}_${mIdx}`;
                optimizableMeshesRef.current.push(child);
                allInteractiveMeshesRef.current.push(child);
              }
            });
            layerMuscles.add(muscleScene);
          }
        } else if (layerKey === 'organs') {
          setStreamingSystem('Streaming HD Visceral Organs & HuBMAP Kidneys...');
          const [visceralGltf, lymphaticGltf, clinicalKidneys] = await Promise.all([
            cloneCachedGLTFScene('/models/visceral.glb', { safe: true }),
            cloneCachedGLTFScene('/models/lymphatic.glb', { safe: true }),
            loadHuBMAPClinicalKidneys({ targetHeight: 0.135, isFocusedView: false }),
          ]);
          if (!isMountedRef.current) return;
          ingestHDSystem(visceralGltf, layerOrgans, 'Visceral Organs (Splanchnology)');
          if (clinicalKidneys) {
            if (clinicalKidneys.name === 'ProceduralRenalSystem') {
              clinicalKidneys.scale.setScalar(0.11);
            }
            clinicalKidneys.position.set(0, 1.04, -0.055);
            clinicalKidneys.traverse((child) => {
              if (child.isMesh) {
                child.userData.baseMaterial = child.userData.baseMaterial || child.material;
                child.userData.system = child.userData.system || 'Visceral Organs (NIH HuBMAP Clinical Kidneys)';
                child.userData.meshKey = child.userData.meshKey || `hubmap_kidney_${child.name}_${child.uuid.slice(0, 6)}`;
                allInteractiveMeshesRef.current.push(child);
              }
            });
            layerOrgans.add(clinicalKidneys);
          }
          ingestHDSystem(lymphaticGltf, layerOrgans, 'Lymphatic & Immune Organs');
        } else if (layerKey === 'circulation') {
          setStreamingSystem('Streaming HD Cardiovascular System...');
          const cardiovascularGltf = await cloneCachedGLTFScene('/models/cardiovascular.glb', { safe: true });
          if (!isMountedRef.current) return;
          if (cardiovascularGltf && cardiovascularGltf.scene) {
            const hdHeartNodes = [];
            let cIdx = 0;
            cardiovascularGltf.scene.traverse((child) => {
              const zaName = child.userData?.za_name || child.name || '';
              if (zaName) child.name = zaName;
              if (child.isMesh) {
                if (isExcludedGenitalMesh(zaName)) {
                  child.visible = false;
                  return;
                }
                cIdx++;
                if (child.material) {
                  child.material.side = THREE.DoubleSide;
                  child.material.roughness = 0.25;
                  child.userData.baseMaterial = child.material;
                }
                child.frustumCulled = true;
                child.userData.system = 'Cardiovascular System';
                child.userData.meshKey = `cardio_${zaName || cIdx}_${child.uuid.slice(0, 6)}`;
                optimizableMeshesRef.current.push(child);
                allInteractiveMeshesRef.current.push(child);
              }
              if (/^(left ventricle|right ventricle|left atrium|right atrium)$/i.test(zaName.trim())) {
                child.userData.restPos = child.position.clone();
                hdHeartNodes.push(child);
              }
            });
            hdHeartNodesRef.current = hdHeartNodes;
            layerVascular.add(cardiovascularGltf.scene);
          }
        } else if (layerKey === 'nerves') {
          setStreamingSystem('Streaming HD Nervous System & Connectome...');
          const nervousGltf = await cloneCachedGLTFScene('/models/nervous.glb', { safe: true });
          if (!isMountedRef.current) return;
          ingestHDSystem(nervousGltf, layerNerves, 'Nervous System (Brain & Connectome)');
          const synPoints = createSynapticParticleCloud();
          synPointsRef.current = synPoints;
          layerNerves.add(synPoints);
        }

        loadedSystems.add(layerKey);
        const currentLod = useAnatomyStore.getState().meshLodRatio || 1.0;
        if (currentLod < 0.99) {
          GeometryOptimizer.applySceneLOD(optimizableMeshesRef.current, currentLod);
        }
        applyMeshVisualStates();
      } finally {
        inflightSystems.delete(layerKey);
        if (isMountedRef.current && inflightSystems.size === 0) {
          setStreamingSystem('');
        }
      }
    };

    const syncVisibleLayers = (vis = {}) => {
      for (const k of ['ligaments', 'muscles', 'organs', 'circulation', 'nerves']) {
        if (vis[k]) {
          loadLayerOnDemand(k);
        }
      }
    };

    syncVisibleLayers(useAnatomyStore.getState().layerVisibility);
    const unsub = useAnatomyStore.subscribe((state) => {
      if (!isMountedRef.current) {
        unsub();
        return;
      }
      syncVisibleLayers(state.layerVisibility);
    });
    isMountedRef.unsubscribe = unsub;
  } catch (err) {
    console.error('Anatomy Viewport Load Error:', err);
    if (isMountedRef.current) {
      setIsLoading(false);
      setStreamingSystem('');
    }
  }
}
