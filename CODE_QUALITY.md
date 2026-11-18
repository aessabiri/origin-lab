# Code Quality & Architectural Standards: Origin Lab

This document defines code health, modularity standards, and performance invariants for Origin Lab.

---

## 🛡️ Core Architectural Invariants

### 1. Zero VRAM Leak, Fill-Rate & GPU Lifecycle Management
* All WebGL viewports (`UniverseSimulationView.jsx`, `AnatomyCanvas.jsx`, `ProteinFolder.jsx`, `Spectroscope3D.jsx`) MUST implement explicit disposal hooks on unmount:
  - Geometries: `.dispose()`
  - Textures: `.dispose()`
  - Materials: `.dispose()`
  - Renderers: `.dispose()` and remove DOM element.
* **No R3F/Drei Overhead:** 3D viewports use raw Three.js (`THREE.WebGLRenderer` + `OrbitControls` / `InstancedMesh`) to avoid bloated wrapper runtimes.
* **Fragment Fill-Rate & Raymarching Safeguards:** Clamp `gl_PointSize` cleanly on dense particle systems (e.g. `clamp(..., 1.5, 8.5)` in `BigBangShaders.ts` and `PlasmaShaders.ts`), use single-sided sphere culling (`FrontSide`/`BackSide`), and toggle `.visible = false` on heavy raymarched geometry (`multiverseSphere`, `voidSkybox`) once detonation begins.
* Automated headless unit tests and 2D `<canvas>` MFD builders (`CockpitSceneBuilder.js`) must guard `getContext('2d')` with `if (!ctx) return;` so tests run safely in JSDOM.

### 2. Bundle Weight & Route-Level Code Splitting
* All heavy 3D and standalone laboratory views (`Universe`, `AnatomyLab`, `BiologyApp`, `ChemistryApp`, `PlanetaryView`) must be loaded via `React.lazy()` with `Suspense` fallbacks.
* Entry (`index` ~`460 kB` / `109.04 kB` gzip) and `vendor-three` (`546.23 kB` / `139.38 kB` gzip) chunks are monitored via `npm run build`.

### 3. Universal Ledger Sync
* All materials, elements, molecules, and biological seeds must synchronize with `useInventory` (`src/store/inventory.js`), and simulation mode toggles (`campaign` vs `science_sandbox`) must dispatch atomically via `src/store/modeSyncRegistry.js`.
* Never mutate inventory quantities directly; use `useInventory.getState().addItem()` or `consumeItem()`.

### 4. Test Coverage & Verification
* Automated test suite (`npm test -- --run`) must remain 100% green (`43` test files, `220` unit & integration tests) before any PR, hand-off, or goal completion.
* Production builds (`npm run build`) must succeed cleanly, and WebGL shader changes require headless Chromium verification with zero shader/console/runtime errors.
