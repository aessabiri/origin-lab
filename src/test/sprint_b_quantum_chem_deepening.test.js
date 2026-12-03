import { describe, it, expect, beforeEach } from 'vitest';
import {
  ATOMIC_ORBITAL_DATA,
  buildQuantumAtomDescriptor,
} from '../particle-lab/utils/atomicOrbitalGenerator.js';
import {
  ALPHA_COLLIDER_CHANNELS,
  executeColliderChannel,
} from '../particle-lab/components/AlphaColliderPanel.jsx';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry.js';
import { REACTIONS } from '../chemistry-lab/data/reactions.js';
import { useInventory } from '../store/inventory.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import { useStore } from '../store.js';

describe('Sprint B — 118-Element Orbitals, Alpha-Ladder Collider & Semiconductor Chemistry', () => {
  beforeEach(() => {
    useInventory.getState().resetUniverse();
    useChemistryStore.getState().resetLab();
    useStore.setState({ isSandboxMode: false, simulationMode: 'campaign' });
  });

  it('covers all 118 elements (Z = 1..118) with deterministic Aufbau/Madelung configurations', () => {
    const keys = Object.keys(ATOMIC_ORBITAL_DATA);
    expect(keys).toHaveLength(118);
    expect(ATOMIC_ORBITAL_DATA.hydrogen.Z).toBe(1);
    expect(ATOMIC_ORBITAL_DATA.hydrogen.symbol).toBe('H');
    expect(ATOMIC_ORBITAL_DATA.oganesson.Z).toBe(118);
    expect(ATOMIC_ORBITAL_DATA.oganesson.symbol).toBe('Og');

    // Verify key Madelung ground-state anomalies (Cr, Cu, Mo, Ag, Au)
    expect(buildQuantumAtomDescriptor(24).fullConfig).toContain('4s¹');
    expect(buildQuantumAtomDescriptor(24).fullConfig).toContain('3d⁵');
    expect(buildQuantumAtomDescriptor(29).fullConfig).toContain('4s¹');
    expect(buildQuantumAtomDescriptor(29).fullConfig).toContain('3d¹⁰');
    expect(buildQuantumAtomDescriptor(42).fullConfig).toContain('5s¹');
    expect(buildQuantumAtomDescriptor(47).fullConfig).toContain('4d¹⁰');
    expect(buildQuantumAtomDescriptor(79).fullConfig).toContain('5d¹⁰');

    const desc79 = buildQuantumAtomDescriptor(79);
    expect(desc79.symbol).toBe('Au');
    expect(desc79.Z).toBe(79);
    expect(desc79.hasF).toBe(true);
  });

  it('executes Alpha-Ladder nucleosynthesis channels cleanly on the Universal Ledger', () => {
    expect(ALPHA_COLLIDER_CHANNELS.length).toBeGreaterThanOrEqual(8);

    // Seed 3 Helium atoms -> Triple-Alpha -> 1 Carbon
    useInventory.getState().addResource('elements', 'helium', 3);
    const ok = executeColliderChannel('triple_alpha');
    expect(ok).toBe(true);
    expect(useInventory.getState().elements.helium).toBe(0);
    expect(useInventory.getState().elements.carbon).toBe(1);

    // Insufficient feedstock returns false
    const failRes = executeColliderChannel('triple_alpha');
    expect(failRes).toBe(false);
  });

  it('registers semiconductor & metallurgy compounds and reactions in MATTER_DEFINITIONS and REACTIONS', () => {
    ['ultrapure-silicon', 'n-doped-silicon', 'p-doped-silicon', 'refined-copper'].forEach((id) => {
      expect(MATTER_DEFINITIONS[id]).toBeDefined();
      expect(MATTER_DEFINITIONS[id].isChemical).toBe(true);
      const hasRxn = REACTIONS.some((r) => r.outputs && r.outputs[id]);
      expect(hasRxn).toBe(true);
    });
  });

  it('allows Chemistry Lab addToVessel to pour elements/compounds directly from live useInventory', () => {
    useInventory.getState().addResource('elements', 'silicon', 2);
    useChemistryStore.getState().addToVessel('beaker', 'silicon', 1);
    expect(useChemistryStore.getState().vessels.beaker.contents.silicon).toBe(1);
  });
});
