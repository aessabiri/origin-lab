import React, { useMemo, useState } from 'react';
import { PARTICLE_TYPES, PARTICLE_INFO, PARTICLE_COLORS } from '../constants/particles.js';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry.js';
import { ALPHA_COLLIDER_CHANNELS } from '../particle-lab/components/AlphaColliderPanel.jsx';
import { COSMIC_EPOCHS } from '../store/cosmicClockStore.js';
import { ASTROPHYSICAL_GATES } from '../constants/cosmicEpochGating.js';
import { useStore } from '../store.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import ParticleIcon from '../particle-lab/components/ParticleIcon.jsx';
import InfoPanel from '../particle-lab/components/InfoPanel.jsx';
import { resolvePublicAssetUrl } from '../utils/glbAssetCache.js';
import { ChemistryAcademy, ReactionInfoModal } from './academy/ChemistryAcademySection.jsx';

const ACADEMY_TABS = [
  { id: 'cosmos', stage: '01', label: '01 • Cosmos', deckId: 'universe', icon: '🌌', title: 'Bridge & 6 Cosmic Epochs' },
  { id: 'physics', stage: '02', label: '02 • Physics', deckId: 'particle', icon: '⚛️', title: 'Quarks, Decay & 16-Ch Collider' },
  { id: 'chemistry', stage: '03', label: '03 • Chemistry', deckId: 'chemistry', icon: '⚗️', title: 'Cantera-Lite Reaction Atlas' },
  { id: 'biology', stage: '04', label: '04 • Biology', deckId: 'biology', icon: '🧬', title: '5-Stop Organogenesis & Stress Trials' },
  { id: 'anatomy', stage: '05', label: '05 • Anatomy', deckId: 'anatomy', icon: '🦴', title: '206 CT Bones, HuBMAP Organs & Physiology' },
  { id: 'planetary', stage: '06', label: '06 • Planetary', deckId: 'planetary', icon: '🌍', title: 'Terraforming, Cladogram & Human Birth' },
];

const Tutorials = ({ briefingVideos = {} } = {}) => {
  const [activeTab, setActiveTab] = useState('cosmos');
  const [selectedInfo, setSelectedInfo] = useState(null);
  const [selectedReaction, setSelectedReaction] = useState(null);
  const setCurrentView = useStore((s) => s.setCurrentView);

  const activeMeta = ACADEMY_TABS.find((t) => t.id === activeTab) || ACADEMY_TABS[0];
  const activeVideoSrc = briefingVideos?.[activeMeta.id] || null;

  const handleLaunchDeck = (deckId) => {
    setCurrentView(deckId);
  };

  const handlePinAndOpenChem = (reaction) => {
    const primaryOut = Object.keys(reaction.outputs || {})[0];
    if (primaryOut) {
      useChemistryStore.getState().setActiveBioOrder({
        compoundId: primaryOut,
        title: reaction.name || `Synthesize ${primaryOut}`,
        equation: reaction.equation || '',
        tempC: reaction.conditions?.tempMin || 25,
        pressureAtm: reaction.conditions?.pressureMin || 1,
        vesselType: reaction.conditions?.requiresSpark ? 'spark_chamber' : 'beaker_std',
      });
    }
    setCurrentView('chemistry');
  };

  return (
    <div className="w-full h-full bg-[#03060c] text-white overflow-y-auto overflow-x-hidden relative select-none custom-scrollbar">
      {/* Sticky Header */}
      <div className="sticky top-0 z-40 bg-[#060b16]/95 backdrop-blur-2xl border-b border-cyan-500/20 px-4 sm:px-6 py-4 flex flex-col gap-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">📚</span>
              <h1 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 uppercase tracking-widest font-mono">
                Universal Academy
              </h1>
              <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[9.5px] font-mono font-bold text-cyan-300 uppercase">
                Carbon Edition Field Manual
              </span>
            </div>
            <p className="text-slate-400 text-xs font-mono mt-0.5">
              First-principles guides &amp; synthesis pathways across all 6 USV Demiurge Ark decks
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleLaunchDeck(activeMeta.deckId)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/25 to-sky-500/25 hover:from-cyan-500/40 hover:to-sky-500/40 border border-cyan-400/60 text-cyan-100 font-mono text-xs font-black uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-2"
          >
            <span>{activeMeta.icon}</span>
            <span>Launch Deck {activeMeta.stage} →</span>
          </button>
        </div>

        {/* 6 Deck Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Universal Academy Decks"
          className="flex gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar"
        >
          {ACADEMY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl font-mono font-bold uppercase text-[11px] tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                  : 'bg-[#091020] border-white/[0.06] text-slate-400 hover:text-white hover:border-cyan-500/35'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-4 sm:p-6 pb-20">
        {/* Phase 23 Dormant 16:9 Deck Briefing Video Hook (zero clutter when unset) */}
        <div
          data-briefing-slot={`academy-${activeMeta.id}`}
          data-aspect="16:9"
          className={
            activeVideoSrc
              ? 'mb-6 w-full aspect-video rounded-2xl overflow-hidden border border-cyan-500/30 bg-black shadow-xl'
              : 'hidden'
          }
        >
          {activeVideoSrc && (
            <video
              src={resolvePublicAssetUrl(activeVideoSrc)}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {activeTab === 'cosmos' && <CosmosAcademy onLaunch={() => handleLaunchDeck('universe')} />}
        {activeTab === 'physics' && (
          <PhysicsAcademy
            onSelectInfo={setSelectedInfo}
            onSelectReaction={setSelectedReaction}
            onLaunch={() => handleLaunchDeck('particle')}
          />
        )}
        {activeTab === 'chemistry' && (
          <ChemistryAcademy
            onSelectInfo={setSelectedInfo}
            onSelectReaction={setSelectedReaction}
            onPinAndOpen={handlePinAndOpenChem}
          />
        )}
        {activeTab === 'biology' && (
          <BiologyAcademy
            onSelectInfo={setSelectedInfo}
            onLaunch={() => handleLaunchDeck('biology')}
          />
        )}
        {activeTab === 'anatomy' && <AnatomyAcademy onLaunch={() => handleLaunchDeck('anatomy')} />}
        {activeTab === 'planetary' && <PlanetaryAcademy onLaunch={() => handleLaunchDeck('planetary')} />}
      </div>

      {selectedInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedInfo(null)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <InfoPanel particleType={selectedInfo} onClose={() => setSelectedInfo(null)} />
          </div>
        </div>
      )}

      {selectedReaction && (
        <ReactionInfoModal
          reaction={selectedReaction}
          onClose={() => setSelectedReaction(null)}
          onPinAndOpen={selectedReaction.outputs ? () => handlePinAndOpenChem(selectedReaction) : null}
        />
      )}
    </div>
  );
};

// --- DECK 01: COSMOS ---
const CosmosAcademy = ({ onLaunch }) => (
  <div className="space-y-8">
    <SectionHeader
      title="Deck 01 — Bridge & 6 Cosmic Epochs"
      subtitle="Drive cosmic time from Big Bang Singularity (0 s) to Earth (13.8 Ga) to unlock heavy astrophysical elements"
      ctaLabel="🛸 Open Bridge →"
      onCta={onLaunch}
    />

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {COSMIC_EPOCHS.map((ep, idx) => (
        <div
          key={ep.id}
          className="p-4 rounded-2xl bg-[#081020] border border-white/[0.08] flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border" style={{ color: ep.color, borderColor: `${ep.color}55`, backgroundColor: `${ep.color}15` }}>
              Epoch {idx + 1}
            </span>
            <span className="text-[10px] font-mono text-slate-400">{ep.tempK}</span>
          </div>
          <h3 className="text-sm font-bold text-white">{ep.name}</h3>
          <p className="text-xs text-slate-400 leading-relaxed">{ep.description}</p>
        </div>
      ))}
    </div>

    <div className="p-5 rounded-2xl bg-[#081224] border border-cyan-500/25 space-y-3">
      <h3 className="text-xs font-mono font-black uppercase tracking-widest text-cyan-300">
        🔒 Astrophysical Element Nucleosynthesis Gates (Campaign Mode)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
        {Object.entries(ASTROPHYSICAL_GATES).map(([key, gate]) => (
          <div key={key} className="p-3 rounded-xl bg-[#050a14] border border-white/[0.07] space-y-1">
            <div className="text-amber-300 font-bold">{gate.epochName}</div>
            <div className="text-[10px] text-slate-400">
              Unlocks at ≥ {gate.minYears >= 1e9 ? `${gate.minYears / 1e9} Ga` : gate.minYears >= 1e6 ? `${gate.minYears / 1e6} Ma` : '0 s'}
            </div>
            <div className="text-[10px] text-cyan-200 leading-relaxed">
              {gate.elements.join(', ')}
            </div>
          </div>
        ))}
      </div>
      <p className="text-[11px] font-mono text-slate-400">
        Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">H</kbd> on Deck 01 to toggle <strong>Pure Space</strong> immersion, or click any glowing 3D console button to jump straight to a lab deck.
      </p>
    </div>
  </div>
);

// --- DECK 02: PHYSICS ---
const PhysicsAcademy = ({ onSelectInfo, onSelectReaction, onLaunch }) => {
  const fundamentalRecipes = [
    { inputs: ['up-quark', 'up-quark', 'down-quark'], output: 'proton', desc: 'Baryogenesis — Proton (uud)' },
    { inputs: ['up-quark', 'down-quark', 'down-quark'], output: 'neutron', desc: 'Baryogenesis — Neutron (udd)' },
    { inputs: ['proton', 'electron'], output: 'hydrogen', desc: 'Recombination — Protium (¹H)' },
    { inputs: ['proton', 'neutron', 'electron'], output: 'deuterium', desc: 'Primordial Nucleosynthesis (²H)' },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Deck 02 — Subatomic Confinement & 16-Channel Nuclear Collider"
        subtitle="Confine quarks into nucleons, assemble Hydrogen, then fuse up the Alpha-Ladder to Iron, Silver, and Gold"
        ctaLabel="⚛️ Open Particle Lab →"
        onCta={onLaunch}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fundamentalRecipes.map((r, i) => (
          <RecipeCard
            key={i}
            {...r}
            onSelectInfo={onSelectInfo}
            onInfoClick={() => onSelectReaction(r)}
          />
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-mono font-black uppercase tracking-widest text-amber-300">
          ⚡ 16-Channel Alpha-Ladder, s-Process &amp; Kilonova r-Process Collider
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {ALPHA_COLLIDER_CHANNELS.map((ch) => (
            <div
              key={ch.id}
              className="p-3.5 rounded-xl bg-[#081020] border border-amber-500/20 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{ch.name}</div>
                <div className="text-[11px] font-mono text-cyan-300 mt-0.5">{ch.equation}</div>
              </div>
              <span className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-[10px] font-mono font-bold text-amber-200 shrink-0">
                {ch.energyMeV}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#081020] border border-cyan-500/20 text-xs font-mono text-slate-300 space-y-1">
        <div className="text-cyan-300 font-bold uppercase">☢️ Interactive Radioactive Decay &amp; 3D Quantum Orbitals</div>
        <p className="text-slate-400">
          Select unstable isotopes (Neutron, ³H, ¹⁴C, ²³⁵U, ²³⁸U, H⁰) on the canvas and click <strong>☢️ Decay</strong> to trigger authentic decay cascades. All decay products automatically unlock in the Unified Codex and downstream laboratories.
        </p>
      </div>
    </div>
  );
};

// --- DECK 04: BIOLOGY ---
const BiologyAcademy = ({ onSelectInfo, onLaunch }) => {
  const stops = [
    {
      num: 'Stop 1',
      title: '64-Codon Ribosome & AlphaFold Proteins',
      desc: 'Transcribe DNA → mRNA codons, test clinical point mutations (HbS, Osteogenesis Imperfecta), and fold 3D protein ribbons with Ramachandran (φ, ψ) purity scores.',
      precursors: ['glycine', 'glutamic-acid', 'arginine', 'heme', 'dna'],
    },
    {
      num: 'Stop 2',
      title: 'Cryo-EM Sub-Cellular Organelles',
      desc: 'Assemble the 4 core eukaryotic organelles (Plasma Membrane, 80S Ribosome, Mitochondrion, Nucleus) from phospholipids, ATP/NADH, and folded proteins.',
      precursors: ['phospholipid', 'nadh', 'glycerol', 'fatty-acid', 'phosphoric-acid'],
    },
    {
      num: 'Stop 3',
      title: 'Living Cell, Darwinian Petri Dish & Stress Trials',
      desc: 'Differentiate specialized cell lineages and run live UV Burst, Osmotic Shock, and Anoxic Stress trials to certify cellular viability.',
      precursors: ['glucose', 'water', 'nucleotide-a'],
    },
    {
      num: 'Stop 4',
      title: 'Tissue & ECM Scaffolds',
      desc: 'Bioprint osteoid bone matrix, myofibril muscle, vascular endothelium, visceral parenchyma, and neural connectome scaffolds.',
      precursors: ['calcium', 'phosphorus', 'iron'],
    },
    {
      num: 'Stop 5',
      title: 'NIH HuBMAP Clinical 3D Organs & LUCA Seeding',
      desc: 'Fabricate clinical 3D organs for drag-and-snap in Anatomy Med-Bay, and press 🌍 Seed LUCA to Earth to ignite Planetary Evolution.',
      precursors: ['oxygen', 'carbon'],
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Deck 04 — 5-Stop Top-Down Organogenesis Pipeline"
        subtitle="Build from genetic codons and molecular chemistry up to viable cells, tissues, clinical 3D organs, and LUCA"
        ctaLabel="🧫 Open Bioreactor →"
        onCta={onLaunch}
      />

      <div className="space-y-3">
        {stops.map((s) => (
          <div
            key={s.num}
            className="p-4 rounded-2xl bg-[#081020] border border-teal-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-2xl">
              <span className="text-[10px] font-mono font-black uppercase text-teal-300">{s.num}</span>
              <h3 className="text-sm font-bold text-white">{s.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {s.precursors.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectInfo(id)}
                  className="px-2.5 py-1 rounded-lg bg-[#0d182d] hover:bg-teal-500/20 border border-teal-500/30 text-[10px] font-mono text-teal-200 cursor-pointer"
                >
                  {MATTER_DEFINITIONS[id]?.name || id}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- DECK 05: ANATOMY ---
const AnatomyAcademy = ({ onLaunch }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Deck 05 — Med-Bay: 206 LUMC CT Bones, HuBMAP Organs & Physiology"
      subtitle="Construct the complete human musculoskeletal frame, snap in 5 clinical organ systems, and compile your DNA seed"
      ctaLabel="🦴 Open Med-Bay →"
      onCta={onLaunch}
    />

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <InfoCard
        badge="Build Mode"
        title="8 Skeletal Sub-Assemblies (206 Bones)"
        body="Assemble 80 Axial bones (Skull, Spine, Ribcage, Hyoid & Ossicles) and 126 Appendicular bones individually or by functional sub-assembly."
      />
      <InfoCard
        badge="Dissect Mode"
        title="Positional Organ Drag-and-Snap"
        body="Drag organs fabricated in Bio Stop 5 onto their matching 3D anatomical drop zones (Cardiovascular, Visceral, Nervous, Muscular, Skeletal) and toggle X-Ray / Peel clinical layers."
      />
      <InfoCard
        badge="Physiology Mode"
        title="Hill O₂, Frank-Starling & DNA Compiler"
        body="Stress-test your organism under Rest (72 BPM), Sprint (168 BPM), Alveolar Hypoxia (82% SpO₂), and 2.2G Hypergravity, then click Compile DNA Seed to prepare for Human Birth."
      />
    </div>
  </div>
);

// --- DECK 06: PLANETARY ---
const PlanetaryAcademy = ({ onLaunch }) => (
  <div className="space-y-6">
    <SectionHeader
      title="Deck 06 — Orbital Drop-Pod, Biosphere Thermostat & Awakening"
      subtitle="Terraform an anoxic Archean ocean into an oxygenated biosphere and guide evolution to Homo sapiens"
      ctaLabel="🌍 Open Planetary Bay →"
      onCta={onLaunch}
    />

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <InfoCard
        badge="1. Great Oxidation"
        title="Archean → Proterozoic (≥ 12% O₂)"
        body="Drop your certified LUCA seed from Biology Stop 5, click the 3D planet globe to 🌱 Seed Biomes, and push atmospheric O₂ past 12% while managing CO₂ volcanic warming to avoid Snowball glaciation."
      />
      <InfoCard
        badge="2. Cladogram & Events"
        title="11-Stage Phylogenetic Tree"
        body="Unlock Cambrian body plans, Chordata, Tetrapoda, and Synapsida. Trigger ☄️ Bolide Strikes directly on the 3D globe to test extinction resilience derived from your compiled genome."
      />
      <InfoCard
        badge="3. Awakening"
        title="Hominini (EQ 7.50) → DEMIURGE-SAPIENS-001"
        body="Once Hominini evolves and all 206 bones + 5 organ systems + DNA Seed are complete, initiate Human Birth & Consciousness Awakening to unlock Sovereign Science Sandbox permanently."
      />
    </div>
  </div>
);

// --- SHARED HELPERS ---
const SectionHeader = ({ title, subtitle, ctaLabel, onCta }) => (
  <div className="border-l-4 border-cyan-400 pl-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-lg sm:text-xl font-black text-white">{title}</h2>
      <p className="text-xs font-mono text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    {ctaLabel && onCta && (
      <button
        type="button"
        onClick={onCta}
        className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-mono text-xs font-bold uppercase cursor-pointer"
      >
        {ctaLabel}
      </button>
    )}
  </div>
);

const InfoCard = ({ badge, title, body }) => (
  <div className="p-4 rounded-2xl bg-[#081020] border border-white/[0.08] space-y-2">
    <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[9.5px] font-mono font-bold uppercase text-cyan-300">
      {badge}
    </span>
    <h3 className="text-sm font-bold text-white">{title}</h3>
    <p className="text-xs text-slate-400 leading-relaxed">{body}</p>
  </div>
);

const RecipeCard = ({ inputs, output, desc, onSelectInfo, onInfoClick }) => {
  const getInfo = (id) => {
    const type = Object.values(PARTICLE_TYPES).find((v) => v === id) || id;
    return PARTICLE_INFO[type] || { name: id, color: '#38bdf8' };
  };
  const outInfo = getInfo(output);

  return (
    <div className="bg-[#081020] border border-white/[0.08] rounded-2xl p-4 relative hover:border-cyan-500/40 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold text-white">{desc}</h3>
        <button
          type="button"
          onClick={() => onInfoClick && onInfoClick()}
          className="w-6 h-6 rounded-lg bg-slate-900 hover:bg-cyan-500/25 border border-white/10 text-slate-300 text-xs font-mono font-bold cursor-pointer"
          title="View Process Details"
        >
          ?
        </button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {inputs.map((inp, i) => {
            const info = getInfo(inp);
            return (
              <button
                key={i}
                type="button"
                className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-900 p-1 cursor-pointer hover:border-cyan-400"
                title={info.name}
                onClick={() => onSelectInfo(inp)}
              >
                <ParticleIcon type={inp} color={PARTICLE_COLORS[inp] || '#38bdf8'} />
              </button>
            );
          })}
        </div>
        <span className="text-cyan-400 font-mono">→</span>
        <button
          type="button"
          onClick={() => onSelectInfo(output)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-cyan-950/50 border border-cyan-500/35 cursor-pointer hover:border-cyan-300"
        >
          <div className="w-9 h-9">
            <ParticleIcon type={output} color={PARTICLE_COLORS[output] || '#38bdf8'} />
          </div>
          <span className="text-xs font-bold text-cyan-200">{outInfo.name}</span>
        </button>
      </div>
    </div>
  );
};

export default Tutorials;
