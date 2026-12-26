import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Atom, Sparkles, Maximize2 } from 'lucide-react';
import { useInventory } from '../../store/inventory';
import { useStore } from '../../store';
import { PUBCHEM_3D_CONFORMERS } from '../data/pubchemConformers';
import { OriginCraftEngine } from '../../core/OriginCraftEngine';
import { buildChemistryMoleculeMachine } from '../../core/OriginChemistryEngine';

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
      [0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1],
      [1, 5, 2], [5, 3, 1], [3, 6, 2], [6, 2, 1],
      [2, 7, 2], [7, 4, 1], [4, 8, 2], [8, 1, 1],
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
      [0, 1, 2], [0, 2, 1], [0, 3, 1], [0, 4, 1],
      [0, 5, 1], [4, 6, 1], [5, 7, 1], [6, 8, 1], [7, 9, 1]
    ]
  }
};

const MoleculeViewer3D = ({ temperature = 20, activeMoleculeId = null }) => {
  const [selectedId, setSelectedId] = useState('water');
  const [autoTrack] = useState(true);
  const [cpkMode, setCpkMode] = useState(false);
  const [styleMode, setStyleMode] = useState(0); // 0 = Clockwork, 1 = Goodsell
  const [hoveredTarget, setHoveredTarget] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0, cw: 300, ch: 176 });
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const isDraggingRef = useRef(false);
  const lastHoverRef = useRef(0);

  useEffect(() => {
    if (autoTrack && activeMoleculeId && VSEPR_MOLECULES[activeMoleculeId]) {
      setSelectedId(activeMoleculeId);
    }
  }, [autoTrack, activeMoleculeId]);

  const compounds = useInventory((state) => state.compounds);
  const addResource = useInventory((state) => state.addResource);
  const isSandboxMode = useStore((state) => state.isSandboxMode);

  const molecule = VSEPR_MOLECULES[selectedId] || VSEPR_MOLECULES.water;
  const machineDef = useMemo(
    () => buildChemistryMoleculeMachine(molecule, { vdw: cpkMode, showBackdrop: true, scale: 1.9 }),
    [molecule, cpkMode]
  );

  // Sync live vessel temperature & Clockwork/Goodsell style
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.setParams({
      tempK: Math.max(273, 273 + temperature * 0.55),
      styleMode,
    });
  }, [temperature, styleMode]);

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
    const height = container.clientHeight || 176;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.25, 0.45, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;

    const engine = new OriginCraftEngine();
    engine.setParams({
      tempK: Math.max(273, 273 + temperature * 0.55),
      styleMode,
      paused: false,
      timeScale: 1.0,
    });
    engine.loadMachine(machineDef);
    scene.add(engine.sceneRoot);
    engineRef.current = engine;
    setHoveredTarget(null);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onDown = () => {
      isDraggingRef.current = true;
      engine.setHoveredDomain(null);
      setHoveredTarget(null);
    };
    const onUp = () => {
      isDraggingRef.current = false;
    };
    const onLeave = () => {
      isDraggingRef.current = false;
      engine.setHoveredDomain(null);
      setHoveredTarget(null);
    };
    const onMove = (e) => {
      if (isDraggingRef.current) return;
      const now = performance.now();
      if (now - lastHoverRef.current < 32) return;
      lastHoverRef.current = now;
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      ndc.x = (lx / rect.width) * 2 - 1;
      ndc.y = -(ly / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = engine.pickHoverTarget(raycaster.ray);
      engine.setHoveredDomain(hit?.id || null);
      if (hit) {
        setHoverPos({ x: lx, y: ly, cw: rect.width, ch: rect.height });
        setHoveredTarget((prev) => (prev?.id === hit.id ? prev : hit));
      } else {
        setHoveredTarget((prev) => (prev ? null : prev));
      }
    };

    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    container.addEventListener('pointerleave', onLeave);
    container.addEventListener('pointermove', onMove);

    let ro = null;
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

    let animId;
    let last = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      controls.update();
      engine.update(dt);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointerleave', onLeave);
      container.removeEventListener('pointermove', onMove);
      controls.dispose();
      scene.remove(engine.sceneRoot);
      engine.dispose();
      engineRef.current = null;
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [machineDef]);

  const handleSynthesize = () => {
    addResource('compounds', molecule.id, 5);
    useStore.getState().showMessage(`🧪 Synthesized +5 ${molecule.name} (${molecule.formula}) into Ledger!`);
  };

  const hoverLeft = Math.min(Math.max(8, hoverPos.x + 12), Math.max(8, hoverPos.cw - 190));
  const hoverTop = Math.min(Math.max(8, hoverPos.y - 12), Math.max(8, hoverPos.ch - 72));

  return (
    <div className="argon-panel rounded-2xl p-3.5 flex flex-col gap-2.5 text-white border border-cyan-500/25 shadow-2xl">
      <div className="flex items-center justify-between gap-1.5 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Atom className="w-4 h-4 text-teal-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white truncate">
              3D VSEPR Molecular Hologram
            </h3>
            <p className="text-[9px] font-mono text-slate-400 truncate">
              OriginCraft CPK • Hover Atoms to Identify
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setStyleMode((m) => (m === 0 ? 1 : 0))}
            className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold border transition-all cursor-pointer ${
              styleMode === 0
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
            }`}
          >
            {styleMode === 0 ? '🔬 Clockwork' : '🎨 Goodsell'}
          </button>
          <button
            type="button"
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
      </div>

      {/* Molecule Tabs (scrollable PubChem 3D MMFF94s Atlas) */}
      <div className="grid grid-cols-5 gap-1 max-h-20 overflow-y-auto custom-scrollbar pr-0.5">
        {Object.values(VSEPR_MOLECULES).map((m) => {
          const isSelected = m.id === selectedId;
          const count = compounds?.[m.id] || 0;
          return (
            <button
              key={m.id}
              type="button"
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

      {/* 3D OriginCraft Canvas */}
      <div
        className="relative w-full h-44 rounded-xl border border-white/[0.07] overflow-hidden"
        style={{ background: machineDef.backdropGradient }}
      >
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          title="Hover atoms to identify • Drag to orbit"
        />

        <div className="absolute top-2 left-2.5 pointer-events-none">
          <div className="font-display text-sm font-bold text-teal-300">{molecule.formula}</div>
          <div className="font-mono text-[9px] text-slate-300">{molecule.name}</div>
        </div>

        <div className="absolute top-2 right-2.5 text-right pointer-events-none font-mono text-[9px] space-y-0.5">
          <div className="text-cyan-300">{molecule.geometry}</div>
          <div className="text-amber-300">∠ {molecule.bondAngle}</div>
          <div className="text-emerald-400">{molecule.dipole}</div>
        </div>

        {hoveredTarget && (
          <div
            aria-label="Molecular Hover Card"
            className="absolute z-30 pointer-events-none w-44 rounded-lg bg-[#040a16]/94 backdrop-blur-xl border border-cyan-400/55 px-2.5 py-1.5 shadow-xl font-mono"
            style={{ left: `${hoverLeft}px`, top: `${hoverTop}px` }}
          >
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: hoveredTarget.accent || '#38bdf8' }}
              />
              <span className="text-[9.5px] font-black text-white truncate">{hoveredTarget.name}</span>
            </div>
            <p className="mt-0.5 text-[8px] leading-snug text-slate-300 font-sans line-clamp-2">
              {hoveredTarget.role}
            </p>
          </div>
        )}
      </div>

      {isSandboxMode ? (
        <button
          type="button"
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
