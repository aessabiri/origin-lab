/**
 * Candidate Target Exoplanets for the USV Demiurge Ark (Phase 19)
 *
 * Couples Galaxy Astrogation Terminus selection directly into:
 * - Deck 04 (Biology): High-UV red-dwarf flare survival gating (TRAPPIST-1e)
 * - Deck 05 (Anatomy): Gravitational skeletal load (Kepler-452b 1.65G) & Hill O2 pO2 (Gliese-667Cc)
 * - Deck 06 (Planetary): Initial greenhouse temperature, CO2/O2 atmosphere, ice-albedo & UV flux
 */

export const CANDIDATE_EXOPLANETS = [
  {
    id: 'sol_iii_earth',
    name: 'Earth (Sol-III)',
    classLabel: 'Temperate Rocky Terrestria',
    habitabilityScore: 88,
    gravityG: 1.0,
    atmosphere: 'N₂/O₂ Temperate',
    alveolarPO2MmHg: 95,
    uvFluxMultiplier: 1.0,
    requiresUvStressPass: false,
    minUnlockSectorId: 'sec_06_proto_disk',
    survivalBrief:
      'Balanced 1.00G gravity and moderate solar UV. Ideal baseline biosphere.',
    initialPlanetaryEnv: {
      temperature: 312,
      ph: 6.8,
      surfaceUVFlux: 85,
      iceAlbedoFraction: 0.12,
      atmosphere: { nitrogen: 78, oxygen: 0.2, co2: 12.0, methane: 0.02 },
    },
  },
  {
    id: 'kepler_452b',
    name: 'Kepler-452b',
    classLabel: 'High-Gravity Super-Earth',
    habitabilityScore: 82,
    gravityG: 1.65,
    atmosphere: 'Dense N₂/CO₂ Silicate',
    alveolarPO2MmHg: 98,
    uvFluxMultiplier: 1.15,
    requiresUvStressPass: false,
    minUnlockSectorId: 'sec_08_archean_orbit',
    survivalBrief:
      '1.65G surface gravity demands reinforced trabecular BMD & Collagen I purity (≥ 1.65G load capacity) in Med-Bay.',
    initialPlanetaryEnv: {
      temperature: 296,
      ph: 7.4,
      surfaceUVFlux: 92,
      iceAlbedoFraction: 0.08,
      atmosphere: { nitrogen: 76, oxygen: 0.5, co2: 8.5, methane: 0.01 },
    },
  },
  {
    id: 'trappist_1e',
    name: 'TRAPPIST-1e',
    classLabel: 'M-Dwarf Flare Ocean World',
    habitabilityScore: 76,
    gravityG: 0.93,
    atmosphere: 'Tidal H₂O/CO₂ Marine',
    alveolarPO2MmHg: 90,
    uvFluxMultiplier: 2.4,
    requiresUvStressPass: true,
    minUnlockSectorId: 'sec_09_biosphere_insertion',
    survivalBrief:
      '2.4× red-dwarf UV superflares require passing Stop 3 UV Burst trial (or Nucleus + ≥ 2 folded proteins) before LUCA survives ocean seeding.',
    initialPlanetaryEnv: {
      temperature: 282,
      ph: 7.6,
      surfaceUVFlux: 195,
      iceAlbedoFraction: 0.22,
      atmosphere: { nitrogen: 74, oxygen: 0.1, co2: 6.0, methane: 0.03 },
    },
  },
  {
    id: 'gliese_667cc',
    name: 'Gliese-667Cc',
    classLabel: 'Thin-O₂ Cryo-Margin World',
    habitabilityScore: 71,
    gravityG: 0.72,
    atmosphere: 'Thin Sub-Alpine N₂/CO₂',
    alveolarPO2MmHg: 68,
    uvFluxMultiplier: 0.85,
    requiresUvStressPass: false,
    minUnlockSectorId: 'sec_10_eden_terminus',
    survivalBrief:
      'Starts in Snowball Ice-Albedo lock (254 K) with thin 68 mmHg alveolar pO₂; outgas volcanic CO₂ ≥ 0.8% to thaw and maintain high Hb purity.',
    initialPlanetaryEnv: {
      temperature: 254,
      ph: 7.9,
      surfaceUVFlux: 68,
      iceAlbedoFraction: 0.58,
      atmosphere: { nitrogen: 82, oxygen: 0.1, co2: 0.35, methane: 0.01 },
    },
  },
];

export function getExoplanetById(id) {
  return CANDIDATE_EXOPLANETS.find((e) => e.id === id) || null;
}

// Zero-dependency listener registry so store.js can notify lazy-loaded sub-lab stores
// without introducing circular ES module dependencies or bloating the entry chunk.
const exoplanetListeners = new Set();

export function registerExoplanetListener(listener) {
  if (typeof listener !== 'function') return () => {};
  exoplanetListeners.add(listener);
  return () => exoplanetListeners.delete(listener);
}

export function broadcastExoplanetSelection(exoplanet) {
  if (!exoplanet) return;
  exoplanetListeners.forEach((fn) => {
    try {
      fn(exoplanet);
    } catch (_) {}
  });
}
