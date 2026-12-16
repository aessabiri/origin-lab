import React, { useEffect, useMemo } from 'react';
import { X, Sparkles, CheckCircle2, Circle, ArrowRight, Unlock } from 'lucide-react';
import { useStore } from '../store.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { useBioStore } from '../biology-lab/store.js';
import { useAnatomyStore, computeSystemicHomeostasis } from '../anatomy-lab/store.js';
import { usePlanetaryStore } from '../store/planetaryStore.js';
import { compileAnatomyToGenome } from '../anatomy-lab/utils/blueprintCompiler.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';

/**
 * Climactic Milestone Ceremony: Human Birth & Consciousness Awakening on Target Planet.
 * Verifies the 4 scientific pillars from Big Bang through Homo sapiens sapienship,
 * generates the engraved Demiurge Birth Certificate, and permanently unlocks
 * Sovereign Science Sandbox Mode for unrestricted educational/research exploration.
 */
const HumanBirthAwakeningModal = () => {
  const isOpen = useStore((s) => s.isBirthModalOpen);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const targetPlanet = useStore((s) => s.targetPlanet);
  const campaignCompleted = useStore((s) => s.campaignCompleted);
  const humanBirthCertificate = useStore((s) => s.humanBirthCertificate);
  const completeCampaignHumanBirth = useStore((s) => s.completeCampaignHumanBirth);

  const compiledGenome = useCosmicClockStore((s) => s.compiledGenome);
  const setCompiledGenome = useCosmicClockStore((s) => s.setCompiledGenome);

  const foldedProteins = useBioStore((s) => s.foldedProteins) || [];
  const assembledOrganelles = useBioStore((s) => s.assembledOrganelles) || [];
  const proteinPurityScores = useBioStore((s) => s.proteinPurityScores) || {};
  const boneMineralDensityScore = useBioStore((s) => s.boneMineralDensityScore ?? 95);

  const assembledBones = useAnatomyStore((s) => s.assembledBones) || [];
  const bioprintedTissues = useAnatomyStore((s) => s.bioprintedTissues) || {};
  const activePathology = useAnatomyStore((s) => s.activePathology);

  const seededOrganism = usePlanetaryStore((s) => s.seededOrganism);
  const atmosphere = usePlanetaryStore((s) => s.atmosphere);
  const cladogram = usePlanetaryStore((s) => s.cladogram) || [];
  const ecoMetrics = usePlanetaryStore((s) => s.ecoMetrics) || {};

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsBirthModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsBirthModalOpen]);

  const homeostasis = useMemo(
    () =>
      computeSystemicHomeostasis({
        bioprintedTissues,
        assembledBones,
        activePathology,
        proteinPurityScores,
        boneMineralDensityScore,
        targetPlanet,
      }),
    [bioprintedTissues, assembledBones, activePathology, proteinPurityScores, boneMineralDensityScore, targetPlanet]
  );

  if (!isOpen) return null;

  const activeOrgansCount = Object.values(bioprintedTissues).filter(Boolean).length;
  const homininiUnlocked = cladogram.some((c) => c.id === 'hominini' && c.unlocked);
  const habitabilityOk = (targetPlanet?.habitabilityScore ?? 0) >= 50 && Boolean(seededOrganism);
  const bioOk = foldedProteins.length >= 1 && assembledOrganelles.length >= 1;
  const gravityOk = homeostasis.gravitySafe;
  const thinO2Ok =
    !(targetPlanet?.alveolarPO2MmHg && targetPlanet.alveolarPO2MmHg < 80) ||
    homeostasis.arterialSaO2Pct >= 85;
  const anatomyOk =
    assembledBones.length >= 206 &&
    activeOrgansCount >= 5 &&
    Boolean(compiledGenome) &&
    !activePathology &&
    gravityOk &&
    thinO2Ok;
  const evolutionOk = homininiUnlocked;
  const allPillarsReady = habitabilityOk && bioOk && anatomyOk && evolutionOk;

  const pillars = [
    {
      id: 'planet',
      label: 'I. Astrogation & LUCA Panspermia',
      ok: habitabilityOk,
      deckId: seededOrganism ? 'universe' : 'biology',
      detail: `${targetPlanet?.name || 'Earth'} (${targetPlanet?.habitabilityScore ?? 0}% Habit) • O₂ ${(
        atmosphere.oxygen || 0
      ).toFixed(1)}% • LUCA: ${seededOrganism ? seededOrganism.name : 'Pending'}`,
    },
    {
      id: 'bio',
      label: 'II. Cryo-Bioreactor Organogenesis',
      ok: bioOk,
      deckId: 'biology',
      detail: `${foldedProteins.length}/7 Proteins • ${assembledOrganelles.length}/4 Organelles • Hb Purity ${
        proteinPurityScores.hemoglobin ?? 95
      }%`,
    },
    {
      id: 'anatomy',
      label: 'III. 206-Bone Vessel & Systemic Homeostasis',
      ok: anatomyOk,
      deckId: 'anatomy',
      detail: `${assembledBones.length}/206 Bones • ${activeOrgansCount}/5 Organs • DO₂ ${homeostasis.systemicO2DeliveryMlMin} mL/m • ${homeostasis.skeletalLoadCapacityG}G / ${(targetPlanet?.gravityG ?? 1.0).toFixed(2)}G${
        !gravityOk ? ' ⚠️ Boost BMD/Collagen' : ''
      }${!thinO2Ok ? ` ⚠️ SaO₂ ${homeostasis.arterialSaO2Pct}% < 85%` : ''}`,
    },
    {
      id: 'evolution',
      label: 'IV. Anthropocene Sapience (Homo sapiens)',
      ok: evolutionOk,
      deckId: 'planetary',
      detail: `Cladogram EQ ${(ecoMetrics.cephalizationIndex || 0).toFixed(2)} / 7.50 • ${
        homininiUnlocked ? 'Hominini Radiated' : 'Awaiting Hominini Radiation'
      }`,
    },
  ];

  const handleAwaken = () => {
    const bio = useBioStore.getState();
    const anatomy = useAnatomyStore.getState();
    const planetary = usePlanetaryStore.getState();

    // Ensure final genomic signature reflects current human vessel
    const genome =
      useCosmicClockStore.getState().compiledGenome ||
      compileAnatomyToGenome(anatomy.assembledBones, {}, {});
    if (!useCosmicClockStore.getState().compiledGenome) {
      setCompiledGenome(genome);
    }

    cosmicAudio.playSynthesisChord();
    setTimeout(() => cosmicAudio.playChime(523.25, 0.35, 'triangle'), 140);
    setTimeout(() => cosmicAudio.playChime(659.25, 0.4, 'sine'), 260);
    setTimeout(() => cosmicAudio.playChime(1046.5, 0.55, 'sine'), 380);

    completeCampaignHumanBirth({
      boneCount: anatomy.assembledBones.length,
      organCount: Object.values(anatomy.bioprintedTissues).filter(Boolean).length,
      eq: planetary.ecoMetrics?.cephalizationIndex || 7.5,
      homeostasisScore: homeostasis.homeostasisScore,
      o2DeliveryMlMin: homeostasis.systemicO2DeliveryMlMin,
      hemoglobinPurity: bio.proteinPurityScores?.hemoglobin ?? 95,
    });
  };

  const handleFastTrackPrerequisites = () => {
    useCosmicClockStore.getState().quickSeedAllLabs();
    useCosmicClockStore.getState().setCosmicAgeYears(13.8e9);

    const bio = useBioStore.getState();
    if (bio.foldedProteins.length === 0) bio.foldTopDownProtein('hemoglobin');
    if (bio.assembledOrganelles.length === 0) bio.autoAssembleOptimalLuca();
    if (bio.differentiatedCells.length === 0) bio.differentiateCellLineage('osteoblast');
    if (bio.engineeredTissues.length === 0) bio.bioprintTissueScaffold('osteoid');
    if (!usePlanetaryStore.getState().seededOrganism) bio.seedCertifiedOrganismToEarth();

    const planetary = usePlanetaryStore.getState();
    if (planetary.unlockClade) {
      ['cambrian', 'chordata', 'tetrapoda', 'mammalia', 'primates', 'hominini'].forEach((id) =>
        planetary.unlockClade(id)
      );
    }

    const anatomy = useAnatomyStore.getState();
    anatomy.assembleAllBones();
    ['osteoid', 'myofibril', 'visceral', 'endothelial', 'neural'].forEach((t) =>
      anatomy.synthesizeBioTissue(t)
    );
    if (anatomy.activePathology) anatomy.applyRegenerativeRepair();

    const genome = compileAnatomyToGenome(
      useAnatomyStore.getState().assembledBones,
      {},
      {}
    );
    setCompiledGenome(genome);
    handleAwaken();
  };

  return (
    <div
      className="fixed inset-0 z-[115] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 font-mono"
      onClick={() => setIsBirthModalOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Human Birth and Consciousness Awakening"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#050914] border border-rose-400/40 shadow-[0_0_70px_rgba(244,63,94,0.22)] p-6 space-y-5 custom-scrollbar"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-400">
              USV DEMIURGE ARK // CAMPAIGN CULMINATION
            </div>
            <h2 className="text-xl font-display font-black text-white mt-1">
              {campaignCompleted
                ? '🌟 Homo sapiens Consciousness Awakened'
                : '🧬 Human Birth & First Breath Chamber'}
            </h2>
            <p className="text-xs text-slate-400 font-sans mt-1">
              Complete the cosmic chain from Big Bang to a living human vessel on {targetPlanet?.name || 'Earth'} to unlock full Sovereign Science Sandbox Mode.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsBirthModalOpen(false)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close Awakening Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificate Banner when Completed */}
        {campaignCompleted && humanBirthCertificate && (
          <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#091224] to-amber-950/40 border border-emerald-400/50 p-5 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                🏆 DEMIURGE PANSPERMIA BIRTH CERTIFICATE // {humanBirthCertificate.id}
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[9px] font-bold uppercase flex items-center gap-1">
                <Unlock className="w-3 h-3" /> Science Sandbox Unlocked
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[8.5px]">WORLD / GRAVITY</span>
                <span className="font-black text-white block">
                  {humanBirthCertificate.planetName} ({humanBirthCertificate.gravityG}G)
                </span>
                {humanBirthCertificate.planetClass && (
                  <span className="text-[8px] text-cyan-300 block truncate">
                    {humanBirthCertificate.planetClass}
                  </span>
                )}
              </div>
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[8.5px]">SKELETON / ORGANS</span>
                <span className="font-black text-emerald-300">
                  {humanBirthCertificate.boneCount}/206 • {humanBirthCertificate.organCount}/5
                </span>
              </div>
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[8.5px]">CARDIOPULMONARY</span>
                <span className="font-black text-rose-300">
                  {humanBirthCertificate.heartRateBpm} BPM • {humanBirthCertificate.o2DeliveryMlMin} DO₂
                </span>
              </div>
              <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                <span className="text-slate-400 block text-[8.5px]">CORTICAL EEG</span>
                <span className="font-black text-amber-300">
                  {humanBirthCertificate.eegFrequencyHz} Hz Gamma (EQ {humanBirthCertificate.eq})
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 4 Scientific Verification Pillars */}
        <div className="space-y-2.5">
          {pillars.map((p) => (
            <div
              key={p.id}
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                p.ok
                  ? 'bg-emerald-950/25 border-emerald-500/40'
                  : 'bg-[#080e1c] border-white/10'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {p.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-black text-white">{p.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{p.detail}</div>
                </div>
              </div>
              {!p.ok && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView(p.deckId);
                    setIsBirthModalOpen(false);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[9.5px] font-bold uppercase shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  <span>Deck</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Bottom CTA Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/10">
          {!allPillarsReady && !campaignCompleted ? (
            <>
              <span className="text-[10px] text-slate-400 font-sans">
                Finish all 4 pillars organically or launch in full educator/sandbox preview mode.
              </span>
              <button
                type="button"
                onClick={handleFastTrackPrerequisites}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                ⚡ Sync Prerequisites & Awaken Sapiens
              </button>
            </>
          ) : (
            <>
              <span className="text-[10px] text-emerald-300 font-bold uppercase">
                {campaignCompleted
                  ? 'Full Educational & Research Sandbox Permanently Unlocked Across All 6 Decks'
                  : 'All 4 Scientific Pillars Verified — Ready for First Breath'}
              </span>
              {!campaignCompleted ? (
                <button
                  type="button"
                  onClick={handleAwaken}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-2 shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Initiate First Breath & Unlock Science Mode</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsBirthModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shrink-0"
                >
                  🔬 Enter Sovereign Science Sandbox →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HumanBirthAwakeningModal;
