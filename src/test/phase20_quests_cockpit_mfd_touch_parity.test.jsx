import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { QUESTS } from '../constants/quests';
import { useProgressionStore } from '../store/progressionStore';
import { useInventory } from '../store/inventory';
import { useAnatomyStore } from '../anatomy-lab/store';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { useStore } from '../store';
import Goals from '../components/Goals';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench';
import UniverseSimulationView from '../universe-simulation/UniverseSimulationView';
import { drawCenterMonitorScreen } from '../universe-simulation/cockpit/cockpitCanvasHud';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Phase 20: Starship Log & Quests 2.0, Cockpit Astrogation MFD & Touch Tap-to-Snap', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
  });

  it('defines 32 quests spanning all 6 decks + Astrogation and grants real chemical rewards', () => {
    expect(QUESTS.length).toBeGreaterThanOrEqual(32);
    const categories = new Set(QUESTS.map((q) => q.category));
    expect(categories.has('Anatomy')).toBe(true);
    expect(categories.has('Cosmic')).toBe(true);
    expect(categories.has('Planetary')).toBe(true);
    QUESTS.forEach((q) => expect(q.deckId).toBeTruthy());

    const beforeFe = useInventory.getState().elements.iron || 0;
    const beforeS = useInventory.getState().elements.sulfur || 0;
    useProgressionStore.getState().completeQuest('chem_water');
    expect(useInventory.getState().elements.iron).toBe(beforeFe + 2);
    expect(useInventory.getState().elements.sulfur).toBe(beforeS + 2);

    // Cross-deck telemetry quests evaluate cleanly via checkProgress
    const completed = useProgressionStore.getState().checkProgress([], {
      bonesCount: 206,
      organsCount: 5,
      astrogationJumps: 2,
      claimedAnomalies: 1,
      visitedSectorIds: ['sec_01_baryon_fog', 'sec_10_eden_terminus'],
    });
    const completedIds = completed.map((q) => q.id);
    expect(completedIds).toContain('anat_full_skeleton');
    expect(completedIds).toContain('cos_pop3_jump');
    expect(completedIds).toContain('cos_terminus_reach');
  });

  it('Goals defaults to 10-Step Voyage tab and provides 1-click Open Deck navigation on quests', () => {
    render(<Goals />);
    // Voyage step 1 visible by default
    expect(screen.getByText(/Ignite Stars & Supernovae/i)).toBeTruthy();

    // Switch to Quests tab and launch a deck directly from a quest card
    fireEvent.click(screen.getByRole('button', { name: /Quests \(/i }));
    const openDeckBtns = screen.getAllByRole('button', { name: /Open Deck →/i });
    expect(openDeckBtns.length).toBeGreaterThanOrEqual(30);
    fireEvent.click(openDeckBtns[0]);
    expect(useStore.getState().currentView).toBe('particle');
  });

  it('drawCenterMonitorScreen renders live Astrogation sector & kly telemetry onto 3D cockpit MFD', () => {
    const fillTextCalls = [];
    const mockCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
      ellipse: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      fillText: vi.fn((text) => fillTextCalls.push(String(text))),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      lineCap: 'round',
      lineJoin: 'round',
      globalAlpha: 1,
    };
    const rig = {
      screenAnimTime: 1.2,
      hoveredScreenZone: null,
      screens: {
        center: {
          ctx: mockCtx,
          canvas: { width: 640, height: 260 },
          texture: { needsUpdate: false },
        },
      },
    };
    drawCenterMonitorScreen(rig, {
      currentEpoch: 3,
      targetPlanet: { name: 'Kepler-452b', habitabilityScore: 82 },
      astrogation: {
        currentSectorCode: 'SEC-06',
        distanceKly: 15.4,
        flightEnabled: true,
        flightSpeedC: 1.4,
      },
    });
    expect(fillTextCalls.some((t) => t.includes('SEC-06') && t.includes('15.4 KLY'))).toBe(true);
    expect(rig.screens.center.texture.needsUpdate).toBe(true);
  });

  it('AnatomyWorkbench allows 1-tap snapping of fabricated (readyToDrag) organs for tablet/touch parity', () => {
    useAnatomyStore.setState({
      fabricatedOrgans: {
        osteoid: false,
        myofibril: false,
        visceral: false,
        endothelial: true,
        neural: false,
      },
      bioprintedTissues: {
        osteoid: false,
        myofibril: false,
        visceral: false,
        endothelial: false,
        neural: false,
      },
    });

    render(<AnatomyWorkbench />);
    const tapBadge = screen.getByText('TAP / DRAG');
    expect(tapBadge).toBeTruthy();
    fireEvent.click(tapBadge);
    expect(useAnatomyStore.getState().bioprintedTissues.endothelial).toBe(true);
    expect(useAnatomyStore.getState().fabricatedOrgans.endothelial).toBe(false);
  });

  it('UniverseSimulationView mounts cleanly without Temporal Dead Zone ReferenceErrors', () => {
    useCosmicClockStore.getState().setCosmicAgeYears(380000);
    const { unmount } = render(<UniverseSimulationView />);
    expect(screen.getByRole('button', { name: /Open Galaxy Map/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Toggle Ship Steering/i })).toBeTruthy();
    unmount();
  });
});
