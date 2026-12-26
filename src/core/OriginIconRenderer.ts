import * as THREE from 'three';
import { OriginCraftEngine, type KinematicAtom } from './OriginCraftEngine';
import {
  hasExtendedOriginCraftIcon,
  buildExtendedOriginCraftIconAtoms,
} from './OriginIconRecipes';

/**
 * OriginIconRenderer — Unified ClockworkBio-style Offscreen 3D Icon Pipeline
 *
 * Uses the exact same OriginCraftEngine packed-sphere AO + backlit rim shader
 * to render crisp 96x96 transparent PNG icons for UI cards & rails.
 * Keeps zero imports of the large machine modules so bundle footprint stays minimal.
 */

const TWO_PI = Math.PI * 2;
const SUPPORTED_ICON_IDS = new Set([
  // Stop 1 (7 Macromolecules)
  'atp_synthase',
  'bdna_chromatin',
  'phospholipid_bilayer',
  'collagen_i',
  'actin_myosin',
  'hemoglobin',
  'ion_channel',
  // Stop 2 (4 Organelles)
  'mitochondrion',
  'nucleus',
  'ribosome',
  'plasma_membrane',
  // Stop 3 (5 Specialized Cells)
  'osteoblast',
  'cardiomyocyte',
  'hepatocyte',
  'endothelial_cell',
  'motor_neuron',
  // Stop 4 (5 Tissue Scaffolds)
  'osteoid',
  'myofibril',
  'visceral',
  'endothelial',
  'neural',
]);

let iconRenderer: THREE.WebGLRenderer | null = null;
let iconScene: THREE.Scene | null = null;
let iconCamera: THREE.PerspectiveCamera | null = null;
let iconEngine: OriginCraftEngine | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function disposeIconRig() {
  if (iconEngine) {
    iconEngine.dispose();
    iconEngine = null;
  }
  if (iconRenderer) {
    iconRenderer.dispose();
    iconRenderer = null;
  }
  iconScene = null;
  iconCamera = null;
  releaseTimer = null;
}

function scheduleIconRelease() {
  if (typeof window === 'undefined') return;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(disposeIconRig, 1200);
}

function ensureIconRig(): boolean {
  if (iconRenderer && iconScene && iconCamera && iconEngine) return true;
  if (typeof document === 'undefined') return false;
  try {
    iconRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    iconRenderer.setSize(96, 96);
    iconRenderer.setPixelRatio(1);
    iconRenderer.setClearColor(0x000000, 0);

    iconScene = new THREE.Scene();
    iconCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    iconCamera.position.set(0.35, 0.45, 5.4);
    iconCamera.lookAt(0, 0, 0);

    iconEngine = new OriginCraftEngine();
    iconEngine.setParams({
      deltaPh: 1.5,
      tempK: 273,
      timeScale: 0,
      paused: true,
      styleMode: 0,
      cutaway: false,
      manualPhase: 0,
      assemblyProgress: 1.0,
    });
    iconScene.add(iconEngine.sceneRoot);
    return true;
  } catch {
    disposeIconRig();
    return false;
  }
}

export function hasOriginCraftIcon(id: string): boolean {
  return SUPPORTED_ICON_IDS.has(id) || hasExtendedOriginCraftIcon(id);
}

export function buildOriginCraftIconAtoms(id: string, accentColor = '#38bdf8'): KinematicAtom[] {
  const extended = buildExtendedOriginCraftIconAtoms(id, accentColor);
  if (extended) return extended;
  const atoms: KinematicAtom[] = [];

  if (id === 'atp_synthase') {
    // Mini F1 coral/cerulean crown + emerald membrane band + violet rotor + indigo c-ring
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TWO_PI;
      const isBeta = i % 2 === 0;
      for (let k = 0; k < 8; k++) {
        const y = 0.25 + (k / 7) * 0.95;
        const r = 0.62 + 0.16 * Math.sin((k / 7) * Math.PI);
        atoms.push({
          x: Math.cos(a) * r + (pseudoRand(i * 11 + k) - 0.5) * 0.18,
          y,
          z: Math.sin(a) * r + (pseudoRand(i * 17 + k) - 0.5) * 0.18,
          r: 0.28,
          color: isBeta ? (k % 2 === 0 ? '#f43f5e' : '#fb7185') : '#38bdf8',
          emissive: isBeta && k === 3 ? 0.28 : 0,
        });
      }
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TWO_PI;
      atoms.push({ x: Math.cos(a) * 1.15, y: -0.52, z: Math.sin(a) * 1.15, r: 0.22, color: '#10b981' });
      atoms.push({ x: Math.cos(a) * 1.15, y: -0.82, z: Math.sin(a) * 1.15, r: 0.2, color: '#d97706' });
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TWO_PI;
      atoms.push({ x: Math.cos(a) * 0.55, y: -0.78, z: Math.sin(a) * 0.55, r: 0.22, color: '#6366f1' });
    }
    for (let i = 0; i < 6; i++) {
      atoms.push({ x: 0, y: -0.45 + i * 0.26, z: 0, r: 0.21, color: '#e879f9', emissive: 0.25 });
    }
    return atoms;
  }

  if (id === 'bdna_chromatin') {
    // Mini B-DNA double helix + amber helicase ring
    for (let i = 0; i < 20; i++) {
      const t = i / 19;
      const x = -1.25 + t * 2.5;
      const a = t * TWO_PI * 2.1;
      atoms.push({ x, y: Math.cos(a) * 0.52, z: Math.sin(a) * 0.52, r: 0.22, color: '#38bdf8' });
      atoms.push({ x, y: -Math.cos(a) * 0.52, z: -Math.sin(a) * 0.52, r: 0.22, color: '#f43f5e' });
      if (i % 2 === 0) {
        atoms.push({ x, y: 0, z: 0, r: 0.17, color: i % 4 === 0 ? '#10b981' : '#f59e0b' });
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TWO_PI;
      atoms.push({ x: 0.15, y: Math.cos(a) * 0.88, z: Math.sin(a) * 0.88, r: 0.24, color: '#fbbf24', emissive: 0.22 });
    }
    return atoms;
  }

  if (id === 'phospholipid_bilayer') {
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        const x = gx * 0.42;
        const z = gz * 0.42;
        const isPore = Math.hypot(x, z) < 0.42;
        if (isPore) {
          atoms.push({ x, y: 0, z, r: 0.26, color: '#38bdf8', emissive: 0.25 });
        } else {
          atoms.push({ x, y: 0.52, z, r: 0.22, color: '#34d399' });
          atoms.push({ x, y: -0.52, z, r: 0.22, color: '#10b981' });
          atoms.push({ x, y: 0.0, z, r: 0.17, color: '#d97706' });
        }
      }
    }
    return atoms;
  }

  if (id === 'collagen_i') {
    const cols = ['#22d3ee', '#0ea5e9', '#34d399'];
    for (let c = 0; c < 3; c++) {
      const off = (c / 3) * TWO_PI;
      for (let i = 0; i < 28; i++) {
        const t = i / 27;
        const x = -1.35 + t * 2.7;
        const a = t * TWO_PI * 2.5 + off;
        atoms.push({
          x,
          y: Math.cos(a) * 0.42,
          z: Math.sin(a) * 0.42,
          r: i % 9 === 0 ? 0.24 : 0.21,
          color: i % 9 === 0 ? '#fbbf24' : cols[c],
        });
      }
    }
    return atoms;
  }

  if (id === 'actin_myosin') {
    for (let i = 0; i < 18; i++) {
      const x = -1.3 + (i / 17) * 2.6;
      const a = i * 0.7;
      atoms.push({ x, y: 0.55 + Math.cos(a) * 0.22, z: Math.sin(a) * 0.22, r: 0.24, color: '#f43f5e' });
    }
    for (let i = 0; i < 26; i++) {
      const u = pseudoRand(i * 11.3) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 17.7) - 1);
      atoms.push({
        x: Math.sin(v) * Math.cos(u) * 0.55,
        y: -0.35 + Math.sin(v) * Math.sin(u) * 0.45,
        z: Math.cos(v) * 0.45,
        r: 0.25,
        color: i % 2 === 0 ? '#22d3ee' : '#6366f1',
      });
    }
    return atoms;
  }

  if (id === 'hemoglobin') {
    const centers: Array<[number, number, number, string]> = [
      [-0.55, 0.55, 0.2, '#f43f5e'],
      [0.55, -0.55, 0.2, '#fb7185'],
      [0.55, 0.55, -0.2, '#e11d48'],
      [-0.55, -0.55, -0.2, '#be123c'],
    ];
    centers.forEach(([cx, cy, cz, col], idx) => {
      for (let i = 0; i < 18; i++) {
        const u = pseudoRand(idx * 91 + i * 7.1) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(idx * 47 + i * 13.3) - 1);
        atoms.push({
          x: cx + Math.sin(v) * Math.cos(u) * 0.42,
          y: cy + Math.sin(v) * Math.sin(u) * 0.42,
          z: cz + Math.cos(v) * 0.42,
          r: 0.24,
          color: col,
        });
      }
      atoms.push({ x: cx, y: cy, z: cz + 0.12, r: 0.21, color: '#fbbf24', emissive: 0.55 });
    });
    return atoms;
  }

  if (id === 'ion_channel') {
    for (let h = 0; h < 4; h++) {
      const a = (h / 4) * TWO_PI + 0.3;
      for (let s = 0; s < 10; s++) {
        const y = -0.95 + (s / 9) * 1.9;
        atoms.push({
          x: Math.cos(a) * 0.72,
          y,
          z: Math.sin(a) * 0.72,
          r: 0.25,
          color: h === 0 ? '#fbbf24' : h % 2 === 0 ? '#38bdf8' : '#6366f1',
          emissive: h === 0 ? 0.25 : 0,
        });
      }
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TWO_PI;
      atoms.push({ x: Math.cos(a) * 1.12, y: 0, z: Math.sin(a) * 1.12, r: 0.22, color: '#10b981' });
    }
    return atoms;
  }

  // ---- STOP 2: ORGANELLES ----
  if (id === 'mitochondrion') {
    for (let i = 0; i < 48; i++) {
      const u = (i % 8) / 7;
      const a = Math.floor(i / 8) / 5 * TWO_PI;
      const x = -1.15 + u * 2.3;
      const env = 0.2 + 0.65 * Math.sin(u * Math.PI);
      atoms.push({ x, y: Math.cos(a) * env, z: Math.sin(a) * env, r: 0.24, color: i % 3 === 0 ? '#fbbf24' : '#f59e0b', cutaway: Math.sin(a) > 0.4 });
    }
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      atoms.push({ x: -0.75 + t * 1.5, y: Math.sin(t * TWO_PI * 2.5) * 0.35, z: 0.1, r: 0.21, color: i % 5 === 0 ? '#fde047' : '#10b981', emissive: i % 5 === 0 ? 0.4 : 0 });
    }
    return atoms;
  }

  if (id === 'nucleus') {
    for (let i = 0; i < 52; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 52));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const isPore = i % 9 === 0;
      atoms.push({
        x: Math.sin(phi) * Math.cos(theta) * 0.95,
        y: Math.cos(phi) * 0.95,
        z: Math.sin(phi) * Math.sin(theta) * 0.95,
        r: isPore ? 0.22 : 0.25,
        color: isPore ? '#fbbf24' : i % 2 === 0 ? '#38bdf8' : '#6366f1',
        emissive: isPore ? 0.45 : 0,
      });
    }
    for (let i = 0; i < 16; i++) {
      atoms.push({ x: (pseudoRand(i * 7.1) - 0.5) * 0.65, y: (pseudoRand(i * 11.3) - 0.5) * 0.65, z: 0, r: 0.25, color: '#e879f9', emissive: 0.3 });
    }
    return atoms;
  }

  if (id === 'ribosome') {
    for (let i = 0; i < 36; i++) {
      const u = pseudoRand(i * 13.7) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 17.9) - 1);
      atoms.push({ x: Math.sin(v) * Math.cos(u) * 0.72, y: 0.42 + Math.sin(v) * Math.sin(u) * 0.48, z: Math.cos(v) * 0.48, r: 0.26, color: '#f43f5e' });
    }
    for (let i = 0; i < 24; i++) {
      const u = pseudoRand(i * 19.3) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 23.1) - 1);
      atoms.push({ x: Math.sin(v) * Math.cos(u) * 0.54, y: -0.22 + Math.sin(v) * Math.sin(u) * 0.35, z: Math.cos(v) * 0.35, r: 0.24, color: '#38bdf8' });
    }
    for (let i = 0; i < 14; i++) {
      atoms.push({ x: -1.1 + (i / 13) * 2.2, y: 0.08, z: 0.45, r: 0.16, color: '#fde047', emissive: 0.4 });
    }
    return atoms;
  }

  if (id === 'plasma_membrane') {
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        const x = gx * 0.38;
        const z = gz * 0.4;
        atoms.push({ x, y: 0.48, z, r: 0.22, color: '#34d399' });
        atoms.push({ x, y: -0.48, z, r: 0.22, color: '#10b981' });
        atoms.push({ x, y: 0.0, z, r: 0.17, color: gx === 0 ? '#fbbf24' : '#d97706' });
      }
    }
    for (let i = 0; i < 8; i++) {
      atoms.push({ x: -1.0 + (i / 7) * 2.0, y: -0.82, z: 0, r: 0.18, color: '#f43f5e' });
    }
    return atoms;
  }

  // ---- STOP 3: CELLS ----
  if (id === 'motor_neuron') {
    for (let i = 0; i < 24; i++) {
      const u = pseudoRand(i * 11.7) * TWO_PI;
      const v = Math.acos(2 * pseudoRand(i * 17.3) - 1);
      atoms.push({ x: -0.78 + Math.sin(v) * Math.cos(u) * 0.48, y: Math.sin(v) * Math.sin(u) * 0.48, z: Math.cos(v) * 0.45, r: 0.25, color: '#f59e0b' });
    }
    for (let i = 0; i < 18; i++) {
      const x = -0.25 + (i / 17) * 1.55;
      atoms.push({ x, y: 0, z: 0, r: i % 5 === 0 ? 0.22 : 0.26, color: i % 5 === 0 ? '#fde047' : '#10b981', emissive: i % 5 === 0 ? 0.5 : 0 });
    }
    return atoms;
  }

  if (id === 'cardiomyocyte' || id === 'myofibril') {
    for (let r = 0; r < 6; r++) {
      const x = -1.1 + r * 0.44;
      const isZ = r % 2 === 0;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TWO_PI;
        atoms.push({ x, y: Math.cos(a) * 0.55, z: Math.sin(a) * 0.55, r: 0.24, color: isZ ? '#fbbf24' : '#f43f5e', emissive: isZ ? 0.3 : 0 });
      }
    }
    return atoms;
  }

  if (id === 'endothelial_cell' || id === 'endothelial') {
    for (let i = 0; i < 42; i++) {
      const a = pseudoRand(i * 7.1) * TWO_PI;
      const r = Math.sqrt(pseudoRand(i * 13.7)) * 0.92;
      const h = (0.1 + 0.3 * Math.sin((r / 0.92) * Math.PI)) * (i % 2 === 0 ? 1 : -1);
      atoms.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: h, r: 0.24, color: i % 7 === 0 ? '#fde047' : '#ef4444', emissive: i % 7 === 0 ? 0.4 : 0 });
    }
    return atoms;
  }

  // ---- STOP 3/4 SHARED PACKED CLUSTER FALLBACKS ----
  if (id === 'osteoblast' || id === 'osteoid') {
    for (let ring = 1; ring <= 3; ring++) {
      for (let i = 0; i < ring * 8; i++) {
        const a = (i / (ring * 8)) * TWO_PI;
        atoms.push({ x: Math.cos(a) * ring * 0.35, y: Math.sin(a) * ring * 0.35, z: 0, r: 0.24, color: ring === 1 ? '#ef4444' : ring === 2 ? '#e0f2fe' : '#38bdf8' });
      }
    }
    return atoms;
  }

  if (id === 'hepatocyte' || id === 'visceral') {
    const centers: Array<[number, number, string]> = [[0, 0.35, '#10b981'], [-0.55, -0.25, '#34d399'], [0.55, -0.25, '#059669']];
    centers.forEach(([cx, cy, col], idx) => {
      for (let i = 0; i < 16; i++) {
        const u = pseudoRand(idx * 41 + i * 7) * TWO_PI;
        const v = Math.acos(2 * pseudoRand(idx * 53 + i * 11) - 1);
        atoms.push({ x: cx + Math.sin(v) * Math.cos(u) * 0.42, y: cy + Math.sin(v) * Math.sin(u) * 0.42, z: Math.cos(v) * 0.42, r: 0.24, color: i === 0 ? '#f59e0b' : col });
      }
    });
    return atoms;
  }

  // neural tissue network
  const hubs: Array<[number, number]> = [[0, 0], [-0.85, 0.55], [0.85, 0.5], [-0.75, -0.58], [0.75, -0.55]];
  hubs.forEach(([hx, hy], idx) => {
    atoms.push({ x: hx, y: hy, z: 0, r: 0.36, color: idx === 0 ? '#fde047' : '#a855f7', emissive: 0.35 });
    if (idx > 0) {
      for (let k = 1; k < 5; k++) {
        const f = k / 5;
        atoms.push({ x: hx * f, y: hy * f, z: 0, r: 0.19, color: '#10b981' });
      }
    }
  });
  if (atoms.length === 0) {
    atoms.push({ x: 0, y: 0, z: 0, r: 0.6, color: accentColor });
  }
  return atoms;
}

/**
 * Renders a 96x96 ClockworkBio-styled 3D icon PNG data URL using OriginCraftEngine.
 * Returns null safely in JSDOM/headless environments without WebGL.
 */
export function renderOriginCraftIcon(id: string, color = '#38bdf8'): string | null {
  if (!hasOriginCraftIcon(id)) return null;
  if (!ensureIconRig() || !iconRenderer || !iconScene || !iconCamera || !iconEngine) {
    return null;
  }

  try {
    const atoms = buildOriginCraftIconAtoms(id, color);
    const domain = iconEngine.createAtomDomain(`icon_${id}`, atoms, {
      aoProbeRadius: 0.62,
      thermalScale: 0,
    });
    domain.group.rotation.set(0.24, -0.4, 0.08);
    iconEngine.sceneRoot.add(domain.group);
    iconEngine.update(0);
    iconRenderer.render(iconScene, iconCamera);
    const dataUrl = iconRenderer.domElement.toDataURL('image/png');
    iconEngine.sceneRoot.remove(domain.group);
    iconScene.remove(iconEngine.sceneRoot);
    iconEngine.dispose();
    // Re-init lightweight shared rig cleanly for subsequent icons
    iconEngine = new OriginCraftEngine();
    iconEngine.setParams({
      deltaPh: 1.5,
      tempK: 273,
      timeScale: 0,
      paused: true,
      styleMode: 0,
      cutaway: false,
      manualPhase: 0,
      assemblyProgress: 1.0,
    });
    iconScene.add(iconEngine.sceneRoot);
    scheduleIconRelease();
    return dataUrl;
  } catch {
    return null;
  }
}

const craftIconCache = new Map<string, string>();
const craftIconQueue: Array<{ id: string; color: string; onReady?: (url: string) => void; cancelled: boolean }> = [];
let craftQueueTimer: ReturnType<typeof setTimeout> | number | null = null;

function pumpCraftIconQueue() {
  craftQueueTimer = null;
  const entry = craftIconQueue.shift();
  if (!entry) return;
  if (!entry.cancelled) {
    const key = `${entry.id}__${entry.color}`;
    let url = craftIconCache.get(key) || null;
    if (!url) {
      url = renderOriginCraftIcon(entry.id, entry.color);
      if (url) craftIconCache.set(key, url);
    }
    if (url && !entry.cancelled) entry.onReady?.(url);
  }
  if (craftIconQueue.length > 0) scheduleCraftIconPump();
}

function scheduleCraftIconPump() {
  if (craftQueueTimer !== null || typeof window === 'undefined') return;
  if (typeof window.requestIdleCallback === 'function') {
    craftQueueTimer = window.requestIdleCallback(pumpCraftIconQueue, { timeout: 120 });
  } else {
    craftQueueTimer = window.setTimeout(pumpCraftIconQueue, 20);
  }
}

export function getCachedOriginCraftIcon(id: string, color = '#38bdf8'): string | null {
  return craftIconCache.get(`${id}__${color}`) || null;
}

export function scheduleOriginCraftIcon(
  id: string,
  color = '#38bdf8',
  onReady?: (url: string) => void
): () => void {
  if (!hasOriginCraftIcon(id)) return () => {};
  const cached = getCachedOriginCraftIcon(id, color);
  if (cached) {
    onReady?.(cached);
    return () => {};
  }
  const entry = { id, color, onReady, cancelled: false };
  craftIconQueue.push(entry);
  scheduleCraftIconPump();
  return () => {
    entry.cancelled = true;
  };
}
