import React from 'react';
import { useStore } from '../../store';
import { usePlanetaryStore } from '../../store/planetaryStore';
import OriginCraftIcon from '../ui/OriginCraftIcon';

export const StatBox = ({ label, value, sub }) => (
  <div className="bg-[#090f1d] border border-cyan-500/25 px-3.5 py-2 rounded-2xl text-center min-w-[110px] shadow-inner">
    <div className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">{label}</div>
    <div className="font-mono font-black text-sm lg:text-base text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">{value}</div>
    {sub && <div className="text-[8px] font-mono text-slate-500 truncate max-w-[100px]">{sub}</div>}
  </div>
);

export const TerraformControl = ({ title, desc, action, actionLabel, icon }) => (
  <div className="p-3 rounded-2xl border border-cyan-500/20 bg-[#090f1d]/80 flex items-center justify-between gap-3 shadow-md">
    <div className="flex items-center gap-2.5">
      <span className="text-xl p-1.5 rounded-xl bg-[#060a14] border border-cyan-500/20">{icon}</span>
      <div>
        <div className="font-black text-xs text-slate-200 tracking-wide">{title}</div>
        <div className="text-[9px] text-slate-400 font-mono mt-0.5">{desc}</div>
      </div>
    </div>
    <button
      onClick={action}
      className="py-1.5 px-3 bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/30 rounded-xl text-[10px] font-mono font-bold text-cyan-300 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
    >
      {actionLabel}
    </button>
  </div>
);

export const TerraformDualControl = ({ title, desc, actionPlus, actionMinus, icon }) => (
  <div className="p-3 rounded-2xl border border-cyan-500/20 bg-[#090f1d]/80 flex flex-col gap-2 shadow-md">
    <div className="flex items-center gap-2.5">
      <span className="text-xl p-1.5 rounded-xl bg-[#060a14] border border-cyan-500/20">{icon}</span>
      <div>
        <div className="font-black text-xs text-slate-200 tracking-wide">{title}</div>
        <div className="text-[9px] text-slate-400 font-mono mt-0.5">{desc}</div>
      </div>
    </div>
    <div className="flex gap-2">
      <button
        onClick={actionPlus}
        className="flex-1 py-1 px-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/30 rounded-xl text-[10px] font-mono font-bold text-rose-300 transition-all active:scale-95 cursor-pointer"
      >
        +5K Heat
      </button>
      <button
        onClick={actionMinus}
        className="flex-1 py-1 px-2 bg-sky-950/80 hover:bg-sky-900 border border-sky-500/30 rounded-xl text-[10px] font-mono font-bold text-sky-300 transition-all active:scale-95 cursor-pointer"
      >
        -5K Cool
      </button>
    </div>
  </div>
);

export const CatastropheButton = ({ title, desc, icon, cooldown, onClick, variant = 'amber' }) => {
  const isCooldown = cooldown > 0;
  let colorClasses = 'border-amber-500/30 bg-amber-950/20 hover:border-amber-500/60 text-amber-300';
  if (variant === 'red') colorClasses = 'border-rose-500/30 bg-rose-950/20 hover:border-rose-500/60 text-rose-300';
  if (variant === 'yellow') colorClasses = 'border-yellow-500/30 bg-yellow-950/20 hover:border-yellow-500/60 text-yellow-300';
  if (variant === 'blue') colorClasses = 'border-sky-500/30 bg-sky-950/20 hover:border-sky-500/60 text-sky-300';
  if (variant === 'cyan') colorClasses = 'border-cyan-500/30 bg-cyan-950/20 hover:border-cyan-500/60 text-cyan-300';

  return (
    <button
      disabled={isCooldown}
      onClick={onClick}
      className={`w-full p-2.5 rounded-2xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${colorClasses}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="text-xl">{icon}</span>
        <div>
          <div className="font-bold text-xs">{title}</div>
          <div className="text-[9px] text-slate-400 font-mono mt-0.5">{desc}</div>
        </div>
      </div>
      {isCooldown && (
        <span className="text-[10px] font-mono font-bold text-slate-400 px-2 py-1 rounded bg-[#060a14] border border-slate-700 whitespace-nowrap">
          {cooldown.toFixed(0)}s
        </span>
      )}
    </button>
  );
};

export const GasBar = ({ label, percent, color }) => (
  <div className="mb-2">
    <div className="flex justify-between text-[9px] font-mono text-slate-400 mb-0.5">
      <span>{label}</span>
      <span className="text-cyan-300 font-bold">{percent.toFixed(2)}%</span>
    </div>
    <div className="w-full h-1.5 bg-[#070b14] border border-cyan-500/20 rounded-full overflow-hidden p-0.5">
      <div className={`h-full transition-all duration-500 rounded-full ${color}`} style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  </div>
);

export const TabButton = ({ active, onClick, label, icon }) => (
  <button
    onClick={onClick}
    className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
      active
        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm'
        : 'text-slate-400 hover:text-slate-200'
    }`}
  >
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

export const NeuralStageCard = ({ stage, desc, achieved, icon }) => (
  <div className={`p-2.5 rounded-xl border flex items-center gap-3 transition-colors ${
    achieved
      ? 'bg-cyan-500/12 border-cyan-400/40'
      : 'bg-[#040811]/60 border-white/[0.08] opacity-50'
  }`}>
    <span className="text-lg p-1.5 rounded-lg bg-[#080f1d] border border-white/[0.08]">{icon}</span>
    <div className="flex-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-slate-200">{stage}</span>
        {achieved && <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase">Online</span>}
      </div>
      <div className="text-[9px] font-mono text-slate-400 mt-0.5">{desc}</div>
    </div>
  </div>
);

export const PlanetaryRightColumn = ({
  TABS,
  activeTab,
  setActiveTab,
  cladogram,
  selectedClade,
  setSelectedClade,
  ecoMetrics,
  species,
  compiledGenome,
  timeWarp = 1,
  setTimeWarp,
  className = 'lg:col-span-3',
}) => {
  const nicheDominance = usePlanetaryStore((s) => s.nicheDominance) || {
    dominantBranch: 'microbial',
    sauropsidaShare: 0,
    synapsidaShare: 0,
    kpgBottleneckCleared: false,
    silicateWeatheringFlux: 0,
    iceAlbedoFraction: 0.12,
  };

  return (
  <div className={`${className} min-h-0 bg-[#0c1220]/90 backdrop-blur-2xl border border-cyan-500/20 rounded-2xl p-3.5 flex flex-col gap-3 shadow-2xl overflow-hidden`}>
    {/* Active Compiled Genome Extinction Resilience Banner */}
    {compiledGenome && (
      <div className="px-3 py-2 rounded-2xl bg-emerald-950/35 border border-emerald-400/35 flex items-center justify-between gap-2 text-[10px] font-mono">
        <div className="min-w-0">
          <div className="text-emerald-300 font-bold uppercase truncate">
            🧬 Seeded Genome: {compiledGenome.morphotypeClass || 'Compiled Lineage'}
          </div>
          <div className="text-[9px] text-slate-400 truncate">
            Extinction Resilience Active • Integrity {compiledGenome.integrityScore ?? 75}%
          </div>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold shrink-0">
          SHIELDED
        </span>
      </div>
    )}

    {/* Navigation Tab Bar */}
    <div className="flex bg-[#070b14] p-1 rounded-2xl border border-cyan-500/20 gap-1">
      <TabButton active={activeTab === TABS.CLADOGRAM} onClick={() => setActiveTab(TABS.CLADOGRAM)} label="Cladogram" icon="🌿" />
      <TabButton active={activeTab === TABS.NEURAL} onClick={() => setActiveTab(TABS.NEURAL)} label="Cephalization" icon="🧠" />
      <TabButton active={activeTab === TABS.SPECIES} onClick={() => setActiveTab(TABS.SPECIES)} label="Species" icon="🧬" />
      <TabButton active={activeTab === TABS.FOSSIL} onClick={() => setActiveTab(TABS.FOSSIL)} label="Fossils" icon="📜" />
    </div>

    {/* TAB 1: Cladogram */}
    {activeTab === TABS.CLADOGRAM && (
      <div className="flex-1 flex flex-col min-h-0">
        {/* Branching Ecological Niches & Geochemical Thermostat Telemetry */}
        <div className="mb-3 p-2.5 rounded-2xl bg-[#070b14] border border-cyan-500/20 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-[9px] font-mono gap-2">
            <span className="text-cyan-300 font-bold uppercase tracking-wider truncate">
              🌿 Niche & Thermostat
            </span>
            {typeof setTimeWarp === 'function' && (
              <div className="flex items-center gap-0.5 bg-[#040812] border border-white/10 rounded-lg p-0.5 shrink-0">
                {[1, 10, 25].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setTimeWarp(spd)}
                    className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold transition-all cursor-pointer ${
                      timeWarp === spd
                        ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-[8.5px] font-mono text-slate-400">
            Albedo: <strong className={nicheDominance.iceAlbedoFraction >= 0.55 ? 'text-sky-300' : 'text-emerald-300'}>
              {Math.round((nicheDominance.iceAlbedoFraction ?? 0.12) * 100)}%
            </strong>
            {' · '}Weathering: <strong className="text-cyan-300">{(nicheDominance.silicateWeatheringFlux || 0).toFixed(4)}</strong>
          </div>
          {nicheDominance.iceAlbedoFraction >= 0.55 && (
            <div className="text-[8.5px] font-mono text-sky-200 bg-sky-950/60 border border-sky-400/40 rounded-lg px-2 py-1">
              ❄️ Snowball Earth Ice-Albedo Lock active — outgas volcanic CO₂ ≥ 0.8% to thaw.
            </div>
          )}
          {nicheDominance.sauropsidaShare > 0 || nicheDominance.synapsidaShare > 0 ? (
            <div className="space-y-1">
              <div className="flex justify-between text-[8.5px] font-mono">
                <span className="text-amber-300 font-bold">🦎 Sauropsida / Archosaurs {nicheDominance.sauropsidaShare}%</span>
                <span className="text-emerald-300 font-bold">🦊 Synapsida / Mammalia {nicheDominance.synapsidaShare}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden flex bg-slate-900">
                <div className="bg-amber-400 transition-all duration-500" style={{ width: `${nicheDominance.sauropsidaShare}%` }} />
                <div className="bg-emerald-400 transition-all duration-500" style={{ width: `${nicheDominance.synapsidaShare}%` }} />
              </div>
              {nicheDominance.dominantBranch === 'sauropsida' && (
                <div className="text-[8px] font-mono text-amber-200/80">
                  Mesozoic canopy suppressed — trigger Chicxulub Strike to release Cenozoic Mammalian radiation (1.75×).
                </div>
              )}
            </div>
          ) : (
            nicheDominance.iceAlbedoFraction < 0.55 && (
              <div className="text-[8.5px] font-mono text-slate-400">
                Walker Carbonate-Silicate Thermostat stabilizing liquid oceans.
              </div>
            )
          )}
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-cyan-500/20 mb-3">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Taxonomic Tree of Life</span>
          <span className="text-[10px] text-cyan-400 font-mono">
            {cladogram.filter(c => c.unlocked).length} / {cladogram.length} Radiated
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
          {cladogram.map((clade, idx) => {
            const isSelected = selectedClade?.id === clade.id;
            return (
              <div
                key={clade.id}
                onClick={() => clade.unlocked && setSelectedClade(clade)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-cyan-950/80 border-cyan-400/60 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : clade.unlocked
                    ? 'bg-[#090f1d]/80 border-cyan-500/20 hover:border-cyan-500/40 hover:bg-[#0c162a]'
                    : 'bg-[#060a14]/50 border-slate-800/60 opacity-40 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 shrink-0 flex items-center justify-center rounded-lg bg-black/40 border border-white/10">
                        <OriginCraftIcon id={clade.id} color="#38bdf8" alt={clade.commonName} className="w-5 h-5">
                          <span className="text-[10px] font-mono font-bold text-slate-400">#{idx + 1}</span>
                        </OriginCraftIcon>
                      </div>
                      <span className="font-black text-xs text-slate-200 tracking-wide">{clade.commonName}</span>
                      {clade.unlocked && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                          {clade.era}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-cyan-400/80 italic mt-0.5">{clade.name}</div>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    EQ {clade.eq.toFixed(2)}
                  </span>
                </div>

                {clade.unlocked ? (
                  <div className="mt-2 text-[10px] text-slate-300 font-mono bg-[#060a14]/60 p-2 rounded-xl border border-cyan-500/10">
                    <div className="text-emerald-300 font-bold mb-0.5">Leap: {clade.innovation}</div>
                    <div className="text-slate-400 text-[9px] line-clamp-2">{clade.description}</div>
                  </div>
                ) : (
                  <div className="mt-1.5 text-[9px] font-mono text-slate-500 italic">
                    Locked: Awaiting ecological radiation criteria...
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {selectedClade && (
          <div className="mt-3 p-3.5 bg-gradient-to-br from-cyan-950/40 to-[#07131a] border border-cyan-400/30 rounded-2xl shadow-xl text-xs font-mono">
            <div className="flex justify-between items-center text-cyan-300 font-black border-b border-cyan-500/20 pb-1.5 mb-2">
              <span>{selectedClade.commonName} Dossier</span>
              <span className="text-[10px] text-slate-400">Cognitive: {selectedClade.cognitiveScore}%</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div><span className="text-slate-500">Niche:</span> {selectedClade.trophicRole}</div>
              <div><span className="text-slate-500">Innovation:</span> <strong className="text-emerald-300">{selectedClade.innovation}</strong></div>
              <div className="text-[10px] text-slate-400 mt-1 leading-relaxed">{selectedClade.description}</div>
              {selectedClade.id === 'hominini' && (
                <button
                  onClick={() => useStore.getState().setCurrentView('anatomy')}
                  className="mt-3 w-full py-2.5 px-3 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white font-black rounded-xl text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>🦴</span>
                  <span>Assemble Homo Sapiens Body (Anatomy Lab)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    )}

    {/* TAB 2: Cephalization & Cognitive Metrics */}
    {activeTab === TABS.NEURAL && (
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar">
        <div className="p-4 bg-gradient-to-br from-indigo-950/40 to-[#090f1d] border border-indigo-500/30 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-black text-indigo-300 uppercase tracking-wider">Encephalization Quotient (EQ)</span>
            <span className="text-base font-black font-mono text-indigo-300">{ecoMetrics.cephalizationIndex.toFixed(2)}</span>
          </div>
          <div className="w-full h-3 bg-[#070b14] rounded-full border border-indigo-500/30 overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-300 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (ecoMetrics.cephalizationIndex / 7.5) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[8px] font-mono text-slate-500 mt-1">
            <span>Aneural (0.0)</span>
            <span>Chordate (0.5)</span>
            <span>Mammalian (2.0)</span>
            <span>Sapience (7.5)</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Cognitive Milestones</h3>
          <NeuralStageCard stage="Diffuse Nerve Net" desc="Radial nerve network for tactile sensing and contraction" achieved={ecoMetrics.cognitiveComplexity >= 10} icon="🕸️" />
          <NeuralStageCard stage="Cephalic Ganglia & Sensory Eyes" desc="Bilateral cluster of neural ganglia driven by compound optics" achieved={ecoMetrics.cognitiveComplexity >= 25} icon="👀" />
          <NeuralStageCard stage="Tripartite Vertebrate Brain" desc="Forebrain, midbrain, and hindbrain controlling coordination" achieved={ecoMetrics.cognitiveComplexity >= 40} icon="🐟" />
          <NeuralStageCard stage="Limbic Architecture & Endothermy" desc="Emotional memory, acoustic analysis, and parent-offspring bond" achieved={ecoMetrics.cognitiveComplexity >= 65} icon="🐭" />
          <NeuralStageCard stage="Neocortex & Spatial Mapping" desc="Folded cerebral cortex with prefrontal executive control" achieved={ecoMetrics.cognitiveComplexity >= 80} icon="🐒" />
          <NeuralStageCard stage="Planetary Sapience (Anthropocene)" desc="Symbolic language, abstract tool synthesis, cosmic inquiry" achieved={ecoMetrics.cognitiveComplexity >= 100} icon="✨" />
        </div>
      </div>
    )}

    {/* TAB 3: Living Radiated Species */}
    {activeTab === TABS.SPECIES && (
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
        {species.length > 0 ? (
          species.map((sp, i) => (
            <div key={i} className="p-3 bg-gradient-to-br from-emerald-950/40 to-[#0c1a1f] border border-emerald-500/30 rounded-2xl flex flex-col gap-1.5 shadow-md">
              <div className="flex justify-between items-center">
                <span className="font-black text-xs text-emerald-300 uppercase tracking-wider">{sp.name || 'Species'}</span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">
                  Pop: {(ecoMetrics.globalBiomass / species.length).toFixed(1)} Mt
                </span>
              </div>
              {sp.traits && (
                <div className="flex flex-wrap gap-1.5 text-[9px] font-mono text-emerald-400/80 uppercase">
                  {sp.traits.fitness && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold">
                      Fit: {sp.traits.fitness}%
                    </span>
                  )}
                  {sp.traits.phototroph && <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">Phototroph</span>}
                  {sp.traits.chemotroph && <span className="px-1.5 py-0.5 rounded bg-teal-500/10 border border-teal-500/30">Chemotroph</span>}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 italic text-center p-4">
            No life detected. Seed LUCA from Biology Lab.
          </div>
        )}
      </div>
    )}

    {/* TAB 4: Stratigraphic Fossil Record */}
    {activeTab === TABS.FOSSIL && (
      <div className="flex-1 overflow-y-auto space-y-2 text-xs font-mono pr-1 custom-scrollbar">
        {ecoMetrics.fossilRecord && ecoMetrics.fossilRecord.length > 0 ? (
          ecoMetrics.fossilRecord.slice().reverse().map((record, i) => (
            <div key={i} className="p-2.5 bg-[#090f1d] border border-cyan-500/20 rounded-xl flex flex-col gap-1">
              <div className="flex justify-between text-slate-400 text-[10px]">
                <span className="text-cyan-400 font-bold">{record.name}</span>
                <span>{new Date(record.timestamp).toLocaleTimeString()}</span>
              </div>
              <div className="text-[10px] text-slate-300 italic">{record.impact}</div>
            </div>
          ))
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 italic text-center p-4">
            Fossil record is empty. Awaiting geological stratigraphy...
          </div>
        )}
      </div>
    )}
  </div>
  );
};

export const PlanetaryTopBar = ({
  era,
  tempC = '15.0',
  ph = 7.2,
  ecoMetrics,
  atmosphere,
  activeTab,
  TABS,
  setActiveTab,
  isHomininiUnlocked,
  onOpenBirthModal,
  isLeftOpen = true,
  onToggleLeft,
  isRightOpen = true,
  onToggleRight,
}) => (
  <header
    aria-label="Planetary Telemetry Ribbon"
    className="z-10 shrink-0 flex flex-wrap justify-between items-center gap-2 bg-[#0c1220]/90 backdrop-blur-2xl border border-cyan-500/20 px-3 py-1.5 rounded-2xl shadow-xl"
  >
    <div className="flex items-center gap-2 shrink-0">
      {typeof onToggleLeft === 'function' && activeTab !== TABS.MORPHOGENESIS && (
        <button
          type="button"
          aria-label="Toggle Terraforming Drawer"
          aria-expanded={isLeftOpen}
          onClick={onToggleLeft}
          title={isLeftOpen ? 'Collapse Terraforming Controls' : 'Expand Terraforming Controls'}
          className={`px-2 py-1 rounded-lg border font-mono text-[10px] font-bold cursor-pointer transition-colors ${
            isLeftOpen
              ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-200'
              : 'bg-[#080f1d] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          {isLeftOpen ? '◀' : '▶'} Controls
        </button>
      )}
      <span className="text-base leading-none" aria-hidden="true">🌍</span>
      <span
        className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold tracking-wider uppercase border shrink-0 ${
          era === 'ANTHROPOCENE'
            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 animate-pulse'
            : era === 'PHANEROZOIC'
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            : era === 'PROTEROZOIC'
            ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
            : era === 'ARCHEAN'
            ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
            : 'bg-red-500/20 text-red-300 border-red-500/40'
        }`}
      >
        {era}
      </span>
    </div>

    {/* Deduplicated Tier-1 Planetary Telemetry Strip */}
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-mono tabular-telemetry text-slate-300">
      <span>🌡️ <strong className="text-white">{tempC}°C</strong></span>
      <span>O₂ <strong className="text-sky-300">{atmosphere.oxygen.toFixed(1)}%</strong></span>
      <span>CO₂ <strong className="text-rose-300">{atmosphere.co2.toFixed(2)}%</strong></span>
      <span>🌊 pH <strong className="text-cyan-200">{Number(ph).toFixed(2)}</strong></span>
      <span>🌿 <strong className="text-emerald-300">{ecoMetrics.globalBiomass.toFixed(1)} Mt</strong></span>
      <span>🧬 <strong className="text-white">{ecoMetrics.biodiversityIndex}</strong> Clades</span>
      <span>🧠 EQ <strong className="text-indigo-300">{ecoMetrics.cephalizationIndex.toFixed(2)}</strong> ({ecoMetrics.cognitiveComplexity}%)</span>
    </div>

    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setActiveTab(activeTab === TABS.MORPHOGENESIS ? TABS.CLADOGRAM : TABS.MORPHOGENESIS)}
        className={`px-2.5 py-1 rounded-xl border font-mono text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer active:scale-95 ${
          activeTab === TABS.MORPHOGENESIS
            ? 'bg-teal-500/25 border-teal-400 text-teal-200'
            : 'bg-[#090f1d] border-cyan-500/30 text-cyan-300 hover:bg-cyan-950/50'
        }`}
      >
        {activeTab === TABS.MORPHOGENESIS ? '← 🌐 Biosphere' : '🦎 Evo-Devo'}
      </button>
      {isHomininiUnlocked && (
        <button
          type="button"
          onClick={onOpenBirthModal}
          className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-400 text-slate-950 font-mono font-black text-[10px] uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          🌟 Human Birth
        </button>
      )}
      {typeof onToggleRight === 'function' && activeTab !== TABS.MORPHOGENESIS && (
        <button
          type="button"
          aria-label="Toggle Evolution Drawer"
          aria-expanded={isRightOpen}
          onClick={onToggleRight}
          title={isRightOpen ? 'Collapse Evolution & Cladogram Drawer' : 'Expand Evolution & Cladogram Drawer'}
          className={`px-2 py-1 rounded-lg border font-mono text-[10px] font-bold cursor-pointer transition-colors ${
            isRightOpen
              ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-200'
              : 'bg-[#080f1d] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          Evolution {isRightOpen ? '▶' : '◀'}
        </button>
      )}
    </div>
  </header>
);

export const Atlas2DFallback = ({ era, temperature, activeCatastrophe }) => {
  let earthStyle = 'bg-red-950 border-red-500/30';
  let earthInner = 'from-red-900 via-amber-950 to-stone-950';
  let cloudOpacity = 'opacity-20';
  let atmosphereGlow = 'shadow-[0_0_90px_rgba(239,68,68,0.35)]';

  if (era === 'ARCHEAN') {
    earthStyle = 'bg-teal-950 border-teal-500/30';
    earthInner = 'from-teal-800 via-emerald-950 to-slate-950';
    cloudOpacity = 'opacity-35';
    atmosphereGlow = 'shadow-[0_0_90px_rgba(20,184,166,0.4)]';
  } else if (era === 'PROTEROZOIC') {
    if (temperature < 250) {
      earthStyle = 'bg-slate-200 border-cyan-300/50';
      earthInner = 'from-slate-100 via-sky-200 to-slate-300 text-slate-900';
      cloudOpacity = 'opacity-70';
      atmosphereGlow = 'shadow-[0_0_90px_rgba(226,232,240,0.6)]';
    } else {
      earthStyle = 'bg-sky-900 border-sky-500/40';
      earthInner = 'from-sky-700 via-cyan-900 to-slate-950';
      cloudOpacity = 'opacity-45';
      atmosphereGlow = 'shadow-[0_0_90px_rgba(56,189,248,0.45)]';
    }
  } else if (era === 'PHANEROZOIC') {
    earthStyle = 'bg-emerald-950 border-emerald-500/40';
    earthInner = 'from-emerald-700 via-sky-800 to-blue-950';
    cloudOpacity = 'opacity-60';
    atmosphereGlow = 'shadow-[0_0_100px_rgba(52,211,153,0.5)]';
  } else if (era === 'ANTHROPOCENE') {
    earthStyle = 'bg-slate-950 border-cyan-400/50';
    earthInner = 'from-emerald-600 via-blue-800 to-slate-950';
    cloudOpacity = 'opacity-55';
    atmosphereGlow = 'shadow-[0_0_110px_rgba(6,182,212,0.6)]';
  }

  return (
    <>
      <div className={`w-72 h-72 sm:w-84 sm:h-84 rounded-full transition-all duration-1000 ${atmosphereGlow}`} />
      <div className={`absolute w-72 h-72 sm:w-84 sm:h-84 rounded-full border shadow-[inset_-35px_-35px_120px_rgba(0,0,0,0.95)] transition-all duration-1000 overflow-hidden ${earthStyle}`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${earthInner} animate-[spin_160s_linear_infinite]`}>
          {era !== 'HADEAN' && (
            <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[radial-gradient(circle_at_30%_40%,rgba(34,197,94,0.7)_15%,transparent_50%),radial-gradient(circle_at_70%_60%,rgba(16,185,129,0.6)_20%,transparent_60%)]" />
          )}
        </div>
        <div className={`absolute inset-0 ${cloudOpacity} bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.45)_12%,transparent_65%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.3)_10%,transparent_50%)] animate-[spin_90s_linear_infinite_reverse] mix-blend-screen pointer-events-none`} />
        {activeCatastrophe?.type === 'ASTEROID_IMPACT' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-24 h-24 rounded-full border-4 border-amber-400 bg-red-600/40 animate-ping" />
            <div className="absolute inset-0 bg-red-500/25 mix-blend-color-dodge animate-pulse" />
          </div>
        )}
        {activeCatastrophe?.type === 'SUPERVOLCANO' && (
          <div className="absolute inset-0 bg-stone-900/60 mix-blend-multiply backdrop-grayscale animate-pulse pointer-events-none" />
        )}
        {activeCatastrophe?.type === 'SOLAR_SUPERFLARE' && (
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/30 via-transparent to-purple-500/30 mix-blend-screen animate-pulse pointer-events-none" />
        )}
        {era === 'ANTHROPOCENE' && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_45%,rgba(251,191,36,0.85)_2px,transparent_4px),radial-gradient(circle_at_35%_65%,rgba(56,189,248,0.7)_2px,transparent_4px)] [background-size:20px_20px] opacity-75 mix-blend-screen animate-pulse pointer-events-none" />
        )}
      </div>
    </>
  );
};
