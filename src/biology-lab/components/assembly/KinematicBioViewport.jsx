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

  const activeMachine = useMemo(() => getBioMachineForMolecule(molecule?.id), [molecule?.id]);
  const [activePresetId, setActivePresetId] = useState(
    activeMachine.cameraPresets[0]?.id || 'overview'
  );
  const [cutaway, setCutaway] = useState(false);
  const [ratchetAudio, setRatchetAudio] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timeScale, setTimeScale] = useState(1.0);
  const [manualPhase, setManualPhase] = useState(null);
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
    setManualPhase(null);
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
      manualPhase,
      assemblyProgress: liveAssembly,
    });
  }, [liveDeltaPh, liveTempK, colorMode, cutaway, paused, timeScale, manualPhase, liveAssembly]);

  // Toggle visibility between OriginCraftEngine sceneRoot & AlphaFold pLDDT overlay
  useEffect(() => {
    const engine = engineRef.current;
    const afGroup = afGroupRef.current;
    if (!engine || !afGroup) return;

    const showAlphaFold = Boolean(colorMode === 'plddt' && afData);
    engine.sceneRoot.visible = !showAlphaFold;
    afGroup.visible = showAlphaFold;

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
      manualPhase,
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

      if (now - lastHudPush > 110) {
        lastHudPush = now;
        setTelemetry(liveTel);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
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

  return (
    <div
      aria-label="OriginCraft Molecular Viewport"
      className="col-span-12 lg:col-span-8 rounded-2xl border border-cyan-500/20 relative overflow-hidden min-h-[340px]"
      style={{ background: activeMachine.backdropGradient || DEFAULT_BACKDROP }}
    >
      <div
        ref={mountRef}
        className="w-full h-full min-h-[340px] cursor-grab active:cursor-grabbing"
        title="Drag to orbit, scroll to zoom the atomic molecular machine"
      />

      {/* Top-Left OriginCraft Engine Badge & Live Telemetry */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none bg-[#040a16]/82 backdrop-blur-xl border border-cyan-500/25 rounded-xl px-3 py-1.5 shadow-xl max-w-[46%]">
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
      </div>

      {/* Top-Right Compact Camera Presets, Style Switcher, Cutaway & Ratchet Audio */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 max-w-[54%]">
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
      </div>

      {/* Bottom Bar: Live Central Dogma Codon Tape OR Playback & Phase Scrubber */}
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
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#040a16]/88 backdrop-blur-xl border border-cyan-500/20 shadow-2xl font-mono text-[9px]">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setManualPhase(null);
                setPaused((p) => !p);
              }}
              className="px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-100 font-bold cursor-pointer"
            >
              {paused || manualPhase !== null ? '▶ Play' : '⏸ Pause'}
            </button>
            <div className="flex items-center gap-0.5 bg-[#080f1d] border border-white/10 rounded p-0.5">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setManualPhase(null);
                    setPaused(false);
                    setTimeScale(opt.value);
                  }}
                  className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                    manualPhase === null && !paused && timeScale === opt.value
                      ? 'bg-cyan-500/25 text-cyan-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex items-center gap-2 min-w-[140px]">
            <span className="text-slate-400 uppercase text-[8px] font-bold shrink-0">Phase</span>
            <input
              type="range"
              aria-label="Molecular Phase Scrubber"
              min="0"
              max="360"
              step="1"
              value={manualPhase !== null ? Math.round(manualPhase * 360) : telemetry.rotorAngleDeg}
              onChange={(e) => {
                setPaused(true);
                setManualPhase(Number(e.target.value) / 360);
              }}
              className="flex-1 h-1.5 accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
            />
            <span className="text-cyan-300 font-bold tabular-telemetry w-8 text-right">
              {manualPhase !== null ? Math.round(manualPhase * 360) : telemetry.rotorAngleDeg}°
            </span>
          </div>

          {/* Compact Live Subunit State Pills */}
          <div className="hidden xl:flex items-center gap-1 shrink-0">
            {telemetry.states.slice(0, 3).map((st) => (
              <span
                key={st.id}
                className="px-1.5 py-0.5 rounded bg-[#080f1d] border text-[8px] font-bold"
                style={{ borderColor: `${st.accent}55`, color: st.accent }}
              >
                {st.label} {st.state.split(' • ')[0]}
              </span>
            ))}
          </div>

          {manualPhase !== null && (
            <button
              type="button"
              onClick={() => {
                setManualPhase(null);
                setPaused(false);
              }}
              className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold cursor-pointer shrink-0"
            >
              Resume
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default KinematicBioViewport;
