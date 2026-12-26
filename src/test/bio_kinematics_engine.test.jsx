import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  OriginCraftEngine,
  computeFastSpatialAO,
} from '../core/OriginCraftEngine';
import {
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ALL_BIO_MACHINES,
} from '../biology-lab/kinematics/machines';
import {
  hasOriginCraftIcon,
  buildOriginCraftIconAtoms,
} from '../core/OriginIconRenderer';
import BiologyApp from '../biology-lab/BiologyApp';

describe('OriginCraft ClockworkBio Engine v2 & Direct Main Bio Integration', () => {
  it('computes tight ClockworkBio spatial-grid cavity AO bounded to [0.18, 1.0]', () => {
    const atoms = [
      { x: 0, y: 0, z: 0, r: 0.14 }, // buried center
      { x: 0.2, y: 0, z: 0, r: 0.14 },
      { x: -0.2, y: 0, z: 0, r: 0.14 },
      { x: 0, y: 0.2, z: 0, r: 0.14 },
      { x: 0, y: -0.2, z: 0, r: 0.14 },
      { x: 0, y: 0, z: 0.2, r: 0.14 },
      { x: 0, y: 0, z: -0.2, r: 0.14 },
      { x: 5.0, y: 5.0, z: 5.0, r: 0.14 }, // exposed exterior
    ];
    const ao = computeFastSpatialAO(atoms, 0.44);
    expect(ao.length).toBe(atoms.length);
    for (let i = 0; i < ao.length; i++) {
      expect(ao[i]).toBeGreaterThanOrEqual(0.18);
      expect(ao[i]).toBeLessThanOrEqual(1.0);
    }
    expect(ao[0]).toBeLessThan(ao[7]);
    expect(ao[7]).toBeCloseTo(1.0, 5);
  });

  it('loads & steps all 7 Stop 1 ClockworkBio machines with target atom/draw-call budgets and live icon atoms', () => {
    const engine = new OriginCraftEngine();
    expect(ALL_BIO_MACHINES).toHaveLength(7);

    // Verify all 7 machines meet ClockworkBio density and draw-call caps
    for (const def of ALL_BIO_MACHINES) {
      engine.loadMachine(def);
      const stats = engine.getStats();
      if (def.id === 'atp_synthase') {
        expect(stats.atomCount).toBeGreaterThanOrEqual(6000);
      } else if (def.id === 'bdna_chromatin') {
        expect(stats.atomCount).toBeGreaterThanOrEqual(4800);
      } else {
        expect(stats.atomCount).toBeGreaterThanOrEqual(2200);
      }
      expect(stats.drawCalls).toBeLessThanOrEqual(16);

      // Unified icon pipeline covers every Stop 1 target
      expect(hasOriginCraftIcon(def.id)).toBe(true);
      expect(buildOriginCraftIconAtoms(def.id).length).toBeGreaterThan(30);
    }

    // ATP Synthase ΔpH stall / spin / ratchet ticks / assemblyProgress folding
    const stepSpy = vi.fn();
    engine.setOnCatalyticStep(stepSpy);
    engine.loadMachine(ATP_SYNTHASE_MACHINE);

    engine.setParams({ deltaPh: 0.0, paused: false, timeScale: 1.0, tempK: 310, assemblyProgress: 0.4 });
    const stalled = engine.update(0.05);
    expect(stalled.rpm).toBe(0);
    expect(stalled.fluxPerSec).toBe(0);
    expect(stepSpy).not.toHaveBeenCalled();

    engine.setParams({ deltaPh: 2.0, tempK: 315, styleMode: 1, cutaway: true, assemblyProgress: 1.0 });
    let last = stalled;
    for (let i = 0; i < 40; i++) {
      last = engine.update(0.05);
    }
    expect(last.rpm).toBeGreaterThan(6000);
    expect(last.fluxPerSec).toBeGreaterThan(250);
    expect(last.states).toHaveLength(3);
    expect(stepSpy).toHaveBeenCalled();

    // DNA Replication Fork bp/s telemetry check
    engine.loadMachine(DNA_REPLICATION_MACHINE);
    engine.setParams({ deltaPh: 1.8, paused: false, manualPhase: null });
    const dnaTel = engine.update(0.05);
    expect(dnaTel.fluxLabel).toBe('bp/s');
    expect(dnaTel.fluxPerSec).toBeGreaterThan(500);
    expect(dnaTel.states).toHaveLength(3);

    // Manual phase scrubbing overrides rotation cleanly
    engine.setParams({ manualPhase: 0.5 });
    const scrubbed = engine.update(0.05);
    expect(scrubbed.rotorAngleDeg).toBe(180);
    expect(scrubbed.rpm).toBe(0);

    engine.dispose();
    expect(engine.getStats().atomCount).toBe(0);
  });

  it('embeds OriginCraftEngine directly in main Biology screen (no Cinema tab) and switches live to DNA Replication Fork', async () => {
    render(<BiologyApp />);

    // Standalone Cinema tab is removed; single-home Codex guard stays intact
    expect(screen.queryByRole('button', { name: /Open Molecular Cinema/i })).toBeNull();
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();

    // Main Stop 1 viewport renders F0F1 ATP Synthase directly on mount
    await waitFor(
      () => expect(screen.getByLabelText('OriginCraft Molecular Viewport')).toBeTruthy(),
      { timeout: 6000 }
    );
    expect(screen.getByRole('heading', { name: /F₀F₁ ATP Synthase/i })).toBeTruthy();

    // Cutaway, Goodsell, Audio, and Phase Scrubber work inline
    const cutawayBtn = screen.getByRole('button', { name: /Cutaway/i });
    expect(cutawayBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(cutawayBtn);
    expect(cutawayBtn.getAttribute('aria-pressed')).toBe('true');

    const goodsellBtn = screen.getByRole('button', { name: /Goodsell/i });
    fireEvent.click(goodsellBtn);
    expect(screen.getByRole('button', { name: /Clockwork/i })).toBeTruthy();

    const audioBtn = screen.getByRole('button', { name: /Toggle Ratchet Audio/i });
    expect(audioBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(audioBtn);
    expect(audioBtn.getAttribute('aria-pressed')).toBe('true');

    const scrubber = screen.getByLabelText('Molecular Phase Scrubber');
    fireEvent.change(scrubber, { target: { value: '180' } });
    expect(screen.getByText('180°')).toBeTruthy();

    // Switch live in Left Target Rail to B-DNA Double Helix -> DNA Replication Fork
    const dnaBtn = screen.getByRole('button', { name: /B-DNA Double Helix/i });
    fireEvent.click(dnaBtn);
    await waitFor(
      () => expect(screen.getByRole('heading', { name: /DNA Replication Fork/i })).toBeTruthy(),
      { timeout: 6000 }
    );
  });
});
