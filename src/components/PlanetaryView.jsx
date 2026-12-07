import React, { useEffect, useState, lazy, Suspense } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useStore } from '../store';
import PlanetGlobe3D from './PlanetGlobe3D';
import {
  StatBox,
  TerraformControl,
  TerraformDualControl,
  CatastropheButton,
  GasBar,
  PlanetaryRightColumn,
} from './planetary/PlanetarySubViews';

const CambrianMorphogenesisLab = lazy(() =>
  import('../biology-lab/components/CambrianMorphogenesisLab')
);

const TABS = {
  CLADOGRAM: 'CLADOGRAM',
  MORPHOGENESIS: 'MORPHOGENESIS',
  SPECIES: 'SPECIES',
  NEURAL: 'NEURAL',
  FOSSIL: 'FOSSIL',
};

const PlanetaryView = () => {
  const {
    temperature, atmosphere, ph, era, seededOrganism, species, cladogram, ecoMetrics,
    activeCatastrophe, catastropheCooldowns, updateAtmosphere, changeTemperature, setEra,
    evolveStep, triggerCatastrophicEvent,
  } = usePlanetaryStore(useShallow((s) => ({
    temperature: s.temperature, atmosphere: s.atmosphere, ph: s.ph, era: s.era,
    seededOrganism: s.seededOrganism, species: s.species, cladogram: s.cladogram, ecoMetrics: s.ecoMetrics,
    activeCatastrophe: s.activeCatastrophe, catastropheCooldowns: s.catastropheCooldowns,
    updateAtmosphere: s.updateAtmosphere, changeTemperature: s.changeTemperature,
    setEra: s.setEra, evolveStep: s.evolveStep, triggerCatastrophicEvent: s.triggerCatastrophicEvent,
  })));
  const compiledGenome = useCosmicClockStore((s) => s.compiledGenome);

  const [activeTab, setActiveTab] = useState(TABS.CLADOGRAM);
  const [selectedClade, setSelectedClade] = useState(null);
  const [globeMode, setGlobeMode] = useState('3d');
  const [timeWarp, setTimeWarp] = useState(1);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const isHomininiUnlocked = Boolean(cladogram?.some((c) => c.id === 'hominini' && c.unlocked));

  const tempC = (temperature - 273.15).toFixed(1);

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

  useEffect(() => {
    if (!seededOrganism) return;
    const interval = setInterval(() => evolveStep(timeWarp, {}), 1000);
    return () => clearInterval(interval);
  }, [seededOrganism, evolveStep, timeWarp]);

  useEffect(() => {
    if (temperature < 350 && era === 'HADEAN' && seededOrganism) {
      setEra('ARCHEAN');
    }
  }, [temperature, era, seededOrganism, setEra]);

  useEffect(() => {
    if (!selectedClade && cladogram) {
      const unlocked = cladogram.filter((c) => c.unlocked);
      if (unlocked.length > 0) setSelectedClade(unlocked[unlocked.length - 1]);
    }
  }, [cladogram, selectedClade]);

  return (
    <div className="w-full h-full bg-[#070a13] text-white p-5 lg:p-6 overflow-y-auto relative flex flex-col gap-5 font-sans select-none custom-scrollbar">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(56,189,248,0.07),transparent_50%),radial-gradient(circle_at_80%_75%,rgba(16,185,129,0.06),transparent_50%)] pointer-events-none" />

      {/* Top Telemetry Header */}
      <header className="z-10 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-[#0c1220]/90 backdrop-blur-2xl border border-cyan-500/20 p-4 lg:p-5 rounded-3xl shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-2xl shadow-inner">
            🌍
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-emerald-300 uppercase tracking-widest">
                Planetary Biosphere HUD
              </h1>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border ${
                era === 'ANTHROPOCENE' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 animate-pulse' :
                era === 'PHANEROZOIC' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                era === 'PROTEROZOIC' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' :
                era === 'ARCHEAN' ? 'bg-teal-500/20 text-teal-300 border-teal-500/40' :
                'bg-red-500/20 text-red-300 border-red-500/40'
              }`}>
                {era}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Geological Epoch & Anthropocene Lineage Matrix</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <StatBox label="Biomass" value={`${ecoMetrics.globalBiomass.toFixed(1)} Mt`} sub="Organic Carbon" />
          <StatBox label="Biodiversity" value={`${ecoMetrics.biodiversityIndex} Clades`} sub="Active Taxa" />
          <StatBox label="O2 Saturation" value={`${ecoMetrics.oxygenationLevel}%`} sub={`${atmosphere.oxygen.toFixed(1)}% atm`} />
          <StatBox label="Encephalization" value={`EQ ${ecoMetrics.cephalizationIndex.toFixed(2)}`} sub="Brain / Body Ratio" />
          <StatBox label="Cognitive Score" value={`${ecoMetrics.cognitiveComplexity}%`} sub={era === 'ANTHROPOCENE' ? 'Sapience Active' : 'Pre-Sapient'} />
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === TABS.MORPHOGENESIS ? TABS.CLADOGRAM : TABS.MORPHOGENESIS)}
            className={`px-3.5 py-2.5 rounded-2xl border font-mono text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer active:scale-95 ${
              activeTab === TABS.MORPHOGENESIS
                ? 'bg-teal-500/25 border-teal-400 text-teal-200'
                : 'bg-[#090f1d] border-cyan-500/30 text-cyan-300 hover:bg-cyan-950/50'
            }`}
          >
            {activeTab === TABS.MORPHOGENESIS ? '← 🌐 Biosphere View' : '🦎 Evo-Devo Body-Plan'}
          </button>
          {isHomininiUnlocked && (
            <button
              type="button"
              onClick={() => setIsBirthModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-400 text-slate-950 font-mono font-black text-[10px] uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              🌟 Initiate Human Birth
            </button>
          )}
        </div>
      </header>

      {activeTab === TABS.MORPHOGENESIS ? (
        <div className="z-10 flex-1 min-h-[640px] rounded-3xl overflow-hidden border border-teal-500/30">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-[#030508] text-teal-300 font-mono text-xs">
                Loading Cambrian Morphogenesis Studio...
              </div>
            }
          >
            <CambrianMorphogenesisLab onOpenAnatomy={() => setCurrentView('anatomy')} />
          </Suspense>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 z-10 flex-1 min-h-[640px]">
          {/* LEFT COLUMN: Terraforming & Catastrophes */}
          <div className="lg:col-span-3 bg-[#0c1220]/90 backdrop-blur-2xl border border-cyan-500/20 rounded-3xl p-5 flex flex-col gap-5 shadow-2xl overflow-y-auto custom-scrollbar">
            <div>
              <h2 className="text-xs font-black text-cyan-300 border-b border-cyan-500/20 pb-2.5 uppercase tracking-wider flex items-center gap-2 mb-3">
                <span>⚙️</span> Terraforming Controls
              </h2>
              <div className="space-y-2.5">
                <TerraformControl title="Volcano Outgassing" desc="Inject +0.5% CO2 into atmosphere" action={() => updateAtmosphere('co2', 0.5)} actionLabel="+ Degas CO2" icon="🌋" />
                <TerraformDualControl title="Ocean Thermal Regulator" desc={`Surface Temp: ${tempC}°C (${temperature.toFixed(0)} K)`} actionPlus={() => changeTemperature(5)} actionMinus={() => changeTemperature(-5)} icon="🌊" />
                <TerraformControl title="Albedo Solar Filter" desc="Regulate solar irradiance (-5K)" action={() => changeTemperature(-5)} actionLabel="- Cool Albedo" icon="☀️" />
              </div>
            </div>

            <div>
              <h2 className="text-xs font-black text-amber-300 border-b border-amber-500/20 pb-2.5 uppercase tracking-wider flex items-center gap-2 mb-3">
                <span>☄️</span> Catastrophic Events
              </h2>
              <div className="space-y-2.5">
                <CatastropheButton title="Supervolcano Eruption" desc="Volcanic winter, acidifies ocean, -40% biomass" icon="🌋" cooldown={catastropheCooldowns?.SUPERVOLCANO || 0} onClick={() => triggerCatastrophicEvent('SUPERVOLCANO')} variant="red" />
                <CatastropheButton title="Chicxulub Asteroid Strike" desc="Mass extinction, firestorms, -75% biomass" icon="☄️" cooldown={catastropheCooldowns?.ASTEROID_IMPACT || 0} onClick={() => triggerCatastrophicEvent('ASTEROID_IMPACT')} variant="amber" />
                <CatastropheButton title="Carrington Solar Flare" desc="Strips ozone, radiation mutagenic surge" icon="☀️" cooldown={catastropheCooldowns?.SOLAR_SUPERFLARE || 0} onClick={() => triggerCatastrophicEvent('SOLAR_SUPERFLARE')} variant="yellow" />
                <CatastropheButton title="Cryogenian Snowball Freeze" desc="Global glaciation plunge, runaway albedo" icon="❄️" cooldown={catastropheCooldowns?.GLACIATION || 0} onClick={() => triggerCatastrophicEvent('GLACIATION')} variant="blue" />
                {era === 'ANTHROPOCENE' && (
                  <CatastropheButton title="Biosphere Geo-Engineering" desc="Capture carbon & balance biosphere equilibrium" icon="🌐" cooldown={catastropheCooldowns?.GEOENGINEERING || 0} onClick={() => triggerCatastrophicEvent('GEOENGINEERING')} variant="cyan" />
                )}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-cyan-500/20">
              <div className="flex justify-between items-center mb-2.5">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Atmospheric Column</h3>
                <span className="text-[10px] text-cyan-400 font-mono">UV: {ecoMetrics.surfaceUVFlux}%</span>
              </div>
              <GasBar label="N₂ (Nitrogen)" percent={atmosphere.nitrogen} color="bg-slate-400" />
              <GasBar label="O₂ (Oxygen)" percent={atmosphere.oxygen} color="bg-sky-400" />
              <GasBar label="CO₂ (Carbon Dioxide)" percent={atmosphere.co2} color="bg-rose-500" />
              <GasBar label="CH₄ (Methane)" percent={atmosphere.methane * 100} color="bg-amber-400" />
            </div>
          </div>

          {/* CENTER COLUMN: Interactive Planetary Globe */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#090e1a]/80 backdrop-blur-xl border border-cyan-500/20 rounded-3xl relative overflow-hidden p-6 shadow-2xl">
            {activeCatastrophe && (
              <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 px-5 py-2 rounded-2xl bg-red-950/90 border border-red-500/50 backdrop-blur-xl flex items-center gap-3 shadow-2xl animate-pulse">
                <span className="text-xl">{activeCatastrophe.icon}</span>
                <div>
                  <div className="text-xs font-black text-red-200 uppercase tracking-widest">{activeCatastrophe.label}</div>
                  <div className="text-[10px] font-mono text-red-400">Duration remaining: {activeCatastrophe.duration.toFixed(0)}s</div>
                </div>
              </div>
            )}

            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => setGlobeMode(globeMode === '3d' ? '2d' : '3d')}
                className="px-3 py-1 rounded-xl bg-[#060a14]/90 border border-cyan-500/40 text-cyan-300 font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-cyan-950/60 transition-all cursor-pointer"
              >
                {globeMode === '3d' ? '🌐 3D GLSL Globe' : '⭕ 2D Atlas'}
              </button>
            </div>

            <div className="relative flex items-center justify-center my-auto">
              {globeMode === '3d' ? (
                <PlanetGlobe3D era={era} temperature={temperature} atmosphere={atmosphere} ecoMetrics={ecoMetrics} activeCatastrophe={activeCatastrophe} />
              ) : (
                <>
                  <div className={`w-72 h-72 sm:w-84 sm:h-84 md:w-96 md:h-96 rounded-full transition-all duration-1000 ${atmosphereGlow}`} />
                  <div className={`absolute w-72 h-72 sm:w-84 sm:h-84 md:w-96 md:h-96 rounded-full border shadow-[inset_-35px_-35px_120px_rgba(0,0,0,0.95)] transition-all duration-1000 overflow-hidden ${earthStyle}`}>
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
              )}
            </div>

            <div className="mt-auto px-5 py-2.5 bg-[#060a14]/90 border border-cyan-500/30 rounded-2xl flex flex-wrap items-center justify-center gap-5 backdrop-blur-xl shadow-xl font-mono text-xs">
              <span className="text-slate-300 flex items-center gap-1.5"><span className="text-cyan-400">🌡️</span> Temp: <strong className="text-white">{tempC}°C</strong></span>
              <span className="text-slate-300 flex items-center gap-1.5"><span className="text-teal-400">🌊</span> Ocean pH: <strong className="text-white">{ph.toFixed(2)}</strong></span>
              <span className="text-slate-300 flex items-center gap-1.5"><span className="text-amber-400">☀️</span> Surface UV: <strong className="text-white">{ecoMetrics.surfaceUVFlux}%</strong></span>
              <span className="text-slate-300 flex items-center gap-1.5"><span className="text-indigo-400">🧠</span> EQ: <strong className="text-white">{ecoMetrics.cephalizationIndex.toFixed(2)}</strong></span>
            </div>
          </div>

          {/* RIGHT COLUMN: Cladogram, Neural Metrics, Species & Fossils */}
          <PlanetaryRightColumn
            TABS={TABS}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            cladogram={cladogram}
            selectedClade={selectedClade}
            setSelectedClade={setSelectedClade}
            ecoMetrics={ecoMetrics}
            species={species}
            compiledGenome={compiledGenome}
            timeWarp={timeWarp}
            setTimeWarp={setTimeWarp}
          />
        </div>
      )}
    </div>
  );
};

export default PlanetaryView;
