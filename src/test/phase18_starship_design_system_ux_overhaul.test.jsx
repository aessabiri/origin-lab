import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import CosmicCommandBar from '../components/CosmicCommandBar';
import ChemistryApp from '../chemistry-lab/ChemistryApp';
import TopDownOrganogenesisLab from '../biology-lab/components/TopDownOrganogenesisLab';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench';
import PlanetaryView from '../components/PlanetaryView';
import { useAstrogationStore } from '../store/astrogationStore';
import { useChemistryStore } from '../chemistry-lab/store';
import { useStore } from '../store';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Phase 18: Unified Starship OLED Zen Design System & Lab-by-Lab UX Overhaul', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
    useAstrogationStore.getState().resetAstrogation();
  });

  it('CosmicCommandBar exposes Open Galaxy Map trigger with progressive sector count and opens modal', () => {
    render(
      <CosmicCommandBar
        isHidden={false}
        isGuideOpen={false}
        onToggleGuide={() => {}}
        onOpenNotebook={() => {}}
        currentView="particle"
        onViewChange={() => {}}
      />
    );
    const galaxyBtn = screen.getByRole('button', { name: /Open Galaxy Map/i });
    expect(galaxyBtn).toBeTruthy();
    expect(galaxyBtn.textContent).toContain('S1/10');

    fireEvent.click(galaxyBtn);
    expect(useAstrogationStore.getState().isGalaxyMapOpen).toBe(true);
  });

  it('Chemistry Deck uses compact Quick Dose & Kinetics Speed selects instead of 9 top-bar buttons', () => {
    render(<ChemistryApp />);
    const doseSelect = screen.getByLabelText('Quick Dose');
    const speedSelect = screen.getByLabelText('Kinetics Speed');
    expect(doseSelect.tagName).toBe('SELECT');
    expect(speedSelect.tagName).toBe('SELECT');

    fireEvent.change(doseSelect, { target: { value: 'stoich' } });
    expect(useChemistryStore.getState().quickDoseMode).toBe('stoich');

    fireEvent.change(speedSelect, { target: { value: '5' } });
    expect(useChemistryStore.getState().timeSpeed).toBe(5);
  });

  it('Biology Deck groups secondary tools inside the Bio Tools popover while keeping Seed LUCA visible', () => {
    render(<TopDownOrganogenesisLab activeStage="cell" setActiveStage={() => {}} />);
    expect(screen.getByRole('button', { name: /Seed LUCA to Earth/i })).toBeTruthy();

    // Seed Compiler is hidden until Bio Tools is opened
    expect(screen.queryByRole('button', { name: /Seed Compiler/i })).toBeNull();

    const bioToolsBtn = screen.getByRole('button', { name: /Bio Tools/i });
    fireEvent.click(bioToolsBtn);
    expect(screen.getByRole('button', { name: /Seed Compiler/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Open Darwinian Petri Dish/i })).toBeTruthy();
  });

  it('Anatomy Physiology tab hides gravity/pathology behind Advanced Biomechanics & Pathology disclosure', () => {
    render(<AnatomyWorkbench />);
    fireEvent.click(screen.getByRole('button', { name: /Physiology/i }));

    // Activity presets visible immediately
    expect(screen.getByRole('button', { name: /Sprint/i })).toBeTruthy();
    expect(screen.queryByText(/Gravity Skeletal Load/i)).toBeNull();

    // Expand advanced disclosure
    const advBtn = screen.getByRole('button', { name: /Advanced Biomechanics & Pathology/i });
    fireEvent.click(advBtn);
    expect(screen.getByText(/Gravity Skeletal Load/i)).toBeTruthy();
    expect(screen.getByText(/Clinical Pathophysiology/i)).toBeTruthy();
  });

  it('Planetary Deck deduplicates Universal Codex into global bar and collapses Extinction & Geo-Events by default', () => {
    render(<PlanetaryView />);
    expect(screen.queryByRole('button', { name: /Open Universal Codex/i })).toBeNull();

    // Catastrophes collapsed by default
    expect(screen.queryByText(/Supervolcano Eruption/i)).toBeNull();

    // Expanding Extinction & Geo-Events reveals catastrophe controls
    const toggle = screen.getByRole('button', { name: /Extinction & Geo-Events/i });
    fireEvent.click(toggle);
    expect(screen.getByText(/Supervolcano Eruption/i)).toBeTruthy();
    expect(screen.getByText(/Chicxulub Asteroid Strike/i)).toBeTruthy();
  });
});
