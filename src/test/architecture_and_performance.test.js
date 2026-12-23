import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import {
  createDebouncedStorage,
  flushAllPendingWrites,
} from '../utils/debouncedStorage.js';
import {
  loadCachedGLTF,
  cloneCachedGLTFScene,
  clearGLBAssetCache,
  resolvePublicAssetUrl,
} from '../utils/glbAssetCache.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';
import { AudioManager } from '../universe-simulation/AudioManager.ts';
import { createSingleElement3DModel } from '../biology-lab/utils/chamberVisualEffects.js';
import { create3DOrganForSystem } from '../biology-lab/utils/organelle3DFactory.js';

describe('Architecture, Modularity & Performance Guardrails', () => {
  beforeEach(() => {
    clearGLBAssetCache();
    cosmicAudio.setMuted(false);
  });

  afterEach(() => {
    flushAllPendingWrites();
    vi.useRealTimers();
  });

  it('coalesces rapid Zustand persist writes with createDebouncedStorage and flushes on demand', () => {
    vi.useFakeTimers();
    const map = new Map();
    const backend = {
      getItem: vi.fn((k) => map.get(k) ?? null),
      setItem: vi.fn((k, v) => map.set(k, v)),
      removeItem: vi.fn((k) => map.delete(k)),
    };

    const storage = createDebouncedStorage(300, { forceDebounce: true, backend });
    storage.setItem('test-store', { state: { tick: 1 }, version: 0 });
    storage.setItem('test-store', { state: { tick: 2 }, version: 0 });
    storage.setItem('test-store', { state: { tick: 3 }, version: 0 });

    // Coalesced: backend not written yet, but getItem reads latest in-memory state immediately
    expect(backend.setItem).not.toHaveBeenCalled();
    expect(storage.getItem('test-store')).toEqual({ state: { tick: 3 }, version: 0 });

    vi.advanceTimersByTime(310);
    expect(backend.setItem).toHaveBeenCalledTimes(1);

    // Explicit flushAllPendingWrites flushes synchronously before timer fires
    storage.setItem('test-store', { state: { tick: 4 }, version: 0 });
    expect(backend.setItem).toHaveBeenCalledTimes(1);
    flushAllPendingWrites();
    expect(backend.setItem).toHaveBeenCalledTimes(2);
    expect(JSON.parse(map.get('test-store'))).toEqual({ state: { tick: 4 }, version: 0 });
  });

  it('deduplicates concurrent GLB loads and isolates cloned materials in glbAssetCache', async () => {
    const protoGroup = new THREE.Group();
    const protoMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const protoGeo = new THREE.BoxGeometry(1, 1, 1);
    const protoMesh = new THREE.Mesh(protoGeo, protoMat);
    protoMesh.name = 'TestOrgan';
    protoGroup.add(protoMesh);

    const mockLoader = {
      load: vi.fn((url, onLoad) => {
        setTimeout(() => onLoad({ scene: protoGroup }), 5);
      }),
    };

    const [a, b] = await Promise.all([
      loadCachedGLTF('/models/mock.glb', { loaderOverride: mockLoader }),
      loadCachedGLTF('/models/mock.glb', { loaderOverride: mockLoader }),
    ]);

    expect(mockLoader.load).toHaveBeenCalledTimes(1);
    expect(a.scene).toBe(b.scene);

    const cloned = await cloneCachedGLTFScene('/models/mock.glb');
    expect(mockLoader.load).toHaveBeenCalledTimes(1);

    let foundMesh = null;
    cloned.scene.traverse((c) => {
      if (c.isMesh) foundMesh = c;
    });
    expect(foundMesh).toBeTruthy();
    expect(foundMesh.userData.isCachedGeometry).toBe(true);
    expect(foundMesh.geometry).toBe(protoGeo);
    expect(foundMesh.material).not.toBe(protoMat);

    // BASE_URL-safe public asset resolution for root & subfolder static hosts
    expect(resolvePublicAssetUrl('/models/mock.glb', '/')).toBe('/models/mock.glb');
    expect(resolvePublicAssetUrl('/models/mock.glb', '/origin-lab/')).toBe('/origin-lab/models/mock.glb');
    expect(resolvePublicAssetUrl('/draco/', '/origin-lab')).toBe('/origin-lab/draco/');
    expect(resolvePublicAssetUrl('https://cdn.example.com/a.glb', '/origin-lab/')).toBe('https://cdn.example.com/a.glb');

    protoGeo.dispose();
    protoMat.dispose();
    foundMesh.material.dispose();
  });

  it('enforces unified audio hygiene (no rogue AudioContext in anatomy store & clean AudioManager dispose)', () => {
    const anatomyStoreSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/anatomy-lab/store.js'),
      'utf8'
    );
    expect(anatomyStoreSrc).not.toMatch(/new\s*\(?\s*window\.AudioContext/);

    const initSpy = vi.spyOn(cosmicAudio, 'initContext');
    cosmicAudio.setMuted(true);
    cosmicAudio.playBoneSnap(10);
    expect(initSpy).toHaveReturnedWith(null);
    initSpy.mockRestore();

    const am = new AudioManager();
    expect(() => am.dispose()).not.toThrow();
  });

  it('maintains modularity line-count guardrails and zero R3F runtime dependencies', () => {
    const countLines = (rel) =>
      fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8').split('\n').length;

    expect(countLines('src/anatomy-lab/components/AnatomyCanvas.jsx')).toBeLessThan(600);
    expect(countLines('src/components/PlanetaryView.jsx')).toBeLessThan(310);
    expect(countLines('src/biology-lab/utils/organelle3DFactory.js')).toBeLessThan(760);
    expect(countLines('src/biology-lab/utils/chamberVisualEffects.js')).toBeLessThan(380);
    expect(countLines('src/universe-simulation/CockpitSceneBuilder.js')).toBeLessThan(1100);
    expect(countLines('src/components/Spectroscope3D.jsx')).toBeLessThan(520);
    expect(countLines('src/biology-lab/components/assembly/ProteinSynthesisStudio.jsx')).toBeLessThan(800);
    expect(countLines('src/anatomy-lab/components/AnatomyWorkbench.jsx')).toBeLessThan(550);
    expect(countLines('src/components/Tutorials.jsx')).toBeLessThan(520);

    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
    expect(pkg.dependencies['@react-three/fiber']).toBeUndefined();
    expect(pkg.dependencies['@react-three/drei']).toBeUndefined();
    expect(pkg.dependencies['@react-three/postprocessing']).toBeUndefined();
    expect(pkg.dependencies.postprocessing).toBeUndefined();
  });

  it('keeps dead legacy files removed and store subscriptions selective', () => {
    const deadFiles = [
      'src/components/ResourceExchange.jsx',
      'src/chemistry-lab/components/TimeControls.jsx',
      'src/constants/particleInfo.js',
    ];
    deadFiles.forEach((rel) => {
      expect(fs.existsSync(path.resolve(process.cwd(), rel))).toBe(false);
    });

    const selectiveFiles = [
      'src/particle-lab/ParticleLab.jsx',
      'src/particle-lab/components/LabSidebar.jsx',
      'src/particle-lab/components/ParticleCanvas.jsx',
      'src/biology-lab/components/CambrianMorphogenesisLab.jsx',
      'src/components/Goals.jsx',
    ];
    const unselectiveRe = /use(Store|ParticleStore|ChemistryStore|BioStore|AnatomyStore|PlanetaryStore|Inventory|ProgressionStore|CosmicClockStore|AstrogationStore)\(\s*\)/;
    selectiveFiles.forEach((rel) => {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(src).not.toMatch(unselectiveRe);
    });
  });

  it('instantiates split 3D specimen and procedural organ factories cleanly without missing imports', () => {
    ['bdna_chromatin', 'mitochondrion', 'nucleus', 'ribosome_80s', 'plasma_membrane', 'collagen_i'].forEach((id) => {
      const group = createSingleElement3DModel(id);
      expect(group).toBeInstanceOf(THREE.Object3D);
    });

    ['cardiovascular_system', 'visceral_system', 'nervous_system', 'muscular_system', 'skeletal_system'].forEach((sys) => {
      const organ = create3DOrganForSystem(sys);
      expect(organ).toBeInstanceOf(THREE.Object3D);
    });
  });
});
