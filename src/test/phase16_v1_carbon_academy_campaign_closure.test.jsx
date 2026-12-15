import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BioModeSelector from '../biology-lab/components/BioModeSelector.jsx';
import Tutorials from '../components/Tutorials.jsx';
import StartPage from '../components/StartPage.jsx';
import { REACTIONS } from '../chemistry-lab/data/reactions.js';
import { PARTICLE_INFO } from '../constants/particles.js';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry.js';
import { verifyReactionConservation } from '../core/conservation/speciesFormulaRegistry.js';
import { computeNextStarshipObjective } from '../constants/starshipDecks.js';
import { executeColliderChannel } from '../particle-lab/components/AlphaColliderPanel.jsx';
import { compileAnatomyToGenome } from '../anatomy-lab/utils/blueprintCompiler.js';
import { useStore } from '../store.js';
import { useInventory } from '../store/inventory.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import { useBioStore } from '../biology-lab/store.js';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import { usePlanetaryStore } from '../store/planetaryStore.js';
import { resetAllOriginStores } from '../utils/storeReset.js';

describe('Phase 16 — v1.0 Carbon Release Polish, Zero-Stall Campaign Closure & 6-Deck Universal Academy', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.setState({ introComplete: true, simulationMode: 'campaign', isSandboxMode: false });
  });

  it('1. BioModeSelector displays 0/5 Organs on clean reset and accurately increments to 1/5 and 5/5', () => {
    const { rerender } = render(
      <BioModeSelector currentMode="organogenesis" setMode={() => {}} activeStage="organ" onSelectStop={() => {}} />
    );
    const organsBtn = screen.getByRole('button', { name: /5\. Organs/i });
    expect(organsBtn.textContent).toContain('0/5');
    expect(organsBtn.textContent).not.toContain('5/5');

    useAnatomyStore.getState().fabricateOrganForAnatomy('endothelial');
    rerender(
      <BioModeSelector currentMode="organogenesis" setMode={() => {}} activeStage="organ" onSelectStop={() => {}} />
    );
    expect(screen.getByRole('button', { name: /5\. Organs/i }).textContent).toContain('1/5');

    ['osteoid', 'myofibril', 'visceral', 'endothelial', 'neural'].forEach((id) =>
      useAnatomyStore.getState().fabricateOrganForAnatomy(id)
    );
    rerender(
      <BioModeSelector currentMode="organogenesis" setMode={() => {}} activeStage="organ" onSelectStop={() => {}} />
    );
    expect(screen.getByRole('button', { name: /5\. Organs/i }).textContent).toContain('5/5');
  });

  it('2. Zero ghost catalysts across all REACTIONS and 100% Biology Stop 1-5 prebiotic reachability in Standard & Strict modes', () => {
    expect(REACTIONS.length).toBeGreaterThanOrEqual(125);

    for (const rxn of REACTIONS) {
      expect(verifyReactionConservation(rxn).balanced, `Unbalanced ${rxn.id}`).toBe(true);
      if (rxn.catalyst) {
        expect(
          Boolean(PARTICLE_INFO[rxn.catalyst] || MATTER_DEFINITIONS[rxn.catalyst]),
          `Ghost catalyst '${rxn.catalyst}' on ${rxn.id}`
        ).toBe(true);
      }
    }

    const colliderElements = [
      'hydrogen', 'helium', 'carbon', 'nitrogen', 'oxygen', 'sodium', 'magnesium',
      'aluminium', 'silicon', 'phosphorus', 'calcium', 'iron', 'copper', 'zinc', 'boron',
    ];
    const requiredBioPrecursors = [
      'water', 'ammonia', 'methane', 'glucose', 'glycerol', 'fatty-acid', 'phosphoric-acid',
      'adenine', 'ribose', 'nucleotide-a', 'glycine', 'glutamic-acid', 'arginine',
      'heme', 'nadh', 'phospholipid', 'dna',
    ];

    const computeReachable = (strictMode) => {
      const set = new Set(colliderElements);
      let changed = true;
      while (changed) {
        changed = false;
        for (const r of REACTIONS) {
          if (strictMode && r.isElementalShortcut) continue;
          const ins = Object.keys(r.inputs || {});
          if (ins.length > 0 && ins.every((i) => set.has(i))) {
            for (const out of Object.keys(r.outputs || {})) {
              if (!set.has(out)) {
                set.add(out);
                changed = true;
              }
            }
          }
        }
      }
      return set;
    };

    const stdReach = computeReachable(false);
    const strictReach = computeReachable(true);

    for (const compound of requiredBioPrecursors) {
      expect(stdReach.has(compound), `Unreachable in Standard mode: ${compound}`).toBe(true);
      expect(strictReach.has(compound), `Unreachable in Strict mode: ${compound}`).toBe(true);
    }
  });

  it('3. Live Chemistry transmuteContents unlocks synthesized molecules in Universal Ledger and advances Campaign Step 3', () => {
    useCosmicClockStore.setState({ cosmicAgeYears: 2e9 });
    const inv = useInventory.getState();
    inv.addResource('elements', 'carbon', 2);
    inv.addResource('elements', 'oxygen', 2);
    inv.addResource('elements', 'iron', 2);

    useChemistryStore.getState().transmuteContents('beaker', {}, { water: 2 });
    useChemistryStore.getState().transmuteContents('beaker', {}, { glucose: 1 });

    const discovered = useInventory.getState().discoveredItems;
    expect(discovered).toContain('water');
    expect(discovered).toContain('glucose');

    const obj = computeNextStarshipObjective({
      cosmicAgeYears: 2e9,
      elements: useInventory.getState().elements,
      compounds: useInventory.getState().compounds,
      discoveredItems: discovered,
    });
    expect(obj.stepIndex).toBe(4);
  });

  it('4. Zero-Stall 10-Step Campaign Playthrough E2E (Pure Quark/Hydrogen Start with autoHarvestEnabled=false -> Human Birth)', () => {
    useCosmicClockStore.setState({ cosmicAgeYears: 380000, autoHarvestEnabled: false });

    const getStep = () => {
      const inv = useInventory.getState();
      const bio = useBioStore.getState();
      const ana = useAnatomyStore.getState();
      const pla = usePlanetaryStore.getState();
      const clk = useCosmicClockStore.getState();
      const root = useStore.getState();
      return computeNextStarshipObjective({
        cosmicAgeYears: clk.cosmicAgeYears,
        elements: inv.elements,
        compounds: inv.compounds,
        discoveredItems: inv.discoveredItems,
        foldedProteins: bio.foldedProteins,
        assembledOrganelles: bio.assembledOrganelles,
        differentiatedCells: bio.differentiatedCells,
        engineeredTissues: bio.engineeredTissues,
        assembledBonesCount: ana.assembledBones.length,
        bioprintedTissues: ana.bioprintedTissues,
        compiledGenome: clk.compiledGenome,
        targetPlanet: root.targetPlanet,
        seededOrganism: pla.seededOrganism,
        atmosphere: pla.atmosphere,
        cladogram: pla.cladogram,
        campaignCompleted: root.campaignCompleted,
      });
    };

    // Step 1: Cosmic Epoch < 1.0 Ga
    expect(getStep().stepIndex).toBe(1);
    useCosmicClockStore.setState({ cosmicAgeYears: 2.0e9 });

    // Step 2: Pure Collider Nucleosynthesis from Hydrogen (crafted from Quarks + e-) -> He -> C, O, Mg, Si, Ca, Fe
    expect(getStep().stepIndex).toBe(2);
    useInventory.getState().addResource('elements', 'hydrogen', 140);
    for (let i = 0; i < 25; i++) expect(executeColliderChannel('pp_chain', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('triple_alpha', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('triple_alpha', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('triple_alpha', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('carbon_alpha', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('carbon_alpha', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('oxygen_neon_mg', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('silicon_forge', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('calcium_shell', { enforceEpochGate: true })).toBe(true);
    expect(executeColliderChannel('iron_peak', { enforceEpochGate: true })).toBe(true);

    // Step 3: Wet-Chem Prebiotic Synthesis
    expect(getStep().stepIndex).toBe(3);
    useChemistryStore.getState().transmuteContents('beaker', {}, { water: 2, glycine: 1 });

    // Step 4: Bio Stop 1 & 2 (Protein + Organelle)
    expect(getStep().stepIndex).toBe(4);
    useBioStore.setState({ foldedProteins: ['hemoglobin_subunit'] });
    useBioStore.getState().assembleCompleteOrganelle('mitochondrion');

    // Step 5: Bio Stop 3 & 4 (Cells & Tissues)
    expect(getStep().stepIndex).toBe(5);
    useBioStore.setState({
      differentiatedCells: ['cardiomyocyte'],
      engineeredTissues: ['cardiac_myocardium'],
    });

    // Step 6: LUCA Ocean Seeding
    expect(getStep().stepIndex).toBe(6);
    useBioStore.getState().seedCertifiedOrganismToEarth();

    // Step 7: Great Oxidation & Cambrian Body-Plan
    expect(getStep().stepIndex).toBe(7);
    usePlanetaryStore.setState((s) => ({
      atmosphere: { ...s.atmosphere, oxygen: 18 },
      cladogram: s.cladogram.map((c) => (c.id === 'cambrian' ? { ...c, unlocked: true } : c)),
    }));

    // Step 8: Evolve Hominini
    expect(getStep().stepIndex).toBe(8);
    usePlanetaryStore.setState((s) => ({
      cladogram: s.cladogram.map((c) => (c.id === 'hominini' ? { ...c, unlocked: true } : c)),
    }));

    // Step 9: Assemble 206 Bones + 5 Organ Systems + Compile DNA Seed
    expect(getStep().stepIndex).toBe(9);
    useAnatomyStore.getState().assembleAllBones();
    ['osteoid', 'myofibril', 'visceral', 'endothelial', 'neural'].forEach((id) =>
      useAnatomyStore.getState().synthesizeBioTissue(id)
    );
    const compiled = compileAnatomyToGenome(
      useAnatomyStore.getState().assembledBones,
      useAnatomyStore.getState().postureParams
    );
    useCosmicClockStore.getState().setCompiledGenome(compiled);

    // Step 10: Ready for Human Birth -> Awaken DEMIURGE-SAPIENS-001
    const finalStep = getStep();
    expect(finalStep.stepIndex).toBe(10);
    expect(finalStep.isReadyForBirth).toBe(true);

    const cert = useStore.getState().completeCampaignHumanBirth();
    expect(cert.id).toBe('DEMIURGE-SAPIENS-001');
    expect(useStore.getState().simulationMode).toBe('science_sandbox');
    expect(getStep().isCampaignComplete).toBe(true);
  });

  it('5. 6-Deck Universal Academy renders all 6 decks, searches 125 reactions, pins to Wet-Chem, and StartPage opens Academy', () => {
    const { unmount } = render(<Tutorials />);

    for (const label of [
      /01 • Cosmos/i,
      /02 • Physics/i,
      /03 • Chemistry/i,
      /04 • Biology/i,
      /05 • Anatomy/i,
      /06 • Planetary/i,
    ]) {
      expect(screen.getByRole('tab', { name: label })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('tab', { name: /03 • Chemistry/i }));
    const searchInput = screen.getByPlaceholderText(/Search 125 balanced reactions/i);
    fireEvent.change(searchInput, { target: { value: 'Bosch-Meiser' } });
    expect(screen.getByText(/Bosch-Meiser Urea Synthesis/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pin & Open/i }));
    expect(useStore.getState().currentView).toBe('chemistry');
    expect(useChemistryStore.getState().activeBioOrder?.compoundId).toBe('urea');
    unmount();

    useStore.setState({ introComplete: false, currentView: 'universe' });
    render(<StartPage />);
    fireEvent.click(screen.getByLabelText('Open Universal Academy'));
    expect(useStore.getState().currentView).toBe('tutorials');
    expect(useStore.getState().introComplete).toBe(true);
  });
});
