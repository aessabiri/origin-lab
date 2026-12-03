import { useInventory } from '../store/inventory';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAnatomyStore } from '../anatomy-lab/store';
import { useBioStore } from '../biology-lab/store';
import { useProgressionStore } from '../store/progressionStore';
import { useStore } from '../store';
import { useModuleSaveStore } from '../core/bridge/moduleSaveStore';
import { getRegisteredManifestMap } from '../core/bridge/moduleRegistry';

export const TIME_CAPSULE_VERSION = '2.0.0-argon';

/**
 * Serializes the entire Origin Lab // Argon simulation state across all 6 stores
 * into a portable JSON snapshot object.
 */
export function createTimeCapsuleSnapshot(label = 'Origin Lab Argon Snapshot') {
  const inventoryState = useInventory.getState();
  const cosmicState = useCosmicClockStore.getState();
  const planetaryState = usePlanetaryStore.getState();
  const anatomyState = useAnatomyStore.getState();
  const bioState = useBioStore.getState();
  const progressionState = useProgressionStore.getState();
  const rootState = useStore.getState();

  return {
    version: TIME_CAPSULE_VERSION,
    label,
    exportedAt: new Date().toISOString(),
    starship: {
      simulationMode: rootState.simulationMode || 'campaign',
      isSandboxMode: Boolean(rootState.isSandboxMode),
      campaignCompleted: Boolean(rootState.campaignCompleted),
      humanBirthCertificate: rootState.humanBirthCertificate || null,
      targetPlanet: rootState.targetPlanet || null,
    },
    cosmic: {
      cosmicAgeYears: cosmicState.cosmicAgeYears,
      timeScale: cosmicState.timeScale,
      compiledGenome: cosmicState.compiledGenome
    },
    inventory: {
      elements: inventoryState.elements,
      compounds: inventoryState.compounds,
      artifacts: inventoryState.artifacts || {},
      discoveredItems: inventoryState.discoveredItems,
      transactionHistory: (inventoryState.transactionHistory || []).slice(-100)
    },
    biology: {
      currentCellDesign: bioState.currentCellDesign,
      synthesizedProteins: bioState.synthesizedProteins,
      unlockedAminoAcids: bioState.unlockedAminoAcids,
      environment: bioState.environment,
      morphogenesisConfig: bioState.morphogenesisConfig || null,
      selectedOrganSystemId: bioState.selectedOrganSystemId,
      transcribedGenes: bioState.transcribedGenes || [],
      foldedProteins: bioState.foldedProteins || [],
      assembledOrganelleParts: bioState.assembledOrganelleParts || [],
      assembledOrganelles: bioState.assembledOrganelles || [],
      differentiatedCells: bioState.differentiatedCells || [],
      engineeredTissues: bioState.engineeredTissues || [],
      assembledOrganParts: bioState.assembledOrganParts || [],
      organGrowthProgress: bioState.organGrowthProgress || {},
      proteinPurityScores: bioState.proteinPurityScores || {},
      boneMineralDensityScore: bioState.boneMineralDensityScore ?? 95,
      demiurgeSurvivalMode: Boolean(bioState.demiurgeSurvivalMode)
    },
    anatomy: {
      assembledBones: anatomyState.assembledBones || [],
      unlockedBones: anatomyState.assembledBones || [],
      bioprintedTissues: anatomyState.bioprintedTissues || {},
      fabricatedOrgans: anatomyState.fabricatedOrgans || {},
      postureParams: anatomyState.postureParams || null,
      layerVisibility: anatomyState.layerVisibility || {},
      vitalSigns: anatomyState.vitalSigns || {},
      consciousnessScore: anatomyState.consciousnessScore ?? 0,
      meshLodRatio: anatomyState.meshLodRatio ?? 1.0
    },
    planetary: {
      era: planetaryState.era,
      temperature: planetaryState.temperature,
      ph: planetaryState.ph,
      atmosphere: planetaryState.atmosphere,
      seededOrganism: planetaryState.seededOrganism,
      species: planetaryState.species,
      cladogram: planetaryState.cladogram,
      ecoMetrics: planetaryState.ecoMetrics
    },
    progression: {
      completedStages: progressionState.completedStages,
      unlockedStages: progressionState.unlockedStages
    },
    modules: useModuleSaveStore.getState().getSerializedModules()
  };
}

/**
 * Restores a serialized Time Capsule snapshot object or JSON string into all active stores.
 */
export function restoreTimeCapsuleSnapshot(payload) {
  const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!data || typeof data !== 'object' || !data.version) {
    throw new Error('Invalid Origin Lab Time Capsule format.');
  }

  if (data.starship) {
    if (data.starship.targetPlanet) {
      useStore.getState().setTargetPlanet(data.starship.targetPlanet);
    }
    useStore.setState((state) => ({
      campaignCompleted:
        data.starship.campaignCompleted !== undefined
          ? Boolean(data.starship.campaignCompleted)
          : state.campaignCompleted,
      humanBirthCertificate:
        data.starship.humanBirthCertificate !== undefined
          ? data.starship.humanBirthCertificate
          : state.humanBirthCertificate,
    }));
    if (data.starship.simulationMode) {
      useStore.getState().setSimulationMode(data.starship.simulationMode);
    }
  }

  if (data.cosmic) {
    useCosmicClockStore.setState({
      cosmicAgeYears: Number(data.cosmic.cosmicAgeYears ?? 13800000000),
      timeScale: Number(data.cosmic.timeScale ?? 1),
      compiledGenome: data.cosmic.compiledGenome ?? null
    });
  }

  if (data.inventory) {
    useInventory.setState((state) => ({
      elements: { ...state.elements, ...(data.inventory.elements || {}) },
      compounds: { ...state.compounds, ...(data.inventory.compounds || {}) },
      artifacts: { ...(state.artifacts || {}), ...(data.inventory.artifacts || {}) },
      discoveredItems: Array.isArray(data.inventory.discoveredItems)
        ? data.inventory.discoveredItems
        : state.discoveredItems
    }));
  }

  if (data.biology) {
    useBioStore.setState((state) => ({
      currentCellDesign: data.biology.currentCellDesign || state.currentCellDesign,
      synthesizedProteins: data.biology.synthesizedProteins || state.synthesizedProteins,
      unlockedAminoAcids: data.biology.unlockedAminoAcids || state.unlockedAminoAcids,
      environment: { ...state.environment, ...(data.biology.environment || {}) },
      morphogenesisConfig: data.biology.morphogenesisConfig || state.morphogenesisConfig,
      selectedOrganSystemId: data.biology.selectedOrganSystemId || state.selectedOrganSystemId,
      transcribedGenes: data.biology.transcribedGenes || state.transcribedGenes,
      foldedProteins: data.biology.foldedProteins || state.foldedProteins,
      assembledOrganelleParts:
        data.biology.assembledOrganelleParts || state.assembledOrganelleParts,
      assembledOrganelles: data.biology.assembledOrganelles || state.assembledOrganelles,
      differentiatedCells: data.biology.differentiatedCells || state.differentiatedCells,
      engineeredTissues: data.biology.engineeredTissues || state.engineeredTissues,
      assembledOrganParts: data.biology.assembledOrganParts || state.assembledOrganParts,
      organGrowthProgress: data.biology.organGrowthProgress || state.organGrowthProgress,
      proteinPurityScores: data.biology.proteinPurityScores
        ? { ...state.proteinPurityScores, ...data.biology.proteinPurityScores }
        : state.proteinPurityScores,
      boneMineralDensityScore:
        data.biology.boneMineralDensityScore !== undefined
          ? Number(data.biology.boneMineralDensityScore)
          : state.boneMineralDensityScore,
      demiurgeSurvivalMode:
        data.biology.demiurgeSurvivalMode !== undefined
          ? Boolean(data.biology.demiurgeSurvivalMode)
          : state.demiurgeSurvivalMode
    }));
  }

  if (data.anatomy) {
    useAnatomyStore.setState((state) => {
      const bones = Array.isArray(data.anatomy.assembledBones)
        ? data.anatomy.assembledBones
        : Array.isArray(data.anatomy.unlockedBones)
        ? data.anatomy.unlockedBones
        : state.assembledBones;
      return {
        assembledBones: bones,
        bioprintedTissues: data.anatomy.bioprintedTissues
          ? { ...state.bioprintedTissues, ...data.anatomy.bioprintedTissues }
          : state.bioprintedTissues,
        fabricatedOrgans: data.anatomy.fabricatedOrgans
          ? { ...state.fabricatedOrgans, ...data.anatomy.fabricatedOrgans }
          : state.fabricatedOrgans,
        postureParams: data.anatomy.postureParams ?? state.postureParams,
        layerVisibility: data.anatomy.layerVisibility
          ? { ...state.layerVisibility, ...data.anatomy.layerVisibility }
          : state.layerVisibility,
        vitalSigns: data.anatomy.vitalSigns
          ? { ...state.vitalSigns, ...data.anatomy.vitalSigns }
          : state.vitalSigns,
        consciousnessScore: Number(data.anatomy.consciousnessScore ?? state.consciousnessScore),
        meshLodRatio: Number(data.anatomy.meshLodRatio ?? state.meshLodRatio)
      };
    });
  }

  if (data.planetary) {
    usePlanetaryStore.setState((state) => ({
      era: data.planetary.era ?? state.era,
      temperature: data.planetary.temperature ?? state.temperature,
      ph: data.planetary.ph ?? state.ph,
      atmosphere: data.planetary.atmosphere
        ? { ...state.atmosphere, ...data.planetary.atmosphere }
        : state.atmosphere,
      seededOrganism:
        data.planetary.seededOrganism !== undefined
          ? data.planetary.seededOrganism
          : state.seededOrganism,
      species: data.planetary.species || state.species,
      cladogram: data.planetary.cladogram || state.cladogram,
      ecoMetrics: data.planetary.ecoMetrics
        ? { ...state.ecoMetrics, ...data.planetary.ecoMetrics }
        : state.ecoMetrics
    }));
  }

  if (data.progression) {
    useProgressionStore.setState((state) => ({
      completedStages: data.progression.completedStages || state.completedStages,
      unlockedStages: data.progression.unlockedStages || state.unlockedStages
    }));
  }

  if (data.modules && typeof data.modules === 'object') {
    useModuleSaveStore
      .getState()
      .hydrateSerializedModules(data.modules, getRegisteredManifestMap());
  }

  return data;
}

/**
 * Triggers a browser file download of the `.origin.json` Time Capsule.
 */
export function downloadTimeCapsuleFile() {
  const snapshot = createTimeCapsuleSnapshot();
  const json = JSON.stringify(snapshot, null, 2);
  if (typeof window !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `origin-lab-argon-${Date.now()}.origin.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  return snapshot;
}
