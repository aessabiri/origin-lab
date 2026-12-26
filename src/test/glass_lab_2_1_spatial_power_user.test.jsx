import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import * as THREE from 'three';

import PlanetGlobe3D from '../components/PlanetGlobe3D';
import CosmicCommandBar from '../components/CosmicCommandBar';
import StarshipCommandPalette from '../components/StarshipCommandPalette';
import App from '../App';
import Workstation from '../chemistry-lab/components/Workstation';
import ParticleCanvasOverlay from '../particle-lab/components/ParticleCanvasOverlay';
import { FlightController } from '../universe-simulation/FlightController';
import TopDownOrganogenesisLab from '../biology-lab/components/TopDownOrganogenesisLab';
import BiomechanicsHUD from '../anatomy-lab/components/BiomechanicsHUD';
import {
  findMissingChemPrecursor,
  buildChemOrderFromMissingPrecursor,
} from '../biology-lab/utils/precursorChemBridge';
import { useStore } from '../store';
import { useInventory } from '../store/inventory';
import { useChemistryStore } from '../chemistry-lab/store';
import { useAnatomyStore } from '../anatomy-lab/store';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Starship Glass-Lab 2.1 — All 6 Spatial 3D, Command Palette, Flight & Cross-Lab Tracks', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
    useStore.getState().setIntroComplete(true);
  });

  it('Track 1: PlanetGlobe3D renders responsive full-stage wrapper, zoom controls & exoplanet name', () => {
    const { container } = render(
      <PlanetGlobe3D
        targetPlanet={{ id: 'trappist_1e', name: 'TRAPPIST-1e' }}
      />
    );
    const root = container.firstElementChild;
    expect(root.className).toContain('w-full h-full');
    expect(screen.getByText('TRAPPIST-1e')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Zoom In Globe/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Zoom Out Globe/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Reset Globe Zoom/i })).toBeTruthy();
  });

  it('Track 2: Ctrl+K opens StarshipCommandPalette, searches 125 reactions, pins to Wet-Chem & digits 1-6 switch decks', async () => {
    const { unmount } = render(
      <>
        <CosmicCommandBar
          isHidden={false}
          isGuideOpen={false}
          onToggleGuide={() => {}}
          onOpenNotebook={() => {}}
          currentView="particle"
          onViewChange={(v) => useStore.getState().setCurrentView(v)}
        />
        <StarshipCommandPalette />
      </>
    );

    const openBtn = screen.getByRole('button', { name: /Open Command Palette/i });
    fireEvent.click(openBtn);
    expect(useStore.getState().isCommandPaletteOpen).toBe(true);

    const input = screen.getByLabelText('Command Palette Search');
    fireEvent.change(input, { target: { value: 'Ammonia Synthesis' } });
    const rxnBtn = await screen.findByRole('button', { name: /Ammonia Synthesis/i });
    fireEvent.click(rxnBtn);

    expect(useStore.getState().isCommandPaletteOpen).toBe(false);
    expect(useStore.getState().currentView).toBe('chemistry');
    expect(useChemistryStore.getState().activeBioOrder?.compoundId).toBeTruthy();
    unmount();

    // Bare digits 1-6 switch decks in App, and Ctrl+K toggles Command Palette
    render(<App />);
    fireEvent.keyDown(window, { key: '4' });
    expect(useStore.getState().currentView).toBe('biology');
    fireEvent.keyDown(window, { key: '2' });
    expect(useStore.getState().currentView).toBe('particle');
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(useStore.getState().isCommandPaletteOpen).toBe(true);
    await waitFor(
      () => expect(screen.getByRole('dialog', { name: /Starship Command Palette/i })).toBeTruthy(),
      { timeout: 6000 }
    );
  });

  it('Track 3: Chemistry Workstation shows Quick Deploy Apparatus strip and Vessel Transfer Controls pour 50%', () => {
    useChemistryStore.setState({
      vessels: {
        beaker: {
          id: 'beaker',
          name: 'Open Beaker',
          contents: { water: 100 },
          temp: 25,
          targetTemp: 25,
          pressure: 1,
          maxVol: 500,
          status: 'ok',
          type: 'glass',
          variant: 'beaker',
          activeVisual: null,
          isOpen: true,
        },
        spark: {
          id: 'spark',
          name: 'Spark Chamber',
          contents: {},
          temp: 25,
          targetTemp: 25,
          pressure: 1,
          maxVol: 500,
          status: 'ok',
          type: 'glass',
          variant: 'spark',
          activeVisual: null,
          isOpen: true,
        },
      },
      selectedVesselId: 'beaker',
    });

    render(<Workstation />);
    expect(screen.getByLabelText('Quick Deploy Apparatus')).toBeTruthy();
    const transferBar = screen.getByLabelText('Vessel Transfer Controls');
    expect(transferBar).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /50%/i }));
    const nextVessels = useChemistryStore.getState().vessels;
    expect(nextVessels.beaker.contents.water).toBe(50);
    expect(nextVessels.spark.contents.water).toBe(50);
  });

  it('Track 4: ParticleCanvasOverlay shows Live Assembly Hint pill with target product and Assemble [Space]', () => {
    let assembled = false;
    render(
      <ParticleCanvasOverlay
        selectionInfo={{
          canAssemble: true,
          assemblyRecipe: { result: 'proton', name: 'Proton' },
        }}
        selectedParticleIds={new Set(['u1', 'u2', 'd1'])}
        canDecay={false}
        canBreakBonds={false}
        canAddBond={false}
        canAddPeptideBond={false}
        hasParticles={true}
        onAssemble={() => {
          assembled = true;
        }}
      />
    );
    const hint = screen.getByLabelText('Particle Assembly Hint');
    expect(hint.textContent).toContain('Proton');
    fireEvent.click(screen.getByRole('button', { name: /Assemble \[Space\]/i }));
    expect(assembled).toBe(true);
  });

  it('Track 5: FlightController computes zero-allocation heading, bearing, off-screen flag & boost', () => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 1000);
    const controller = new FlightController(scene);
    controller.setEnabled(true, camera);
    controller.setWaypoint('sec_02', [1, 0, 0], 'Pop-III Sector');
    controller.setBoostInput(true);
    controller.setThrustInput(1.0);
    controller.update(0.05, camera);

    const t = controller.getTelemetry();
    expect(typeof t.headingDeg).toBe('number');
    expect(t.waypointBearingDeg).toBeGreaterThan(60);
    expect(t.waypointOffscreen).toBe(true);
    expect(t.speed).toBeGreaterThan(0);

    controller.dispose();
  });

  it('Track 6: Biology collapses Target Rail & resolves missing precursor Chemistry orders; Anatomy shows Clinical Inspector', () => {
    useInventory.setState({ elements: {}, compounds: {} });
    const missing = findMissingChemPrecursor(['glycine'], { elements: {}, compounds: {} });
    expect(missing?.compoundId).toBe('glycine');
    const order = buildChemOrderFromMissingPrecursor(missing);
    expect(order?.compoundId).toBe('glycine');

    const { unmount } = render(<TopDownOrganogenesisLab activeStage="molecule" setActiveStage={() => {}} />);
    const railToggle = screen.getByRole('button', { name: /Toggle Biology Target Rail/i });
    expect(railToggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(railToggle);
    expect(railToggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByLabelText('Biology Stage Targets')).toBeNull();
    unmount();

    useAnatomyStore.setState({
      selectedBoneId: 'frontal_bone',
      selectedStructure: { key: 'heart_lv', name: 'Left Ventricle', system: 'Cardiovascular' },
      testGravityG: 1.65,
    });
    render(<BiomechanicsHUD />);
    const inspector = screen.getByLabelText('Selected Anatomy Inspector');
    expect(inspector.textContent).toContain('Left Ventricle');
    expect(inspector.textContent).toContain('1.65G');
    expect(screen.getByRole('button', { name: /X-Ray/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Peel/i })).toBeTruthy();
  });
});
