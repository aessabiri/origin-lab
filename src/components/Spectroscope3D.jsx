import React, { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MATTER_DEFINITIONS, getMatterInfo } from '../constants/matterRegistry';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers';
import { ELEMENT_SYMBOLS } from '../particle-lab/utils/atomicOrbitalGenerator';
import { NIST_IR_SPECTRA } from '../chemistry-lab/data/nistIrSpectra';
import { getSpectralLinesForItem, wavelengthToHex } from '../constants/nistSpectralLines';
import {
  classifySpecimenTier,
  getStandardModelQuantumNumbers,
  resolveAtomicTelemetry,
  getElementAtomCountMap,
  computeFormulaAndMolarMass,
  disposeSceneObjects,
  buildAtomGroup,
  buildOrganelleGroup,
} from './spectroscope/spectroscopeBuilders';
import { OriginCraftEngine } from '../core/OriginCraftEngine';
import { buildOriginSpecimenMachine } from '../core/OriginSpecimenMachines';

export default function Spectroscope3D({ itemId }) {
  const mountRef = useRef(null);
  const [atomViewMode, setAtomViewMode] = useState('shells'); // 'shells' | 'cloud'
  const [molViewMode, setMolViewMode] = useState('ball-stick'); // 'ball-stick' | 'vdw'
  const [styleMode, setStyleMode] = useState(0); // 0 = Clockwork, 1 = Goodsell
  const [hoveredTarget, setHoveredTarget] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0, cw: 640, ch: 300 });
  const [spectrumMode, setSpectrumMode] = useState('emission'); // 'emission' | 'absorption'
  const [hoveredLine, setHoveredLine] = useState(null);
  const engineRef = useRef(null);

  const info = useMemo(
    () => MATTER_DEFINITIONS[itemId] || getMatterInfo(itemId) || { name: itemId || 'Specimen', color: '#38bdf8' },
    [itemId]
  );

  const tier = useMemo(() => classifySpecimenTier(itemId, info), [itemId, info]);

  const quantumNumbers = useMemo(
    () => (tier === 'subatomic' ? getStandardModelQuantumNumbers(itemId, info) : null),
    [tier, itemId, info]
  );

  const atomDesc = useMemo(
    () => (tier === 'atomic' ? resolveAtomicTelemetry(itemId) : null),
    [tier, itemId]
  );

  const atomMap = useMemo(
    () => (tier === 'molecular' ? getElementAtomCountMap(itemId) : null),
    [tier, itemId]
  );

  const molMetrics = useMemo(
    () => (tier === 'molecular' ? computeFormulaAndMolarMass(itemId, info, atomMap) : null),
    [tier, itemId, info, atomMap]
  );

  const spectralData = useMemo(() => {
    if (tier === 'atomic') {
      const elKey = atomDesc?.baseElementType || itemId;
      return getSpectralLinesForItem(elKey, [elKey]);
    }
    if (tier === 'molecular' && atomMap) {
      return getSpectralLinesForItem(itemId, Object.keys(atomMap));
    }
    return null;
  }, [tier, itemId, atomDesc, atomMap]);

  const irBands = useMemo(() => NIST_IR_SPECTRA[itemId] || null, [itemId]);

  useEffect(() => {
    engineRef.current?.setParams({ styleMode });
  }, [styleMode]);

  useEffect(() => {
    if (!itemId || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 1.4, 7.6);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 18;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    keyLight.position.set(8, 10, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.65);
    rimLight.position.set(-8, -6, -6);
    scene.add(rimLight);

    const craftDef = buildOriginSpecimenMachine(tier, itemId, info, atomMap, molViewMode);
    let engine = null;
    let rootGroup = null;
    if (craftDef) {
      engine = new OriginCraftEngine();
      engine.setParams({ styleMode, paused: false, timeScale: 1.0, tempK: 295 });
      engine.loadMachine(craftDef);
      scene.add(engine.sceneRoot);
      engineRef.current = engine;
    } else if (tier === 'atomic' && atomDesc) {
      rootGroup = buildAtomGroup(atomDesc, atomViewMode);
      scene.add(rootGroup);
    } else {
      rootGroup = buildOrganelleGroup(itemId, info);
      scene.add(rootGroup);
    }
    setHoveredTarget(null);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let dragging = false;
    const onDown = () => { dragging = true; engine?.setHoveredDomain(null); setHoveredTarget(null); };
    const onUp = () => { dragging = false; };
    const onLeave = () => { dragging = false; engine?.setHoveredDomain(null); setHoveredTarget(null); };
    const onMove = (e) => {
      if (!engine || dragging) return;
      const r = container.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = engine.pickHoverTarget(raycaster.ray);
      engine.setHoveredDomain(hit?.id || null);
      if (hit) { setHoverPos({ x: e.clientX - r.left, y: e.clientY - r.top, cw: r.width, ch: r.height }); setHoveredTarget((p) => (p?.id === hit.id ? p : hit)); }
      else setHoveredTarget((p) => (p ? null : p));
    };
    const bind = (on) => {
      const fn = on ? 'addEventListener' : 'removeEventListener';
      container[fn]('pointerdown', onDown); window[fn]('pointerup', onUp);
      container[fn]('pointerleave', onLeave); container[fn]('pointermove', onMove);
    };
    bind(true);
    let rafId = 0, lastT = performance.now();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now(), dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
      if (engine) engine.update(dt); else if (rootGroup) (rootGroup.getObjectByName('spinGroup') || rootGroup).rotation.y += 0.0065;
      controls.update(); renderer.render(scene, camera);
    };
    animate();
    const handleResize = () => {
      if (!container) return;
      camera.aspect = (container.clientWidth || width) / (container.clientHeight || height);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth || width, container.clientHeight || height);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId); window.removeEventListener('resize', handleResize); bind(false); controls.dispose();
      if (engine) { scene.remove(engine.sceneRoot); engine.dispose(); engineRef.current = null; }
      if (rootGroup) disposeSceneObjects(rootGroup);
      scene.clear(); renderer.dispose();
      if (renderer.domElement?.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [itemId, info, tier, atomDesc, atomViewMode, atomMap, molViewMode]);

  if (!itemId) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
        Select a specimen from the Universal Codex to begin 3D spectroscopy.
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#050914] rounded-2xl overflow-hidden border border-cyan-500/20">
      {/* 3D Viewport */}
      <div className="relative flex-1 min-h-[240px] w-full bg-[radial-gradient(circle_at_center,_#0b162a_0%,_#04070e_75%)]">
        <div ref={mountRef} className="w-full h-full" />

        {/* Top-Left Specimen Badge */}
        <div className="absolute top-3 left-3 pointer-events-none flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-wider">
              {tier === 'subatomic'
                ? 'Tier 1 • Standard Model'
                : tier === 'atomic'
                ? 'Tier 2 • Quantum Atom'
                : tier === 'organelle'
                ? 'Tier 3 • Sub-Cellular Organelle'
                : PUBCHEM_3D_CONFORMERS[itemId]
                ? 'Tier 3 • PubChem MMFF94s 3D'
                : 'Tier 3 • CPK Molecular Geometry'}
            </span>
          </div>
          <h3 className="text-lg font-black text-white tracking-tight">
            {info.name}
            {molMetrics?.formula ? (
              <span className="ml-2 text-cyan-300 font-mono text-sm">{molMetrics.formula}</span>
            ) : atomDesc?.symbol ? (
              <span className="ml-2 text-amber-300 font-mono text-sm">
                ({atomDesc.symbol}, Z={atomDesc.Z})
              </span>
            ) : null}
          </h3>
        </div>

        {/* Top-Right View Mode Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {(tier === 'subatomic' || tier === 'molecular') && (
            <button
              type="button"
              onClick={() => setStyleMode((m) => (m === 0 ? 1 : 0))}
              className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold cursor-pointer ${
                styleMode === 0 ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
              }`}
            >
              {styleMode === 0 ? '🔬 Clockwork' : '🎨 Goodsell'}
            </button>
          )}
          {tier === 'atomic' && (
            <div className="flex bg-[#070d1a]/90 border border-cyan-500/30 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setAtomViewMode('shells')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  atomViewMode === 'shells' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Orbiting Shells
              </button>
              <button
                type="button"
                onClick={() => setAtomViewMode('cloud')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  atomViewMode === 'cloud' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Quantum Cloud
              </button>
            </div>
          )}

          {tier === 'molecular' && (
            <div className="flex bg-[#070d1a]/90 border border-cyan-500/30 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setMolViewMode('ball-stick')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  molViewMode === 'ball-stick' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Ball &amp; Stick
              </button>
              <button
                type="button"
                onClick={() => setMolViewMode('vdw')}
                className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                  molViewMode === 'vdw' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Space-Filling (vdW)
              </button>
            </div>
          )}
        </div>

        {hoveredTarget && (
          <div
            aria-label="Molecular Hover Card"
            className="absolute z-30 pointer-events-none w-48 rounded-lg bg-[#040a16]/94 backdrop-blur-xl border border-cyan-400/55 px-2.5 py-1.5 shadow-xl font-mono"
            style={{
              left: `${Math.min(Math.max(8, hoverPos.x + 12), Math.max(8, hoverPos.cw - 200))}px`,
              top: `${Math.min(Math.max(8, hoverPos.y - 12), Math.max(8, hoverPos.ch - 76))}px`,
            }}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hoveredTarget.accent || '#38bdf8' }} />
              <span className="text-[9.5px] font-black text-white truncate">{hoveredTarget.name}</span>
            </div>
            <p className="mt-0.5 text-[8px] leading-snug text-slate-300 font-sans line-clamp-2">{hoveredTarget.role}</p>
          </div>
        )}
        <div className="absolute bottom-2 right-3 text-[9px] font-mono text-slate-500 pointer-events-none">
          Hover to identify • Drag to orbit • Scroll to zoom
        </div>
      </div>

      {/* Bottom Tier-Accurate Telemetry Panel */}
      <div className="shrink-0 bg-[#070d1a] border-t border-cyan-500/20 p-4">
        {/* TIER 1: STANDARD MODEL QUANTUM NUMBERS (Zero fake optical bars!) */}
        {tier === 'subatomic' && quantumNumbers && (
          <div className="space-y-3" data-testid="spectroscope-tier1-quantum">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-300">
                ⚛️ Standard Model Quantum Numbers
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Subatomic regime — no atomic optical emission transitions
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
              <TelemetryBox label="Classification" value={quantumNumbers.classification} accent="text-cyan-300" />
              <TelemetryBox label="Electric Charge (Q)" value={quantumNumbers.charge} accent="text-amber-300" />
              <TelemetryBox label="Rest Mass" value={quantumNumbers.mass} accent="text-emerald-300" />
              <TelemetryBox label="Intrinsic Spin" value={quantumNumbers.spin} accent="text-indigo-300" />
              <TelemetryBox label="Interaction" value={quantumNumbers.interaction} accent="text-rose-300" />
            </div>
          </div>
        )}

        {/* TIER 2: ATOMIC QUANTUM SHELLS + NIST ASD OPTICAL SPECTRUM */}
        {tier === 'atomic' && atomDesc && (
          <div className="space-y-3" data-testid="spectroscope-tier2-atomic">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-200 font-bold">
                  Z = {atomDesc.Z} Protons
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  N = {atomDesc.N} Neutrons
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                  A = {atomDesc.A}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-indigo-200">
                  {atomDesc.electronConfig}
                </span>
              </div>

              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setSpectrumMode('emission')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    spectrumMode === 'emission' ? 'bg-cyan-500/25 text-cyan-200 font-bold' : 'text-slate-400'
                  }`}
                >
                  Emission Lines
                </button>
                <button
                  type="button"
                  onClick={() => setSpectrumMode('absorption')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    spectrumMode === 'absorption' ? 'bg-amber-500/25 text-amber-200 font-bold' : 'text-slate-400'
                  }`}
                >
                  Absorption (Fraunhofer)
                </button>
              </div>
            </div>

            {/* Authentic NIST ASD 380–750 nm Optical Bar */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>
                  NIST ASD Optical Spectrum (380–750 nm) — {spectralData?.source || 'Atomic Transition Signature'}
                </span>
                {hoveredLine && (
                  <span className="text-cyan-300 font-bold">
                    {hoveredLine.nm} nm • {hoveredLine.label}
                  </span>
                )}
              </div>
              <div
                className="relative h-9 w-full rounded-lg overflow-hidden border border-slate-700"
                style={{
                  background:
                    spectrumMode === 'absorption'
                      ? 'linear-gradient(to right, #4c1d95 0%, #2563eb 18%, #06b6d4 35%, #22c55e 52%, #eab308 68%, #f97316 82%, #dc2626 100%)'
                      : '#02050b',
                }}
              >
                {(spectralData?.lines || []).map((line, idx) => {
                  const pct = Math.max(0, Math.min(100, ((line.nm - 380) / (750 - 380)) * 100));
                  const hex = wavelengthToHex(line.nm);
                  return (
                    <div
                      key={`${line.nm}-${idx}`}
                      onMouseEnter={() => setHoveredLine(line)}
                      onMouseLeave={() => setHoveredLine(null)}
                      title={`${line.nm} nm (${line.label})`}
                      style={{
                        left: `${pct}%`,
                        backgroundColor: spectrumMode === 'absorption' ? '#02050b' : hex,
                        boxShadow: spectrumMode === 'absorption' ? 'none' : `0 0 8px ${hex}`,
                        opacity: Math.max(0.45, line.intensity || 0.8),
                      }}
                      className="absolute top-0 bottom-0 w-[3px] -translate-x-1/2 cursor-crosshair transition-transform hover:scale-x-150"
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                <span>380 nm (UV)</span>
                <span>480 nm (Blue)</span>
                <span>560 nm (Green)</span>
                <span>650 nm (Red)</span>
                <span>750 nm (IR)</span>
              </div>
            </div>
          </div>
        )}

        {/* TIER 3: MOLECULAR FORMULA, MOLAR MASS, COMPOSITION & NIST FTIR */}
        {tier === 'molecular' && molMetrics && (
          <div className="space-y-3" data-testid="spectroscope-tier3-molecular">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-950/90 border border-cyan-400/40 text-cyan-200 font-bold">
                  Formula: {molMetrics.formula}
                </span>
                {molMetrics.molarMass !== null && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-400/35 text-emerald-200 font-bold">
                    Molar Mass: {molMetrics.molarMass} g/mol
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {molMetrics.pills.map((p) => (
                  <span
                    key={p.el}
                    className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-200"
                  >
                    {p.sym} ×{p.count}
                  </span>
                ))}
              </div>
            </div>

            {irBands ? (
              <div>
                <div className="text-[10px] font-mono text-teal-300 font-bold uppercase mb-1.5">
                  NIST SRD 69 FTIR Vibrational Bands (4000–500 cm⁻¹)
                </div>
                <div className="flex flex-wrap gap-2">
                  {irBands.map((band, i) => (
                    <div
                      key={`${band.cm1}-${i}`}
                      className="px-2.5 py-1 rounded-lg bg-[#0b1526] border border-teal-500/30 text-[10px] font-mono"
                    >
                      <span className="text-teal-300 font-bold">{band.cm1} cm⁻¹</span>
                      <span className="text-slate-400 mx-1">•</span>
                      <span className="text-white font-semibold">{band.bond}</span>
                      <span className="text-slate-400 ml-1">({band.mode})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-[11px] font-mono text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Constituent Elemental Optical Signature:{' '}
                  <strong className="text-cyan-300">
                    {molMetrics.pills.map((p) => p.sym).join(' + ') || info.name}
                  </strong>
                </span>
                <span className="text-slate-500">
                  {ELEMENT_SYMBOLS.length > 0 ? info.category || 'Compound' : ''}
                </span>
              </div>
            )}
          </div>
        )}

        {/* TIER 3B: ORGANELLE TELEMETRY */}
        {tier === 'organelle' && (
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs" data-testid="spectroscope-tier3-organelle">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-black">
                🧬 Sub-Cellular Organelle Structural Model
              </div>
              <p className="text-slate-300 text-xs mt-1">{info.description || 'Specialized eukaryotic sub-cellular machinery.'}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold uppercase">
              Biology Stop 2–3 Asset
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

const TelemetryBox = ({ label, value, accent }) => (
  <div className="p-2.5 rounded-xl bg-[#0b1222] border border-white/[0.06] flex flex-col gap-0.5">
    <span className="text-[9px] uppercase tracking-wider text-slate-500">{label}</span>
    <span className={`font-bold truncate ${accent}`} title={String(value)}>
      {value}
    </span>
  </div>
);
