import * as THREE from 'three';
import { createSingleElement3DModel } from './chamberVisualEffects';
import { hasOriginCraftIcon, renderOriginCraftIcon } from '../../core/OriginIconRenderer';

const iconCache = new Map();
const pendingQueue = [];
let queueTimer = null;
let sharedRenderer = null;
let sharedScene = null;
let sharedCamera = null;
let releaseTimer = null;

function disposeOffscreenRig() {
  if (sharedRenderer) {
    sharedRenderer.dispose();
    sharedRenderer = null;
  }
  sharedScene = null;
  sharedCamera = null;
  releaseTimer = null;
}

function scheduleRigRelease() {
  if (typeof window === 'undefined') return;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(disposeOffscreenRig, 1200);
}

function ensureOffscreenRig() {
  if (sharedRenderer) return true;
  if (typeof document === 'undefined') return false;
  try {
    sharedRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    sharedRenderer.setSize(96, 96);
    sharedRenderer.setPixelRatio(1);
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sharedRenderer.toneMappingExposure = 1.18;

    sharedScene = new THREE.Scene();
    sharedCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    sharedCamera.position.set(0.2, 0.18, 0.6);
    sharedCamera.lookAt(0, 0, 0);

    sharedScene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const key = new THREE.DirectionalLight(0xe0f2fe, 2.4);
    key.position.set(2.2, 3.0, 2.8);
    sharedScene.add(key);

    const fill = new THREE.DirectionalLight(0x38bdf8, 1.1);
    fill.position.set(-2.0, 1.2, 1.8);
    sharedScene.add(fill);

    const rim = new THREE.PointLight('#fb923c', 1.6, 8);
    rim.position.set(-1.6, -1.2, 1.4);
    sharedScene.add(rim);
    return true;
  } catch {
    return false;
  }
}

export function getCachedElement3DIcon(id, color = '#38bdf8') {
  return iconCache.get(`${id}__${color}`) || null;
}

/**
 * Renders a 96x96 3D snapshot of any biology element (matching the chamber 1:1)
 * using a single shared offscreen WebGL context and caches the PNG data URL.
 */
export function renderElement3DIcon(id, color = '#38bdf8') {
  const key = `${id}__${color}`;
  if (iconCache.has(key)) return iconCache.get(key);

  if (hasOriginCraftIcon(id)) {
    const craftUrl = renderOriginCraftIcon(id, color);
    if (craftUrl) {
      iconCache.set(key, craftUrl);
      return craftUrl;
    }
  }

  if (!ensureOffscreenRig()) return null;

  const model = createSingleElement3DModel(id, color, { scale: 1.08 });
  const box = new THREE.Box3().setFromObject(model);
  if (!box.isEmpty()) {
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.05);
    const fitScale = 0.3 / maxDim;
    model.position.sub(center.multiplyScalar(fitScale));
    model.scale.multiplyScalar(fitScale);
  }
  model.rotation.set(0.22, -0.35, 0.08);

  sharedScene.add(model);
  sharedRenderer.render(sharedScene, sharedCamera);
  const dataUrl = sharedRenderer.domElement.toDataURL('image/png');
  sharedScene.remove(model);

  model.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });

  iconCache.set(key, dataUrl);
  scheduleRigRelease();
  return dataUrl;
}

function pumpQueue() {
  queueTimer = null;
  const item = pendingQueue.shift();
  if (!item) return;
  if (!item.cancelled) {
    const url = renderElement3DIcon(item.id, item.color);
    if (url && !item.cancelled) {
      item.onReady(url);
    }
  }
  if (pendingQueue.length > 0) {
    scheduleNextPump();
  }
}

function scheduleNextPump() {
  if (queueTimer !== null || typeof window === 'undefined') return;
  if (typeof window.requestIdleCallback === 'function') {
    queueTimer = window.requestIdleCallback(pumpQueue, { timeout: 120 });
  } else {
    queueTimer = window.setTimeout(pumpQueue, 16);
  }
}

/**
 * Non-blocking idle-frame icon generator: renders at most 1 snapshot per idle slice
 * so React first paint is never stalled by WebGL glReadPixels/toDataURL.
 */
export function scheduleElement3DIcon(id, color = '#38bdf8', onReady) {
  const cached = getCachedElement3DIcon(id, color);
  if (cached) {
    onReady?.(cached);
    return () => {};
  }
  const entry = { id, color, onReady, cancelled: false };
  pendingQueue.push(entry);
  scheduleNextPump();
  return () => {
    entry.cancelled = true;
  };
}
