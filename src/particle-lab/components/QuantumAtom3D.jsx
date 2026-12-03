import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Atom, Sparkles, Orbit, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { useInventory } from '../../store/inventory';
import { useStore } from '../../store';
import {
  ATOMIC_ORBITAL_DATA,
  buildQuantumAtomDescriptor,
} from '../utils/atomicOrbitalGenerator.js';

export { ATOMIC_ORBITAL_DATA };

const FEATURED_KEYS = [
  'hydrogen',
  'helium',
  'boron',
  'carbon',
  'nitrogen',
  'oxygen',
  'silicon',
  'phosphorus',
  'calcium',
  'iron',
  'copper',
  'neodymium',
  'gold',
  'uranium',
  'oganesson',
];

const QuantumAtom3D = ({ selectedAtomKey = 'carbon', onSelectAtom }) => {
  const [activeZ, setActiveZ] = useState(() => buildQuantumAtomDescriptor(selectedAtomKey).Z);
  const [searchInput, setSearchInput] = useState('');
  const [showClouds, setShowClouds] = useState(true);
  const mountRef = useRef(null);

  const elementsStock = useInventory((state) => state.elements);
  const addResource = useInventory((state) => state.addResource);
  const isSandboxMode = useStore((state) => state.isSandboxMode);

  useEffect(() => {
    if (selectedAtomKey) {
      const desc = buildQuantumAtomDescriptor(selectedAtomKey);
      if (desc?.Z) setActiveZ(desc.Z);
    }
  }, [selectedAtomKey]);

  const atom = useMemo(() => buildQuantumAtomDescriptor(activeZ), [activeZ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 220;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.9, 7.6);
    camera.lookAt(0, 0, 0);

    const geometriesToDispose = [];
    const materialsToDispose = [];
    const trackGeo = (g) => {
      geometriesToDispose.push(g);
      return g;
    };
    const trackMat = (m) => {
      materialsToDispose.push(m);
      return m;
    };

    scene.add(new THREE.AmbientLight(0xffffff, 0.68));
    const keyLight = new THREE.PointLight(0x38bdf8, 2.2, 25);
    keyLight.position.set(5, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xf43f5e, 1.5, 20);
    rimLight.position.set(-5, -4, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. 3D Nucleus Cluster (Fibonacci sphere packing)
    const nucleusGroup = new THREE.Group();
    rootGroup.add(nucleusGroup);

    const totalNucleons = Math.min(32, atom.Z + atom.N);
    const protonMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0x881337,
        roughness: 0.25,
        metalness: 0.2,
        clearcoat: 0.8,
      })
    );
    const neutronMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0c4a6e,
        roughness: 0.3,
        metalness: 0.2,
        clearcoat: 0.8,
      })
    );
    const nucleonGeo = trackGeo(new THREE.SphereGeometry(0.2, 14, 14));

    const nucleons = [];
    for (let i = 0; i < totalNucleons; i++) {
      const isProton = i < Math.round((atom.Z / Math.max(1, atom.Z + atom.N)) * totalNucleons);
      const mesh = new THREE.Mesh(nucleonGeo, isProton ? protonMat : neutronMat);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, totalNucleons));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = totalNucleons === 1 ? 0 : 0.16 + Math.cbrt(totalNucleons) * 0.1;
      const basePos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      mesh.position.copy(basePos);
      nucleusGroup.add(mesh);
      nucleons.push({ mesh, basePos, phase: i * 1.37 });
    }

    // 2. Quantum Probability Clouds (s, p, d, f subshells)
    const cloudGroup = new THREE.Group();
    rootGroup.add(cloudGroup);

    if (showClouds) {
      // s-shells (capped visually to 4 nested envelopes for clarity)
      const visibleShells = Math.min(4, atom.shells.length);
      for (let sIdx = 0; sIdx < visibleShells; sIdx++) {
        const radius = 1.2 + sIdx * 0.68;
        const sGeo = trackGeo(new THREE.SphereGeometry(radius, 22, 22));
        const sMat = trackMat(
          new THREE.MeshPhongMaterial({
            color: atom.color,
            transparent: true,
            opacity: Math.max(0.025, 0.075 - sIdx * 0.014),
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        cloudGroup.add(new THREE.Mesh(sGeo, sMat));
      }

      // p-orbitals (3 orthogonal dumbbells)
      if (atom.has2p) {
        const axes = [
          { dir: new THREE.Vector3(1, 0, 0), color: 0x10b981 },
          { dir: new THREE.Vector3(0, 1, 0), color: 0x38bdf8 },
          { dir: new THREE.Vector3(0, 0, 1), color: 0xa855f7 },
        ];
        axes.forEach(({ dir, color }) => {
          [-1, 1].forEach((sign) => {
            const lobeGeo = trackGeo(new THREE.SphereGeometry(0.55, 16, 16));
            lobeGeo.scale(1.6, 0.7, 0.7);
            const lobeMat = trackMat(
              new THREE.MeshPhongMaterial({
                color,
                transparent: true,
                opacity: 0.14,
                depthWrite: false,
              })
            );
            const lobe = new THREE.Mesh(lobeGeo, lobeMat);
            lobe.position.copy(dir.clone().multiplyScalar(sign * 1.25));
            lobe.lookAt(dir.clone().multiplyScalar(sign * 5));
            cloudGroup.add(lobe);
          });
        });
      }

      // d-orbitals (cloverleaf diagonal lobes + dz² equatorial torus)
      if (atom.hasD) {
        const dDirs = [
          new THREE.Vector3(1, 1, 0).normalize(),
          new THREE.Vector3(-1, 1, 0).normalize(),
          new THREE.Vector3(1, -1, 0).normalize(),
          new THREE.Vector3(-1, -1, 0).normalize(),
        ];
        const dMat = trackMat(
          new THREE.MeshPhongMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
          })
        );
        dDirs.forEach((dir) => {
          const lobeGeo = trackGeo(new THREE.SphereGeometry(0.48, 16, 16));
          lobeGeo.scale(1.85, 0.56, 0.56);
          const lobe = new THREE.Mesh(lobeGeo, dMat);
          lobe.position.copy(dir.clone().multiplyScalar(1.72));
          lobe.lookAt(dir.clone().multiplyScalar(6));
          cloudGroup.add(lobe);
        });
        const torusGeo = trackGeo(new THREE.TorusGeometry(1.15, 0.18, 14, 36));
        const torus = new THREE.Mesh(torusGeo, dMat);
        torus.rotation.x = Math.PI / 2;
        cloudGroup.add(torus);
      }

      // f-orbitals (8 octant lobes for Lanthanides & Actinides)
      if (atom.hasF) {
        const fMat = trackMat(
          new THREE.MeshPhongMaterial({
            color: 0xe879f9,
            transparent: true,
            opacity: 0.15,
            depthWrite: false,
          })
        );
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const dir = new THREE.Vector3(sx, sy, sz).normalize();
              const lobeGeo = trackGeo(new THREE.SphereGeometry(0.42, 14, 14));
              lobeGeo.scale(1.75, 0.52, 0.52);
              const lobe = new THREE.Mesh(lobeGeo, fMat);
              lobe.position.copy(dir.clone().multiplyScalar(2.1));
              lobe.lookAt(dir.clone().multiplyScalar(6));
              cloudGroup.add(lobe);
            }
          }
        }
      }
    }

    // 3. Relativistic Electron Rings & Orbiting Electrons (capped cleanly for 60 FPS)
    const electrons = [];
    const eGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 10));
    const eMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));

    atom.shells.forEach((count, shellIdx) => {
      if (count <= 0) return;
      const radius = 1.2 + shellIdx * 0.44;
      const ringGeo = trackGeo(new THREE.RingGeometry(radius - 0.01, radius + 0.01, 56));
      const ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: atom.color,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
        })
      );
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 3 + shellIdx * 0.35;
      ring.rotation.y = shellIdx * 0.55;
      rootGroup.add(ring);

      const visualCount = Math.min(count, 10);
      for (let eIdx = 0; eIdx < visualCount; eIdx++) {
        const pivot = new THREE.Group();
        pivot.rotation.x = Math.PI / 3 + shellIdx * 0.35 + (eIdx % 3) * 0.28;
        pivot.rotation.y = shellIdx * 0.55 + (eIdx % 2) * 0.42;
        rootGroup.add(pivot);

        const eMesh = new THREE.Mesh(eGeo, eMat);
        pivot.add(eMesh);
        electrons.push({
          mesh: eMesh,
          radius,
          angle: (eIdx / visualCount) * Math.PI * 2,
          speed: (2.4 - Math.min(1.6, shellIdx * 0.25)) * (eIdx % 2 === 0 ? 1 : -1),
        });
      }
    });

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      rootGroup.rotation.y += (e.clientX - prevX) * 0.01;
      rootGroup.rotation.x += (e.clientY - prevY) * 0.01;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let animId;
    let clock = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.016;
      if (!isDragging) rootGroup.rotation.y += 0.005;

      nucleons.forEach((n) => {
        const jitter = 0.02;
        n.mesh.position.set(
          n.basePos.x + Math.sin(clock * 8 + n.phase) * jitter,
          n.basePos.y + Math.cos(clock * 7 + n.phase) * jitter,
          n.basePos.z + Math.sin(clock * 9 - n.phase) * jitter
        );
      });

      electrons.forEach((el) => {
        el.angle += el.speed * 0.016;
        el.mesh.position.set(Math.cos(el.angle) * el.radius, Math.sin(el.angle) * el.radius, 0);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [atom, showClouds]);

  const handleSelectZ = (nextZ) => {
    const clamped = Math.max(1, Math.min(118, nextZ));
    setActiveZ(clamped);
    const desc = buildQuantumAtomDescriptor(clamped);
    if (onSelectAtom) onSelectAtom(desc.id);
  };

  const handleJumpSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const desc = buildQuantumAtomDescriptor(searchInput.trim());
    handleSelectZ(desc.Z);
    setSearchInput('');
  };

  const handleQuickSynthesize = () => {
    addResource('elements', atom.id, 5);
    useStore.getState().showMessage(`⚛️ Quantum Resonance Forged +5 ${atom.name} (${atom.symbol})!`);
  };

  return (
    <div className="argon-panel rounded-2xl p-3.5 flex flex-col gap-2.5 text-white w-80 pointer-events-auto border border-cyan-500/25 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <Orbit className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              118-Element Quantum Orbitals
            </h3>
            <p className="text-[9px] font-mono text-slate-400">
              s / p / d / f Wavefunctions • Z = 1..118
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowClouds((v) => !v)}
          title="Toggle s/p/d/f Quantum Probability Clouds"
          className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
            showClouds
              ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
              : 'bg-slate-900 border-white/10 text-slate-500'
          }`}
        >
          <Layers className="w-3 h-3" />
          {showClouds ? `${atom.highestOrbital.toUpperCase()}-Cloud` : 'Shells'}
        </button>
      </div>

      {/* Z=1..118 Stepper + Search Jump */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectZ(activeZ - 1)}
          className="p-1.5 rounded-lg bg-[#070b14] border border-white/10 hover:border-cyan-400/50 text-slate-300 cursor-pointer"
          title="Previous Element (Z-1)"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <form onSubmit={handleJumpSearch} className="flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={`Jump Z / Symbol (now Z=${atom.Z} ${atom.symbol})`}
            className="w-full px-2.5 py-1 rounded-lg bg-[#070b14] border border-white/10 focus:border-cyan-400/60 text-[10px] font-mono text-cyan-200 placeholder-slate-500 outline-none"
          />
        </form>
        <button
          type="button"
          onClick={() => handleSelectZ(activeZ + 1)}
          className="p-1.5 rounded-lg bg-[#070b14] border border-white/10 hover:border-cyan-400/50 text-slate-300 cursor-pointer"
          title="Next Element (Z+1)"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Element Ribbon */}
      <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar">
        {FEATURED_KEYS.map((key) => {
          const el = ATOMIC_ORBITAL_DATA[key] || buildQuantumAtomDescriptor(key);
          const isSelected = el.Z === activeZ;
          const count = elementsStock?.[el.id] || 0;
          return (
            <button
              key={el.id}
              onClick={() => handleSelectZ(el.Z)}
              className={`px-2 py-1 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center shrink-0 ${
                isSelected
                  ? 'bg-cyan-500/25 border-cyan-400 text-white'
                  : 'bg-[#070b14] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <span className="font-display text-[10px] font-bold" style={{ color: el.color }}>
                {el.symbol}
              </span>
              <span className="font-mono text-[7.5px] text-slate-400">{count}</span>
            </button>
          );
        })}
      </div>

      {/* 3D WebGL Viewport */}
      <div className="relative w-full h-48 rounded-xl bg-[#03060c] border border-white/[0.07] overflow-hidden">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute top-2 left-2.5 pointer-events-none">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-extrabold" style={{ color: atom.color }}>
              {atom.symbol}
            </span>
            <span className="font-mono text-[10px] text-slate-300 font-bold">{atom.name}</span>
          </div>
          <span className="text-[8.5px] font-mono text-cyan-300 block">{atom.config}</span>
        </div>

        <div className="absolute top-2 right-2.5 text-right pointer-events-none font-mono text-[9px] space-y-0.5">
          <div className="text-rose-400 font-bold">Z = {atom.Z}</div>
          <div className="text-sky-400 font-bold">N = {atom.N}</div>
          <div className="text-emerald-400">{atom.bindingMeV} MeV/A</div>
        </div>
      </div>

      <p className="text-[10px] text-slate-300 leading-relaxed font-sans">{atom.description}</p>

      {isSandboxMode && (
        <button
          onClick={handleQuickSynthesize}
          className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-sky-500/20 hover:from-cyan-500/35 hover:to-sky-500/35 border border-cyan-400/40 text-cyan-200 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Forge +5 {atom.symbol} into Ledger</span>
        </button>
      )}
    </div>
  );
};

export default QuantumAtom3D;
