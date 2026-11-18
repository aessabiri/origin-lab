import React, { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry';
import { MOLECULE_RECIPES } from '../constants/moleculeRecipes';

const POINTS_PER_ATOM = 800;
const JITTER_STRENGTH = 1.5;
const ATOM_SPACING_FACTOR = 2.2;

function disposeSceneObjects(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

function buildQuantumDensityGroup(itemId) {
  const recipe = MOLECULE_RECIPES.find((r) => r.type === itemId);
  const structure =
    recipe && recipe.structure
      ? recipe.structure
      : { nodes: [{ id: 'core', type: itemId }], edges: [] };

  const nodeCount = structure.nodes.length;
  const totalPoints = nodeCount * POINTS_PER_ATOM;
  const posArr = new Float32Array(totalPoints * 3);
  const colArr = new Float32Array(totalPoints * 3);

  const nodes = structure.nodes.map((node) => ({
    ...node,
    pos: new THREE.Vector3(
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 5
    ),
    color: new THREE.Color(MATTER_DEFINITIONS[node.type]?.color || '#ffffff')
  }));

  for (let iter = 0; iter < 50; iter++) {
    structure.edges.forEach((edge) => {
      const a = nodes.find((n) => n.id === edge.source);
      const b = nodes.find((n) => n.id === edge.target);
      if (!a || !b) return;
      const delta = b.pos.clone().sub(a.pos);
      const dist = delta.length();
      if (dist === 0) return;
      const force = (dist - ATOM_SPACING_FACTOR) * 0.5;
      const move = delta.normalize().multiplyScalar(force);
      a.pos.add(move);
      b.pos.sub(move);
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const delta = b.pos.clone().sub(a.pos);
        const dist = delta.length();
        if (dist > 0 && dist < ATOM_SPACING_FACTOR * 0.8) {
          const force = (ATOM_SPACING_FACTOR * 0.8 - dist) * 0.5;
          const move = delta.normalize().multiplyScalar(force);
          a.pos.sub(move);
          b.pos.add(move);
        }
      }
    }
  }

  let pointer = 0;
  nodes.forEach((node) => {
    for (let i = 0; i < POINTS_PER_ATOM; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = Math.random() ** 2 * JITTER_STRENGTH * 1.8;
      posArr[pointer * 3] = node.pos.x + r * Math.sin(phi) * Math.cos(theta);
      posArr[pointer * 3 + 1] = node.pos.y + r * Math.sin(phi) * Math.sin(theta);
      posArr[pointer * 3 + 2] = node.pos.z + r * Math.cos(phi);
      colArr[pointer * 3] = node.color.r;
      colArr[pointer * 3 + 1] = node.color.g;
      colArr[pointer * 3 + 2] = node.color.b;
      pointer++;
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

  const mat = new THREE.PointsMaterial({
    vertexColors: true,
    transparent: true,
    size: 0.22,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.75
  });

  const pts = new THREE.Points(geo, mat);
  pts.scale.setScalar(1.2);
  return { points: pts, material: mat };
}

/**
 * Raw Three.js Spectroscope 3D Density & Mesh Inspector (zero R3F/Drei bundle weight).
 */
const Spectroscope3D = ({ itemId }) => {
  const mountRef = useRef(null);
  const [hasModel, setHasModel] = useState(false);
  const modelUrl = `/models/${itemId}.glb`;
  const itemColor = useMemo(() => MATTER_DEFINITIONS[itemId]?.color || '#22d3ee', [itemId]);

  useEffect(() => {
    if (!itemId) return;
    let active = true;
    setHasModel(false);
    fetch(modelUrl, { method: 'GET' })
      .then((res) => {
        if (!active) return;
        const contentType = res.headers.get('content-type');
        setHasModel(Boolean(res.ok && contentType && !contentType.includes('text/html')));
      })
      .catch(() => {
        if (active) setHasModel(false);
      });
    return () => {
      active = false;
    };
  }, [itemId, modelUrl]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !itemId) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    } catch {
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 600;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 200);
    camera.position.set(0, 0, 25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const pLight = new THREE.PointLight(0x22d3ee, 2.2, 80);
    pLight.position.set(10, 10, 10);
    scene.add(pLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let quantumObj = null;
    let isDisposed = false;

    const mountQuantumFallback = () => {
      if (isDisposed) return;
      disposeSceneObjects(rootGroup);
      rootGroup.clear();
      quantumObj = buildQuantumDensityGroup(itemId);
      rootGroup.add(quantumObj.points);
    };

    if (hasModel) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (isDisposed) return;
          gltf.scene.traverse((child) => {
            if (child.isMesh) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: itemColor,
                transmission: 0.92,
                thickness: 2,
                roughness: 0.2,
                ior: 1.5,
                clearcoat: 1
              });
            }
          });
          gltf.scene.scale.setScalar(2);
          rootGroup.add(gltf.scene);
        },
        undefined,
        mountQuantumFallback
      );
    } else {
      mountQuantumFallback();
    }

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        const r = entries[0]?.contentRect;
        if (!r || r.width < 10 || r.height < 10) return;
        camera.aspect = r.width / r.height;
        camera.updateProjectionMatrix();
        renderer.setSize(r.width, r.height);
      });
      ro.observe(container);
    }

    let rafId;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      rootGroup.rotation.y = t * 0.16;
      rootGroup.position.y = Math.sin(t * 1.5) * 0.25;
      if (quantumObj) {
        quantumObj.material.size = 0.18 + Math.sin(t * 12) * 0.03;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      controls.dispose();
      disposeSceneObjects(scene);
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [itemId, hasModel, modelUrl, itemColor]);

  if (!itemId) return null;

  return (
    <div className="w-full h-full min-h-[600px] bg-black rounded-[3rem] overflow-hidden relative border border-white/5 shadow-2xl">
      {/* HUD Overlay */}
      <div className="absolute inset-0 p-12 z-10 pointer-events-none flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_15px_#06b6d4] animate-pulse" />
              <span className="text-[10px] font-mono text-cyan-400/60 font-bold tracking-[0.6em] uppercase">
                {hasModel ? 'Neural_Mesh_Active' : 'Density_Field_Analysis'}
              </span>
            </div>
            <h2 className="text-6xl font-black text-white italic tracking-tighter uppercase leading-none">
              {MATTER_DEFINITIONS[itemId]?.name || 'Unknown'}
            </h2>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div className="max-w-xs space-y-4">
            <div className="flex flex-col">
              <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest mb-1">
                Observation_Depth
              </span>
              <span className="text-xl font-mono text-cyan-400 font-bold tracking-tight italic">
                {hasModel ? 'MACROSCOPIC' : 'QUANTUM'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Canvas Mount */}
      <div ref={mountRef} className="w-full h-full min-h-[600px] cursor-grab active:cursor-grabbing" />
    </div>
  );
};

export default Spectroscope3D;
