import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Atom, Sparkles, Maximize2 } from 'lucide-react';
import { useInventory } from '../../store/inventory';
import { useStore } from '../../store';
import { PUBCHEM_3D_CONFORMERS } from '../data/pubchemConformers';

export const CPK_ELEMENT_STYLES = {
  H: { color: 0xf8fafc, radius: 0.22, vdw: 0.48, name: 'Hydrogen' },
  B: { color: 0xfbbf24, emissive: 0x78350f, radius: 0.36, vdw: 0.72, name: 'Boron' },
  C: { color: 0x334155, emissive: 0x0f172a, radius: 0.36, vdw: 0.74, name: 'Carbon' },
  N: { color: 0x3b82f6, emissive: 0x1d4ed8, radius: 0.34, vdw: 0.70, name: 'Nitrogen' },
  O: { color: 0xf43f5e, emissive: 0x881337, radius: 0.33, vdw: 0.68, name: 'Oxygen' },
  Na: { color: 0xa855f7, emissive: 0x581c87, radius: 0.44, vdw: 0.88, name: 'Sodium' },
  Si: { color: 0x64748b, emissive: 0x1e293b, radius: 0.44, vdw: 0.88, name: 'Silicon' },
  P: { color: 0xf97316, emissive: 0x7c2d12, radius: 0.42, vdw: 0.84, name: 'Phosphorus' },
  S: { color: 0xeab308, emissive: 0x713f12, radius: 0.42, vdw: 0.84, name: 'Sulfur' },
  Cl: { color: 0x22c55e, emissive: 0x14532d, radius: 0.40, vdw: 0.80, name: 'Chlorine' },
  Fe: { color: 0xef4444, emissive: 0x7f1d1d, radius: 0.46, vdw: 0.90, name: 'Iron (Fe²⁺)' },
  Cu: { color: 0xd97706, emissive: 0x78350f, radius: 0.45, vdw: 0.88, name: 'Copper' },
};

export const VSEPR_MOLECULES = {
  ...PUBCHEM_3D_CONFORMERS,
  rna: { ...PUBCHEM_3D_CONFORMERS['nucleotide-a'], id: 'rna', formula: 'AMP / RNA', name: 'Ribonucleotide (PubChem CID 6083)' },
  heme: {
    id: 'heme',
    formula: 'Fe²⁺-Porphyrin',
    name: 'Heme B (O₂ Prosthetic Ring)',
    geometry: 'Square Planar Fe²⁺ Macrocycle',
    bondAngle: '90.0° (d²sp³)',
    dipole: 'Reversible O₂ Coordination',
    atoms: [
      { el: 'Fe', pos: [0, 0, 0] },
      { el: 'N', pos: [1.1, 0, 0] },
      { el: 'N', pos: [-1.1, 0, 0] },
      { el: 'N', pos: [0, 1.1, 0] },
      { el: 'N', pos: [0, -1.1, 0] },
      { el: 'C', pos: [1.5, 1.5, 0.1] },
      { el: 'C', pos: [-1.5, 1.5, -0.1] },
      { el: 'C', pos: [-1.5, -1.5, 0.1] },
      { el: 'C', pos: [1.5, -1.5, -0.1] },
      { el: 'O', pos: [0, 0, 1.15] }
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
      [1, 5, 2],
      [5, 3, 1],
      [3, 6, 2],
      [6, 2, 1],
      [2, 7, 2],
      [7, 4, 1],
      [4, 8, 2],
      [8, 1, 1],
      [0, 9, 1]
    ]
  },
  phospholipid: {
    id: 'phospholipid',
    formula: 'Phosphatidylcholine',
    name: 'Phospholipid (Amphiphilic Bilayer)',
    geometry: 'Polar PO₄⁻ Head + Acyl Tails',
    bondAngle: '109.5° Acyl Chain',
    dipole: 'Amphiphilic (Hydrophilic/Hydrophobic)',
    atoms: [
      { el: 'P', pos: [0, 1.35, 0] },
      { el: 'O', pos: [-0.85, 1.85, 0.2] },
      { el: 'O', pos: [0.85, 1.85, -0.2] },
      { el: 'N', pos: [0, 2.35, 0] },
      { el: 'C', pos: [-0.55, 0.45, 0] },
      { el: 'C', pos: [0.55, 0.45, 0] },
      { el: 'C', pos: [-0.75, -0.55, 0.15] },
      { el: 'C', pos: [0.75, -0.55, -0.15] },
      { el: 'C', pos: [-0.95, -1.55, 0] },
      { el: 'C', pos: [0.95, -1.55, 0] }
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
      [0, 5, 1],
      [4, 6, 1],
      [5, 7, 1],
      [6, 8, 1],
      [7, 9, 1]
    ]
  }
};

const MoleculeViewer3D = ({ temperature = 20, radiation = 0, activeMoleculeId = null }) => {
  const [selectedId, setSelectedId] = useState('water');
  const [autoTrack, setAutoTrack] = useState(true);
  const [cpkMode, setCpkMode] = useState(false);
  const mountRef = useRef(null);
  const tempRef = useRef(temperature);
  tempRef.current = temperature;

  useEffect(() => {
    if (autoTrack && activeMoleculeId && VSEPR_MOLECULES[activeMoleculeId]) {
      setSelectedId(activeMoleculeId);
    }
  }, [autoTrack, activeMoleculeId]);

  const compounds = useInventory((state) => state.compounds);
  const addResource = useInventory((state) => state.addResource);
  const isSandboxMode = useStore((state) => state.isSandboxMode);

  const molecule = VSEPR_MOLECULES[selectedId] || VSEPR_MOLECULES.water;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 200;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.6, 5.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x10b981, 1.4, 20);
    fillLight.position.set(-4, -3, 3);
    scene.add(fillLight);

    const molGroup = new THREE.Group();
    scene.add(molGroup);

    const atomMeshes = [];
    molecule.atoms.forEach((a, idx) => {
      const style = CPK_ELEMENT_STYLES[a.el] || CPK_ELEMENT_STYLES.C;
      const r = cpkMode ? style.vdw : style.radius;
      const geo = new THREE.SphereGeometry(r, 24, 24);
      const mat = new THREE.MeshPhysicalMaterial({
        color: style.color,
        emissive: style.emissive || 0x000000,
        roughness: 0.22,
        metalness: 0.15,
        clearcoat: 0.9
      });
      const mesh = new THREE.Mesh(geo, mat);
      const basePos = new THREE.Vector3(...a.pos);
      mesh.position.copy(basePos);
      molGroup.add(mesh);
      atomMeshes.push({ mesh, basePos, phase: idx * 1.7 });
    });

    // Build covalent bond cylinders in Ball-and-Stick mode
    if (!cpkMode) {
      const bondMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.35,
        metalness: 0.5
      });

      molecule.bonds.forEach(([i, j, order = 1]) => {
        const p1 = new THREE.Vector3(...molecule.atoms[i].pos);
        const p2 = new THREE.Vector3(...molecule.atoms[j].pos);
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

        const offsets = order === 3 ? [-0.09, 0, 0.09] : order === 2 ? [-0.065, 0.065] : [0];
        offsets.forEach((off) => {
          const cylGeo = new THREE.CylinderGeometry(0.055, 0.055, len, 12);
          const bondMesh = new THREE.Mesh(cylGeo, bondMat);
          bondMesh.position.copy(mid);
          bondMesh.position.y += off;
          bondMesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            dir.clone().normalize()
          );
          molGroup.add(bondMesh);
        });
      });
    }

    // Drag to rotate
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e) => {
      if (!isDragging) return;
      molGroup.rotation.y += (e.clientX - prevX) * 0.012;
      molGroup.rotation.x += (e.clientY - prevY) * 0.012;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let animId;
    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.016;

      if (!isDragging) {
        molGroup.rotation.y += 0.006;
        molGroup.rotation.x = Math.sin(t * 0.5) * 0.15;
      }

      // Thermal vibration proportional to Chemistry vessel temperature
      const vibAmp = Math.min(0.06, Math.max(0.004, (tempRef.current / 1000) * 0.05));
      atomMeshes.forEach((item) => {
        item.mesh.position.set(
          item.basePos.x + Math.sin(t * 14 + item.phase) * vibAmp,
          item.basePos.y + Math.cos(t * 12 + item.phase) * vibAmp,
          item.basePos.z + Math.sin(t * 16 - item.phase) * vibAmp
        );
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
    };
  }, [molecule, cpkMode]);

  const handleSynthesize = () => {
    addResource('compounds', molecule.id, 5);
    useStore.getState().showMessage(`🧪 Synthesized +5 ${molecule.name} (${molecule.formula}) into Ledger!`);
  };

  return (
    <div className="argon-panel rounded-2xl p-3.5 flex flex-col gap-2.5 text-white border border-cyan-500/25 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <Atom className="w-4 h-4 text-teal-400" />
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              3D VSEPR Molecular Hologram
            </h3>
            <p className="text-[9px] font-mono text-slate-400">
              Covalent Geometry & Thermal Vibrations
            </p>
          </div>
        </div>
        <button
          onClick={() => setCpkMode((v) => !v)}
          className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${
            cpkMode
              ? 'bg-teal-500/25 border-teal-400 text-teal-200'
              : 'bg-[#070b14] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Maximize2 className="w-3 h-3" />
          {cpkMode ? 'CPK Space' : 'Ball & Stick'}
        </button>
      </div>

      {/* Molecule Tabs (scrollable 20-compound PubChem 3D MMFF94s Atlas) */}
      <div className="grid grid-cols-5 gap-1 max-h-20 overflow-y-auto custom-scrollbar pr-0.5">
        {Object.values(VSEPR_MOLECULES).map((m) => {
          const isSelected = m.id === selectedId;
          const count = compounds?.[m.id] || 0;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedId(m.id)}
              className={`py-1 px-1 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center ${
                isSelected
                  ? 'bg-teal-500/25 border-teal-400 text-white'
                  : 'bg-[#070b14] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <span className="font-mono text-[9px] font-bold text-teal-300 truncate max-w-full">
                {m.id === 'glycine' ? 'Gly' : m.id === 'glucose' ? 'Glc' : m.id === 'rna' ? 'RNA' : m.formula}
              </span>
              <span className="font-mono text-[8px] text-slate-500 tabular-telemetry">{count}</span>
            </button>
          );
        })}
      </div>

      {/* 3D Canvas */}
      <div className="relative w-full h-44 rounded-xl bg-[#03060c] border border-white/[0.07] overflow-hidden">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute top-2 left-2.5 pointer-events-none">
          <div className="font-display text-sm font-bold text-teal-300">{molecule.formula}</div>
          <div className="font-mono text-[9px] text-slate-300">{molecule.name}</div>
        </div>

        <div className="absolute top-2 right-2.5 text-right pointer-events-none font-mono text-[9px] space-y-0.5">
          <div className="text-cyan-300">{molecule.geometry}</div>
          <div className="text-amber-300">∠ {molecule.bondAngle}</div>
          <div className="text-emerald-400">{molecule.dipole}</div>
        </div>
      </div>

      {isSandboxMode ? (
        <button
          onClick={handleSynthesize}
          className="w-full py-1.5 rounded-xl bg-gradient-to-r from-teal-500/20 to-cyan-500/20 hover:from-teal-500/35 hover:to-cyan-500/35 border border-teal-400/40 text-teal-200 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Synthesize +5 {molecule.formula}</span>
        </button>
      ) : (
        <div className="w-full py-1.5 px-2.5 rounded-xl bg-[#070b14] border border-white/10 text-slate-400 font-mono text-[9.5px] text-center">
          🔬 Campaign Mode — Synthesize {molecule.formula} via vessel reactions
        </div>
      )}
    </div>
  );
};

export default MoleculeViewer3D;
