import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { REACTIONS, REACTION_CATEGORIES } from '../chemistry-lab/data/reactions.js';
import {
  verifyReactionConservation,
  getSpeciesAtomVector,
} from '../core/conservation/speciesFormulaRegistry.js';
import { useChemistryStore } from '../chemistry-lab/store.js';
import ChemistryApp from '../chemistry-lab/ChemistryApp.jsx';
import { ALPHA_COLLIDER_CHANNELS } from '../particle-lab/components/AlphaColliderPanel.jsx';
import LabSidebar from '../particle-lab/components/LabSidebar.jsx';
import Bio3DIcon from '../biology-lab/components/assembly/Bio3DIcon.jsx';
import BiologyApp from '../biology-lab/BiologyApp.jsx';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench.jsx';

describe('Phase 14 — Lab Loading Speed, Cantera-Lite Reaction Engine & Spatial UI/UX Overhaul', () => {
  beforeEach(() => {
    useChemistryStore.getState().resetLab();
    useAnatomyStore.getState().resetSkeleton();
  });

  it('Cantera-Lite Reaction Catalog has >= 120 Lavoisier-balanced reactions with NIST metadata activating >= 30 elements', () => {
    expect(REACTIONS.length).toBeGreaterThanOrEqual(120);
    expect(REACTION_CATEGORIES.length).toBeGreaterThanOrEqual(6);

    const activatedElements = new Set();
    for (const rxn of REACTIONS) {
      const res = verifyReactionConservation(rxn);
      expect(res.balanced, `Unbalanced reaction ${rxn.id}: ${JSON.stringify(res.delta)}`).toBe(true);
      expect(typeof rxn.id).toBe('string');
      expect(typeof rxn.name).toBe('string');
      expect(typeof rxn.category).toBe('string');
      expect(typeof rxn.equation).toBe('string');
      expect(typeof rxn.discoveryHint).toBe('string');
      expect(typeof rxn.eaKjMol).toBe('number');
      expect(typeof rxn.deltaHKjMol).toBe('number');
      expect(typeof rxn.deltaSJmolK).toBe('number');

      for (const speciesId of [...Object.keys(rxn.inputs || {}), ...Object.keys(rxn.outputs || {})]) {
        const vec = getSpeciesAtomVector(speciesId);
        if (vec) Object.keys(vec).forEach((el) => activatedElements.add(el));
      }
      if (rxn.catalyst) {
        const catVec = getSpeciesAtomVector(rxn.catalyst);
        if (catVec) Object.keys(catVec).forEach((el) => activatedElements.add(el));
      }
    }

    expect(activatedElements.size).toBeGreaterThanOrEqual(30);
    expect(activatedElements.has('aluminium')).toBe(true);
    expect(activatedElements.has('lithium')).toBe(true);
    expect(activatedElements.has('magnesium')).toBe(true);
    expect(activatedElements.has('gold')).toBe(true);
    expect(activatedElements.has('platinum')).toBe(true);
  });

  it('Chemistry vessel-to-vessel pourVesselInto transfers volume accurately and unified top bench bar renders cleanly', () => {
    const store = useChemistryStore.getState();
    store.setGameMode('sandbox');
    store.addToVessel('beaker', 'water', 100);
    store.createVessel({
      id: 'flask_round',
      name: 'Boiling Flask',
      stats: { maxVol: 500, maxTemp: 400, maxPress: 10, isOpen: true },
      features: { hasTempControl: true },
    });
    const vesselIds = Object.keys(useChemistryStore.getState().vessels);
    const flaskId = vesselIds.find((v) => v !== 'beaker');
    expect(flaskId).toBeTruthy();

    const ok = useChemistryStore.getState().pourVesselInto('beaker', flaskId, 0.5);
    expect(ok).toBe(true);
    const updated = useChemistryStore.getState().vessels;
    expect(updated.beaker.contents.water).toBeCloseTo(50, 1);
    expect(updated[flaskId].contents.water).toBeCloseTo(50, 1);

    render(<ChemistryApp />);
    expect(screen.getByLabelText('Chemistry Bench Controls')).toBeTruthy();
    expect(screen.getByRole('button', { name: /3D & Spectra Dock/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /3D PBR/i })).toBeTruthy();
  });

  it('Particle Lab exposes 16 Alpha-Ladder & r-process collider channels and unified 3-tab LabSidebar', () => {
    expect(ALPHA_COLLIDER_CHANNELS.length).toBe(16);
    const ids = new Set(ALPHA_COLLIDER_CHANNELS.map((c) => c.id));
    expect(ids.has('pp_chain')).toBe(true);
    expect(ids.has('aluminium_forge')).toBe(true);
    expect(ids.has('gold_rprocess')).toBe(true);

    render(<LabSidebar onDragStart={() => {}} />);
    expect(screen.getByLabelText('Particle Palette')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Palette/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Collider/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /3D Atom/i })).toBeTruthy();
  });

  it('Biology renders non-blocking Bio3DIcon fallback synchronously, single-rail top 5-stop pipeline & Stop 3 Cell Stress Test', () => {
    const { container } = render(<Bio3DIcon id="actin_myosin" fallback="⚡" alt="Actin" />);
    expect(container.textContent).toContain('⚡');

    render(<BiologyApp />);
    expect(screen.getByLabelText('Biology 5-Stop Assembly Pipeline')).toBeTruthy();
    const cellStopBtn = screen.getByRole('button', { name: /3\. Cell/i });
    fireEvent.click(cellStopBtn);
    expect(screen.getByLabelText('Cell Stress Test')).toBeTruthy();
    expect(screen.getByRole('button', { name: /UV Burst/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Osmotic Shock/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Anoxic Stress/i })).toBeTruthy();
  });

  it('Anatomy Physiology Sprint preset sets 168 BPM and AnatomyWorkbench renders 3 mode tabs with pinned Osteogenesis & SaO2 telemetry', () => {
    useAnatomyStore.getState().setPhysiologyActivityPreset('sprint');
    expect(useAnatomyStore.getState().vitalSigns.heartRate).toBe(168);
    expect(useAnatomyStore.getState().physiologyPreset).toBe('sprint');

    render(<AnatomyWorkbench />);
    expect(screen.getByLabelText('Anatomical Workbench')).toBeTruthy();
    expect(screen.getByText(/Osteogenesis Matrix/i)).toBeTruthy();
    expect(screen.getByText(/SaO₂ \/ P₅₀ \/ Load/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Build/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Dissect/i })).toBeTruthy();
    const physTab = screen.getByRole('button', { name: /Physiology/i });
    fireEvent.click(physTab);
    expect(screen.getByRole('button', { name: /Sprint/i })).toBeTruthy();
  });
});
