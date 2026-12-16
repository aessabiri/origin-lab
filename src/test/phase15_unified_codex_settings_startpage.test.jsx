import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CODEX_PARTICLES_BY_CATEGORY, PARTICLE_INFO } from '../constants/particles.js';
import {
  buildLineageTree,
  aggregateFundamentalConstituents,
  getDownstreamPathways,
} from '../utils/lineageTree.js';
import LabNotebook from '../components/LabNotebook.jsx';
import Spectroscope3D from '../components/Spectroscope3D.jsx';
import CosmicCommandBar from '../components/CosmicCommandBar.jsx';
import GameSettingsModal from '../components/GameSettingsModal.jsx';
import App from '../App.jsx';
import LabSidebar from '../particle-lab/components/LabSidebar.jsx';
import ParticleCanvasOverlay from '../particle-lab/components/ParticleCanvasOverlay.jsx';
import ChemistryApp from '../chemistry-lab/ChemistryApp.jsx';
import ChemistrySidebar from '../chemistry-lab/components/ChemistrySidebar.jsx';
import BiologyApp from '../biology-lab/BiologyApp.jsx';
import { getInventoryStockForSub } from '../biology-lab/components/assembly/ProteinSynthesisStudio.jsx';
import { useStore } from '../store.js';
import { useInventory } from '../store/inventory.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { useParticleStore } from '../particle-lab/store.js';
import { useChemistryStore } from '../chemistry-lab/store.js';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Phase 15 — Unified Cross-Lab Codex, Tier-Accurate Spectroscope & Lineage, Always-Visible Game Settings & Start Page', () => {
  beforeEach(() => {
    useInventory.getState().resetUniverse();
    useChemistryStore.getState().resetLab();
    useParticleStore.getState().executeReset();
    useStore.setState({
      currentView: 'particle',
      introComplete: true,
      simulationMode: 'campaign',
      isSandboxMode: false,
      isCodexVisible: false,
      isSettingsModalOpen: false,
      isCreditsModalOpen: false,
      globalSettings: {
        masterVolume: 0.5,
        musicVolume: 0.3,
        sfxVolume: 0.8,
        graphicsQuality: 'high',
        showTooltips: true,
        reducedMotion: false,
      },
    });
  });

  it('1. LabNotebook renders Universal Codex with ONLY the 3 scientific tabs and zero Settings/System/Goals tabs', () => {
    render(<LabNotebook isOpen={true} onClose={() => {}} />);

    expect(screen.getByRole('dialog', { name: /Universal Codex/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Encyclopedia/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /3D Spectroscope/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lineage Map/i })).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /^Settings$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^System$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Goals$/i })).not.toBeInTheDocument();
  });

  it('2. CODEX_PARTICLES_BY_CATEGORY has 0 duplicates, 100% PARTICLE_INFO coverage, complete lineage resolution & downstream pathways', () => {
    const seen = new Set();
    const duplicates = [];

    for (const group of CODEX_PARTICLES_BY_CATEGORY) {
      for (const sub of group.subcategories) {
        for (const id of sub.particles) {
          if (seen.has(id)) duplicates.push(id);
          seen.add(id);
          expect(PARTICLE_INFO[id], `Missing PARTICLE_INFO for ${id}`).toBeTruthy();

          const stats = aggregateFundamentalConstituents(id);
          const otherCount = Object.values(stats.other || {}).reduce((s, n) => s + n, 0);
          expect(
            stats.upQuarks + stats.downQuarks + stats.electrons + otherCount,
            `Unresolved lineage for ${id}`
          ).toBeGreaterThan(0);
        }
      }
    }

    expect(duplicates).toEqual([]);
    expect(seen.size).toBeGreaterThanOrEqual(300);

    // Spot-check Phase 14 compounds, macromolecules, isotopes, organelles & lanthanides
    for (const key of ['aluminium-oxide', 'lead-iodide', 'dna', 'heme', 'uranium-235', 'chloroplast', 'cerium']) {
      expect(seen.has(key), `Expected ${key} in CODEX_PARTICLES_BY_CATEGORY`).toBe(true);
      const tree = buildLineageTree(key);
      expect(tree.children.length).toBeGreaterThan(0);
      const stats = aggregateFundamentalConstituents(key);
      expect(stats.upQuarks).toBeGreaterThan(0);
      expect(stats.downQuarks).toBeGreaterThan(0);
      expect(stats.electrons).toBeGreaterThan(0);
    }

    expect(getDownstreamPathways('hydrogen').length).toBeGreaterThan(0);
    expect(getDownstreamPathways('carbon').length).toBeGreaterThan(0);
  });

  it('3. Spectroscope3D renders tier-accurate telemetry across Subatomic, Atomic & Molecular regimes', () => {
    // Tier 1: Up Quark & Proton -> Standard Model Quantum Numbers, NO 380–750 nm optical bar
    const { rerender } = render(<Spectroscope3D itemId="up-quark" />);
    expect(screen.getByTestId('spectroscope-tier1-quantum')).toBeInTheDocument();
    expect(screen.getByText(/Standard Model Quantum Numbers/i)).toBeInTheDocument();
    expect(screen.queryByText(/380–750 nm/i)).not.toBeInTheDocument();

    rerender(<Spectroscope3D itemId="proton" />);
    expect(screen.getByTestId('spectroscope-tier1-quantum')).toBeInTheDocument();
    expect(screen.queryByText(/380–750 nm/i)).not.toBeInTheDocument();

    // Tier 2: Carbon -> NIST optical spectrum + electron config
    rerender(<Spectroscope3D itemId="carbon" />);
    expect(screen.getByTestId('spectroscope-tier2-atomic')).toBeInTheDocument();
    expect(screen.getByText(/NIST ASD Optical Spectrum/i)).toBeInTheDocument();
    expect(screen.getByText(/Z = 6 Protons/i)).toBeInTheDocument();

    // Tier 3: Aluminium Oxide & Water -> Chemical formula + molar mass (g/mol)
    rerender(<Spectroscope3D itemId="aluminium-oxide" />);
    expect(screen.getByTestId('spectroscope-tier3-molecular')).toBeInTheDocument();
    expect(screen.getByText(/Formula:/i)).toBeInTheDocument();
    expect(screen.getByText(/g\/mol/i)).toBeInTheDocument();

    rerender(<Spectroscope3D itemId="water" />);
    expect(screen.getByTestId('spectroscope-tier3-molecular')).toBeInTheDocument();
    expect(screen.getByText(/NIST SRD 69 FTIR/i)).toBeInTheDocument();
  });

  it('4. Unified Cross-Lab Unlock automatically exposes unlocked matter across Physics, Chemistry & Biology + direct Codex buttons', () => {
    const inv = useInventory.getState();
    inv.addResource('elements', 'carbon', 2);
    inv.addResource('compounds', 'aluminium-oxide', 1);
    inv.markDiscovered('glycine');

    // Physics LabSidebar exposes Atoms tab with discovered carbon
    const { unmount: unmountPhys } = render(<LabSidebar onDragStart={() => {}} />);
    const atomsTab = screen.getByRole('button', { name: /Atoms/i });
    fireEvent.click(atomsTab);
    expect(screen.getByText(/Carbon/i)).toBeInTheDocument();
    unmountPhys();

    // ChemistrySidebar automatically exposes globally unlocked carbon, aluminium-oxide & glycine
    const { unmount: unmountChemSidebar } = render(<ChemistrySidebar />);
    expect(screen.getByText(/Carbon/i)).toBeInTheDocument();
    expect(screen.getByText(/Aluminium Oxide/i)).toBeInTheDocument();
    expect(screen.getByText(/Glycine/i)).toBeInTheDocument();
    unmountChemSidebar();

    // Biology getInventoryStockForSub honors discoveredItems in standard mode & enforces stock in strict mode
    const stateStandard = { ...useInventory.getState(), ledgerMode: 'standard' };
    expect(getInventoryStockForSub('glycine', stateStandard)).toBeGreaterThanOrEqual(1);
    const stateStrict = { ...useInventory.getState(), ledgerMode: 'strict' };
    expect(getInventoryStockForSub('glycine', stateStrict)).toBe(0);

    // Wave 1-2 Glass-Lab 2.0: CosmicCommandBar is the canonical Universal Codex trigger
    // (Deck 02 Particle & Deck 03 Chemistry no longer duplicate it in-lab)
    const { unmount: unmountBar } = render(
      <CosmicCommandBar
        isHidden={false}
        isGuideOpen={false}
        onToggleGuide={() => {}}
        onOpenNotebook={() => {}}
        currentView="particle"
        onViewChange={() => {}}
      />
    );
    expect(screen.getByLabelText('Open Universal Codex')).toBeInTheDocument();
    unmountBar();

    const { unmount: unmountOverlay } = render(
      <ParticleCanvasOverlay
        selectionInfo={{}}
        selectedParticleIds={new Set()}
      />
    );
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();
    unmountOverlay();

    const { unmount: unmountChem } = render(<ChemistryApp />);
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();
    unmountChem();

    const { unmount: unmountBio } = render(<BiologyApp />);
    expect(screen.getByLabelText('Open Universal Codex')).toBeInTheDocument();
    unmountBio();
  });

  it('5. Always-visible Game Settings button opens GameSettingsModal and updates core simulation controls', () => {
    render(
      <>
        <CosmicCommandBar
          isHidden={false}
          isGuideOpen={false}
          onToggleGuide={() => {}}
          onOpenNotebook={() => {}}
          currentView="particle"
          onViewChange={() => {}}
        />
        <GameSettingsModal />
      </>
    );

    const settingsTrigger = screen.getByLabelText('Game Settings');
    fireEvent.click(settingsTrigger);
    expect(useStore.getState().isSettingsModalOpen).toBe(true);
    expect(screen.getByRole('dialog', { name: /Game Settings/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Science Sandbox/i }));
    expect(useStore.getState().simulationMode).toBe('science_sandbox');

    fireEvent.click(screen.getByRole('button', { name: /Strict Conservation/i }));
    expect(useInventory.getState().ledgerMode).toBe('strict');

    const initialHarvest = useCosmicClockStore.getState().autoHarvestEnabled;
    fireEvent.click(screen.getByLabelText('Toggle Bussard Passive Element Trickle'));
    expect(useCosmicClockStore.getState().autoHarvestEnabled).toBe(!initialHarvest);

    fireEvent.change(screen.getByLabelText('Master Volume'), { target: { value: '0.8' } });
    expect(useStore.getState().globalSettings.masterVolume).toBeCloseTo(0.8, 2);

    fireEvent.change(screen.getByLabelText('Particle Scale'), { target: { value: '1.2' } });
    expect(useParticleStore.getState().uiScale).toBeCloseTo(1.2, 2);
  });

  it('6. StartPage renders when introComplete is false with 6-stage arc, Game Settings & Start Simulation launch', async () => {
    useStore.setState({ introComplete: false });
    render(<App />);

    const startBtn = await screen.findByLabelText('Start Simulation');
    expect(startBtn).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /ORIGIN LAB/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Six-Stage Scientific Journey')).toBeInTheDocument();
    expect(screen.getByLabelText('Game Settings')).toBeInTheDocument();

    fireEvent.click(startBtn);
    await waitFor(() => {
      expect(useStore.getState().introComplete).toBe(true);
    });
  });
});
