import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDebouncedStorage } from '../utils/debouncedStorage.js';
import {
  GALAXY_SECTORS,
  MAIN_ROUTE_SECTORS,
  getSectorById,
} from '../constants/galaxySectors.js';
import {
  registerSimulationModeListener,
  getActiveSimulationMode,
} from './modeSyncRegistry.js';
import { useInventory } from './inventory.js';
import { useCosmicClockStore } from './cosmicClockStore.js';
import { useStore } from '../store.js';

const ALL_SECTOR_IDS = GALAXY_SECTORS.map((s) => s.id);
const INITIAL_SECTOR_ID = MAIN_ROUTE_SECTORS[0].id;

const createInitialState = () => ({
  currentSectorId: INITIAL_SECTOR_ID,
  selectedWaypointId: INITIAL_SECTOR_ID,
  unlockedSectorIds: [INITIAL_SECTOR_ID],
  visitedSectorIds: [INITIAL_SECTOR_ID],
  claimedAnomalyIds: [],
  flightModeEnabled: false,
  isGalaxyMapOpen: false,
  totalJumpsCompleted: 0,
  lastUnlockedSectorId: null,
});

export const useAstrogationStore = create(
  persist(
    (set, get) => ({
      ...createInitialState(),

      setIsGalaxyMapOpen: (isGalaxyMapOpen) => set({ isGalaxyMapOpen: Boolean(isGalaxyMapOpen) }),

      setFlightModeEnabled: (flightModeEnabled) =>
        set({ flightModeEnabled: Boolean(flightModeEnabled) }),

      toggleFlightMode: () =>
        set((state) => ({ flightModeEnabled: !state.flightModeEnabled })),

      selectWaypoint: (sectorId) => {
        const state = get();
        if (!sectorId || !state.unlockedSectorIds.includes(sectorId)) return false;
        set({ selectedWaypointId: sectorId });
        return true;
      },

      unlockAllSectors: () =>
        set((state) => {
          const merged = Array.from(new Set([...state.unlockedSectorIds, ...ALL_SECTOR_IDS]));
          if (merged.length === state.unlockedSectorIds.length) return state;
          return { unlockedSectorIds: merged };
        }),

      /**
       * Unlocks galaxy sectors matching the player's current Campaign milestone step
       * (or all 12 sectors in Science Sandbox / post-campaign mode).
       * When a new main-route sector unlocks, automatically targets it so the beacon
       * guides the ship one step closer to the target planet.
       */
      syncMilestoneProgress: (objectiveStep = 1, snapshot = {}, options = {}) => {
        const state = get();
        const isSandbox =
          getActiveSimulationMode() === 'science_sandbox' ||
          Boolean(snapshot?.simulationMode === 'science_sandbox') ||
          Boolean(snapshot?.campaignCompleted);

        const effectiveStep = isSandbox ? 10 : Math.max(1, Number(objectiveStep) || 1);

        const eligibleSectors = GALAXY_SECTORS.filter(
          (sector) => isSandbox || sector.minObjectiveStep <= effectiveStep
        );
        const existingSet = new Set(state.unlockedSectorIds);
        const newlyUnlocked = eligibleSectors.filter((s) => !existingSet.has(s.id));

        if (newlyUnlocked.length === 0) {
          return [];
        }

        const nextUnlockedIds = Array.from(
          new Set([...state.unlockedSectorIds, ...newlyUnlocked.map((s) => s.id)])
        );

        const newlyUnlockedMain = newlyUnlocked
          .filter((s) => s.isMainRoute)
          .sort((a, b) => (a.index || 0) - (b.index || 0));

        const furthestNewMain =
          newlyUnlockedMain.length > 0
            ? newlyUnlockedMain[newlyUnlockedMain.length - 1]
            : null;

        const nextWaypoint = furthestNewMain
          ? furthestNewMain.id
          : state.selectedWaypointId;

        set({
          unlockedSectorIds: nextUnlockedIds,
          selectedWaypointId: nextWaypoint,
          lastUnlockedSectorId: furthestNewMain
            ? furthestNewMain.id
            : newlyUnlocked[newlyUnlocked.length - 1].id,
        });

        if (!options.silent && furthestNewMain) {
          try {
            useStore.getState().showMessage?.(
              `🗺️ New Astrogation Vector Unlocked: ${furthestNewMain.name} (${furthestNewMain.distanceRemainingKly.toFixed(1)} kly to Target)`
            );
          } catch (_) {}
        }

        return newlyUnlocked;
      },

      /**
       * Completes transit to an unlocked sector: updates location, advances cosmic clock
       * if behind the sector's minimum epoch, awards one-time anomaly survey elements,
       * and auto-selects the next unlocked unvisited main-route waypoint.
       */
      arriveAtSector: (sectorId) => {
        const state = get();
        const sector = getSectorById(sectorId);
        if (!sector || !state.unlockedSectorIds.includes(sectorId)) {
          return null;
        }

        const visitedSet = new Set(state.visitedSectorIds);
        visitedSet.add(sectorId);
        const nextVisited = Array.from(visitedSet);

        const awardedRewards = [];
        let nextClaimed = state.claimedAnomalyIds;

        if (
          Array.isArray(sector.surveyReward) &&
          sector.surveyReward.length > 0 &&
          !state.claimedAnomalyIds.includes(sectorId)
        ) {
          const inv = useInventory.getState();
          sector.surveyReward.forEach((reward) => {
            inv.addResource?.(reward.category, reward.type, reward.amount);
            awardedRewards.push(reward);
          });
          nextClaimed = [...state.claimedAnomalyIds, sectorId];
        }

        // Advance cosmic clock forward if behind this sector's epoch floor (never rewind)
        try {
          const clock = useCosmicClockStore.getState();
          if (
            typeof sector.minCosmicAgeYears === 'number' &&
            clock.cosmicAgeYears < sector.minCosmicAgeYears
          ) {
            clock.setCosmicAgeYears(sector.minCosmicAgeYears);
          }
        } catch (_) {}

        // Advance waypoint to next unlocked, unvisited main-route sector if available
        const nextMainTarget = MAIN_ROUTE_SECTORS.find(
          (s) =>
            state.unlockedSectorIds.includes(s.id) &&
            !visitedSet.has(s.id) &&
            s.id !== sectorId
        );

        set({
          currentSectorId: sectorId,
          visitedSectorIds: nextVisited,
          claimedAnomalyIds: nextClaimed,
          totalJumpsCompleted: state.totalJumpsCompleted + 1,
          selectedWaypointId: nextMainTarget ? nextMainTarget.id : sectorId,
        });

        try {
          if (awardedRewards.length > 0) {
            const rewardSummary = awardedRewards
              .map((r) => r.label || `+${r.amount} ${r.type}`)
              .join(', ');
            useStore.getState().showMessage?.(
              `✦ Anomaly Surveyed: ${sector.name} (${rewardSummary})`
            );
          } else {
            useStore.getState().showMessage?.(
              `🛸 Arrived at ${sector.code} · ${sector.name} (${sector.distanceRemainingKly.toFixed(1)} kly to Target)`
            );
          }
        } catch (_) {}

        return { sector, awardedRewards };
      },

      resetAstrogation: () => set(createInitialState()),
    }),
    {
      name: 'origin-lab-astrogation',
      storage: createDebouncedStorage(400),
      partialize: (state) => ({
        currentSectorId: state.currentSectorId,
        selectedWaypointId: state.selectedWaypointId,
        unlockedSectorIds: state.unlockedSectorIds,
        visitedSectorIds: state.visitedSectorIds,
        claimedAnomalyIds: state.claimedAnomalyIds,
        totalJumpsCompleted: state.totalJumpsCompleted,
        lastUnlockedSectorId: state.lastUnlockedSectorId,
      }),
    }
  )
);

registerSimulationModeListener((mode) => {
  if (mode === 'science_sandbox') {
    useAstrogationStore.getState().unlockAllSectors();
  }
});

if (typeof window !== 'undefined') {
  window.__ORIGIN_ASTRO_STORE__ = useAstrogationStore;
}
