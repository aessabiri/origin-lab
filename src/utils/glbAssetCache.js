import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

const gltfSceneCache = new Map(); // url -> prototype THREE.Group
const inflightLoads = new Map(); // url -> Promise<THREE.Group>
let sharedLoader = null;

function getSharedLoader() {
  if (!sharedLoader) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    sharedLoader = new GLTFLoader();
    sharedLoader.setDRACOLoader(dracoLoader);
  }
  return sharedLoader;
}

/**
 * Loads and caches a Draco-compressed GLB/GLTF scene once across all labs
 * (Biology Stop 5 + 3D Anatomy Lab), deduplicating concurrent requests.
 * Callers MUST NOT mutate the returned prototype scene directly; use
 * `cloneCachedGLTFScene` when inserting into a live Three.js scene.
 */
export async function loadCachedGLTF(url, options = {}) {
  const { safe = false, loaderOverride = null } = options;

  if (gltfSceneCache.has(url)) {
    return { scene: gltfSceneCache.get(url) };
  }

  if (inflightLoads.has(url)) {
    try {
      const scene = await inflightLoads.get(url);
      return scene ? { scene } : null;
    } catch (err) {
      if (safe) return null;
      throw err;
    }
  }

  const loader = loaderOverride || getSharedLoader();
  const promise = new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        gltfSceneCache.set(url, gltf.scene);
        resolve(gltf.scene);
      },
      undefined,
      (err) => reject(err)
    );
  }).finally(() => {
    inflightLoads.delete(url);
  });

  inflightLoads.set(url, promise);

  try {
    const scene = await promise;
    return { scene };
  } catch (err) {
    if (safe) return null;
    throw err;
  }
}

/**
 * Returns an isolated clone of a cached GLTF scene whose meshes share the
 * cached BufferGeometries (`userData.isCachedGeometry = true`) while cloning
 * materials so each lab can safely tint, X-ray, or dispose materials on unmount.
 */
export async function cloneCachedGLTFScene(url, options = {}) {
  const res = await loadCachedGLTF(url, options);
  if (!res || !res.scene) return null;

  const clonedScene = res.scene.clone(true);
  clonedScene.traverse((child) => {
    if (child.isMesh) {
      child.userData = { ...child.userData, isCachedGeometry: true };
      if (child.material) {
        child.material = Array.isArray(child.material)
          ? child.material.map((m) => (m && typeof m.clone === 'function' ? m.clone() : m))
          : typeof child.material.clone === 'function'
          ? child.material.clone()
          : child.material;
      }
    }
  });

  return { scene: clonedScene };
}

/**
 * Clears cached GLTF prototypes (intended for unit tests or memory reclamation).
 */
export function clearGLBAssetCache() {
  gltfSceneCache.clear();
  inflightLoads.clear();
}
