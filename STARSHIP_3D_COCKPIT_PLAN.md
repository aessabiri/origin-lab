# Origin Lab // USV Demiurge Ark — 3D Bridge Cockpit & Next-Session Master Spec

**Status:** Saved & Verified on `argon` branch (`2026-11-18`)
**Test Suite:** 43/43 test files passing, 219/219 tests passing (`npm test -- --run`)
**Production Build:** `index` = 458.38 kB (`108.65 kB` gzip), `vendor-three` = 546.23 kB (`139.38 kB` gzip)

---

## 1. Completed in This Session (`argon` Branch Overhaul)

1. **R3F/Drei Elimination & Bundle Slimming:**
   - Migrated `ProteinFolder.jsx` and `Spectroscope3D.jsx` onto raw `THREE.WebGLRenderer` + `OrbitControls`, cutting `vendor-three` by **51.9%** (`1,136 kB` → `546 kB`).
   - Deleted `3.9 MB` of placeholder organelle `.glb` files and `1,761` lines of unmounted `src/components/legacy-universe/` R3F code.
   - Converted `createBDNADoubleHelix` (`src/biology-lab/utils/organelle3DFactory.js`) to `3` `THREE.InstancedMesh` buffers + `2` backbone tubes (**5 draw calls**, `-94%`).
2. **Biology 5-Stop & Inventory Survival Fixes:**
   - Fixed `ProteinSynthesisStudio.jsx` & `BioGoalsView.jsx` to read real `useInventory.compounds` / `elements.iron` and pass array transactions to `executeTransaction`.
   - Fixed `StageBioreactorStudio.jsx` (`buildRealisticElementCluster` args & part-by-part organelle 3D previews), `BoneOssificationStudio.jsx` (Supernova `Ca/P` astrophysical epoch gating), `OrganIncubatorChamber.jsx`, and `GenomicCompileModal.jsx`.
   - Removed ~1,150 lines of unreachable code from `TopDownOrganogenesisLab.jsx`.
3. **Two-Phase Mode Unification (`Campaign: A → Human Birth` → `Science Sandbox`):**
   - Created zero-circular-import [modeSyncRegistry.js](src/store/modeSyncRegistry.js) synchronizing `simulationMode` across `useStore`, `useBioStore`, `useParticleStore`, and `useChemistryStore`.
   - Created [starshipDecks.js](src/constants/starshipDecks.js) (10-step Guided Objective Engine), [StarshipDeckMapModal.jsx](src/components/StarshipDeckMapModal.jsx), [StarshipTransitOverlay.jsx](src/components/StarshipTransitOverlay.jsx), and [HumanBirthAwakeningModal.jsx](src/components/HumanBirthAwakeningModal.jsx) (`DEMIURGE-SAPIENS-001` Birth Certificate).
4. **Closed-Loop Multiscale Biophysics:**
   - Added real-time Ramachandran $(\phi,\psi)$ plots & `proteinPurityScores` in Stop 1, `boneMineralDensityScore` in Stop 5, and coupled `hemoglobinEfficiency` / `skeletalLoadCapacityG` into `computeSystemicHomeostasis`.
   - Exposed `usePlanetaryStore.unlockClade()` and integrated `CambrianMorphogenesisLab.jsx` directly inside `PlanetaryView.jsx`.

---

## 2. Next-Session Flagship Feature: The Cosmos-Only 3D Interactive Cockpit (`USV Demiurge Ark`)

### Core Architectural Rule
- **Where it lives:** **Exclusively in Cosmos View** (`currentView === 'universe'`, `src/universe-simulation/UniverseSimulationView.jsx` & a new Three.js `CockpitRig.js` module).
- **Zero UI tax elsewhere:** All specialist laboratories (`Physics`, `Chemistry`, `Biology`, `Anatomy`, `Planetary`) render **100% full-screen** when launched, maximizing workspace clarity and FPS.

### User Journey (`Big Bang → 3D Captain's Bridge → Full-Screen Labs`)
1. **Epoch 0 (`BIG_BANG`):** Full-bleed singularity inflation outside the hull.
2. **Post-Big-Bang (`PLASMA` → `EARTH`):** Camera smoothly settles inside the **3D Starship Cockpit**, looking forward through angled armored canopy struts and panoramic curved glass into the live 3D universe (Quark Plasma → Pop III Stars → Spiral Galaxy → Solar System → Habitable Target World).
3. **Real 3D Raycasted Consoles & Live CanvasTexture Telemetry Screens:**
   - **Left Console Wing — Matter & Reaction Decks:**
     - Live backlit 3D CRT/Hologram screen displaying real `useInventory` atomic counts (`H, He, C, N, O, Ca, P, Fe`) & prebiotic feedstocks (`H₂O, Glycine, Phospholipid, Heme, DNA`).
     - Physical raised interactive 3D launch buttons: **`[⚛️ PHYSICS / RAMSCOOP]`** and **`[⚗️ WET-CHEM DECK]`**.
   - **Right Console Wing — Life, Anatomy & Biosphere Decks:**
     - Live 3D screen displaying Stop 1–5 counts, Hemoglobin purity, `assembledBones/206`, `systemicO2DeliveryMlMin` ($\text{DO}_2$), live planetary Era/$\text{O}_2$%, and Human Birth readiness.
     - Physical raised interactive 3D launch buttons: **`[🧫 CRYO-BIOREACTOR]`**, **`[🦴 MED-BAY 206]`**, and **`[🌍 DROP-POD / BIOSPHERE]`**.
   - **Center Console & Throttle Quadrant:**
     - Interactive 3D Cosmic Time-Warp Throttle (`PAUSE / 1x / 10x / 100x`).
     - Guided Objective Hologram (`computeNextStarshipObjective()` Step `X/10`).
     - Master Switch: **`[🛰️ CAMPAIGN ↔ 🔬 SCIENCE SANDBOX]`** + Canopy Spectrometer Target-Lock trigger.
4. **Seamless Lab Launch & Return Loop:**
   - Hovering a 3D button in the cockpit illuminates its emissive trim, raises a crisp tooltip, and shows live raycast cursor feedback.
   - Clicking a lab button plays an acoustic mechanical relay + triggers a smooth **0.4s camera dolly-in** toward that console display before cleanly switching `currentView` to the full-screen laboratory.
   - Pressing **`[🕹️ Return to Bridge Cockpit]`** (`Alt+1` or HUD button) returns straight back to the Captain's Chair with updated live screens reflecting everything synthesized in the labs.

### Implementation Plan for Next Session
1. **`[NEW] src/universe-simulation/CockpitSceneBuilder.js`**: Builds the 3D cockpit struts, curved dashboard mesh, angled console wings, throttles, raycastable 3D button meshes (`userData.action`), and dynamic `THREE.CanvasTexture` telemetry screens (updated throttled at ~2 Hz to protect 60 FPS).
2. **`[MODIFY] src/universe-simulation/SimulationManager.ts`**: Integrates `CockpitSceneBuilder` cleanly for Epochs `>= PLASMA` (hides cockpit during `BIG_BANG` singularity if toggled, or settles camera in seat right after Epoch 0), adds `raycaster` hover/click handling + 0.4s camera dolly callback `onLaunchLab(deckId)`.
3. **`[MODIFY] src/universe-simulation/UniverseSimulationView.jsx`**: Wires live Zustand store telemetry (`useInventory`, `useBioStore`, `useAnatomyStore`, `usePlanetaryStore`, `useStore`) into the cockpit CanvasTextures, replaces cluttered HTML side overlays with a minimalist canopy toggle + `Escape`/`Alt+1` cockpit focus.
4. **Playwright / CDP Automated WebGL Verification**: Verify 0 WebGL/console errors, raycast button hover/click detection, 0 geometry/texture leaks on view switching, and 60 FPS target across all 6 decks.
