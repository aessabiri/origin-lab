/**
 * Physical 3D Biosphere Uniform Bridge (Deck 6 planetaryStore <-> Deck 1 EarthStage & PlanetGlobe3D).
 * Decouples Snowball ice cover, Anthropocene night-side city lights, and Rayleigh/CO2 atmospheric tint
 * from the single coarse `evolution` scalar so warm Proterozoic never freezes and dinosaurs never have streetlights.
 */

export const ERA_EVOLUTION_MAP = {
  HADEAN: 0.15,
  ARCHEAN: 0.45,
  PROTEROZOIC: 0.7,
  PHANEROZOIC: 1.0,
  ANTHROPOCENE: 1.0,
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function computePhysicalPlanetUniforms({
  era = 'HADEAN',
  temperature = 288,
  atmosphere = { oxygen: 21, co2: 0.04 },
  ecoMetrics = { globalBiomass: 0, cognitiveComplexity: 0 },
  activeCatastrophe = null,
  fallbackEvolution = null,
} = {}) {
  const evolution = fallbackEvolution ?? ERA_EVOLUTION_MAP[era] ?? 0.15;

  const isGlaciation = activeCatastrophe?.type === 'GLACIATION';
  const uIceFraction = isGlaciation
    ? 1.0
    : era === 'HADEAN'
      ? 0.0
      : clamp((268.0 - (Number.isFinite(temperature) ? temperature : 288)) / 28.0, 0.0, 1.0);

  const cog = Number(ecoMetrics?.cognitiveComplexity ?? 0);
  const uCivLights =
    era === 'ANTHROPOCENE' || cog >= 85
      ? clamp(Math.max(0.45, cog / 100.0), 0.0, 1.0)
      : 0.0;

  const biomassBase = era === 'PHANEROZOIC' || era === 'ANTHROPOCENE' ? 0.65 : 0.0;
  const uBiomassCover = clamp(
    Math.max(biomassBase, Number(ecoMetrics?.globalBiomass ?? 0) / 100.0),
    0.0,
    1.0
  );

  const uO2Atm = clamp(Number(atmosphere?.oxygen ?? 0) / 21.0, 0.0, 1.5);
  const uCO2Atm = clamp(Number(atmosphere?.co2 ?? 0.04) / 5.0, 0.0, 1.5);

  return {
    evolution,
    uIceFraction,
    uCivLights,
    uBiomassCover,
    uO2Atm,
    uCO2Atm,
  };
}
