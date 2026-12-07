import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, cleanup } from '@testing-library/react';

const { mockRendererDispose } = vi.hoisted(() => ({
  mockRendererDispose: vi.fn(),
}));

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: class MockWebGLRenderer {
      constructor() {
        this.domElement = document.createElement('canvas');
      }
      setSize() {}
      setPixelRatio() {}
      render() {}
      dispose() {
        mockRendererDispose();
      }
    },
  };
});

import * as THREE from 'three';
import { auditGlbDirectory } from '../../scripts/check-glb-licenses.mjs';
import { REACTIONS } from '../chemistry-lab/data/reactions';
import { processReactions } from '../chemistry-lab/logic/chemistry';
import { verifyReactionConservation } from '../core/conservation/speciesFormulaRegistry';
import { useInventory } from '../store/inventory';
import { computePhysicalPlanetUniforms } from '../universe-simulation/planetUniformBridge';
import PlanetGlobe3D from '../components/PlanetGlobe3D';
import {
  createWorkerSandboxHost,
  estimatePayloadBytes,
} from '../core/bridge/workerSandbox';
import { createModuleBridge } from '../core/bridge/createModuleBridge';
import { orbitalMechanicsWorkerManifest } from '../modules/orbital-mechanics-worker/manifest';

describe('Phase 13 (carbon) — Binary IP Cleanroom, Lavoisier Stoichiometry, Physical Biosphere Shaders & Hardened Sandbox', () => {
  beforeEach(() => {
    useInventory.setState({ ledgerMode: 'standard' });
  });

  it('Wave 1: Binary GLB IP Cleanroom verifies 0 CC-BY-NC nodes across all 15 shipped .glb files on disk', () => {
    const audit = auditGlbDirectory();
    expect(audit.filesScanned).toBeGreaterThanOrEqual(15);
    expect(audit.violations).toEqual([]);
    const visceral = audit.summary.find((s) => s.file === 'visceral.glb');
    expect(visceral).toBeDefined();
    expect(visceral.nodes).toBe(116); // Kidney.l & Kidney.r physically stripped from 118 -> 116
  });

  it('Wave 2: 100% of REACTIONS satisfy Lavoisier elemental conservation and strict mode blocks 1-step elemental shortcuts', () => {
    for (const rxn of REACTIONS) {
      const check = verifyReactionConservation(rxn);
      expect(check.balanced).toBe(true);
      expect(check.unmapped).toEqual([]);
      expect(check.delta).toEqual({});
    }

    // Vinegar + Baking Soda produces sodium-acetate + CO2 + water
    const vinegarRes = processReactions(
      { id: 'v_acid', temp: 25, pressure: 1, contents: { water: 50, vinegar: 10, 'baking-soda': 10 } },
      1
    );
    expect(vinegarRes.outputsToAdd?.['sodium-acetate']).toBeGreaterThan(0);
    expect(vinegarRes.outputsToAdd?.['carbon-dioxide']).toBeGreaterThan(0);

    // Solvay process produces baking-soda + ammonium-chloride
    const solvayRes = processReactions(
      {
        id: 'v_solvay',
        temp: 25,
        pressure: 1,
        contents: { 'sodium-chloride': 10, water: 10, ammonia: 10, 'carbon-dioxide': 10 },
      },
      1
    );
    expect(solvayRes.outputsToAdd?.['baking-soda']).toBeGreaterThan(0);
    expect(solvayRes.outputsToAdd?.['ammonium-chloride']).toBeGreaterThan(0);

    // Strict conservation policy blocks 1-step raw-elemental shortcuts (e.g., 8C + 8H2 + O2 -> fatty-acid)
    const shortcutVessel = {
      id: 'v_shortcut',
      temp: 350,
      pressure: 60,
      contents: { carbon: 20, hydrogen: 20, oxygen: 10 },
    };
    useInventory.setState({ ledgerMode: 'strict' });
    const strictRes = processReactions(shortcutVessel, 1);
    expect(strictRes.outputsToAdd?.['fatty-acid']).toBeUndefined();
  });

  it('Wave 3: Physical biosphere uniforms fix warm-Proterozoic freezing & Phanerozoic city lights, and PlanetGlobe3D disposes all GPU buffers', () => {
    const warmProterozoic = computePhysicalPlanetUniforms({
      era: 'PROTEROZOIC',
      temperature: 295,
      atmosphere: { oxygen: 12, co2: 0.4 },
      ecoMetrics: { globalBiomass: 25, cognitiveComplexity: 10 },
    });
    expect(warmProterozoic.uIceFraction).toBe(0);
    expect(warmProterozoic.uCivLights).toBe(0);

    const snowball = computePhysicalPlanetUniforms({
      era: 'PROTEROZOIC',
      temperature: 235,
      atmosphere: { oxygen: 8, co2: 0.02 },
    });
    expect(snowball.uIceFraction).toBe(1);

    const phanerozoicDinos = computePhysicalPlanetUniforms({
      era: 'PHANEROZOIC',
      temperature: 292,
      atmosphere: { oxygen: 22, co2: 0.08 },
      ecoMetrics: { globalBiomass: 80, cognitiveComplexity: 35 },
    });
    expect(phanerozoicDinos.uCivLights).toBe(0);

    const anthropocene = computePhysicalPlanetUniforms({
      era: 'ANTHROPOCENE',
      temperature: 289,
      atmosphere: { oxygen: 21, co2: 0.042 },
      ecoMetrics: { globalBiomass: 90, cognitiveComplexity: 95 },
    });
    expect(anthropocene.uCivLights).toBeGreaterThan(0.8);

    // Verify GPU geometry & material disposal on PlanetGlobe3D unmount
    mockRendererDispose.mockClear();
    const geoDisposeSpy = vi.spyOn(THREE.BufferGeometry.prototype, 'dispose');
    const matDisposeSpy = vi.spyOn(THREE.Material.prototype, 'dispose');

    const { unmount } = render(<PlanetGlobe3D era="PROTEROZOIC" temperature={295} />);
    unmount();
    cleanup();

    expect(geoDisposeSpy.mock.calls.length).toBeGreaterThanOrEqual(6);
    expect(matDisposeSpy.mock.calls.length).toBeGreaterThanOrEqual(6);
    expect(mockRendererDispose).toHaveBeenCalledTimes(1);

    geoDisposeSpy.mockRestore();
    matDisposeSpy.mockRestore();
  });

  it('Wave 4: Worker Sandbox rejects in-process kernels in production, aborts circular/oversized payloads in O(limit), and enforces RPC permissions', () => {
    // 1. O(limit) payload estimator catches oversized & circular payloads
    const big = { text: 'x'.repeat(10000) };
    expect(estimatePayloadBytes(big, 1024)).toBeGreaterThan(1024);
    const circular = {};
    circular.self = circular;
    expect(estimatePayloadBytes(circular, 512)).toBeGreaterThan(512);

    // 2. Production mode (allowInProcessKernel: false) rejects sandboxKernel fallback when Worker is unavailable
    const bridgeHandle = createModuleBridge(orbitalMechanicsWorkerManifest);
    const statuses = [];
    const prodHost = createWorkerSandboxHost({
      manifest: { ...bridgeHandle.manifest, workerFactory: undefined },
      bridge: bridgeHandle.bridge,
      onUiUpdate: vi.fn(),
      onStatusChange: (s) => statuses.push(s),
      allowInProcessKernel: false,
    });
    expect(statuses).toContain('error');
    prodHost.dispose();

    // 3. Deny-by-default RPC permissions block undeclared ledger:emit
    let listener = null;
    const replies = [];
    const fakeWorker = {
      postMessage: vi.fn((m) => replies.push(m)),
      addEventListener: vi.fn((_t, fn) => {
        listener = fn;
      }),
      removeEventListener: vi.fn(),
      terminate: vi.fn(),
    };
    const restrictedHost = createWorkerSandboxHost({
      manifest: { ...bridgeHandle.manifest, permissions: ['ledger:read'] },
      bridge: bridgeHandle.bridge,
      onUiUpdate: vi.fn(),
      workerOverride: fakeWorker,
    });
    listener?.({
      data: {
        type: 'RPC_REQ',
        reqId: 'req-deny-1',
        method: 'ledger.emitArtifact',
        args: { artifactId: 'kepler_ephemeris_tape', amount: 1 },
      },
    });
    const denyReply = replies.find((r) => r.type === 'RPC_RES' && r.reqId === 'req-deny-1');
    expect(denyReply?.ok).toBe(false);
    expect(denyReply?.error).toContain('ledger:emit');
    restrictedHost.dispose();
    bridgeHandle.dispose();
  });
});
