import React, { useEffect, useRef, useState } from 'react';
import {
  Settings,
  X,
  Volume2,
  VolumeX,
  Download,
  Upload,
  RotateCcw,
  Scale,
  Home,
  Sparkles,
  Sliders,
  Monitor,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../store.js';
import { useInventory } from '../store/inventory.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { useParticleStore } from '../particle-lab/store.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';
import { resetAllOriginStores } from '../utils/storeReset.js';

const QUALITY_PRESETS = [
  { id: 'high', label: 'Ultra HD (100%)', lod: 1.0 },
  { id: 'medium', label: 'Balanced (65%)', lod: 0.65 },
  { id: 'low', label: 'Eco Laptop (35%)', lod: 0.35 },
];

const LEDGER_LAWS = [
  { id: 'standard', label: '⚖️ Standard', desc: 'Blueprint crafting + stoichiometric reactors' },
  { id: 'strict', label: '🔬 Strict Conservation', desc: 'Every lab depletes finite ledger stock' },
  { id: 'blueprint', label: '🔓 Pure Blueprint', desc: 'Discovered matter is infinitely reusable' },
];

export default function GameSettingsModal() {
  const isOpen = useStore((s) => s.isSettingsModalOpen);
  const setIsSettingsModalOpen = useStore((s) => s.setIsSettingsModalOpen);
  const simulationMode = useStore((s) => s.simulationMode);
  const setSimulationMode = useStore((s) => s.setSimulationMode);
  const globalSettings = useStore((s) => s.globalSettings);
  const setGlobalSettings = useStore((s) => s.setGlobalSettings);
  const setIntroComplete = useStore((s) => s.setIntroComplete);
  const setIsCreditsModalOpen = useStore((s) => s.setIsCreditsModalOpen);

  const ledgerMode = useInventory((s) => s.ledgerMode || 'standard');
  const setLedgerMode = useInventory((s) => s.setLedgerMode);

  const autoHarvestEnabled = useCosmicClockStore((s) => s.autoHarvestEnabled);
  const setAutoHarvestEnabled = useCosmicClockStore((s) => s.setAutoHarvestEnabled);

  const uiScale = useParticleStore((s) => s.uiScale ?? 1);
  const setUiScale = useParticleStore((s) => s.setUiScale);

  const use3DGlassware = useChemistryStore((s) => s.use3DGlassware);
  const toggle3DGlassware = useChemistryStore((s) => s.toggle3DGlassware);

  const [isMuted, setIsMuted] = useState(() => cosmicAudio.isMuted);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsSettingsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setIsSettingsModalOpen]);

  if (!isOpen) return null;

  const masterVolume = globalSettings?.masterVolume ?? 0.5;
  const graphicsQuality = globalSettings?.graphicsQuality || 'high';
  const reducedMotion = Boolean(globalSettings?.reducedMotion);

  const handleClose = () => setIsSettingsModalOpen(false);

  const handleQualityChange = (preset) => {
    setGlobalSettings({ graphicsQuality: preset.id });
    try {
      useAnatomyStore.getState().setMeshLodRatio?.(preset.lod);
    } catch {
      // Ignore if store method unavailable
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setGlobalSettings({ masterVolume: val });
    cosmicAudio.setMasterVolume(val);
    if (val > 0 && isMuted) {
      cosmicAudio.setMuted(false);
      setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = cosmicAudio.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) cosmicAudio.playChime(660, 0.18, 'sine');
  };

  const handleExportSave = async () => {
    const { downloadTimeCapsuleFile } = await import('../utils/timeCapsule.js');
    downloadTimeCapsuleFile();
    cosmicAudio.playChime(784, 0.2, 'triangle');
    useStore.getState().showMessage('💾 Time Capsule (.origin.json) exported!');
  };

  const handleImportSave = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const { restoreTimeCapsuleSnapshot } = await import('../utils/timeCapsule.js');
        restoreTimeCapsuleSnapshot(String(ev.target?.result || ''));
        cosmicAudio.playSynthesisChord();
        useStore.getState().showMessage('📂 Time Capsule restored across all 6 laboratories!');
        handleClose();
      } catch (err) {
        useStore.getState().showMessage(`⚠️ Invalid Time Capsule file: ${err.message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleFactoryReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllOriginStores();
    setConfirmReset(false);
    setIsSettingsModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-label="Game Settings"
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#060b16]/95 border border-cyan-500/35 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#081022] border-b border-cyan-500/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-mono font-black uppercase tracking-widest text-white">
                Game Settings &amp; Simulation Rules
              </h2>
              <p className="text-[10px] font-mono text-slate-400">
                Origin Lab // Carbon Edition — Live controls synced across all 6 decks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Settings"
            className="w-8 h-8 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Sections */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
          {/* 1. Simulation & Economy Rules */}
          <section className="rounded-2xl bg-[#0a1222] border border-white/[0.07] p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-cyan-300">
              <Sliders className="w-3.5 h-3.5" />
              <span>Simulation &amp; Economy Rules</span>
            </div>

            {/* Simulation Mode */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-slate-300 font-bold">Simulation Mode</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSimulationMode('campaign')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    simulationMode === 'campaign'
                      ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                      : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-mono font-bold">🚀 Campaign Voyage</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Quarks → Human Birth progression</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSimulationMode('science_sandbox')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    simulationMode === 'science_sandbox'
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-cyan-100'
                      : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-mono font-bold">🧪 Science Sandbox</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">All 6 labs, 118 elements &amp; 124 reactions unlocked</div>
                </button>
              </div>
            </div>

            {/* Universal Ledger Law */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-slate-300 font-bold">Universal Ledger Law</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {LEDGER_LAWS.map((law) => (
                  <button
                    key={law.id}
                    type="button"
                    onClick={() => setLedgerMode(law.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      ledgerMode === law.id
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                        : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-[11px] font-mono font-bold">{law.label}</div>
                    <div className="text-[9.5px] text-slate-400 mt-0.5 leading-snug">{law.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bussard Passive Element Trickle */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div>
                <div className="text-xs font-mono font-bold text-slate-200">
                  Bussard Passive Element Trickle
                </div>
                <div className="text-[10px] text-slate-400">
                  Harvest stellar H/He/C/O over cosmic time, or disable for pure quark crafting
                </div>
              </div>
              <button
                type="button"
                aria-label="Toggle Bussard Passive Element Trickle"
                onClick={() => setAutoHarvestEnabled(!autoHarvestEnabled)}
                className={`px-3 py-1.5 rounded-xl border font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0 transition-colors ${
                  autoHarvestEnabled
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {autoHarvestEnabled ? 'ON' : 'OFF (Pure Quark)'}
              </button>
            </div>
          </section>

          {/* 2. 3D Graphics & Lab Ergonomics */}
          <section className="rounded-2xl bg-[#0a1222] border border-white/[0.07] p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-emerald-300">
              <Monitor className="w-3.5 h-3.5" />
              <span>3D Graphics &amp; Lab Ergonomics</span>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-slate-300 font-bold">3D Mesh &amp; Shader Quality</span>
              <div className="grid grid-cols-3 gap-2">
                {QUALITY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleQualityChange(preset)}
                    className={`py-2 px-2.5 rounded-xl border font-mono text-[10.5px] font-bold transition-all cursor-pointer ${
                      graphicsQuality === preset.id
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold text-slate-200">
                  Chemistry 3D Borosilicate Glassware
                </div>
                <div className="text-[10px] text-slate-400">
                  Switch between raw Three.js 3D vessels and instant 2D SVG schematics
                </div>
              </div>
              <button
                type="button"
                onClick={toggle3DGlassware}
                className={`px-3 py-1.5 rounded-xl border font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0 ${
                  use3DGlassware
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                {use3DGlassware ? '🧊 3D WebGL' : '📐 2D Fast SVG'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">Particle &amp; Atom Scale</span>
                <span className="text-cyan-300 font-bold">{Math.round(uiScale * 100)}%</span>
              </div>
              <input
                type="range"
                aria-label="Particle Scale"
                min="0.6"
                max="1.4"
                step="0.05"
                value={uiScale}
                onChange={(e) => setUiScale(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold text-slate-200">
                  Reduced Motion / Calm UI
                </div>
                <div className="text-[10px] text-slate-400">
                  Tones down HUD pulses and ambient animations for sensory comfort
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGlobalSettings({ reducedMotion: !reducedMotion })}
                className={`px-3 py-1.5 rounded-xl border font-mono text-[10px] font-bold uppercase cursor-pointer shrink-0 ${
                  reducedMotion
                    ? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {reducedMotion ? 'Calm ON' : 'Standard'}
              </button>
            </div>
          </section>

          {/* 3. Acoustic Synthesizer */}
          <section className="rounded-2xl bg-[#0a1222] border border-white/[0.07] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-amber-300">
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>Acoustic Synthesizer</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => cosmicAudio.playChime(660, 0.22, 'triangle')}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[10px] font-mono font-bold cursor-pointer"
                >
                  🔔 Test Chime
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold uppercase cursor-pointer ${
                    isMuted
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                      : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  {isMuted ? 'Muted' : 'Active'}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">Master Volume</span>
                <span className="text-amber-300 font-bold">{Math.round(masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                aria-label="Master Volume"
                min="0"
                max="1"
                step="0.05"
                value={masterVolume}
                onChange={handleVolumeChange}
                className="w-full h-1.5 bg-slate-800 rounded-lg accent-amber-400 cursor-pointer"
              />
            </div>
          </section>

          {/* 4. Time Capsule & System */}
          <section className="rounded-2xl bg-[#0a1222] border border-white/[0.07] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Time Capsule &amp; System</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.origin.json"
              onChange={handleImportSave}
              className="hidden"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={handleExportSave}
                className="py-2 px-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/35 text-cyan-200 text-[10.5px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Save</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-2 px-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-emerald-200 text-[10.5px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import Save</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIntroComplete(false);
                  setIsSettingsModalOpen(false);
                }}
                className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-[10.5px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-cyan-300" />
                <span>Start Page</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsModalOpen(false);
                  setIsCreditsModalOpen(true);
                }}
                className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-[10.5px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-amber-300" />
                <span>Credits</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10.5px] font-mono text-rose-300/80">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Collapse Universe wipes all local lab saves back to singularity.</span>
              </div>
              <div className="flex items-center gap-1.5">
                {confirmReset && (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-[10px] font-mono font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFactoryReset}
                  className={`px-3 py-1.5 rounded-xl border text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                    confirmReset
                      ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                      : 'bg-rose-950/60 hover:bg-rose-900/70 border-rose-500/40 text-rose-200'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{confirmReset ? 'Confirm Reset' : 'Collapse Universe'}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
