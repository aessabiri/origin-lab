import * as THREE from 'three';
import { OriginCraftEngine, type KinematicAtom } from './OriginCraftEngine';

/**
 * OriginIconRenderer — Unified ClockworkBio-style Offscreen 3D Icon Pipeline
 *
 * Uses the exact same OriginCraftEngine packed-sphere AO + backlit rim shader
 * to render crisp 96x96 transparent PNG icons for UI cards & rails.
 * Keeps zero imports of the large machine modules so bundle footprint stays minimal.
 */

const TWO_PI = Math.PI * 2;
const SUPPORTED_ICON_IDS = new Set([
  'atp_synthase',
  'bdna_chromatin',
  'phospholipid_bilayer',
  'collagen_i',
  'actin_myosin',
  'hemoglobin',
  'ion_channel',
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
  return SUPPORTED_ICON_IDS.has(id);
}

export function buildOriginCraftIconAtoms(id: string, accentColor = '#38bdf8'): KinematicAtom[] {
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

  // ion_channel default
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
