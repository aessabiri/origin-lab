import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as THREE from 'three';

import {
  GALAXY_SECTORS,
  MAIN_ROUTE_SECTORS,
  ANOMALY_SECTORS,
  GALAXY_EDGES,
  getSectorById,
} from '../constants/galaxySectors';
import { useAstrogationStore } from '../store/astrogationStore';
import { useInventory } from '../store/inventory';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useStore } from '../store';
import { FlightController } from '../universe-simulation/FlightController';
import GalaxyAstrogationModal from '../components/GalaxyAstrogationModal';
import {
  createTimeCapsuleSnapshot,
  restoreTimeCapsuleSnapshot,
  TIME_CAPSULE_VERSION,
} from '../utils/timeCapsule';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Phase 17: Progressive Galaxy Astrogation Map & Lightweight Ship Steering', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
    useAstrogationStore.getState().resetAstrogation();
  });

  it('defines 10 progressive main-route sectors approaching 0.0 kly plus 2 anomaly spurs', () => {
    expect(MAIN_ROUTE_SECTORS).toHaveLength(10);
    expect(ANOMALY_SECTORS).toHaveLength(2);
    expect(GALAXY_SECTORS).toHaveLength(12);
    expect(GALAXY_EDGES.length).toBeGreaterThanOrEqual(11);

    // Distances strictly decrease toward target planet (0.0 kly)
    for (let i = 1; i < MAIN_ROUTE_SECTORS.length; i++) {
      expect(MAIN_ROUTE_SECTORS[i].distanceRemainingKly).toBeLessThan(
        MAIN_ROUTE_SECTORS[i - 1].distanceRemainingKly
      );
    }
    expect(MAIN_ROUTE_SECTORS[MAIN_ROUTE_SECTORS.length - 1].distanceRemainingKly).toBe(0);
    expect(getSectorById('sec_10_eden_terminus')?.isTerminus).toBe(true);
  });

  it('unlocks sectors progressively per milestone, auto-targeting one step closer to target planet', () => {
    const astro = useAstrogationStore.getState();
    expect(astro.unlockedSectorIds).toEqual(['sec_01_baryon_fog']);
    expect(astro.selectedWaypointId).toBe('sec_01_baryon_fog');

    // Milestone 1 completed -> objective advances to Step 2 -> SEC-02 unlocks & auto-targets
    const unlockedStep2 = useAstrogationStore.getState().syncMilestoneProgress(2);
    expect(unlockedStep2.map((s) => s.id)).toContain('sec_02_pop3_nursery');
    expect(useAstrogationStore.getState().selectedWaypointId).toBe('sec_02_pop3_nursery');

    // Milestone 2 completed -> Step 3 -> SEC-03 and AGB Carbon Star anomaly unlock
    const unlockedStep3 = useAstrogationStore.getState().syncMilestoneProgress(3);
    const ids3 = unlockedStep3.map((s) => s.id);
    expect(ids3).toContain('sec_03_supernova_remnant');
    expect(ids3).toContain('anom_agb_carbon_star');
    expect(useAstrogationStore.getState().selectedWaypointId).toBe('sec_03_supernova_remnant');

    // All 10 milestones -> Terminus unlocked
    useAstrogationStore.getState().syncMilestoneProgress(10);
    expect(useAstrogationStore.getState().unlockedSectorIds).toHaveLength(12);
    expect(useAstrogationStore.getState().selectedWaypointId).toBe('sec_10_eden_terminus');
  });

  it('awards one-time anomaly survey elements and advances cosmic clock on arrival', () => {
    useAstrogationStore.getState().syncMilestoneProgress(3, {}, { silent: true });
    const beforeCarbon = useInventory.getState().elements.carbon || 0;
    const beforeCopper = useInventory.getState().elements.copper || 0;

    const firstVisit = useAstrogationStore.getState().arriveAtSector('anom_agb_carbon_star');
    expect(firstVisit?.awardedRewards.length).toBe(3);
    expect(useInventory.getState().elements.carbon).toBe(beforeCarbon + 3);
    expect(useInventory.getState().elements.copper).toBe(beforeCopper + 1);
    expect(useCosmicClockStore.getState().cosmicAgeYears).toBeGreaterThanOrEqual(2.8e9);

    // Second visit must NOT double-award
    const secondVisit = useAstrogationStore.getState().arriveAtSector('anom_agb_carbon_star');
    expect(secondVisit?.awardedRewards).toHaveLength(0);
    expect(useInventory.getState().elements.carbon).toBe(beforeCarbon + 3);
  });

  it('FlightController steers kinematically, charges waypoint alignment, runs autopilot, and disposes cleanly', () => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.1, 5000);
    camera.position.set(0, 0, 10);
    const warpPass = { uniforms: { intensity: { value: 0 } } };
    const onArrive = vi.fn();

    const fc = new FlightController(scene);
    expect(fc.isEnabled()).toBe(false);

    // Enable flight and point straight at waypoint [0, 0, -1]
    fc.setEnabled(true, camera);
    fc.setWaypoint('sec_02_pop3_nursery', [0, 0, -1], 'Pop-III Stellar Nursery', onArrive);
    fc.steerBy(0.05, -0.02);
    fc.setThrustInput(1.0);

    const startZ = camera.position.z;
    for (let i = 0; i < 15; i++) {
      fc.update(0.05, camera, warpPass);
    }
    const telemetry = fc.getTelemetry();
    expect(camera.position.z).toBeLessThan(startZ);
    expect(telemetry.speed).toBeGreaterThan(0.5);
    expect(telemetry.alignmentDot).toBeGreaterThan(0.95);
    expect(telemetry.waypointProgress).toBeGreaterThan(0);

    // Autopilot hyperspace jump completes in <= 0.85s and invokes callback
    const autoArrive = vi.fn();
    fc.triggerAutopilotJump(autoArrive);
    for (let i = 0; i < 20; i++) {
      fc.update(0.05, camera, warpPass);
    }
    expect(autoArrive).toHaveBeenCalledWith('sec_02_pop3_nursery');
    expect(warpPass.uniforms.intensity.value).toBe(0);

    // Dispose cleans up scene objects without throwing
    const childCountBefore = scene.children.length;
    fc.dispose();
    expect(scene.children.length).toBeLessThan(childCountBefore);
    expect(fc.isEnabled()).toBe(false);
  });

  it('renders GalaxyAstrogationModal, inspects fog-of-war nodes, and jumps to unlocked sectors', () => {
    useAstrogationStore.getState().syncMilestoneProgress(2, {}, { silent: true });
    useAstrogationStore.getState().setIsGalaxyMapOpen(true);

    render(<GalaxyAstrogationModal />);
    expect(screen.getByRole('dialog', { name: /Galaxy Astrogation Map/i })).toBeTruthy();
    expect(screen.getByText(/2\/10 SECTORS/i)).toBeTruthy();

    // Clicking locked SEC-04 reveals its unlock requirement
    const lockedNode = screen.getByRole('button', { name: /SEC-04.*Locked/i });
    fireEvent.click(lockedNode);
    expect(screen.getByText(/Unlock Requirement/i)).toBeTruthy();

    // Clicking unlocked SEC-02 enables Autopilot Hyperspace Jump
    const sec02 = screen.getByRole('button', { name: /SEC-02 Pop-III Stellar Nursery/i });
    fireEvent.click(sec02);
    const jumpBtn = screen.getByRole('button', { name: /Autopilot Hyperspace Jump/i });
    fireEvent.click(jumpBtn);

    expect(useAstrogationStore.getState().currentSectorId).toBe('sec_02_pop3_nursery');
    expect(useAstrogationStore.getState().isGalaxyMapOpen).toBe(false);
    expect(useStore.getState().currentView).toBe('universe');
  });

  it('synchronizes astrogation across Time Capsule, Store Reset, and Science Sandbox mode', () => {
    // Science Sandbox immediately unlocks all 12 sectors
    useStore.getState().setSimulationMode('science_sandbox');
    expect(useAstrogationStore.getState().unlockedSectorIds).toHaveLength(12);

    useAstrogationStore.getState().arriveAtSector('sec_06_proto_disk');
    const capsule = createTimeCapsuleSnapshot('Phase 17 Snapshot');
    expect(capsule.version).toBe(TIME_CAPSULE_VERSION);
    expect(capsule.astrogation.currentSectorId).toBe('sec_06_proto_disk');
    expect(capsule.astrogation.totalJumpsCompleted).toBe(1);

    // Reset clears astrogation cleanly
    resetAllOriginStores();
    expect(useAstrogationStore.getState().currentSectorId).toBe('sec_01_baryon_fog');
    expect(useAstrogationStore.getState().unlockedSectorIds).toEqual(['sec_01_baryon_fog']);

    // Restore brings back exact astrogation state
    restoreTimeCapsuleSnapshot(capsule);
    expect(useAstrogationStore.getState().currentSectorId).toBe('sec_06_proto_disk');
    expect(useAstrogationStore.getState().totalJumpsCompleted).toBe(1);
  });
});
