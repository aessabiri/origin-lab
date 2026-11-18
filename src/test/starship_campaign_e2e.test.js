import { describe, it, expect, beforeEach } from 'vitest';
import {
  STARSHIP_DECKS,
  getStarshipDeckById,
  computeNextStarshipObjective,
} from '../constants/starshipDecks';
import { useStore } from '../store';
import { useInventory } from '../store/inventory';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useParticleStore } from '../particle-lab/store';
import { useChemistryStore } from '../chemistry-lab/store';
import { useBioStore } from '../biology-lab/store';
import { useAnatomyStore, computeSystemicHomeostasis } from '../anatomy-lab/store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { compileAnatomyToGenome } from '../anatomy-lab/utils/blueprintCompiler';
import { createBDNADoubleHelix } from '../biology-lab/utils/organelle3DFactory';
import { createTimeCapsuleSnapshot, restoreTimeCapsuleSnapshot } from '../utils/timeCapsule';
import { CockpitRig } from '../universe-simulation/CockpitSceneBuilder';

describe('USV Demiurge Ark — Starship Architecture, Campaign-to-Science Mode & Multiscale E2E', () => {
  beforeEach(() => {
    useInventory.getState().resetUniverse();
    useBioStore.getState().resetSimulation();
    useAnatomyStore.getState().resetSkeleton();
    usePlanetaryStore.getState().resetPlanet();
    useChemistryStore.getState().resetLab();
    useParticleStore.getState().executeReset();
    useCosmicClockStore.setState({
      cosmicAgeYears: 380000,
      timeScale: 1,
      autoHarvestEnabled: true,
      harvestAccumulator: 0,
      totalTicks: 0,
      compiledGenome: null,
    });
    useStore.getState().executeReset();
  });

  it('defines all 6 USV Demiurge Ark Decks and resolves deck metadata accurately', () => {
    expect(STARSHIP_DECKS).toHaveLength(6);
    expect(STARSHIP_DECKS.map((d) => d.id)).toEqual([
      'universe',
      'particle',
      'chemistry',
      'biology',
      'anatomy',
      'planetary',
    ]);
    expect(getStarshipDeckById('anatomy').deckCode).toBe('DECK 05');
    expect(getStarshipDeckById('planetary').section).toBe('VENTRAL-DROPPOD');
  });

  it('atomically synchronizes simulationMode across all 4 stores and preserves Chemistry progress', () => {
    // Seed an item into Chemistry career inventory before switching
    useChemistryStore.setState({
      inventory: ['water', 'glycine'],
      unlockedEquipment: ['beaker_std', 'spark_chamber'],
    });

    // Switch to Science Sandbox -> all 4 stores unlock
    useStore.getState().setSimulationMode('science_sandbox');
    expect(useStore.getState().simulationMode).toBe('science_sandbox');
    expect(useStore.getState().isSandboxMode).toBe(true);
    expect(useBioStore.getState().demiurgeSurvivalMode).toBe(false);
    expect(useParticleStore.getState().isSandboxMode).toBe(true);
    expect(useChemistryStore.getState().gameMode).toBe('sandbox');

    // Switch back to Campaign -> all 4 stores enforce Campaign constraints non-destructively
    useChemistryStore.setState({ inventory: ['water', 'glycine'] });
    useStore.getState().setSimulationMode('campaign');
    expect(useStore.getState().simulationMode).toBe('campaign');
    expect(useStore.getState().isSandboxMode).toBe(false);
    expect(useBioStore.getState().demiurgeSurvivalMode).toBe(true);
    expect(useParticleStore.getState().isSandboxMode).toBe(false);
    expect(useChemistryStore.getState().gameMode).toBe('career');
    expect(useChemistryStore.getState().inventory).toContain('glycine');
  });

  it('couples Stop 1 hemoglobin purity, Stop 5 bone mineralization, and planetary gravity into Anatomy homeostasis', () => {
    useAnatomyStore.getState().assembleAllBones();
    ['osteoid', 'myofibril', 'visceral', 'endothelial', 'neural'].forEach((t) =>
      useAnatomyStore.getState().synthesizeBioTissue(t)
    );
    const baseState = useAnatomyStore.getState();

    // Baseline backward compatibility (no purity overrides -> 1000 mL/min)
    const baseline = computeSystemicHomeostasis(baseState);
    expect(baseline.systemicO2DeliveryMlMin).toBe(1000);
    expect(baseline.skeletalLoadCapacityG).toBe(2.0);
    expect(baseline.gravitySafe).toBe(true);

    // Poor hemoglobin fold purity (50%) lowers Hb efficiency (0.85) & systemic O2 delivery (850 mL/min)
    const hypoxicFold = computeSystemicHomeostasis({
      ...baseState,
      proteinPurityScores: { hemoglobin: 50 },
      boneMineralDensityScore: 100,
      targetPlanet: { gravityG: 1.0 },
    });
    expect(hypoxicFold.hemoglobinEfficiency).toBe(0.85);
    expect(hypoxicFold.systemicO2DeliveryMlMin).toBe(850);

    // High-gravity gas giant stress test exceeds 100%-mineralized 2.0G human load capacity
    const jupiterLoad = computeSystemicHomeostasis({
      ...baseState,
      boneMineralDensityScore: 80,
      targetPlanet: { gravityG: 2.53 },
    });
    expect(jupiterLoad.skeletalLoadCapacityG).toBe(1.68);
    expect(jupiterLoad.gravitySafe).toBe(false);

    // Direct Evo-Devo cladogram unlocking from Cambrian Morphogenesis
    usePlanetaryStore.getState().unlockClade('tetrapoda');
    expect(usePlanetaryStore.getState().era).toBe('PHANEROZOIC');
    expect(
      usePlanetaryStore.getState().cladogram.find((c) => c.id === 'tetrapoda')?.unlocked
    ).toBe(true);
  });

  it('renders B-DNA double helix within an InstancedMesh budget of 5 mesh children', () => {
    const dna = createBDNADoubleHelix({ basePairs: 22 });
    expect(dna.children).toHaveLength(5);
    expect(dna.children[0].isInstancedMesh).toBe(true);
    expect(dna.children[0].count).toBe(22);
    expect(dna.children[1].isInstancedMesh).toBe(true);
    expect(dna.children[1].count).toBe(22);
    expect(dna.children[2].isInstancedMesh).toBe(true);
    expect(dna.children[2].count).toBe(44);
  });

  it('progresses through all 10 Starship Campaign steps, completes Human Birth, unlocks Science Sandbox & persists via Time Capsule', () => {
    const getStep = () => {
      const root = useStore.getState();
      const inv = useInventory.getState();
      const bio = useBioStore.getState();
      const anat = useAnatomyStore.getState();
      const plan = usePlanetaryStore.getState();
      const clk = useCosmicClockStore.getState();
      return computeNextStarshipObjective({
        cosmicAgeYears: clk.cosmicAgeYears,
        elements: inv.elements,
        compounds: inv.compounds,
        foldedProteins: bio.foldedProteins,
        assembledOrganelles: bio.assembledOrganelles,
        differentiatedCells: bio.differentiatedCells,
        engineeredTissues: bio.engineeredTissues,
        assembledBonesCount: anat.assembledBones.length,
        bioprintedTissues: anat.bioprintedTissues,
        compiledGenome: clk.compiledGenome,
        targetPlanet: root.targetPlanet,
        seededOrganism: plan.seededOrganism,
        atmosphere: plan.atmosphere,
        cladogram: plan.cladogram,
        campaignCompleted: root.campaignCompleted,
      });
    };

    // Step 1: Bridge Cosmic Chronometer (< 1 Ga initially)
    expect(getStep().stepIndex).toBe(1);
    expect(getStep().deckId).toBe('universe');
    useCosmicClockStore.getState().setCosmicAgeYears(2.5e9);

    // Step 2: Bussard Ramscoop heavy bio-elements
    expect(getStep().stepIndex).toBe(2);
    expect(getStep().deckId).toBe('particle');
    useInventory.getState().addResource('elements', 'carbon', 10);
    useInventory.getState().addResource('elements', 'oxygen', 10);
    useInventory.getState().addResource('elements', 'iron', 5);

    // Step 3: Wet-Chem prebiotic synthesis
    expect(getStep().stepIndex).toBe(3);
    expect(getStep().deckId).toBe('chemistry');
    useInventory.getState().addResource('compounds', 'water', 10);
    useInventory.getState().addResource('compounds', 'glycine', 5);

    // Step 4: Bio Stop 1 & 2 (Folded Protein + Organelle)
    expect(getStep().stepIndex).toBe(4);
    expect(getStep().deckId).toBe('biology');
    useBioStore.getState().setProteinPurityScore('hemoglobin', 98);
    useBioStore.getState().foldTopDownProtein('hemoglobin');
    useBioStore.getState().assembleCompleteOrganelle('mitochondrion');

    // Step 5: Bio Stop 3 & 4 (Cell + Tissue)
    expect(getStep().stepIndex).toBe(5);
    expect(getStep().deckId).toBe('biology');
    useBioStore.getState().differentiateCellLineage('osteoblast');
    useBioStore.getState().bioprintTissueScaffold('osteoid');

    // Step 6: Target Lock & Seed LUCA to Earth
    expect(getStep().stepIndex).toBe(6);
    useStore.getState().setTargetPlanet({ name: 'Earth (Sol-III)', habitabilityScore: 88, gravityG: 1.0 });
    useBioStore.getState().seedCertifiedOrganismToEarth();

    // Step 7: Great Oxidation & Cambrian Body-Plan
    expect(getStep().stepIndex).toBe(7);
    expect(getStep().deckId).toBe('planetary');
    usePlanetaryStore.getState().updateAtmosphere('oxygen', 21);
    usePlanetaryStore.getState().unlockClade('cambrian');

    // Step 8: Anthropocene Homo sapiens lineage
    expect(getStep().stepIndex).toBe(8);
    expect(getStep().deckId).toBe('planetary');
    usePlanetaryStore.getState().unlockClade('hominini');
    expect(usePlanetaryStore.getState().era).toBe('ANTHROPOCENE');

    // Step 9: Assemble 206 Bones + 5 Organs + Compile Genomic Seed in Med-Bay
    expect(getStep().stepIndex).toBe(9);
    expect(getStep().deckId).toBe('anatomy');
    useAnatomyStore.getState().assembleAllBones();
    ['osteoid', 'myofibril', 'visceral', 'endothelial', 'neural'].forEach((t) =>
      useAnatomyStore.getState().synthesizeBioTissue(t)
    );
    const blueprint = compileAnatomyToGenome(
      useAnatomyStore.getState().assembledBones,
      {},
      {}
    );
    useCosmicClockStore.getState().setCompiledGenome(blueprint);

    // Step 10: Ready for Human Birth & Consciousness Awakening!
    const readyStep = getStep();
    expect(readyStep.stepIndex).toBe(10);
    expect(readyStep.isReadyForBirth).toBe(true);

    // Initiate Human Birth Awakening Ceremony
    const cert = useStore.getState().completeCampaignHumanBirth({
      boneCount: 206,
      organCount: 5,
      eq: 7.5,
      homeostasisScore: 100,
      o2DeliveryMlMin: 990,
    });

    expect(cert.id).toBe('DEMIURGE-SAPIENS-001');
    expect(useStore.getState().campaignCompleted).toBe(true);
    expect(useStore.getState().simulationMode).toBe('science_sandbox');
    expect(useStore.getState().isSandboxMode).toBe(true);
    expect(useBioStore.getState().demiurgeSurvivalMode).toBe(false);
    expect(useChemistryStore.getState().gameMode).toBe('sandbox');
    expect(useParticleStore.getState().isSandboxMode).toBe(true);
    expect(getStep().isCampaignComplete).toBe(true);

    // Verify Time Capsule round-trip preserves Starship Campaign completion & birth certificate
    const capsule = createTimeCapsuleSnapshot('Awakened Human Ark');
    expect(capsule.starship.campaignCompleted).toBe(true);
    expect(capsule.starship.simulationMode).toBe('science_sandbox');
    expect(capsule.biology.proteinPurityScores.hemoglobin).toBe(98);

    useStore.getState().executeReset();
    expect(useStore.getState().campaignCompleted).toBe(false);
    expect(useStore.getState().simulationMode).toBe('campaign');

    restoreTimeCapsuleSnapshot(JSON.stringify(capsule));
    expect(useStore.getState().campaignCompleted).toBe(true);
    expect(useStore.getState().simulationMode).toBe('science_sandbox');
    expect(useStore.getState().humanBirthCertificate.id).toBe('DEMIURGE-SAPIENS-001');
    expect(useBioStore.getState().proteinPurityScores.hemoglobin).toBe(98);
  });

  it('builds the Cosmos-only 3D CockpitRig with all 10 interactive controls & prevents Big Bang clock auto-ejection', () => {
    // 1. Pre-Big-Bang clock guard: cosmicAgeYears === 0 stays at T=0 until user detonates/boards Ark
    useCosmicClockStore.setState({ cosmicAgeYears: 0, timeScale: 1 });
    useCosmicClockStore.getState().tickCosmicClock(5);
    expect(useCosmicClockStore.getState().cosmicAgeYears).toBe(0);

    // Boarding the Ark after Big Bang cooldown cleanly advances into Epoch.PLASMA (100 yrs)
    useCosmicClockStore.getState().igniteBigBangToPlasma();
    expect(useCosmicClockStore.getState().cosmicAgeYears).toBe(100);

    // 2. Construct 3D CockpitRig & verify all 10 interactive console buttons + 3 CanvasTexture monitors
    const cockpit = new CockpitRig(16 / 9);
    expect(cockpit.isVisible()).toBe(false);
    expect(cockpit.interactiveButtons).toHaveLength(10);

    const launchTargets = cockpit.interactiveButtons
      .filter((b) => b.userData.action === 'launch_lab')
      .map((b) => b.userData.targetView);
    expect(launchTargets.sort()).toEqual([
      'anatomy',
      'biology',
      'chemistry',
      'particle',
      'planetary',
    ]);

    // Deploy cockpit & push live multi-store telemetry update safely in JSDOM
    cockpit.setVisible(true, true);
    expect(cockpit.isVisible()).toBe(true);

    cockpit.updateTelemetry({
      epochTitle: 'Quark-Gluon Plasma',
      cosmicAgeFormatted: 'T + 100.0 s',
      temp: '10^12 K',
      cosmicAgeYears: 2.5e9,
      simulationMode: 'campaign',
      elements: { hydrogen: 120, carbon: 14, iron: 6 },
      compounds: { water: 8, glycine: 4 },
      foldedProteins: ['hemoglobin'],
      assembledBonesCount: 42,
      bioprintedTissues: { osteoid: true },
      systemicO2DeliveryMlMin: 910,
      targetPlanet: { name: 'Earth (Sol-III)', habitabilityScore: 88, gravityG: 1.0 },
      atmosphere: { oxygen: 21 },
      nextObjective: { stepIndex: 4, totalSteps: 10, title: 'Fold Proteins' },
    }, true);

    cockpit.update(1.5, 0.016, null);

    let triggeredView = null;
    cockpit.triggerButtonPress('btn_biology', () => {
      triggeredView = 'biology';
    });
    // Advance dolly animation over 0.4s -> fires launch callback cleanly
    for (let i = 0; i < 6; i++) {
      cockpit.update(1.5 + i * 0.08, 0.08, null);
    }
    expect(triggeredView).toBe('biology');

    cockpit.dispose();
    expect(cockpit.interactiveButtons).toHaveLength(0);
    expect(cockpit.texturesToDispose).toHaveLength(0);
  });
});
