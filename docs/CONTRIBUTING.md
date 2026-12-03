# Contributing to Origin Lab

Welcome! Origin Lab is an open-core scientific simulation platform built around one rule: **learners earn understanding by building systems from scratch.**

You can contribute bug fixes, scientific accuracy improvements, or entire **Community Expansion Modules** under `src/modules/<your-module-id>/`.

---

## Quick Start: Building a Community Module in 5 Steps

1. **Copy the Starter Template:**
   ```bash
   cp -r src/modules/_template src/modules/my-lab
   ```
2. **Define Your Contract (`src/modules/my-lab/manifest.ts`):**
   * Choose a unique kebab-case `id` (e.g., `electronics-lab`).
   * Declare resource `prerequisites` from the Universal Ledger (e.g., `elements: silicon`, `copper`).
   * Declare namespaced `outputs.artifacts` prefixed with `${id}.` (e.g., `electronics-lab.starship_cpu`).
3. **Build Strictly Through `ModuleBridgeProps` (`src/modules/my-lab/index.tsx`):**
   * Use **React 18 + Tailwind CSS** (Swiss-OLED dark styling) and **Raw Three.js** if 3D (no `@react-three/fiber` or `@react-three/drei`).
   * **Never** import `src/store/*` or another lab's store directly — read/write only via `bridge.ledger`, `bridge.clock`, `bridge.mode`, `bridge.audio`, and `bridge.save`.
   * If `usesWebGL: true`, dispose all geometries, materials, textures, and `requestAnimationFrame` loops on unmount using `src/universe-simulation/MemoryUtils.ts`.
4. **Register Your Manifest:**
   * Add your manifest to `src/core/bridge/moduleRegistry.ts`.
5. **Run the Full Verification Suite:**
   ```bash
   npm test -- --run
   npm run build
   ```

---

## Hard Pull Request Guardrails

* **Zero Core Lab Regressions:** All existing unit & integration tests must pass (`100%` green).
* **Import Boundary Compliance:** `auditModuleImportBoundaries()` rejects direct store imports and `eval()`.
* **Asset Budget:** Any `src/modules/<id>/assets/` folder must stay under **5 MB total** (use Draco-compressed `.glb`; no `.mp4` videos).
* **Clean IP & Licensing:** All external 3D meshes or datasets must be `MIT`, `CC0`, `CC-BY`, or `CC-BY-SA` with clear attribution added to [`CREDITS.md`](../CREDITS.md).

See [`COMMUNITY_HUB_ARCHITECTURE.md`](./COMMUNITY_HUB_ARCHITECTURE.md) and [`CODE_QUALITY.md`](./CODE_QUALITY.md) for the complete technical specification.
