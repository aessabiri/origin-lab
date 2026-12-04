import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { useInventory } from '../store/inventory.js';
import {
  usePlanetaryStore,
  INITIAL_CLADOGRAM,
  computeGeochemicalThermostat,
} from '../store/planetaryStore.js';
import { useBioStore } from '../biology-lab/store.js';
import DarwinianPetriDish from '../biology-lab/components/assembly/DarwinianPetriDish.jsx';
import {
  computeHillOxygenSaturation,
  computeSystemicHomeostasis,
} from '../anatomy-lab/store.js';

describe('Phase 8 — Unified Economy (P1), Branching Niches & Thermostats (P2), Darwinian Petri Dish (P3) & Hill Physiology', () => {
  beforeEach(() => {
    useInventory.getState().resetUniverse();
    usePlanetaryStore.getState().resetPlanet();
    useBioStore.setState({
      agents: [],
      foodItems: [],
      toxins: [],
      isRunning: false,
      soup: { glucose: 100, aminoAcids: 50, lipids: 20 },
    });
  });

  it('P1: enforces standard, strict mass-conservation, and pure blueprint modes in useInventory', () => {
    const inv = useInventory.getState();
    expect(inv.ledgerMode).toBe('standard');

    // Strict mode: consumeResource depletes stock and rejects insufficient quantity
    inv.setLedgerMode('strict');
    inv.addResource('compounds', 'water', 5);
    expect(useInventory.getState().consumeResource('compounds', 'water', 3)).toBe(true);
    expect(useInventory.getState().compounds.water).toBe(2);
    expect(useInventory.getState().consumeResource('compounds', 'water', 4)).toBe(false);
    expect(useInventory.getState().compounds.water).toBe(2);

    // Blueprint mode: executeTransaction produces outputs without depleting input stock
    useInventory.getState().setLedgerMode('blueprint');
    useInventory.getState().addResource('elements', 'helium', 1);
    const txOk = useInventory.getState().executeTransaction(
      [{ category: 'elements', type: 'helium', amount: 3 }],
      [{ category: 'elements', type: 'carbon', amount: 1 }]
    );
    expect(txOk).toBe(true);
    expect(useInventory.getState().elements.helium).toBe(1);
    expect(useInventory.getState().elements.carbon).toBe(1);

    // Cycle order: blueprint -> standard -> strict
    useInventory.getState().cycleLedgerMode();
    expect(useInventory.getState().ledgerMode).toBe('standard');
    useInventory.getState().cycleLedgerMode();
    expect(useInventory.getState().ledgerMode).toBe('strict');
  });

  it('P2: models Mesozoic Sauropsida dominance and K-Pg Chicxulub ecological release to Synapsida', () => {
    expect(INITIAL_CLADOGRAM).toHaveLength(11);
    const store = usePlanetaryStore.getState();
    store.seedPlanet({ name: 'LUCA', traits: { phototroph: true } });

    // Evolve until Tetrapoda unlocks (Mesozoic canopy)
    for (let i = 0; i < 60; i++) {
      usePlanetaryStore.getState().evolveStep(25, {});
      if (usePlanetaryStore.getState().cladogram.find((c) => c.id === 'tetrapoda')?.unlocked) {
        break;
      }
    }

    const preImpact = usePlanetaryStore.getState();
    expect(preImpact.cladogram.find((c) => c.id === 'tetrapoda')?.unlocked).toBe(true);
    expect(preImpact.nicheDominance.dominantBranch).toBe('sauropsida');
    expect(preImpact.nicheDominance.sauropsidaShare).toBeGreaterThan(preImpact.nicheDominance.synapsidaShare);
    expect(preImpact.nicheDominance.kpgBottleneckCleared).toBe(false);

    // Trigger Chicxulub Asteroid Impact -> K-Pg ecological release flips dominance to Synapsida
    usePlanetaryStore.getState().triggerCatastrophicEvent('ASTEROID_IMPACT');
    const postImpact = usePlanetaryStore.getState();
    expect(postImpact.nicheDominance.kpgBottleneckCleared).toBe(true);
    expect(postImpact.nicheDominance.dominantBranch).toBe('synapsida');
    expect(postImpact.nicheDominance.synapsidaShare).toBeGreaterThan(postImpact.nicheDominance.sauropsidaShare);
  });

  it('P2: models Walker Carbonate-Silicate Weathering Thermostat and Snowball Earth Ice-Albedo Hysteresis', () => {
    // Higher temperature accelerates silicate weathering CO2 drawdown
    const cool = computeGeochemicalThermostat({ temperature: 288, co2: 1.5, iceAlbedoFraction: 0.12 }, 5);
    const warm = computeGeochemicalThermostat({ temperature: 310, co2: 1.5, iceAlbedoFraction: 0.12 }, 5);
    expect(warm.weatheringFlux).toBeGreaterThan(cool.weatheringFlux);
    expect(warm.nextCO2).toBeLessThan(1.5);

    // Sub-258K triggers Snowball Earth ice-albedo surge and locks under low CO2
    const freeze = computeGeochemicalThermostat({ temperature: 245, co2: 0.04, iceAlbedoFraction: 0.7 }, 5);
    expect(freeze.nextIce).toBeGreaterThanOrEqual(0.7);
    expect(freeze.weatheringFlux).toBe(0);

    // Volcanic CO2 >= 0.8% breaks Snowball hysteresis and melts ice sheet
    const thaw = computeGeochemicalThermostat({ temperature: 265, co2: 1.2, iceAlbedoFraction: 0.78 }, 5);
    expect(thaw.nextIce).toBeLessThan(0.78);
  });

  it('P3: mounts DarwinianPetriDish with auto-inoculation, glucose feeding, and Seed Fittest to Earth', () => {
    const { getByTestId, getByText } = render(<DarwinianPetriDish />);
    expect(getByTestId('darwinian-petri-dish')).toBeTruthy();

    // Auto-inoculation populates diverse microbial ecosystem
    expect(useBioStore.getState().agents.length).toBeGreaterThanOrEqual(10);

    // Feed +50 Glucose button updates soup
    const beforeGlucose = useBioStore.getState().soup.glucose;
    fireEvent.click(getByText(/50 Glucose/i));
    expect(useBioStore.getState().soup.glucose).toBe(beforeGlucose + 50);

    // Seed Fittest Survivor to Earth populates planetary store
    fireEvent.click(getByText(/Seed Fittest Survivor to Earth/i));
    const seeded = usePlanetaryStore.getState().seededOrganism;
    expect(seeded).toBeTruthy();
    expect(seeded.name).toContain('Darwinian LUCA');
    expect(seeded.traits.fitness).toBeGreaterThanOrEqual(70);
  });

  it('Scale 5 Physiology: models sigmoidal Hill O2-Hemoglobin saturation and rightward Bohr acidosis shift', () => {
    const normal = computeHillOxygenSaturation({ pO2MmHg: 95, bloodPh: 7.4, tempC: 37.0, hbPurity: 100 });
    expect(normal.effectiveP50MmHg).toBe(26.6);
    expect(normal.arterialSaO2Pct).toBeGreaterThan(96);

    const halfSat = computeHillOxygenSaturation({ pO2MmHg: 26.6, bloodPh: 7.4, tempC: 37.0, hbPurity: 100 });
    expect(halfSat.arterialSaO2Pct).toBeCloseTo(50.0, 0);

    // Bohr effect: acidosis (pH 7.1) shifts P50 rightward (> 35 mmHg)
    const acidosis = computeHillOxygenSaturation({ pO2MmHg: 95, bloodPh: 7.1, tempC: 37.0, hbPurity: 100 });
    expect(acidosis.effectiveP50MmHg).toBeGreaterThan(35);

    // Homeostasis engine exposes arterialSaO2Pct and effectiveP50MmHg
    const homeo = computeSystemicHomeostasis({
      bioprintedTissues: { endothelial: true, visceral: true },
      assembledBones: [],
      proteinPurityScores: { hemoglobin: 95 },
    });
    expect(homeo.arterialSaO2Pct).toBeGreaterThan(90);
    expect(homeo.effectiveP50MmHg).toBe(26.6);
  });
});
