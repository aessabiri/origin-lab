import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { resetAllOriginStores } from '../utils/storeReset.js';
import { useInventory } from '../store/inventory.js';
import {
  loadHuBMAPClinicalOrgan,
  humanizeClinicalNodeName,
  HUBMAP_ORGAN_CATALOG,
} from '../anatomy-lab/utils/hubmapOrganSuiteLoader.js';
import {
  PRESET_GUIDANCE_ROMS,
  assembleProgram,
  createInitialCpuState,
  stepCpu,
} from '../modules/starship-cpu-lab/cpuEmulator';
import { starshipCpuManifest } from '../modules/starship-cpu-lab/manifest';
import StarshipCpuWorkbench from '../modules/starship-cpu-lab/index';
import { WebGPUParticleCompute } from '../universe-simulation/compute/WebGPUParticleCompute';
import {
  createWorkerSandboxHost,
  sanitizeSandboxUiSchema,
} from '../core/bridge/workerSandbox';
import {
  getRegisteredModules,
  auditModuleImportBoundaries,
  validateModuleManifest,
} from '../core/bridge/moduleRegistry';
import { createModuleBridge } from '../core/bridge/createModuleBridge';
import { orbitalMechanicsWorkerManifest } from '../modules/orbital-mechanics-worker/manifest';
import SandboxedModuleView from '../components/SandboxedModuleView.jsx';

describe('Phase 11 — HuBMAP Clinical Organ Suite, Starship CPU, WebGPU Compute & SDK Phase 2 Worker Sandbox', () => {
  beforeEach(() => {
    resetAllOriginStores();
  });

  it('Wave 1: verifies all 6 Draco-compressed HuBMAP GLBs on disk, node humanization & MIT fallbacks', async () => {
    const modelsDir = path.resolve(process.cwd(), 'public/models');
    for (const file of [
      'hubmap_heart.glb',
      'hubmap_lungs.glb',
      'hubmap_liver.glb',
      'hubmap_brain.glb',
      'hubmap_kidney_l.glb',
      'hubmap_kidney_r.glb',
    ]) {
      const fullPath = path.join(modelsDir, file);
      expect(fs.existsSync(fullPath), `Missing ${file}`).toBe(true);
      const buf = fs.readFileSync(fullPath);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('glTF');
    }

    expect(humanizeClinicalNodeName('VH_M_mitral_valve')).toBe('Mitral Valve');
    expect(humanizeClinicalNodeName('Allen_head_of_caudate_L')).toBe('Head Of Caudate (Left)');
    expect(Object.keys(HUBMAP_ORGAN_CATALOG)).toEqual(['heart', 'lungs', 'liver', 'brain', 'kidneys']);

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const organ of ['heart', 'lungs', 'liver', 'brain']) {
      const group = await loadHuBMAPClinicalOrgan(organ, { isFocusedView: true });
      expect(group).toBeDefined();
      expect(group.userData.license).toBe('MIT-Procedural');
    }
    warnSpy.mockRestore();
  });

  it('Wave 2: assembles and executes all 3 Starship Guidance ROMs and chains ALU -> CPU artifact', () => {
    for (const rom of PRESET_GUIDANCE_ROMS) {
      const asm = assembleProgram(rom.source);
      expect(asm.ok, `ROM ${rom.id} failed: ${asm.errors.join(', ')}`).toBe(true);
      let state = createInitialCpuState();
      for (let i = 0; i < 40 && !state.halted; i++) {
        state = stepCpu(state, asm.instructions);
      }
      expect(state.halted).toBe(true);
      expect(state.outBus.length).toBeGreaterThanOrEqual(1);
    }

    // Bad syntax rejected cleanly
    const bad = assembleProgram('INVALID R0, 99');
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThan(0);

    // Import boundary audit across all registered modules
    for (const mod of getRegisteredModules()) {
      expect(validateModuleManifest(mod).valid).toBe(true);
      const dirName = mod.id === 'silicon-logic-template' ? '_template' : mod.id;
      const modDir = path.resolve(process.cwd(), 'src/modules', dirName);
      if (!fs.existsSync(modDir)) continue;
      for (const f of fs.readdirSync(modDir)) {
        if (!/\.(ts|tsx|js|jsx)$/.test(f)) continue;
        const audit = auditModuleImportBoundaries(fs.readFileSync(path.join(modDir, f), 'utf8'));
        expect(audit.clean, `Boundary violation in ${mod.id}/${f}`).toBe(true);
      }
    }

    // End-to-end artifact chaining: cmos-alu-lab.starship_alu_4bit -> starship-cpu-lab.guidance_cpu_ic
    useInventory.getState().addResource('artifacts', 'cmos-alu-lab.starship_alu_4bit', 1);
    useInventory.getState().addResource('compounds', 'n-doped-silicon', 4);
    useInventory.getState().addResource('compounds', 'refined-copper', 4);

    const handle = createModuleBridge(starshipCpuManifest);
    const { unmount } = render(
      <StarshipCpuWorkbench manifest={handle.manifest} bridge={handle.bridge} />
    );
    fireEvent.click(screen.getByRole('button', { name: /Fabricate Starship Guidance CPU/i }));
    expect(useInventory.getState().artifacts['starship-cpu-lab.guidance_cpu_ic']).toBe(1);
    unmount();
    handle.dispose();
  });

  it('Wave 3: WebGPUParticleCompute falls back cleanly without navigator.gpu and dispatches when mocked', async () => {
    const noGpuCompute = new WebGPUParticleCompute();
    const okNoGpu = await noGpuCompute.init('plasma_mhd', new Float32Array(12), new Float32Array(4));
    expect(okNoGpu).toBe(false);
    expect(noGpuCompute.getBackend()).toBe('webgl2-glsl');

    // Mock navigator.gpu
    const mappedBytes = new Float32Array([1, 2, 3, 4, 5, 6]).buffer;
    const mockBuffer = {
      destroy: vi.fn(),
      mapAsync: vi.fn(() => Promise.resolve()),
      getMappedRange: vi.fn(() => mappedBytes),
      unmap: vi.fn(),
    };
    const mockPass = {
      setPipeline: vi.fn(),
      setBindGroup: vi.fn(),
      dispatchWorkgroups: vi.fn(),
      end: vi.fn(),
    };
    const mockEncoder = {
      beginComputePass: vi.fn(() => mockPass),
      copyBufferToBuffer: vi.fn(),
      finish: vi.fn(() => ({})),
    };
    const mockDevice = {
      createBuffer: vi.fn(() => mockBuffer),
      createShaderModule: vi.fn(() => ({})),
      createComputePipeline: vi.fn(() => ({ getBindGroupLayout: vi.fn(() => ({})) })),
      createBindGroup: vi.fn(() => ({})),
      createCommandEncoder: vi.fn(() => mockEncoder),
      queue: { writeBuffer: vi.fn(), submit: vi.fn() },
      destroy: vi.fn(),
    };
    const origGpu = navigator.gpu;
    Object.defineProperty(navigator, 'gpu', {
      configurable: true,
      value: {
        requestAdapter: vi.fn(() => Promise.resolve({ requestDevice: () => Promise.resolve(mockDevice) })),
      },
    });

    const gpuCompute = new WebGPUParticleCompute();
    const okGpu = await gpuCompute.init('bigbang_jets', new Float32Array(6), new Float32Array(6));
    expect(okGpu).toBe(true);
    expect(gpuCompute.getBackend()).toBe('webgpu-compute');

    let received = null;
    const dispatched = gpuCompute.dispatchStep(1.2, 0.016, (arr) => {
      received = arr;
    });
    expect(dispatched).toBe(true);
    await new Promise((r) => setTimeout(r, 10));
    expect(received).toBeInstanceOf(Float32Array);
    expect(received?.length).toBe(6);

    gpuCompute.dispose();
    expect(mockDevice.destroy).toHaveBeenCalled();

    Object.defineProperty(navigator, 'gpu', { configurable: true, value: origGpu });
  });

  it('Wave 4: SDK Phase 2 Worker Sandbox enforces XSS sanitization, watchdog timeout, rate limit & orbital module RPC', async () => {
    // 1. Schema sanitization strips HTML/script tags & unknown node types
    const sanitized = sanitizeSandboxUiSchema({
      title: '<b>Orbital</b> <script>alert(1)</script>',
      nodes: [
        { type: 'kpi', id: 'k1', label: '<i>Vel</i>', value: 'javascript:evil()' },
        { type: 'raw-html', id: 'bad', html: '<img onerror=alert(1)>' },
      ],
    });
    expect(sanitized.title).not.toContain('<script>');
    expect(sanitized.nodes).toHaveLength(1);
    expect(sanitized.nodes[0].type).toBe('kpi');
    expect(sanitized.nodes[0].value).not.toContain('javascript:');

    // 2. Watchdog terminates hung worker
    const hungWorker = {
      postMessage: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      terminate: vi.fn(),
    };
    const bridgeHandle = createModuleBridge(orbitalMechanicsWorkerManifest);
    const statuses = [];
    const hungHost = createWorkerSandboxHost({
      manifest: bridgeHandle.manifest,
      bridge: bridgeHandle.bridge,
      onUiUpdate: vi.fn(),
      onStatusChange: (s) => statuses.push(s),
      watchdogMs: 40,
      workerOverride: hungWorker,
    });
    await new Promise((r) => setTimeout(r, 80));
    expect(hungWorker.terminate).toHaveBeenCalledTimes(1);
    expect(statuses).toContain('terminated-timeout');
    hungHost.dispose();

    // 3. Rate-limit terminates message-flooding worker
    let floodListener = null;
    const floodWorker = {
      postMessage: vi.fn(),
      addEventListener: vi.fn((_t, fn) => {
        floodListener = fn;
      }),
      removeEventListener: vi.fn(),
      terminate: vi.fn(),
    };
    const floodStatuses = [];
    const floodHost = createWorkerSandboxHost({
      manifest: bridgeHandle.manifest,
      bridge: bridgeHandle.bridge,
      onUiUpdate: vi.fn(),
      onStatusChange: (s) => floodStatuses.push(s),
      maxMsgsPerSec: 5,
      workerOverride: floodWorker,
    });
    for (let i = 0; i < 8; i++) {
      floodListener?.({ data: { type: 'UI_RENDER', schema: { title: 'x', nodes: [] } } });
    }
    expect(floodWorker.terminate).toHaveBeenCalledTimes(1);
    expect(floodStatuses).toContain('terminated-rate-limit');
    floodHost.dispose();

    // 4. End-to-end SandboxedModuleView with orbital-mechanics-worker
    useInventory.getState().addResource('artifacts', 'starship-cpu-lab.guidance_cpu_ic', 2);
    const { unmount } = render(
      <SandboxedModuleView manifest={bridgeHandle.manifest} bridge={bridgeHandle.bridge} />
    );

    await waitFor(() => {
      expect(screen.getByText(/Keplerian Orbital & Vis-Viva Telemetry Solver/i)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Compile Kepler Ephemeris Tape/i }));
    await waitFor(() => {
      expect(useInventory.getState().artifacts['orbital-mechanics-worker.kepler_ephemeris_tape']).toBe(1);
    });

    unmount();
    bridgeHandle.dispose();
  });
});
