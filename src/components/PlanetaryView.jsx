import React, { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useStore } from '../store';
import PlanetGlobe3D from './PlanetGlobe3D';
import {
  TerraformControl,
  TerraformDualControl,
  CatastropheButton,
  GasBar,
  PlanetaryRightColumn,
  PlanetaryTopBar,
  Atlas2DFallback,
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
  const [globeTool, setGlobeTool] = useState('seed'); // 'seed' | 'strike'
  const [timeWarp, setTimeWarp] = useState(1);
  const [showCatastrophes, setShowCatastrophes] = useState(false);
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);
  const setIsBirthModalOpen = useStore((s) => s.setIsBirthModalOpen);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const targetPlanet = useStore((s) => s.targetPlanet);
  const isHomininiUnlocked = Boolean(cladogram?.some((c) => c.id === 'hominini' && c.unlocked));

  const tempC = (temperature - 273.15).toFixed(1);
  const centerColClass =
    isLeftOpen && isRightOpen
      ? 'lg:col-span-6'
      : isLeftOpen || isRightOpen
      ? 'lg:col-span-9'
      : 'lg:col-span-12';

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

  const handleGlobeSurfaceAction = useCallback(
    ({ mode, latDeg, lonDeg }) => {
      const coord = `${Math.abs(latDeg).toFixed(0)}°${latDeg >= 0 ? 'N' : 'S'}, ${Math.abs(lonDeg).toFixed(0)}°${lonDeg >= 0 ? 'E' : 'W'}`;
      if (mode === 'strike') {
        triggerCatastrophicEvent('ASTEROID_IMPACT');
        useStore.getState().showMessage(`☄️ Bolide Impact at ${coord} — Shockwave & ejecta plume active!`);
      } else {
        updateAtmosphere('oxygen', 0.4);
        evolveStep(2, {});
        useStore.getState().showMessage(`🌱 Biome seeded at ${coord} (+0.4% O₂ photosynthetic bloom)`);
      }
    },
    [triggerCatastrophicEvent, updateAtmosphere, evolveStep]
  );

  return (
    <div className="w-full h-full bg-[#070a13] text-white p-2.5 lg:p-3 overflow-hidden relative flex flex-col gap-2.5 font-sans select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(56,189,248,0.07),transparent_50%),radial-gradient(circle_at_80%_75%,rgba(16,185,129,0.06),transparent_50%)] pointer-events-none" />

      <PlanetaryTopBar
        era={era}
        tempC={tempC}
        ph={ph}
        ecoMetrics={ecoMetrics}
        atmosphere={atmosphere}
        activeTab={activeTab}
        TABS={TABS}
        setActiveTab={setActiveTab}
        isHomininiUnlocked={isHomininiUnlocked}
        onOpenBirthModal={() => setIsBirthModalOpen(true)}
        isLeftOpen={isLeftOpen}
        onToggleLeft={() => setIsLeftOpen((v) => !v)}
        isRightOpen={isRightOpen}
        onToggleRight={() => setIsRightOpen((v) => !v)}
      />

      {activeTab === TABS.MORPHOGENESIS ? (
        <div className="z-10 flex-1 min-h-0 rounded-2xl overflow-hidden border border-teal-500/30">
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 z-10 flex-1 min-h-0 overflow-hidden">
          {/* LEFT COLUMN: Collapsible Terraforming & Catastrophes */}
          {isLeftOpen && (
          <div className="lg:col-span-3 min-h-0 bg-[#0c1220]/90 backdrop-blur-2xl border border-cyan-500/20 rounded-2xl p-3 flex flex-col gap-3 shadow-2xl overflow-y-auto custom-scrollbar">
            <div>
              <h2 className="text-xs font-black text-cyan-300 border-b border-cyan-500/20 pb-2 uppercase tracking-wider flex items-center gap-2 mb-2.5">
                <span>⚙️</span> Terraforming Controls
              </h2>
              <div className="space-y-2">
                <TerraformControl title="Volcano Outgassing" desc="Inject +0.5% CO2 into atmosphere" action={() => updateAtmosphere('co2', 0.5)} actionLabel="+ Degas CO2" icon="🌋" />
                <TerraformDualControl title="Ocean Thermal Regulator" desc={`Surface Temp: ${tempC}°C (${temperature.toFixed(0)} K)`} actionPlus={() => changeTemperature(5)} actionMinus={() => changeTemperature(-5)} icon="🌊" />
                <TerraformControl title="Albedo Solar Filter" desc="Regulate solar irradiance (-5K)" action={() => changeTemperature(-5)} actionLabel="- Cool Albedo" icon="☀️" />
              </div>
            </div>

            <div>
              <button
                type="button"
                aria-expanded={showCatastrophes}
                onClick={() => setShowCatastrophes((v) => !v)}
                className="w-full py-2 px-2.5 rounded-xl bg-[#080f1d] hover:bg-[#0d1629] border border-amber-400/30 text-xs font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span>☄️</span>
                  <span>Extinction &amp; Geo-Events</span>
                </span>
                <span>{showCatastrophes ? '▴' : '▾'}</span>
              </button>
              {showCatastrophes && (
                <div className="space-y-2 mt-2.5">
                  <CatastropheButton title="Supervolcano Eruption" desc="Volcanic winter, acidifies ocean, -40% biomass" icon="🌋" cooldown={catastropheCooldowns?.SUPERVOLCANO || 0} onClick={() => triggerCatastrophicEvent('SUPERVOLCANO')} variant="red" />
                  <CatastropheButton title="Chicxulub Asteroid Strike" desc="Mass extinction, firestorms, -75% biomass" icon="☄️" cooldown={catastropheCooldowns?.ASTEROID_IMPACT || 0} onClick={() => triggerCatastrophicEvent('ASTEROID_IMPACT')} variant="amber" />
                  <CatastropheButton title="Carrington Solar Flare" desc="Strips ozone, radiation mutagenic surge" icon="☀️" cooldown={catastropheCooldowns?.SOLAR_SUPERFLARE || 0} onClick={() => triggerCatastrophicEvent('SOLAR_SUPERFLARE')} variant="yellow" />
                  <CatastropheButton title="Cryogenian Snowball Freeze" desc="Global glaciation plunge, runaway albedo" icon="❄️" cooldown={catastropheCooldowns?.GLACIATION || 0} onClick={() => triggerCatastrophicEvent('GLACIATION')} variant="blue" />
                  {era === 'ANTHROPOCENE' && (
                    <CatastropheButton title="Biosphere Geo-Engineering" desc="Capture carbon & balance biosphere equilibrium" icon="🌐" cooldown={catastropheCooldowns?.GEOENGINEERING || 0} onClick={() => triggerCatastrophicEvent('GEOENGINEERING')} variant="cyan" />
                  )}
                </div>
              )}
            </div>

            <div className="mt-auto pt-3 border-t border-cyan-500/20">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">Atmospheric Column</h3>
                <span className="text-[10px] text-cyan-400 font-mono">UV: {ecoMetrics.surfaceUVFlux}%</span>
              </div>
              <GasBar label="N₂ (Nitrogen)" percent={atmosphere.nitrogen} color="bg-slate-400" />
              <GasBar label="O₂ (Oxygen)" percent={atmosphere.oxygen} color="bg-sky-400" />
              <GasBar label="CO₂ (Carbon Dioxide)" percent={atmosphere.co2} color="bg-rose-500" />
              <GasBar label="CH₄ (Methane)" percent={atmosphere.methane * 100} color="bg-amber-400" />
            </div>
          </div>
          )}

          {/* CENTER COLUMN: Interactive 3D Planetary Globe */}
          <div
            data-planetary-globe-stage
            className={`${centerColClass} min-h-0 flex flex-col items-center justify-center bg-[#090e1a]/80 backdrop-blur-xl border border-cyan-500/20 rounded-2xl relative overflow-hidden p-3 shadow-2xl`}
          >
            {activeCatastrophe && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-2xl bg-red-950/90 border border-red-500/50 backdrop-blur-xl flex items-center gap-2.5 shadow-2xl animate-pulse">
                <span className="text-lg">{activeCatastrophe.icon}</span>
                <div>
                  <div className="text-[11px] font-black text-red-200 uppercase tracking-widest">{activeCatastrophe.label}</div>
                  <div className="text-[9.5px] font-mono text-red-400">Remaining: {activeCatastrophe.duration.toFixed(0)}s</div>
                </div>
              </div>
            )}

            <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-[#060a14]/90 border border-cyan-500/30 rounded-xl p-0.5 text-[9px] font-mono">
                <button
                  type="button"
                  onClick={() => setGlobeTool('seed')}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                    globeTool === 'seed' ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🌱 Seed Biome
                </button>
                <button
                  type="button"
                  onClick={() => setGlobeTool('strike')}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                    globeTool === 'strike' ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ☄️ Bolide Strike
                </button>
              </div>
              <button
                type="button"
                onClick={() => setGlobeMode(globeMode === '3d' ? '2d' : '3d')}
                className="px-2.5 py-1 rounded-xl bg-[#060a14]/90 border border-cyan-500/40 text-cyan-300 font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-cyan-950/60 transition-all cursor-pointer"
              >
                {globeMode === '3d' ? '🌐 3D GLSL' : '⭕ 2D Atlas'}
              </button>
            </div>

            <div className="relative flex-1 w-full flex items-center justify-center min-h-0">
              {globeMode === '3d' ? (
                <PlanetGlobe3D
                  era={era}
                  temperature={temperature}
                  atmosphere={atmosphere}
                  ecoMetrics={ecoMetrics}
                  activeCatastrophe={activeCatastrophe}
                  interactionMode={globeTool}
                  onGlobeSurfaceAction={handleGlobeSurfaceAction}
                  targetPlanet={targetPlanet}
                />
              ) : (
                <Atlas2DFallback era={era} temperature={temperature} activeCatastrophe={activeCatastrophe} />
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Collapsible Cladogram, Neural Metrics, Species & Fossils */}
          {isRightOpen && (
            <PlanetaryRightColumn
              className="lg:col-span-3"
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
          )}
        </div>
      )}
    </div>
  );
};

export default PlanetaryView;
