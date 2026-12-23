import { useStore } from '../store.js';
import { useParticleStore } from '../particle-lab/store.js';
import { useBioStore } from '../biology-lab/store.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import { useInventory } from '../store/inventory.js';
import { useProgressionStore } from '../store/progressionStore.js';
import { usePlanetaryStore } from '../store/planetaryStore.js';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { useAstrogationStore } from '../store/astrogationStore.js';
import { useModuleSaveStore } from '../core/bridge/moduleSaveStore';

export const resetAllOriginStores = () => {
  try { useInventory.getState().resetUniverse?.(); } catch (e) {}
  try { useStore.getState().executeReset?.(); } catch (e) {}
  try { useStore.getState().setIsCommandPaletteOpen?.(false); } catch (e) {}
  try { useParticleStore.getState().executeReset?.(); } catch (e) {}
  try { useBioStore.getState().resetSimulation?.(); } catch (e) {}
  try { useChemistryStore.getState().resetLab?.(); } catch (e) {}
  try { useProgressionStore.getState().resetProgression?.(); } catch (e) {}
  try { usePlanetaryStore.getState().resetPlanet?.(); } catch (e) {}
  try { useAnatomyStore.getState().resetSkeleton?.(); } catch (e) {}
  try { useAstrogationStore.getState().resetAstrogation?.(); } catch (e) {}
  try {
    useCosmicClockStore.setState({
      cosmicAgeYears: 0,
      timeScale: 1,
      harvestAccumulator: 0,
      totalTicks: 0,
      compiledGenome: null,
    });
  } catch (e) {}
  try { useModuleSaveStore.getState().resetAllModuleSaves?.(); } catch (e) {}
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('originlab_organ_progress_v1');
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('originlab-reset'));
    }
  } catch (e) {}
};
