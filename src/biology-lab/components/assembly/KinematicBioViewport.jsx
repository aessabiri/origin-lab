import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OriginCraftEngine } from '../../../core/OriginCraftEngine';
import { getBioMachineForMolecule } from '../../kinematics/machines';
import { buildAlphaFoldProteinGroup } from '../../utils/alphaFoldRenderer';
import { disposeHierarchy, setupChamberStudioLighting } from '../../utils/chamberVisualEffects';
import { cosmicAudio } from '../../../utils/cosmicAudioBus';

const SPEED_OPTIONS = [
  { label: '0.25×', value: 0.25 },
  { label: '1×', value: 1.0 },
  { label: '2×', value: 2.0 },
];

const DEFAULT_BACKDROP =
  'radial-gradient(circle at 50% 42%, rgba(14,165,233,0.18), rgba(16,185,129,0.12) 40%, rgba(4,12,24,1) 78%)';

const KinematicBioViewport = ({
  molecule,
  tempC = 37.0,
  phLevel = 7.4,
  o2Level = null,
  morphogenLevel = null,
  stageLabel = null,
  foldPct = 100,
  isSynthesizing = false,
  effectivelyBuilt = false,
  afData = null,
  colorMode = 'clockwork',
  setColorMode,
  synthesisState = null,
}) => {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const afGroupRef = useRef(null);
  const cameraTargetGoalRef = useRef(null);
  const audioEnabledRef = useRef(false);
  const isDraggingRef = useRef(false);
  const lastHoverCheckRef = useRef(0);

  const [bonusMachineId, setBonusMachineId] = useState(null);
  const prevMolIdRef = useRef(molecule?.id);
  const activeMachine = useMemo(
    () => getBioMachineForMolecule(bonusMachineId || molecule?.id),
    [bonusMachineId, molecule?.id]
  );
  const isStop1View = !stageLabel || /STOP 1|ORIGINCRAFT/i.test(stageLabel);
  useEffect(() => {
    if (prevMolIdRef.current !== molecule?.id) {
      prevMolIdRef.current = molecule?.id;
      setBonusMachineId(null);
    }
  }, [molecule?.id]);
  const [activePresetId, setActivePresetId] = useState(
    activeMachine.cameraPresets[0]?.id || 'overview'
  );
  const [cutaway, setCutaway] = useState(false);
  const [ratchetAudio, setRatchetAudio] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timeScale, setTimeScale] = useState(1.0);
  const [hoveredTarget, setHoveredTarget] = useState(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0, cw: 800, ch: 400 });
  const [stats, setStats] = useState({ atomCount: 0, domainCount: 0, drawCalls: 0 });
  const [telemetry, setTelemetry] = useState({
    rpm: 0,
    fluxPerSec: 0,
    fluxLabel: 'ATP/s',
    rotorAngleDeg: 0,
    cyclePhase: 0,
    states: [],
  });

  useEffect(() => {
    setActivePresetId(activeMachine.cameraPresets[0]?.id || 'overview');
    setHoveredTarget(null);
  }, [activeMachine]);

  useEffect(() => {
    audioEnabledRef.current = ratchetAudio;
  }, [ratchetAudio]);

  // Compute live physics coupling from the Reactor dials (Stop 1 pH/Temp + Stops 2-4 O2/Morphogen)
  const liveDeltaPh = useMemo(() => {
    const phQuality = Math.max(0.25, 1.0 - Math.abs(phLevel - 7.4) * 0.8);
    const o2Factor = o2Level === null ? 1.0 : Math.max(0.35, Math.min(1.25, o2Level / 21));
    const morphFactor =
      morphogenLevel === null ? 1.0 : Math.max(0.65, Math.min(1.2, 0.72 + (morphogenLevel / 100) * 0.48));
    return (effectivelyBuilt ? 1.85 : 1.32) * phQuality * o2Factor * morphFactor;
  }, [phLevel, o2Level, morphogenLevel, effectivelyBuilt]);

  const liveAssembly = useMemo(() => {
    if (isSynthesizing) return Math.max(0.18, Math.min(1.0, foldPct / 100));
    return 1.0;
  }, [isSynthesizing, foldPct]);

  const liveTempK = tempC + 273.15;

  // Keep engine parameters synchronized with React controls
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.setParams({
      deltaPh: liveDeltaPh,
      tempK: liveTempK,
      styleMode: colorMode === 'goodsell' ? 1 : 0,
      cutaway,
      paused,
      timeScale,
      manualPhase: null,
      assemblyProgress: liveAssembly,
    });
  }, [liveDeltaPh, liveTempK, colorMode, cutaway, paused, timeScale, liveAssembly]);

  // Toggle visibility between OriginCraftEngine sceneRoot & AlphaFold pLDDT overlay
  useEffect(() => {
    const engine = engineRef.current;
    const afGroup = afGroupRef.current;
    if (!engine || !afGroup) return;

    const showAlphaFold = Boolean(colorMode === 'plddt' && afData);
    engine.sceneRoot.visible = !showAlphaFold;
    afGroup.visible = showAlphaFold;
    if (showAlphaFold) {
      engine.setHoveredDomain(null);
      setHoveredTarget(null);
    }

    while (afGroup.children.length > 0) {
      const child = afGroup.children.pop();
      disposeHierarchy(child);
    }
    if (showAlphaFold && afData) {
      const prog = effectivelyBuilt ? 1 : Math.max(0.15, Math.min(1, foldPct / 100));
      afGroup.add(
        buildAlphaFoldProteinGroup(afData, {
          foldProgress: prog,
          colorMode: 'plddt',
          accentColor: molecule?.color || '#38bdf8',
        })
      );
    }
  }, [colorMode, afData, effectivelyBuilt, foldPct, molecule?.color, activeMachine]);

  // Persistent raw Three.js + OriginCraftEngine viewport lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envCleanup = setupChamberStudioLighting(renderer, scene);
    const preset0 = activeMachine.cameraPresets[0] || {
      position: [0.4, 0.6, 8.9],
      target: [0, 0.15, 0],
    };
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...preset0.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...preset0.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.0;
    controls.maxDistance = 16.0;

    const cancelGoal = () => {
      cameraTargetGoalRef.current = null;
    };
    controls.addEventListener('start', cancelGoal);

    const engine = new OriginCraftEngine();
    engine.setParams({
      deltaPh: liveDeltaPh,
      tempK: liveTempK,
      styleMode: colorMode === 'goodsell' ? 1 : 0,
      cutaway,
      paused,
      timeScale,
      manualPhase: null,
      assemblyProgress: liveAssembly,
    });
    engine.setOnCatalyticStep(() => {
      if (audioEnabledRef.current) {
        cosmicAudio.playChime(660, 0.05, 'triangle');
      }
    });
    engine.loadMachine(activeMachine);
    scene.add(engine.sceneRoot);
    engineRef.current = engine;

    const afGroup = new THREE.Group();
    afGroup.name = 'alphafold_plddt_overlay';
    afGroup.visible = false;
    scene.add(afGroup);
    afGroupRef.current = afGroup;

    setStats(engine.getStats());
    setTelemetry(engine.getTelemetry());

    // Zero-allocation mouse-hover ray picking for molecule/subunit identification
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const handlePointerDown = () => {
      isDraggingRef.current = true;
      engine.setHoveredDomain(null);
      setHoveredTarget(null);
    };
    const handlePointerUp = () => {
      isDraggingRef.current = false;
    };
    const handlePointerLeave = () => {
      isDraggingRef.current = false;
      engine.setHoveredDomain(null);
      setHoveredTarget(null);
    };
    const handlePointerMove = (e) => {
      if (isDraggingRef.current || !engine.sceneRoot.visible) return;
      const now = performance.now();
      if (now - lastHoverCheckRef.current < 28) return;
      lastHoverCheckRef.current = now;

      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      pointerNdc.x = (lx / rect.width) * 2 - 1;
      pointerNdc.y = -(ly / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hit = engine.pickHoverTarget(raycaster.ray);
      engine.setHoveredDomain(hit?.id || null);
      if (hit) {
        setHoverPos({ x: lx, y: ly, cw: rect.width, ch: rect.height });
        setHoveredTarget((prev) => (prev?.id === hit.id ? prev : hit));
      } else {
        setHoveredTarget((prev) => (prev ? null : prev));
      }
    };

    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('pointermove', handlePointerMove);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width < 10 || rect.height < 10) return;
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
        renderer.setSize(rect.width, rect.height);
      });
      ro.observe(container);
    }

    let animId;
    let lastTime = performance.now();
    let lastHudPush = 0;
    const goalPosVec = new THREE.Vector3();
    const goalTargetVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (cameraTargetGoalRef.current) {
        const goal = cameraTargetGoalRef.current;
        goalPosVec.set(...goal.position);
        goalTargetVec.set(...goal.target);
        camera.position.lerp(goalPosVec, 0.1);
        controls.target.lerp(goalTargetVec, 0.1);
        if (camera.position.distanceTo(goalPosVec) < 0.05) {
          cameraTargetGoalRef.current = null;
        }
      }

      controls.update();
      const liveTel = engine.update(dt);
      if (afGroup.visible) {
        afGroup.rotation.y += dt * 0.25;
      }
      renderer.render(scene, camera);

      if (now - lastHudPush > 120) {
        lastHudPush = now;
        setTelemetry(liveTel);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointermove', handlePointerMove);
      controls.removeEventListener('start', cancelGoal);
      controls.dispose();
      while (afGroup.children.length > 0) {
        const child = afGroup.children.pop();
        disposeHierarchy(child);
      }
      scene.remove(afGroup);
      scene.remove(engine.sceneRoot);
      engine.dispose();
      engineRef.current = null;
      afGroupRef.current = null;
      envCleanup?.();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMachine]);

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    cameraTargetGoalRef.current = preset;
  };

  // Clamp floating hover card cleanly inside viewport bounds
  const hoverCardLeft = Math.min(Math.max(12, hoverPos.x + 16), Math.max(12, hoverPos.cw - 248));
  const hoverCardTop = Math.min(Math.max(12, hoverPos.y - 16), Math.max(12, hoverPos.ch - 96));

  return (
    <div
      aria-label="OriginCraft Molecular Viewport"
      className="col-span-12 rounded-2xl border border-cyan-500/20 relative overflow-hidden min-h-[340px]"
      style={{ background: activeMachine.backdropGradient || DEFAULT_BACKDROP }}
    >
      <div
        ref={mountRef}
        className="w-full h-full min-h-[340px] cursor-grab active:cursor-grabbing"
        title="Hover subunits to identify • Drag to orbit • Scroll to zoom"
      />

      {/* Top-Left OriginCraft Engine Badge, Live Telemetry & Subunit Chips */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none bg-[#040a16]/82 backdrop-blur-xl border border-cyan-500/25 rounded-xl px-3 py-1.5 shadow-xl max-w-[48%]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[8px] font-mono font-black uppercase tracking-widest text-teal-300">
            {stageLabel || 'ORIGINCRAFT ENGINE'}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[8px] font-mono font-bold text-cyan-200 tabular-telemetry">
            {stats.atomCount.toLocaleString()} Atoms • {stats.drawCalls} Draw Calls
          </span>
          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-[8px] font-mono font-bold text-amber-200 tabular-telemetry">
            {telemetry.rpm.toLocaleString()} RPM • {telemetry.fluxPerSec} {telemetry.fluxLabel}
          </span>
        </div>
        <h2 className="text-xs font-black text-white mt-0.5 truncate">{activeMachine.name}</h2>
        <p className="text-[8.5px] font-mono text-slate-300/85 truncate">
          {afData && colorMode === 'plddt'
            ? `AlphaFold DB (${afData.modelEntityId}) • ${afData.residueCount} AA • pLDDT ${afData.globalPlddt}`
            : activeMachine.subtitle}
        </p>
        {telemetry.states.length > 0 && (
          <div className="hidden sm:flex flex-wrap items-center gap-1 mt-1">
            {telemetry.states.slice(0, 3).map((st) => (
              <span
                key={st.id}
                className="px-1.5 py-0.5 rounded bg-[#080f1d]/90 border text-[7.5px] font-mono font-bold"
                style={{ borderColor: `${st.accent}55`, color: st.accent }}
              >
                {st.label} {st.state.split(' • ')[0]}
              </span>
            ))}
            <span className="text-[7.5px] font-mono text-slate-400/80 ml-0.5">
              • Hover to inspect
            </span>
          </div>
        )}
      </div>

      {/* Floating Cursor-Tracking Subunit / Molecule Hover Name Card */}
      {hoveredTarget && (
        <div
          aria-label="Molecular Hover Card"
          className="absolute z-30 pointer-events-none w-56 rounded-xl bg-[#040a16]/94 backdrop-blur-xl border border-cyan-400/55 shadow-[0_8px_28px_rgba(0,0,0,0.65)] px-3 py-2 font-mono transition-opacity duration-100"
          style={{ left: `${hoverCardLeft}px`, top: `${hoverCardTop}px` }}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 shadow"
              style={{
                backgroundColor: hoveredTarget.accent || '#38bdf8',
                boxShadow: `0 0 8px ${hoveredTarget.accent || '#38bdf8'}`,
              }}
            />
            <span className="text-[10.5px] font-black text-white leading-tight truncate">
              {hoveredTarget.name}
            </span>
          </div>
          {hoveredTarget.category && (
            <span
              className="inline-block mt-1 px-1.5 py-0.5 rounded text-[7.5px] font-bold uppercase tracking-wider border"
              style={{
                borderColor: `${hoveredTarget.accent || '#38bdf8'}55`,
                color: hoveredTarget.accent || '#7dd3fc',
                backgroundColor: 'rgba(8,15,29,0.85)',
              }}
            >
              {hoveredTarget.category}
            </span>
          )}
          <p className="mt-1 text-[9px] leading-snug text-slate-300 font-sans">
            {hoveredTarget.role}
          </p>
        </div>
      )}

      {/* Top-Right Compact Camera Presets, Style Switcher, Cutaway & Ratchet Audio */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 max-w-[50%]">
        <div className="flex flex-wrap justify-end items-center gap-1">
          <button
            type="button"
            onClick={() => setColorMode?.('clockwork')}
            className={`px-2 py-1 rounded-lg border font-mono text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
              colorMode === 'clockwork'
                ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-100'
                : 'bg-[#050b18]/85 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            🔬 Clockwork
          </button>
          <button
            type="button"
            onClick={() => setColorMode?.('goodsell')}
            className={`px-2 py-1 rounded-lg border font-mono text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
              colorMode === 'goodsell'
                ? 'bg-amber-500/25 border-amber-400/60 text-amber-100'
                : 'bg-[#050b18]/85 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            🎨 Goodsell
          </button>
          {afData && (
            <button
              type="button"
              onClick={() => setColorMode?.('plddt')}
              className={`px-2 py-1 rounded-lg border font-mono text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
                colorMode === 'plddt'
                  ? 'bg-blue-500/25 border-blue-400/60 text-blue-100'
                  : 'bg-[#050b18]/85 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              🧬 AlphaFold
            </button>
          )}
          <button
            type="button"
            aria-pressed={cutaway}
            onClick={() => setCutaway((v) => !v)}
            className={`px-2 py-1 rounded-lg border font-mono text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
              cutaway
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-100'
                : 'bg-[#050b18]/85 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            ✂️ Cutaway
          </button>
          <button
            type="button"
            aria-pressed={ratchetAudio}
            aria-label="Toggle Ratchet Audio"
            onClick={() => setRatchetAudio((v) => !v)}
            className={`px-2 py-1 rounded-lg border font-mono text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
              ratchetAudio
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                : 'bg-[#050b18]/85 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {ratchetAudio ? '🔊 Audio' : '🔇 Audio'}
          </button>
        </div>

        {/* Machine Camera Presets */}
        <div className="flex flex-wrap justify-end items-center gap-0.5 bg-[#050b18]/82 backdrop-blur-xl border border-white/10 rounded-lg p-0.5 font-mono text-[8.5px]">
          {activeMachine.cameraPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                activePresetId === preset.id
                  ? 'bg-cyan-500/25 border border-cyan-400/50 text-cyan-100'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Bonus Hero Nanomachines Switcher (Stop 1 Only) */}
        {isStop1View && (
          <div
            aria-label="Bonus Hero Nanomachines"
            className="flex items-center gap-1 bg-[#050b18]/82 backdrop-blur-xl border border-amber-500/25 rounded-lg p-0.5 font-mono text-[8px]"
          >
            <span className="px-1 text-amber-300/90 font-black uppercase">✨ Bonus</span>
            <button
              type="button"
              aria-pressed={bonusMachineId === 'kinesin_microtubule'}
              onClick={() => setBonusMachineId((b) => (b === 'kinesin_microtubule' ? null : 'kinesin_microtubule'))}
              className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                bonusMachineId === 'kinesin_microtubule'
                  ? 'bg-amber-500/25 border border-amber-400/60 text-amber-100'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              Kinesin-1
            </button>
            <button
              type="button"
              aria-pressed={bonusMachineId === 'crispr_cas9'}
              onClick={() => setBonusMachineId((b) => (b === 'crispr_cas9' ? null : 'crispr_cas9'))}
              className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                bonusMachineId === 'crispr_cas9'
                  ? 'bg-purple-500/25 border border-purple-400/60 text-purple-100'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              CRISPR-Cas9
            </button>
          </div>
        )}
      </div>

      {/* Bottom: Compact Speed Toggle Pill ONLY (Play Line / Scrubber removed) or Synthesis Codon Tape */}
      {synthesisState ? (
        <div className="absolute bottom-3 left-3 right-3 z-20 px-3.5 py-2 rounded-xl bg-[#0b1426]/95 border border-cyan-400/60 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-cyan-300 font-bold uppercase">{synthesisState.phase}</span>
          </div>
          {synthesisState.isProtein ? (
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-purple-200">
                mRNA: <strong>{synthesisState.pSiteCodon}</strong>
              </span>
              <span className="text-slate-400">↔</span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200">
                tRNA: {synthesisState.tRnaAnticodon}
              </span>
              <span className="text-slate-400">→</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold">
                +{synthesisState.currentAminoAcid}
              </span>
            </div>
          ) : (
            <span className="font-mono text-[10px] text-emerald-300">
              Direct Enzymatic Self-Assembly
            </span>
          )}
        </div>
      ) : (
        <div
          aria-label="Simulation Speed Toggle"
          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#040a16]/88 backdrop-blur-xl border border-cyan-500/25 shadow-xl font-mono text-[9px]"
        >
          <button
            type="button"
            aria-label={paused ? 'Resume Simulation' : 'Pause Simulation'}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-colors ${
              paused
                ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200'
                : 'text-slate-300 hover:text-white border border-transparent'
            }`}
          >
            {paused ? '▶' : '⏸'}
          </button>
          <div className="w-px h-3.5 bg-white/10 mx-0.5" />
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={!paused && timeScale === opt.value}
              onClick={() => {
                setPaused(false);
                setTimeScale(opt.value);
              }}
              className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-colors ${
                !paused && timeScale === opt.value
                  ? 'bg-cyan-500/25 border border-cyan-400/50 text-cyan-100'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default KinematicBioViewport;
