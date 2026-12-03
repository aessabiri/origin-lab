import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMedicalMaterials } from '../utils/MedicalMaterials.js';
import { matchMeshToBone } from '../utils/boneMatcher.js';
import { GeometryOptimizer } from '../utils/GeometryOptimizer.js';
import { streamAnatomyModels } from '../utils/anatomyModelStreamer.js';
import {
  pickAnatomyStructureFromPointer,
  resolveAnatomicalDropPoint,
} from '../utils/anatomyInteraction.js';
import { useAnatomyStore } from '../store.js';
import { useBioStore } from '../../biology-lab/store.js';
import { ALL_206_BONES } from '../data/humanSkeletalDatabase.js';
import {
  WEIGHT_BEARING_SUBGROUPS,
  computeGravitationalBoneStress,
} from '../data/skeletalSubAssemblies.js';

const AnatomyCanvas = () => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Mesh and Layer References
  const humanGroupRef = useRef(null);
  const skeletalMeshesRef = useRef([]);
  const allInteractiveMeshesRef = useRef([]);
  const optimizableMeshesRef = useRef([]);
  const layerSkeletalRef = useRef(null);
  const layerMusclesRef = useRef(null);
  const layerLigamentsRef = useRef(null);
  const layerOrgansRef = useRef(null);
  const layerNervesRef = useRef(null);
  const layerVascularRef = useRef(null);
  const materialsRef = useRef(null);

  // Animated Components & Interaction Refs
  const hdHeartNodesRef = useRef([]);
  const synPointsRef = useRef(null);
  const shockwaveMeshRef = useRef(null);
  const shockwaveTimeRef = useRef(0);
  const cameraTargetRef = useRef(new THREE.Vector3(0, 0.9, 0));
  const pointerDownPosRef = useRef({ x: 0, y: 0 });

  // Live state refs for 60fps animation loop without recreating WebGL
  const heartRateRef = useRef(0);
  const assembledBonesRef = useRef([]);
  const selectedBoneIdRef = useRef('femur_r');
  const selectedStructureRef = useRef(null);
  const xrayMeshKeysRef = useRef([]);
  const peeledMeshKeysRef = useRef([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadStatus, setLoadStatus] = useState('Mounting Clinical Skeleton...');
  const [streamingSystem, setStreamingSystem] = useState('');

  const assembledBones = useAnatomyStore(state => state.assembledBones);
  const assembleBone = useAnatomyStore(state => state.assembleBone);
  const selectedBoneId = useAnatomyStore(state => state.selectedBoneId);
  const setSelectedBoneId = useAnatomyStore(state => state.setSelectedBoneId);
  const selectedStructure = useAnatomyStore(state => state.selectedStructure);
  const setSelectedStructure = useAnatomyStore(state => state.setSelectedStructure);
  const xrayMeshKeys = useAnatomyStore(state => state.xrayMeshKeys) || [];
  const peeledMeshKeys = useAnatomyStore(state => state.peeledMeshKeys) || [];
  const testGravityG = useAnatomyStore(state => state.testGravityG) ?? 1.0;
  const boneMineralDensityScore = useBioStore(state => state.boneMineralDensityScore) ?? 100;
  const collagenPurity = useBioStore(state => state.proteinPurityScores?.collagen_i) ?? 100;
  const stressRef = useRef({ isOverloaded: false });
  stressRef.current = computeGravitationalBoneStress({
    gravityG: testGravityG,
    assembledBones,
    boneMineralDensityScore,
    collagenPurity,
  });
  const layerVisibility = useAnatomyStore(state => state.layerVisibility);
  const vitalSigns = useAnatomyStore(state => state.vitalSigns);
  const meshLodRatio = useAnatomyStore(state => state.meshLodRatio) || 1.0;

  // Keep refs synced
  heartRateRef.current = vitalSigns.heartRate;
  assembledBonesRef.current = assembledBones;
  selectedBoneIdRef.current = selectedBoneId;
  selectedStructureRef.current = selectedStructure;
  xrayMeshKeysRef.current = xrayMeshKeys;
  peeledMeshKeysRef.current = peeledMeshKeys;

  const applyMeshVisualStates = useCallback(() => {
    const materials = materialsRef.current;
    if (!materials) return;
    const currentAssembled = assembledBonesRef.current;
    const currentSelectedBone = selectedBoneIdRef.current;
    const currentSelectedStruct = selectedStructureRef.current;
    const xraySet = new Set(xrayMeshKeysRef.current);
    const peeledSet = new Set(peeledMeshKeysRef.current);

    // 1. Update Skeletal Bone Materials + X-Ray / Peel State
    skeletalMeshesRef.current.forEach((mesh) => {
      const key = mesh.userData.meshKey || mesh.name;
      if (peeledSet.has(key)) {
        mesh.visible = false;
        return;
      }
      if (!mesh.userData.hiddenCartilage) {
        mesh.visible = true;
      }

      const boneId = mesh.userData.boneId;
      const matchedBone = boneId ? ALL_206_BONES.find(b => b.id === boneId) : matchMeshToBone(mesh.name);
      const isAssembled = matchedBone ? currentAssembled.includes(matchedBone.id) : (currentAssembled.length > 50);
      const isSelected =
        (matchedBone && matchedBone.id === currentSelectedBone) ||
        (currentSelectedStruct && currentSelectedStruct.meshKey === key);

      if (xraySet.has(key)) {
        mesh.material = materials.ghostBone;
      } else if (isSelected) {
        mesh.material = materials.boneSelected;
      } else if (isAssembled) {
        if (
          stressRef.current?.isOverloaded &&
          matchedBone &&
          WEIGHT_BEARING_SUBGROUPS.has(matchedBone.subgroup)
        ) {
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
    allInteractiveMeshesRef.current.forEach((mesh) => {
      if (mesh.userData.isBoneMesh) return;
      const key = mesh.userData.meshKey || mesh.name;

      if (peeledSet.has(key)) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;

      const baseMat = mesh.userData.baseMaterial;
      if (!baseMat) return;

      const isSelected = currentSelectedStruct && currentSelectedStruct.meshKey === key;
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
  }, []);

  // 1. Initialize Scene, Camera, Renderer, Layers & Progressive Model Streamer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06080e);
    scene.fog = new THREE.FogExp2(0x06080e, 0.035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 50);
    camera.position.set(0, 0.95, 3.2);
    cameraRef.current = camera;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      rendererRef.current = renderer;
      container.appendChild(renderer.domElement);
    } catch (e) {
      setIsLoading(false);
      return;
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.target.set(0, 0.9, 0);
    controls.maxDistance = 6.0;
    controls.minDistance = 0.08;
    controlsRef.current = controls;

    // Studio Medical Lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(2, 4, 3);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 1.2);
    fillLight.position.set(-3, 2, -1);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    rimLight.position.set(0, 3, -3);
    scene.add(rimLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    // Floor Grid
    const gridHelper = new THREE.GridHelper(6, 20, 0x0891b2, 0x1e293b);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // Shockwave Ring for Bone/Organ Selection Feedback
    const shockwaveGeo = new THREE.RingGeometry(0.015, 0.045, 32);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockwaveMesh = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    shockwaveMesh.visible = false;
    scene.add(shockwaveMesh);
    shockwaveMeshRef.current = shockwaveMesh;

    // Root Master Group
    const humanGroup = new THREE.Group();
    humanGroup.name = 'HumanAssemblyMaster';
    scene.add(humanGroup);
    humanGroupRef.current = humanGroup;

    // 6-Layer Hierarchies
    const layerSkeletal = new THREE.Group();
    layerSkeletal.name = 'LayerSkeletal';
    const layerLigaments = new THREE.Group();
    layerLigaments.name = 'LayerLigaments';
    const layerMuscles = new THREE.Group();
    layerMuscles.name = 'LayerMuscles';
    const layerOrgans = new THREE.Group();
    layerOrgans.name = 'LayerOrgans';
    const layerNerves = new THREE.Group();
    layerNerves.name = 'LayerNerves';
    const layerVascular = new THREE.Group();
    layerVascular.name = 'LayerVascular';

    humanGroup.add(layerSkeletal);
    humanGroup.add(layerLigaments);
    humanGroup.add(layerMuscles);
    humanGroup.add(layerOrgans);
    humanGroup.add(layerNerves);
    humanGroup.add(layerVascular);

    const initVis = useAnatomyStore.getState().layerVisibility;
    layerSkeletal.visible = !!initVis.skeleton;
    layerLigaments.visible = !!initVis.ligaments;
    layerMuscles.visible = !!initVis.muscles;
    layerOrgans.visible = !!initVis.organs;
    layerNerves.visible = !!initVis.nerves;
    layerVascular.visible = !!initVis.circulation;

    layerSkeletalRef.current = layerSkeletal;
    layerLigamentsRef.current = layerLigaments;
    layerMusclesRef.current = layerMuscles;
    layerOrgansRef.current = layerOrgans;
    layerNervesRef.current = layerNerves;
    layerVascularRef.current = layerVascular;

    const materials = createMedicalMaterials();
    materialsRef.current = materials;

    const isMountedRef = { current: true };
    streamAnatomyModels({
      isMountedRef,
      humanGroup,
      layers: {
        layerSkeletal,
        layerLigaments,
        layerMuscles,
        layerOrgans,
        layerNerves,
        layerVascular,
      },
      materials,
      refs: {
        skeletalMeshesRef,
        allInteractiveMeshesRef,
        optimizableMeshesRef,
        hdHeartNodesRef,
        synPointsRef,
      },
      callbacks: {
        setLoadStatus,
        setIsLoading,
        setStreamingSystem,
        applyMeshVisualStates,
      },
    });

    // Resize Handler
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let lastTime = 0;

    const animate = (time) => {
      const delta = Math.min(0.1, (time - lastTime) * 0.001);
      lastTime = time;

      controls.target.lerp(cameraTargetRef.current, 0.08);
      controls.update();

      if (hdHeartNodesRef.current && hdHeartNodesRef.current.length > 0) {
        const bpm = heartRateRef.current > 0 ? heartRateRef.current : 60;
        const freq = (bpm / 60) * Math.PI * 2;
        const pulse = Math.sin(time * 0.001 * freq);
        const systole = Math.max(0, pulse);
        const s = 1.0 + systole * 0.055;
        const cx = 0.018;
        const cy = 1.285;
        const cz = 0.035;
        hdHeartNodesRef.current.forEach((node) => {
          const rp = node.userData.restPos || { x: 0, y: 0, z: 0 };
          node.scale.set(s, s, s);
          node.position.set(
            rp.x + (1 - s) * cx,
            rp.y + (1 - s) * cy,
            rp.z + (1 - s) * cz
          );
        });
      }

      if (synPointsRef.current) {
        synPointsRef.current.rotation.y += delta * 0.15;
      }

      if (shockwaveMeshRef.current && shockwaveMeshRef.current.visible) {
        shockwaveTimeRef.current += delta;
        const t = shockwaveTimeRef.current;
        const currentScale = 1.0 + t * 3.5;
        shockwaveMeshRef.current.scale.set(currentScale, currentScale, currentScale);
        shockwaveMeshRef.current.material.opacity = Math.max(0, 0.85 - t * 2.1);
        if (t > 0.42) {
          shockwaveMeshRef.current.visible = false;
        }
      }

      renderer.render(scene, camera);
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      isMountedRef.current = false;
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      GeometryOptimizer.defaultInstance.dispose();
      scene.traverse((obj) => {
        // Preserve shared glbAssetCache BufferGeometries across lab switches
        if (obj.geometry && !obj.userData?.isCachedGeometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
        if (obj.userData?.xrayMaterial) obj.userData.xrayMaterial.dispose();
      });
      Object.values(materials).forEach((m) => m && typeof m.dispose === 'function' && m.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [applyMeshVisualStates]);

  // 2. Sync 6-Layer Visibility
  useEffect(() => {
    if (layerSkeletalRef.current) layerSkeletalRef.current.visible = !!layerVisibility.skeleton;
    if (layerLigamentsRef.current) layerLigamentsRef.current.visible = !!layerVisibility.ligaments;
    if (layerMusclesRef.current) layerMusclesRef.current.visible = !!layerVisibility.muscles;
    if (layerOrgansRef.current) layerOrgansRef.current.visible = !!layerVisibility.organs;
    if (layerNervesRef.current) layerNervesRef.current.visible = !!layerVisibility.nerves;
    if (layerVascularRef.current) layerVascularRef.current.visible = !!layerVisibility.circulation;
  }, [layerVisibility]);

  // 3. Update Mesh Visual States (Assembled vs Ghost vs Selected vs X-Ray vs Peeled)
  useEffect(() => {
    applyMeshVisualStates();
  }, [assembledBones, selectedBoneId, selectedStructure, xrayMeshKeys, peeledMeshKeys, testGravityG, boneMineralDensityScore, collagenPurity, applyMeshVisualStates]);

  // 4. Hardware GPU Mesh LOD Decimation (HD 100% / Med 65% / Eco 35%)
  useEffect(() => {
    if (optimizableMeshesRef.current.length > 0) {
      GeometryOptimizer.applySceneLOD(optimizableMeshesRef.current, meshLodRatio);
    }
  }, [meshLodRatio]);

  // 5. Camera Focal Lerp & Multi-Use Shockwave on Selected Bone Change
  useEffect(() => {
    if (!selectedBoneId) return;
    const mesh = skeletalMeshesRef.current.find(m => m.userData.boneId === selectedBoneId);
    if (!mesh) return;

    const box = new THREE.Box3().setFromObject(mesh);
    const center = box.getCenter(new THREE.Vector3());
    cameraTargetRef.current.copy(center);

    if (shockwaveMeshRef.current) {
      shockwaveTimeRef.current = 0;
      shockwaveMeshRef.current.position.copy(center);
      if (cameraRef.current) {
        shockwaveMeshRef.current.lookAt(cameraRef.current.position);
      }
      shockwaveMeshRef.current.visible = true;
      shockwaveMeshRef.current.scale.set(1, 1, 1);
      shockwaveMeshRef.current.material.opacity = 0.85;
    }
  }, [selectedBoneId]);

  // 6. Universal 2,200-Structure Click-to-Inspect & X-Ray Raycaster
  const handlePointerDown = useCallback((e) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerUp = useCallback((e) => {
    const dx = e.clientX - pointerDownPosRef.current.x;
    const dy = e.clientY - pointerDownPosRef.current.y;
    if (Math.hypot(dx, dy) > 5) return;

    if (!containerRef.current || !cameraRef.current || !sceneRef.current) return;
    const visibleLayerRoots = [
      layerSkeletalRef.current,
      layerLigamentsRef.current,
      layerMusclesRef.current,
      layerOrgansRef.current,
      layerVascularRef.current,
      layerNervesRef.current,
    ].filter((grp) => grp && grp.visible);

    const pick = pickAnatomyStructureFromPointer({
      clientX: e.clientX,
      clientY: e.clientY,
      containerRect: containerRef.current.getBoundingClientRect(),
      camera: cameraRef.current,
      visibleLayerRoots,
    });
    if (!pick) return;

    cameraTargetRef.current.copy(pick.center);
    if (shockwaveMeshRef.current) {
      shockwaveTimeRef.current = 0;
      shockwaveMeshRef.current.position.copy(pick.center);
      shockwaveMeshRef.current.lookAt(cameraRef.current.position);
      shockwaveMeshRef.current.visible = true;
      shockwaveMeshRef.current.scale.set(1, 1, 1);
      shockwaveMeshRef.current.material.opacity = 0.85;
    }

    if (pick.bone) {
      setSelectedBoneId(pick.bone.id);
      setSelectedStructure(pick.structure);
      if (!assembledBones.includes(pick.bone.id)) {
        assembleBone(pick.bone.id);
      }
    } else {
      setSelectedStructure(pick.structure);
    }
  }, [assembledBones, assembleBone, setSelectedBoneId, setSelectedStructure]);

  const [dropFeedback, setDropFeedback] = useState(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw || !containerRef.current || !cameraRef.current) return;

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return;
    }

    const hitPoint = resolveAnatomicalDropPoint({
      clientX: e.clientX,
      clientY: e.clientY,
      containerRect: containerRef.current.getBoundingClientRect(),
      camera: cameraRef.current,
    });
    if (!hitPoint) return;

    const result = useAnatomyStore
      .getState()
      .attemptAnatomicalSnap(payload.kind, payload.id, hitPoint, payload.region);

    setDropFeedback({ ok: result.snapped, text: result.reason });
    setTimeout(() => setDropFeedback(null), 2600);
    useStore.getState().showMessage(result.snapped ? `✓ ${result.reason}` : `⚠️ ${result.reason}`);
  }, []);

  return (
    <div
      className="w-full h-full relative overflow-hidden bg-[#06080e]"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div ref={containerRef} className="w-full h-full cursor-pointer" />

      {dropFeedback && (
        <div
          className={`absolute top-5 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl border font-mono text-xs font-bold shadow-2xl backdrop-blur-md pointer-events-none ${
            dropFeedback.ok
              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
              : 'bg-rose-950/90 border-rose-400 text-rose-200'
          }`}
        >
          {dropFeedback.ok ? '✓ ' : '⚠️ '}
          {dropFeedback.text}
        </div>
      )}

      {/* Instant Skeleton Loader */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#06080e]/95 backdrop-blur-md flex flex-col items-center justify-center font-mono gap-3 z-30 select-none">
          <div className="w-12 h-12 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
          <span className="text-xs uppercase tracking-widest text-cyan-300 font-bold">{loadStatus}</span>
          <span className="text-[10px] text-slate-500">Preparing 206-Bone Interactive Rig...</span>
        </div>
      )}

      {/* Non-Blocking Progressive Layer Streaming Badge */}
      {!isLoading && streamingSystem && (
        <div className="absolute bottom-10 left-6 z-20 pointer-events-none flex items-center gap-2 bg-[#070c18]/90 border border-cyan-500/30 rounded-xl px-3 py-1.5 text-[10px] font-mono text-cyan-300 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>{streamingSystem}</span>
        </div>
      )}

      {/* Viewport Floating Watermark */}
      <div className="absolute bottom-4 left-6 pointer-events-none select-none text-[9px] font-mono text-slate-500">
        Z-Anatomy & LUMC Clinical Atlas • Click Any Bone, Organ, Heart Chamber, Vessel, Nerve, or Muscle to Inspect / X-Ray / Peel
      </div>
    </div>
  );
};

export default React.memo(AnatomyCanvas);
