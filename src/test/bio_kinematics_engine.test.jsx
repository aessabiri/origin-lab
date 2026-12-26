import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  BioKinematicsEngine,
  computeFastSpatialAO,
} from '../biology-lab/kinematics/BioKinematicsEngine';
import { ATP_SYNTHASE_MACHINE } from '../biology-lab/kinematics/machines/atpSynthaseMachine';
import BiologyApp from '../biology-lab/BiologyApp';

describe('Bio-Kinematics Molecular Animation Engine & F₀F₁ ATP Synthase', () => {
  it('computes fast spatial-grid cavity AO bounded to [0.24, 1.0] with lower occlusion for buried atoms', () => {
    const atoms = [
      { x: 0, y: 0, z: 0, r: 0.14 }, // buried center
      { x: 0.2, y: 0, z: 0, r: 0.14 },
      { x: -0.2, y: 0, z: 0, r: 0.14 },
      { x: 0, y: 0.2, z: 0, r: 0.14 },
      { x: 0, y: -0.2, z: 0, r: 0.14 },
      { x: 0, y: 0, z: 0.2, r: 0.14 },
      { x: 0, y: 0, z: -0.2, r: 0.14 },
      { x: 5.0, y: 5.0, z: 5.0, r: 0.14 }, // completely exposed
    ];
    const ao = computeFastSpatialAO(atoms, 0.42);
    expect(ao.length).toBe(atoms.length);
    for (let i = 0; i < ao.length; i++) {
      expect(ao[i]).toBeGreaterThanOrEqual(0.24);
      expect(ao[i]).toBeLessThanOrEqual(1.0);
    }
    expect(ao[0]).toBeLessThan(ao[7]);
    expect(ao[7]).toBeCloseTo(1.0, 5);
  });

  it('builds F₀F₁ ATP Synthase with >= 2,500 impostor atoms in <= 15 draw calls and couples ΔpH to RPM & catalytic ticks', () => {
    const engine = new BioKinematicsEngine();
    const stepSpy = vi.fn();
    engine.setOnCatalyticStep(stepSpy);
    engine.loadMachine(ATP_SYNTHASE_MACHINE);

    const stats = engine.getStats();
    expect(stats.atomCount).toBeGreaterThanOrEqual(2500);
    expect(stats.drawCalls).toBeLessThanOrEqual(15);

    // Below PMF stall threshold (ΔpH = 0) -> rotor stalls at 0 RPM
    engine.setParams({ deltaPh: 0.0, paused: false, timeScale: 1.0, tempK: 310 });
    const stalled = engine.update(0.05);
    expect(stalled.rpm).toBe(0);
    expect(stalled.fluxPerSec).toBe(0);
    expect(stepSpy).not.toHaveBeenCalled();

    // Strong proton gradient -> spins and triggers 120° catalytic step chimes
    engine.setParams({ deltaPh: 2.0, tempK: 320, styleMode: 1, cutaway: true });
    let last = stalled;
    for (let i = 0; i < 40; i++) {
      last = engine.update(0.05);
    }
    expect(last.rpm).toBeGreaterThan(5000);
    expect(last.fluxPerSec).toBeGreaterThan(200);
    expect(last.states).toHaveLength(3);
    expect(stepSpy).toHaveBeenCalled();

    // Manual phase scrubbing overrides rotation cleanly
    engine.setParams({ manualPhase: 0.5 });
    const scrubbed = engine.update(0.05);
    expect(scrubbed.rotorAngleDeg).toBe(180);
    expect(scrubbed.rpm).toBe(0);

    // Verify clean shader uniform propagation & disposal
    engine.dispose();
    expect(engine.getStats().atomCount).toBe(0);
  });

  it('BiologyApp switches to lazy-loaded MolecularCinemaStudio with ΔpH, Temp, Style, Cutaway & Scrubber controls', async () => {
    render(<BiologyApp />);

    // Single-home Codex guard remains intact
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();

    const cinemaBtn = screen.getByRole('button', { name: /Open Molecular Cinema/i });
    fireEvent.click(cinemaBtn);

    await waitFor(() =>
      expect(screen.getByLabelText('Molecular Cinema Studio')).toBeTruthy()
    );
    expect(screen.getByRole('heading', { name: /F₀F₁ ATP Synthase/i })).toBeTruthy();
    expect(screen.getByLabelText('Proton Gradient')).toBeTruthy();
    expect(screen.getByLabelText('Thermal Agitation')).toBeTruthy();
    expect(screen.getByLabelText('Rotor Phase Scrubber')).toBeTruthy();

    const cutawayBtn = screen.getByRole('button', { name: /Cutaway/i });
    expect(cutawayBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(cutawayBtn);
    expect(cutawayBtn.getAttribute('aria-pressed')).toBe('true');

    const styleBtn = screen.getByRole('button', { name: /Cryo-EM/i });
    fireEvent.click(styleBtn);
    expect(screen.getByRole('button', { name: /Goodsell/i })).toBeTruthy();

    const audioBtn = screen.getByRole('button', { name: /Toggle Ratchet Audio/i });
    expect(audioBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(audioBtn);
    expect(audioBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
