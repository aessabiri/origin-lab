import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry';
import { MOLECULE_RECIPES } from '../constants/moleculeRecipes';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers';
import { getSpectralLinesForItem, wavelengthToHex } from '../constants/nistSpectralLines';

const POINTS_PER_ATOM = 700;
const JITTER_STRENGTH = 1.4;
const ATOM_SPACING_FACTOR = 2.2;

const CPK_COLORS = {
  H: 0xf8fafc, B: 0xfbbf24, C: 0x475569, N: 0x3b82f6, O: 0xf43f5e,
  P: 0xf97316, S: 0xeab308, Cl: 0x22c55e, Si: 0x94a3b8, Fe: 0xef4444, Cu: 0xd97706,
};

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

function buildPubChemConformerGroup(conformer) {
  const group = new THREE.Group();
  const atomGeoCache = {};

  conformer.atoms.forEach((a) => {
    const r = a.el === 'H' ? 0.24 : 0.4;
    if (!atomGeoCache[a.el]) {
      atomGeoCache[a.el] = new THREE.SphereGeometry(r, 20, 20);
    }
    const col = CPK_COLORS[a.el] || 0x38bdf8;
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 0.85,
    });
    const mesh = new THREE.Mesh(atomGeoCache[a.el], mat);
    mesh.position.set(a.pos[0], a.pos[1], a.pos[2]);
    group.add(mesh);
  });

  const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.45 });
  (conformer.bonds || []).forEach(([i, j, order = 1]) => {
    const a1 = conformer.atoms[i];
    const a2 = conformer.atoms[j];
    if (!a1 || !a2) return;
    const p1 = new THREE.Vector3(...a1.pos);
    const p2 = new THREE.Vector3(...a2.pos);
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len <= 0.001) return;
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const offsets = order === 3 ? [-0.1, 0, 0.1] : order === 2 ? [-0.07, 0.07] : [0];
    offsets.forEach((off) => {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 10), bondMat);
      cyl.position.copy(mid);
      cyl.position.y += off;
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      group.add(cyl);
    });
  });

  // Auto-normalize conformer scale to fit Spectroscope viewport
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1.5);
  group.scale.setScalar(8.5 / maxDim);
  return group;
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
    color: new THREE.Color(MATTER_DEFINITIONS[node.type]?.color || '#38bdf8')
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
    opacity: 0.78
  });

  const pts = new THREE.Points(geo, mat);
  pts.scale.setScalar(1.2);
  return { points: pts, material: mat };
}

/**
 * Raw Three.js Spectroscope 3D Conformer, Quantum Density & NIST Optical Spectrometer
 * (Zero bogus /models/*.glb 404 fetches; exact PubChem 3D MMFF94s conformers + NIST ASD lines).
 */
const Spectroscope3D = ({ itemId }) => {
  const mountRef = useRef(null);
  const conformer = useMemo(() => (itemId ? PUBCHEM_3D_CONFORMERS[itemId] || null : null), [itemId]);
  const spectral = useMemo(() => (itemId ? getSpectralLinesForItem(itemId) : null), [itemId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !itemId) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#03060d');

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 200);
    camera.position.set(0, 1.5, 22);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    keyLight.position.set(10, 14, 12);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x10b981, 1.4, 60);
    fillLight.position.set(-10, -8, 10);
    scene.add(fillLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let quantumObj = null;
    if (conformer) {
      rootGroup.add(buildPubChemConformerGroup(conformer));
    } else {
      quantumObj = buildQuantumDensityGroup(itemId);
      rootGroup.add(quantumObj.points);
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
      rootGroup.rotation.y = t * 0.22;
      rootGroup.position.y = Math.sin(t * 1.4) * 0.22;
      if (quantumObj) {
        quantumObj.material.size = 0.18 + Math.sin(t * 10) * 0.03;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      controls.dispose();
      disposeSceneObjects(scene);
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [itemId, conformer]);

  if (!itemId) {
    return (
      <div className="w-full h-full min-h-[420px] bg-[#03060d] rounded-[2rem] border border-cyan-500/20 flex flex-col items-center justify-center p-8 text-center font-mono">
        <div className="text-4xl mb-3">🔬</div>
        <div className="text-sm font-bold text-cyan-300 uppercase tracking-widest">
          Optical &amp; 3D Conformer Spectroscope Ready
        </div>
        <p className="text-xs text-slate-400 mt-1.5 max-w-md font-sans">
          Select any discovered element or molecule in the Codex to inspect its PubChem 3D MMFF94s geometry or NIST visible emission spectrum (380–750 nm).
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[520px] bg-[#03060d] rounded-[2.5rem] overflow-hidden relative border border-white/10 shadow-2xl">
      {/* HUD Overlay */}
      <div className="absolute inset-0 p-8 z-10 pointer-events-none flex flex-col justify-between">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse" />
              <span className="text-[10px] font-mono text-cyan-400/80 font-bold tracking-[0.4em] uppercase">
                {conformer
                  ? `PubChem_3D_CID_${conformer.pubchemCid}`
                  : 'Quantum_Density_&_NIST_ASD'}
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white italic tracking-tighter uppercase leading-none">
              {MATTER_DEFINITIONS[itemId]?.name || conformer?.name || itemId}
            </h2>
            {conformer && (
              <div className="text-xs font-mono text-teal-300">
                {conformer.formula} • {conformer.atoms.length} Atoms • {conformer.geometry}
              </div>
            )}
          </div>
        </div>

        {/* NIST Optical Diffraction-Grating Emission Spectrum Bar (380-750 nm) */}
        {spectral && (
          <div className="w-full max-w-xl bg-[#050a14]/90 border border-white/10 rounded-2xl p-3 backdrop-blur-md">
            <div className="flex items-center justify-between text-[9px] font-mono mb-1.5">
              <span className="text-cyan-300 font-bold uppercase tracking-wider">
                {spectral.isNistCurated ? 'NIST ASD Optical Emission Spectrum' : 'Estimated Optical Signature'} (380–750 nm)
              </span>
              <span className="text-slate-400">
                {spectral.lines.slice(0, 3).map((l) => `${l.nm}nm`).join(' · ')}
              </span>
            </div>
            <div className="relative w-full h-5 rounded-lg bg-black border border-white/10 overflow-hidden">
              {spectral.lines.map((line, i) => {
                const pct = Math.max(2, Math.min(98, ((line.nm - 380) / (750 - 380)) * 100));
                const hex = wavelengthToHex(line.nm);
                return (
                  <div
                    key={`${line.nm}-${i}`}
                    style={{
                      left: `${pct}%`,
                      backgroundColor: hex,
                      opacity: Math.max(0.45, line.intensity),
                      boxShadow: `0 0 8px ${hex}`,
                    }}
                    className="absolute top-0 bottom-0 w-1"
                    title={`${line.label}: ${line.nm} nm`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3D Canvas Mount */}
      <div ref={mountRef} className="w-full h-full min-h-[520px] cursor-grab active:cursor-grabbing" />
    </div>
  );
};

export default Spectroscope3D;
