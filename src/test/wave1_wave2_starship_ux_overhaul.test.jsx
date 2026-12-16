import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import CosmicCommandBar from '../components/CosmicCommandBar';
import Navigation from '../components/Navigation';
import LabSidebar from '../particle-lab/components/LabSidebar';
import ChemistrySidebar from '../chemistry-lab/components/ChemistrySidebar';
import { useStore } from '../store';
import { useParticleStore } from '../particle-lab/store';
import { useChemistryStore } from '../chemistry-lab/store';
import { useInventory } from '../store/inventory';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import { STARSHIP_DECKS } from '../constants/starshipDecks';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Starship Glass-Lab 2.0 — Wave 1 & Wave 2 UI/UX Overhaul', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
  });

  it('Wave 1: CosmicCommandBar consolidates chrome, exposes Cosmic Time Scale select, Stock popover, and canonical Codex with no duplicate Cockpit button', () => {
    useInventory.getState().addResource('elements', 'carbon', 7);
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

    expect(screen.queryByRole('button', { name: /COCKPIT/i })).toBeNull();
    expect(screen.getByLabelText('Open Galaxy Map')).toBeTruthy();
    expect(screen.getByLabelText('Open Universal Codex')).toBeTruthy();
    expect(screen.getByLabelText('Game Settings')).toBeTruthy();

    const speedSelect = screen.getByLabelText('Cosmic Time Scale');
    expect(speedSelect.tagName).toBe('SELECT');
    fireEvent.change(speedSelect, { target: { value: '100' } });
    expect(useCosmicClockStore.getState().timeScale).toBe(100);

    const stockToggle = screen.getByLabelText('Universal Ledger Stock');
    fireEvent.click(stockToggle);
    expect(screen.getByRole('dialog', { name: /Universal Ledger Stock Overview/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Starship Decks/i })).toBeTruthy();
  });

  it('Wave 1: Navigation renders all 6 STARSHIP_DECKS plus Academy without duplicate bottom Mode Lock or Credits controls', () => {
    render(<Navigation currentView="particle" onViewChange={() => {}} isHidden={false} />);

    expect(STARSHIP_DECKS).toHaveLength(6);
    expect(screen.getByRole('button', { name: /01.*Cockpit/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /02.*Ramscoop/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /03.*Wet-Chem/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /04.*Bioreactor/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /05.*Med-Bay/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /06.*Drop-Pod/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Academy/i })).toBeTruthy();
    expect(screen.queryByTitle(/Scientific Credits & Open-Source Licenses/i)).toBeNull();
  });

  it('Wave 1: Unified Starship Telemetry Toast Bus routes Particle and Chemistry messages into global useStore', () => {
    useParticleStore.getState().showMessage('Fused Carbon-12 nucleus');
    expect(useStore.getState().message).toBe('Fused Carbon-12 nucleus');

    useChemistryStore.getState().setMessage('Synthesized Amino Acid');
    expect(useStore.getState().message).toBe('Synthesized Amino Acid');
  });

  it('Wave 2: LabSidebar hides antimatter clutter until ± Anti is toggled, and ChemistrySidebar live-syncs without manual Global Import Ledger accordion', () => {
    const { unmount } = render(<LabSidebar onDragStart={() => {}} />);

    // Anti-Quarks hidden by default in All view
    expect(screen.queryByText('Anti-Quarks')).toBeNull();

    // Toggling ± Anti reveals antimatter groups
    const antiToggle = screen.getByRole('button', { name: /± Anti/i });
    fireEvent.click(antiToggle);
    expect(screen.getByText('Anti-Quarks')).toBeTruthy();
    unmount();

    useInventory.getState().addResource('elements', 'oxygen', 5);
    render(<ChemistrySidebar />);
    expect(screen.queryByRole('button', { name: /Global Import Ledger/i })).toBeNull();
    expect(screen.getByText(/Live-Synced with Universal Ledger/i)).toBeTruthy();
    expect(screen.getByText('Oxygen')).toBeTruthy();
  });
});
