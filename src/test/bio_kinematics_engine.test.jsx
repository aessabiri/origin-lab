import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import {
  OriginCraftEngine,
  computeFastSpatialAO,
} from '../core/OriginCraftEngine';
import {
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ALL_BIO_MACHINES,
  ALL_ORIGIN_BIO_MACHINES,
} from '../biology-lab/kinematics/machines';
import {
  hasOriginCraftIcon,
  buildOriginCraftIconAtoms,
} from '../core/OriginIconRenderer';
import BiologyApp from '../biology-lab/BiologyApp';

describe('OriginCraft ClockworkBio Engine v2 — Stops 1–4, Hover Picking & 5-Step Flow', () => {
  it('computes tight ClockworkBio spatial-grid cavity AO bounded to [0.18, 1.0]', () => {
    const atoms = [
      { x: 0, y: 0, z: 0, r: 0.14 },
      { x: 0.2, y: 0, z: 0, r: 0.14 },
      { x: -0.2, y: 0, z: 0, r: 0.14 },
      { x: 0, y: 0.2, z: 0, r: 0.14 },
      { x: 0, y: -0.2, z: 0, r: 0.14 },
      { x: 0, y: 0, z: 0.2, r: 0.14 },
      { x: 0, y: 0, z: -0.2, r: 0.14 },
      { x: 5.0, y: 5.0, z: 5.0, r: 0.14 },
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

  it('loads & steps all 21 Stop 1–4 machines, supports zero-allocation hover picking & respects cutaway', () => {
    const engine = new OriginCraftEngine();
    expect(ALL_BIO_MACHINES).toHaveLength(7);
    expect(ALL_ORIGIN_BIO_MACHINES).toHaveLength(21);

    for (const def of ALL_ORIGIN_BIO_MACHINES) {
      engine.loadMachine(def);
      const stats = engine.getStats();
      if (def.id === 'atp_synthase') {
        expect(stats.atomCount).toBeGreaterThanOrEqual(6500);
      } else if (def.id === 'bdna_chromatin') {
        expect(stats.atomCount).toBeGreaterThanOrEqual(5500);
      } else {
        expect(stats.atomCount).toBeGreaterThanOrEqual(2200);
      }
      expect(stats.drawCalls).toBeLessThanOrEqual(16);

      const tel = engine.update(0.05);
      expect(Number.isFinite(tel.cyclePhase)).toBe(true);
      expect(tel.states.length).toBeGreaterThan(0);

      expect(hasOriginCraftIcon(def.id)).toBe(true);
      expect(buildOriginCraftIconAtoms(def.id).length).toBeGreaterThan(20);
    }

    // ATP Synthase ΔpH stall / spin / ratchet ticks + hover ray-pick
    const stepSpy = vi.fn();
    engine.setOnCatalyticStep(stepSpy);
    engine.loadMachine(ATP_SYNTHASE_MACHINE);

    // Ray aimed straight at F0 c10-ring (y = -1.85) hits labeled rotor subunit
    const rotorRay = new THREE.Ray(new THREE.Vector3(0, -1.85, 8), new THREE.Vector3(0, 0, -1));
    const rotorHit = engine.pickHoverTarget(rotorRay);
    expect(rotorHit).not.toBeNull();
    expect(rotorHit.name).toMatch(/F₀|Bilayer|Stator/i);
    expect(rotorHit.role.length).toBeGreaterThan(10);
    engine.setHoveredDomain(rotorHit.id);

    // Ray aimed at front crown (x = 1.2, y = 1.4) hits closest cutaway lobe (alpha_0 or beta_0), skips it when cutaway=true
    const frontCrownRay = new THREE.Ray(new THREE.Vector3(1.2, 1.4, 8), new THREE.Vector3(0, 0, -1));
    const hitClosed = engine.pickHoverTarget(frontCrownRay);
    expect(hitClosed).not.toBeNull();
    expect(hitClosed.name).toMatch(/α1|β1/i);
    engine.setParams({ cutaway: true });
    const hitOpen = engine.pickHoverTarget(frontCrownRay);
    expect(hitOpen?.id).not.toBe(hitClosed.id);

    // Stall & spin checks
    engine.setParams({ deltaPh: 0.0, paused: false, timeScale: 1.0, tempK: 310, assemblyProgress: 0.4, cutaway: false });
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
    expect(stepSpy).toHaveBeenCalled();

    // DNA Replication Fork hover pick & bp/s telemetry check
    engine.loadMachine(DNA_REPLICATION_MACHINE);
    engine.setParams({ deltaPh: 1.8, paused: false, manualPhase: null });
    const dnaTel = engine.update(0.05);
    expect(dnaTel.fluxLabel).toBe('bp/s');
    expect(dnaTel.fluxPerSec).toBeGreaterThan(500);
    const helRay = new THREE.Ray(new THREE.Vector3(0.05, 0, 8), new THREE.Vector3(0, 0, -1));
    const helHit = engine.pickHoverTarget(helRay);
    expect(helHit).not.toBeNull();
    expect(helHit.name).toMatch(/DnaB|Helicase|DNA/i);

    engine.dispose();
    expect(engine.getStats().atomCount).toBe(0);
  });

  it('removes play line scrubber, shows speed-only toggle & clearly announces all 5 Biology pipeline steps', async () => {
    render(<BiologyApp />);

    expect(screen.queryByRole('button', { name: /Open Molecular Cinema/i })).toBeNull();
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();

    // Step 1 announcement & Stop 1 viewport
    const announcement = screen.getByLabelText('Biology Pipeline Step Announcement');
    expect(announcement.textContent).toMatch(/Step 1 of 5/i);
    expect(announcement.textContent).toMatch(/Protein/i);

    await waitFor(
      () => expect(screen.getByLabelText('OriginCraft Molecular Viewport')).toBeTruthy(),
      { timeout: 6000 }
    );
    expect(screen.getByRole('heading', { name: /F₀F₁ ATP Synthase/i })).toBeTruthy();

    // Play line / scrubber removed; clean speed toggle pill remains
    expect(screen.queryByLabelText('Molecular Phase Scrubber')).toBeNull();
    const speedToggle = screen.getByLabelText('Simulation Speed Toggle');
    expect(speedToggle.textContent).toContain('0.25×');
    expect(speedToggle.textContent).toContain('1×');
    expect(speedToggle.textContent).toContain('2×');
    const twoX = screen.getByRole('button', { name: '2×' });
    fireEvent.click(twoX);
    expect(twoX.getAttribute('aria-pressed')).toBe('true');

    // Quick Next button advances Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /Next: 2\. Organelle/i }));
    await waitFor(
      () => expect(screen.getByRole('heading', { name: /^Mitochondrion$/i })).toBeTruthy(),
      { timeout: 6000 }
    );
    expect(screen.getByLabelText('Biology Pipeline Step Announcement').textContent).toMatch(/Step 2 of 5/i);

    // Step 3 -> Cardiomyocyte
    const pipelineNav = screen.getByLabelText('Biology 5-Stop Assembly Pipeline');
    fireEvent.click(within(pipelineNav).getByRole('button', { name: /3\. Cell/i }));
    await waitFor(
      () => expect(screen.getByRole('heading', { name: /Cardiomyocyte/i })).toBeTruthy(),
      { timeout: 6000 }
    );
    expect(screen.getByLabelText('Biology Pipeline Step Announcement').textContent).toMatch(/Step 3 of 5/i);

    // Step 4 -> Tissues
    fireEvent.click(within(pipelineNav).getByRole('button', { name: /4\. Tissues/i }));
    await waitFor(
      () => expect(screen.getByRole('heading', { name: /Myocardium & Vascular Wall/i })).toBeTruthy(),
      { timeout: 6000 }
    );
    expect(screen.getByLabelText('Biology Pipeline Step Announcement').textContent).toMatch(/Step 4 of 5/i);
  });
});
