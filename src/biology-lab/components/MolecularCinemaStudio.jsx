import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BioKinematicsEngine } from '../kinematics/BioKinematicsEngine';
import { ATP_SYNTHASE_MACHINE } from '../kinematics/machines/atpSynthaseMachine';
import { cosmicAudio } from '../../utils/cosmicAudioBus';

const MACHINES = [ATP_SYNTHASE_MACHINE];

const SPEED_OPTIONS = [
  { label: '0.1×', value: 0.1 },
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1.0 },
  { label: '2.5×', value: 2.5 },
];

export default function MolecularCinemaStudio() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const cameraTargetGoalRef = useRef(null);
  const audioEnabledRef = useRef(false);
  const lastAudioMsRef = useRef(0);

  const [machineId] = useState(ATP_SYNTHASE_MACHINE.id);
  const activeMachine = MACHINES.find((m) => m.id === machineId) || ATP_SYNTHASE_MACHINE;

  const [paused, setPaused] = useState(false);
  const [timeScale, setTimeScale] = useState(1.0);
  const [deltaPh, setDeltaPh] = useState(1.8);
  const [tempK, setTempK] = useState(310);
  const [styleMode, setStyleMode] = useState(0); // 0 = Cryo-EM SSS, 1 = Goodsell
  const [cutaway, setCutaway] = useState(false);
  const [ratchetAudio, setRatchetAudio] = useState(false);
  const [manualPhase, setManualPhase] = useState(null);
  const [showInspector, setShowInspector] = useState(true);
  const [activePresetId, setActivePresetId] = useState('overview');

  const [stats, setStats] = useState({ atomCount: 0, domainCount: 0, drawCalls: 0 });
  const [telemetry, setTelemetry] = useState({
    rpm: 0,
    fluxPerSec: 0,
    fluxLabel: 'ATP/s',
    rotorAngleDeg: 0,
    cyclePhase: 0,
    states: [
      { id: 'beta_1', label: 'β1', state: 'OPEN • Release ATP', accent: '#34d399' },
      { id: 'beta_2', label: 'β2', state: 'LOOSE • Bind ADP+Pi', accent: '#38bdf8' },
      { id: 'beta_3', label: 'β3', state: 'TIGHT • Synthesize', accent: '#f59e0b' },
    ],
  });

  useEffect(() => {
    audioEnabledRef.current = ratchetAudio;
  }, [ratchetAudio]);

  // Keep engine params synchronized without rebuilding WebGL scene
  useEffect(() => {
    engineRef.current?.setParams({
      paused,
      timeScale,
      deltaPh,
      tempK,
      styleMode,
      cutaway,
      manualPhase,
    });
  }, [paused, timeScale, deltaPh, tempK, styleMode, cutaway, manualPhase]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new BioKinematicsEngine();
    engine.loadMachine(activeMachine);
    engine.setParams({
      paused,
      timeScale,
      deltaPh,
      tempK,
      styleMode,
      cutaway,
      manualPhase,
    });
    engine.setOnCatalyticStep(() => {
      if (!audioEnabledRef.current) return;
      const now = performance.now();
      if (now - lastAudioMsRef.current < 140) return;
      lastAudioMsRef.current = now;
      cosmicAudio.playChime(660, 0.05, 'triangle');
    });
    engineRef.current = engine;
    setStats(engine.getStats());
    setTelemetry(engine.getTelemetry());

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(engine.sceneRoot);

    const initPreset = activeMachine.cameraPresets[0];
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...initPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 16.0;
    controls.target.set(...initPreset.target);
    controls.update();

    const cancelGoal = () => {
      cameraTargetGoalRef.current = null;
    };
    controls.addEventListener('start', cancelGoal);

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
      const liveTelemetry = engine.update(dt);
      renderer.render(scene, camera);

      if (now - lastHudPush > 110) {
        lastHudPush = now;
        setTelemetry(liveTelemetry);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
      controls.removeEventListener('start', cancelGoal);
      controls.dispose();
      scene.remove(engine.sceneRoot);
      engine.dispose();
      engineRef.current = null;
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
      aria-label="Molecular Cinema Studio"
      className="flex flex-1 flex-row w-full h-full bg-[#03060c] text-white overflow-hidden relative select-none"
    >
      {/* Left / Main Full-Bleed Cryo-EM Viewport */}
      <div className="flex-1 min-w-0 h-full relative overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(14,165,233,0.14),rgba(3,6,12,1)_68%)]">
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          title="Drag to orbit, scroll to zoom the atomic nanomotor"
        />

        {/* Top-Left Machine Title & Engine Budget Badge */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none bg-[#050b18]/85 backdrop-blur-xl border border-cyan-500/25 rounded-2xl px-3.5 py-2 shadow-xl">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-black uppercase tracking-widest text-teal-300">
              BIO-KINEMATICS ENGINE
            </span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[8.5px] font-mono font-bold text-cyan-200 tabular-telemetry">
              {stats.atomCount.toLocaleString()} Atoms • {stats.drawCalls} Draw Calls
            </span>
          </div>
          <h2 className="text-sm font-black text-white mt-0.5">{activeMachine.name}</h2>
          <p className="text-[9.5px] font-mono text-slate-400">{activeMachine.subtitle}</p>
        </div>

        {/* Top-Right Camera Presets & Style / Cutaway / Audio Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-wrap justify-end items-center gap-1.5 max-w-[55%]">
          <div className="flex items-center gap-0.5 bg-[#050b18]/88 backdrop-blur-xl border border-white/10 rounded-xl p-0.5 font-mono text-[9.5px]">
            {activeMachine.cameraPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  activePresetId === preset.id
                    ? 'bg-cyan-500/25 border border-cyan-400/50 text-cyan-100'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setStyleMode((m) => (m === 0 ? 1 : 0))}
            className={`px-2.5 py-1.5 rounded-xl border font-mono text-[9.5px] font-bold uppercase cursor-pointer transition-colors ${
              styleMode === 0
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
            }`}
          >
            {styleMode === 0 ? '🔬 Cryo-EM' : '🎨 Goodsell'}
          </button>

          <button
            type="button"
            aria-pressed={cutaway}
            onClick={() => setCutaway((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border font-mono text-[9.5px] font-bold uppercase cursor-pointer transition-colors ${
              cutaway
                ? 'bg-rose-500/25 border-rose-400/60 text-rose-100'
                : 'bg-[#050b18]/88 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            ✂️ Cutaway
          </button>

          <button
            type="button"
            aria-pressed={ratchetAudio}
            aria-label="Toggle Ratchet Audio"
            onClick={() => setRatchetAudio((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border font-mono text-[9.5px] font-bold uppercase cursor-pointer transition-colors ${
              ratchetAudio
                ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200'
                : 'bg-[#050b18]/88 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {ratchetAudio ? '🔊 Audio ON' : '🔇 Audio'}
          </button>
        </div>

        {/* Bottom Scrubber & Playback Timeline Bar */}
        <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-[#050b18]/90 backdrop-blur-xl border border-cyan-500/25 shadow-2xl font-mono text-[10px]">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setManualPhase(null);
                setPaused((p) => !p);
              }}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 font-bold cursor-pointer"
            >
              {paused || manualPhase !== null ? '▶ Play' : '⏸ Pause'}
            </button>
            <div className="flex items-center gap-0.5 bg-[#080f1d] border border-white/10 rounded-lg p-0.5">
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

          <div className="flex-1 flex items-center gap-2.5 min-w-[180px]">
            <span className="text-slate-400 shrink-0 uppercase text-[9px] font-bold">
              Rotor Phase
            </span>
            <input
              type="range"
              aria-label="Rotor Phase Scrubber"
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
            <span className="text-cyan-300 font-bold tabular-telemetry w-10 text-right">
              {manualPhase !== null ? Math.round(manualPhase * 360) : telemetry.rotorAngleDeg}°
            </span>
          </div>

          {manualPhase !== null && (
            <button
              type="button"
              onClick={() => {
                setManualPhase(null);
                setPaused(false);
              }}
              className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold cursor-pointer shrink-0"
            >
              Resume Live
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Right Physics & Boyer Cycle Dock */}
      <div className="relative h-full flex items-center shrink-0 z-20">
        <button
          type="button"
          aria-label="Toggle Molecular Controls"
          aria-expanded={showInspector}
          onClick={() => setShowInspector((v) => !v)}
          className="absolute -left-6 top-1/2 -translate-y-1/2 z-30 bg-[#0c1424]/95 hover:bg-[#13203a] border border-cyan-500/35 border-r-0 text-cyan-300 px-1 py-2.5 rounded-l-lg cursor-pointer font-mono text-[10px] font-black"
        >
          {showInspector ? '▶' : '◀'}
        </button>

        {showInspector && (
          <aside
            aria-label="Molecular Physics Controls"
            className="w-72 h-full bg-[#060c18]/96 border-l border-cyan-500/20 p-3.5 flex flex-col gap-3 overflow-y-auto custom-scrollbar font-mono"
          >
            {/* Machine Selector Slot */}
            <div className="space-y-1.5">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Hero Machines
              </div>
              <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/55 text-xs font-bold text-cyan-100">
                ⚡ F₀F₁ ATP Synthase
              </div>
              <div className="p-2 rounded-xl bg-[#090f1d]/70 border border-white/[0.06] text-[10px] text-slate-500 flex items-center justify-between">
                <span>🧬 DNA Replication Fork</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[8px] uppercase">
                  Next
                </span>
              </div>
            </div>

            {/* Live Mechano-Chemical Telemetry */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-[#080f1d] border border-white/[0.08]">
                <div className="text-[8.5px] text-slate-400 uppercase">Rotor Speed</div>
                <div className="text-lg font-black text-cyan-300 tabular-telemetry leading-tight">
                  {telemetry.rpm.toLocaleString()}
                </div>
                <div className="text-[8.5px] text-slate-500">RPM</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#080f1d] border border-white/[0.08]">
                <div className="text-[8.5px] text-slate-400 uppercase">Synthesis</div>
                <div className="text-lg font-black text-emerald-300 tabular-telemetry leading-tight">
                  {telemetry.fluxPerSec}
                </div>
                <div className="text-[8.5px] text-slate-500">{telemetry.fluxLabel}</div>
              </div>
            </div>

            {/* Live Driving Parameter Dials */}
            <div className="p-3 rounded-xl bg-[#080f1d] border border-white/[0.08] space-y-3">
              <div className="text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                Live Bio-Physics Drivers
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-300">Proton Gradient (ΔpH)</span>
                  <span className={deltaPh <= 0.15 ? 'text-rose-400 font-bold' : 'text-cyan-300 font-bold'}>
                    {deltaPh.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Proton Gradient"
                  min="0"
                  max="2.8"
                  step="0.1"
                  value={deltaPh}
                  onChange={(e) => setDeltaPh(Number(e.target.value))}
                  className="w-full h-1.5 accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="text-[8.5px] text-slate-500">
                  {deltaPh <= 0.15 ? '⚠ Below PMF stall threshold' : 'Streams H⁺ through a-channel → c₁₀-ring'}
                </div>
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-300">Thermal Agitation (T)</span>
                  <span className="text-amber-300 font-bold">{tempK} K</span>
                </div>
                <input
                  type="range"
                  aria-label="Thermal Agitation"
                  min="280"
                  max="325"
                  step="1"
                  value={tempK}
                  onChange={(e) => setTempK(Number(e.target.value))}
                  className="w-full h-1.5 accent-amber-400 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="text-[8.5px] text-slate-500">
                  Scales Brownian atomic jitter in vertex shader
                </div>
              </label>
            </div>

            {/* Boyer Binding-Change Status Cards */}
            <div className="space-y-1.5">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Boyer 3-Site Catalytic Cycle
              </div>
              {telemetry.states.map((s) => (
                <div
                  key={s.id}
                  className="px-2.5 py-2 rounded-xl bg-[#080f1d] border border-white/[0.08] flex items-center justify-between gap-2 text-[10px]"
                >
                  <span className="font-black text-white">{s.label}</span>
                  <span className="font-bold truncate" style={{ color: s.accent }}>
                    {s.state}
                  </span>
                </div>
              ))}
            </div>

            {/* Visual Legend */}
            <div className="mt-auto pt-2 border-t border-white/[0.08] space-y-1 text-[9px] text-slate-400">
              <div className="text-slate-300 font-bold uppercase">Color Key</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <span><i className="inline-block w-2 h-2 rounded-full bg-[#22d3ee] mr-1" />H⁺ Proton</span>
                <span><i className="inline-block w-2 h-2 rounded-full bg-[#e879f9] mr-1" />γ-Axle</span>
                <span><i className="inline-block w-2 h-2 rounded-full bg-[#fde047] mr-1" />ATP Burst</span>
                <span><i className="inline-block w-2 h-2 rounded-full bg-[#f97316] mr-1" />Stator / a-Ch</span>
              </div>
              <p className="text-[8.5px] leading-relaxed pt-1">{activeMachine.description}</p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
