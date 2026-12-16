import React, { useRef, useState } from 'react';
import { Settings, Upload, Scale, Rocket, FlaskConical, Play, GraduationCap } from 'lucide-react';
import { useStore } from '../store.js';
import { useInventory } from '../store/inventory.js';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';
import { resolvePublicAssetUrl } from '../utils/glbAssetCache.js';

const SCIENTIFIC_ARC = [
  {
    step: '01',
    name: 'Cosmos',
    deck: 'universe',
    icon: '🌌',
    desc: 'Big Bang to Solar System across 13.8 Ga',
    accent: 'border-indigo-500/35 text-indigo-300',
  },
  {
    step: '02',
    name: 'Particle',
    deck: 'particle',
    icon: '⚛️',
    desc: 'Quarks, Nucleons & 16-Ch Nuclear Collider',
    accent: 'border-cyan-500/35 text-cyan-300',
  },
  {
    step: '03',
    name: 'Chemistry',
    deck: 'chemistry',
    icon: '⚗️',
    desc: '124 Balanced Reactions, 3D Glassware & FTIR',
    accent: 'border-emerald-500/35 text-emerald-300',
  },
  {
    step: '04',
    name: 'Biology',
    deck: 'biology',
    icon: '🧬',
    desc: '5-Stop Ribosome, Organelles, Cells & Organs',
    accent: 'border-teal-500/35 text-teal-300',
  },
  {
    step: '05',
    name: 'Anatomy',
    deck: 'anatomy',
    icon: '🦴',
    desc: '206 CT Bones, HuBMAP 3D Organs & Physiology',
    accent: 'border-amber-500/35 text-amber-300',
  },
  {
    step: '06',
    name: 'Planetary',
    deck: 'planetary',
    icon: '🌍',
    desc: 'Terraforming, Cladogram & Human Awakening',
    accent: 'border-sky-500/35 text-sky-300',
  },
];

export default function StartPage({ introVideoSrc = null } = {}) {
  const currentMode = useStore((s) => s.simulationMode);
  const setSimulationMode = useStore((s) => s.setSimulationMode);
  const setIntroComplete = useStore((s) => s.setIntroComplete);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const setIsSettingsModalOpen = useStore((s) => s.setIsSettingsModalOpen);
  const setIsCreditsModalOpen = useStore((s) => s.setIsCreditsModalOpen);

  const discoveredCount = useInventory((s) => s.discoveredItems?.length || 0);
  const assembledBonesCount = useAnatomyStore((s) => s.assembledBones?.length || 0);
  const hasSavedProgress = discoveredCount > 0 || assembledBonesCount > 0;

  const [selectedMode, setSelectedMode] = useState(currentMode || 'campaign');
  const [selectedDeck, setSelectedDeck] = useState('universe');
  const fileInputRef = useRef(null);

  const handleStartSimulation = () => {
    setSimulationMode(selectedMode);
    setCurrentView(selectedDeck);
    setIntroComplete(true);
    cosmicAudio.playSynthesisChord();
  };

  const handleResumeVoyage = () => {
    setIntroComplete(true);
    cosmicAudio.playChime(528, 0.22, 'sine');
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
      } catch (err) {
        useStore.getState().showMessage(`⚠️ Invalid Time Capsule file: ${err.message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="relative w-full h-screen bg-[#03060c] text-slate-100 overflow-x-hidden overflow-y-auto custom-scrollbar flex flex-col select-none">
      {/* Subtle Starfield & Technical Grid Backdrop (Zero WebGL VRAM) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 18%, rgba(34, 211, 238, 0.14), transparent 55%), radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 32px 32px',
        }}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.origin.json"
        onChange={handleImportSave}
        className="hidden"
      />

      {/* Top Utility Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="px-2.5 py-1 rounded-full bg-[#091224]/90 border border-cyan-500/30 text-[9.5px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-cyan-300 truncate">
          ORIGIN LAB // CARBON EDITION • 13.8 GA MULTISCALE ENGINE
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Open Universal Academy"
            onClick={() => setCurrentView('tutorials')}
            className="px-2.5 py-1.5 rounded-xl bg-[#091020] hover:bg-[#101c34] border border-white/10 text-slate-300 hover:text-white text-[10.5px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Academy</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-xl bg-[#091020] hover:bg-[#101c34] border border-white/10 text-slate-300 hover:text-white text-[10.5px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Load Save</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreditsModalOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#091020] hover:bg-[#101c34] border border-white/10 text-slate-300 hover:text-white text-[10.5px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Credits</span>
          </button>

          <button
            type="button"
            aria-label="Game Settings"
            title="Game Settings"
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-2 rounded-xl bg-[#091020] hover:bg-cyan-500/20 border border-cyan-500/35 text-cyan-200 hover:text-white cursor-pointer transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col items-center justify-center gap-6">
        {/* Hero Emblem + Title */}
        <div className="flex flex-col items-center text-center max-w-3xl gap-3">
          {/* Quantum-to-Cosmos SVG Astrolabe Emblem */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="w-full h-full drop-shadow-[0_0_24px_rgba(34,211,238,0.3)]"
              aria-hidden="true"
            >
              {/* Outer Cosmic Astrolabe Ring */}
              <circle
                cx="90"
                cy="90"
                r="80"
                fill="none"
                stroke="#0ea5e9"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              {/* 3 Tilted Bohr-Quark Orbital Ellipses */}
              <g stroke="#22d3ee" strokeOpacity="0.5" fill="none" strokeWidth="1.25">
                <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(-24 90 90)" />
                <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(36 90 90)" />
                <ellipse cx="90" cy="90" rx="68" ry="26" transform="rotate(96 90 90)" />
              </g>
              {/* Orbiting Electron Nodes */}
              <circle cx="152" cy="63" r="4" fill="#67e8f9" />
              <circle cx="38" cy="126" r="3.5" fill="#38bdf8" />
              <circle cx="96" cy="22" r="3.5" fill="#fbbf24" />
              {/* Gluon Flux Triangle */}
              <polygon
                points="90,68 71,102 109,102"
                fill="rgba(34,211,238,0.08)"
                stroke="#38bdf8"
                strokeOpacity="0.7"
                strokeWidth="1.5"
              />
              {/* Valence Quark Triad (u · u · d) */}
              <circle cx="90" cy="68" r="9" fill="#f43f5e" />
              <text x="90" y="71.5" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace" fontWeight="bold">u</text>
              <circle cx="71" cy="102" r="9" fill="#f59e0b" />
              <text x="71" y="105.5" textAnchor="middle" fill="#03060c" fontSize="9" fontFamily="monospace" fontWeight="bold">u</text>
              <circle cx="109" cy="102" r="9" fill="#3b82f6" />
              <text x="109" y="105.5" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="monospace" fontWeight="bold">d</text>
            </svg>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-[0.18em] uppercase text-white">
            ORIGIN LAB
          </h1>

          <p className="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed max-w-2xl">
            From Elementary Quarks &amp; Electrons to a Living 206-Bone Human — build reality from
            first principles across 6 coupled physical laboratories.
          </p>

          {/* Subtle NIST Spectral Accent Bar */}
          <div className="w-56 h-1 rounded-full overflow-hidden flex opacity-80">
            <div className="flex-1 bg-indigo-500" />
            <div className="flex-1 bg-cyan-400" />
            <div className="flex-1 bg-emerald-400" />
            <div className="flex-1 bg-amber-400" />
            <div className="flex-1 bg-rose-500" />
          </div>
        </div>

        {/* Phase 23 Dormant 16:9 Intro Briefing Video Hook (zero clutter when unset) */}
        <div
          data-briefing-slot="intro-cinematic"
          data-aspect="16:9"
          className={
            introVideoSrc
              ? 'w-full max-w-3xl aspect-video rounded-2xl overflow-hidden border border-cyan-500/30 bg-black shadow-2xl'
              : 'hidden'
          }
        >
          {introVideoSrc && (
            <video
              src={resolvePublicAssetUrl(introVideoSrc)}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* 6-Stage Scientific Arc Cards */}
        <section
          aria-label="Six-Stage Scientific Journey"
          className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {SCIENTIFIC_ARC.map((stage) => {
            const isChosenStart = selectedDeck === stage.deck;
            return (
              <button
                key={stage.deck}
                type="button"
                onClick={() => setSelectedDeck(stage.deck)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                  isChosenStart
                    ? 'bg-[#0c1a30] border-cyan-400/75 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                    : 'bg-[#080f1d]/90 border-white/[0.07] hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg leading-none">{stage.icon}</span>
                  <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded border bg-black/30 ${stage.accent}`}>
                    {stage.step}
                  </span>
                </div>
                <div className="text-xs font-mono font-black uppercase tracking-wider text-white">
                  {stage.name}
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">{stage.desc}</p>
              </button>
            );
          })}
        </section>

        {/* Mode Selection & Primary Launch CTA */}
        <div className="w-full max-w-3xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedMode('campaign')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                selectedMode === 'campaign'
                  ? 'bg-amber-500/12 border-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.15)]'
                  : 'bg-[#080f1d]/90 border-white/10 hover:border-amber-400/40'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Rocket className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-mono font-black uppercase tracking-wider text-amber-200">
                  Campaign Voyage
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  Start from Quarks &amp; Electrons, unlock matter across all labs, and awaken a living human.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMode('science_sandbox')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                selectedMode === 'science_sandbox'
                  ? 'bg-cyan-500/12 border-cyan-400/70 shadow-[0_0_24px_rgba(34,211,238,0.15)]'
                  : 'bg-[#080f1d]/90 border-white/10 hover:border-cyan-400/40'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
                <FlaskConical className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-mono font-black uppercase tracking-wider text-cyan-200">
                  Science Sandbox
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  All 6 laboratories, 118 elements, 124 balanced reactions &amp; 3D organs unlocked immediately.
                </p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              aria-label="Start Simulation"
              onClick={handleStartSimulation}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-mono font-black text-sm uppercase tracking-[0.18em] shadow-[0_0_32px_rgba(34,211,238,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-2.5"
            >
              <span>🚀</span>
              <span>Start Simulation</span>
            </button>

            {hasSavedProgress && (
              <button
                type="button"
                onClick={handleResumeVoyage}
                className="px-5 py-3.5 rounded-2xl bg-[#0b162a] hover:bg-[#112240] border border-emerald-400/50 text-emerald-200 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center gap-2 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume Voyage ({discoveredCount} Unlocked)</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
