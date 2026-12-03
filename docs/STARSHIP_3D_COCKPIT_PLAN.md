# Origin Lab // USV Demiurge Ark — 3D Bridge Cockpit & 6-Epoch Cosmos Spec

**Status:** Completed & Verified on `argon` branch (`2026-11-19`)
**Test Suite:** `43/43` test files passing, `220/220` tests passing (`npm test -- --run`)
**Live Chromium WebGL Verification (`ANGLE/SwiftShader`, `1280x720`):** `0` console errors, `0` uncaught exceptions, `0` log errors across `PLASMA`, `STELLAR_DAWN`, and `BIG_BANG` (`ENTER HORIZON` → Mandelbulb → `PULSE SINGULARITY` → `IGNITING...` → `Enter Cockpit` boarding)
**Production Build (`npm run build`):** Built cleanly in `5.67s` (`index` = `459.88 kB` / `109.04 kB` gzip, `vendor-three` = `546.23 kB` / `139.38 kB` gzip — `-51.9%` vs pre-overhaul baseline, `Universe` = `149.24 kB` / `41.91 kB` gzip)

---

## 1. Completed Phases 1–6 Summary (`argon` Branch Foundation)

1. **R3F/Drei Elimination & Bundle Slimming:**
   - Migrated `ProteinFolder.jsx` and `Spectroscope3D.jsx` onto raw `THREE.WebGLRenderer` + `OrbitControls`, cutting `vendor-three` by **51.9%** (`1,136 kB` → `546 kB`).
   - Deleted `3.9 MB` of placeholder organelle `.glb` files and `1,761` lines of unmounted legacy R3F code.
   - Converted `createBDNADoubleHelix` (`src/biology-lab/utils/organelle3DFactory.js`) to `3` `THREE.InstancedMesh` buffers + `2` backbone tubes (**5 draw calls**, `-94%`).
2. **Biology 5-Stop & Inventory Survival Fixes:**
   - Fixed `ProteinSynthesisStudio.jsx`, `BioGoalsView.jsx`, `StageBioreactorStudio.jsx`, `BoneOssificationStudio.jsx`, `OrganIncubatorChamber.jsx`, and `GenomicCompileModal.jsx`.
3. **Two-Phase Mode Unification (`Campaign: A → Human Birth` → `Science Sandbox`):**
   - Created zero-circular-import [modeSyncRegistry.js](src/store/modeSyncRegistry.js) synchronizing `simulationMode` across `useStore`, `useBioStore`, `useParticleStore`, and `useChemistryStore`.
   - Created [starshipDecks.js](src/constants/starshipDecks.js) (10-step Guided Objective Engine), [StarshipDeckMapModal.jsx](src/components/StarshipDeckMapModal.jsx), [StarshipTransitOverlay.jsx](src/components/StarshipTransitOverlay.jsx), and [HumanBirthAwakeningModal.jsx](src/components/HumanBirthAwakeningModal.jsx) (`DEMIURGE-SAPIENS-001` Birth Certificate).
4. **Closed-Loop Multiscale Biophysics:**
   - Real-time Ramachandran $(\phi,\psi)$ plots & `proteinPurityScores` in Stop 1, `boneMineralDensityScore` in Stop 5, and coupled `hemoglobinEfficiency` / `skeletalLoadCapacityG` into `computeSystemicHomeostasis`, plus `CambrianMorphogenesisLab` integrated in `PlanetaryView.jsx`.

---

## 2. Phase 7: Panoramic 3D Starship Cockpit (`USV Demiurge Ark`), Big Bang GPU Fix & 6-Epoch Visual Overhaul

### Core Architectural Rule
- **Where it lives:** **Exclusively in Cosmos View** (`currentView === 'universe'`, [UniverseSimulationView.jsx](src/universe-simulation/UniverseSimulationView.jsx) & [CockpitSceneBuilder.js](src/universe-simulation/CockpitSceneBuilder.js)), rendered in a dedicated depth-cleared post-composer 3D pass (`cockpitScene` + `cockpitCamera`) so exterior stars/planets never clip through consoles and `UnrealBloomPass` never blurs 3D monitor typography.
- **Pure Bridge Immersion & Zero UI Tax:** Top bar (`CosmicCommandBar.jsx`) and left navigation rail (`Navigation.jsx`) hide in Cosmic View so the viewport belongs 100% to the 3D bridge; all 5 specialist laboratories launch full-screen via 3D cockpit console buttons and expose a dedicated Starship Cockpit return control.

### Implemented User Journey & Visual/Performance Overhaul
1. **Epoch 0 (`BIG_BANG` — [BigBangStage.ts](src/universe-simulation/stages/BigBangStage.ts) & [BigBangShaders.ts](src/universe-simulation/shaders/BigBangShaders.ts)):**
   - **GPU Freeze Root-Cause Fix:** Eliminated the 100% GPU / ≤1 FPS explosion spike caused by unclamped `gl_PointSize` (`820.0 / -mvPosition.z` across `250,000` sprites) and an always-visible `DoubleSide` 64-step Mandelbulb sphere. Capped particle sizes (`clamp(size * (160.0 / max(-mvPosition.z, 6.0)), 1.5, 8.5)`), optimized `AbstractVoidFragmentShader` (3 FBM octaves) and `MultiverseFragmentShader` (40 adaptive steps + outer-view bailout), switched `multiverseSphere` to `48x48` single-sided (`FrontSide` outside, `BackSide` inside), and hid both `multiverseSphere` and `voidSkybox` during `SINGULARITY` and `EXPLOSION`.
   - **Detonation Animation Redo:** Replaced `250k` sprites with `36,000` relativistic jet and inflation particles paired with a 4-ray diffraction `singularityFlare`, blackbody FBM `fireballCore` (`InflationCoreVertexShader` / `InflationCoreFragmentShader`), and 2 smooth Fresnel `metricWaves` (`GravitationalWaveVertexShader` / `GravitationalWaveFragmentShader`), firing `onArkEmergenceReady` at `4.2s` into the explosion.
2. **Epochs 1–3 Visual & Physics Overhaul:**
   - **Epoch 1 (`PLASMA` — [PlasmaStage.ts](src/universe-simulation/stages/PlasmaStage.ts) & [PlasmaShaders.ts](src/universe-simulation/shaders/PlasmaShaders.ts)):** Replaced wireframe/line-segment artifacts with domain-warped QCD filaments & BAO interference caustics in `PlasmaSkyFragmentShader`, `32,000` GPU-advected 3D toroidal MHD vortex particles (`gl_PointSize` clamped `1.5..7.5`), a central Baryogenesis annihilation core + smooth acoustic dome, and `12` volumetric QCD Hadronization confinement triads (`RGB` quarks orbiting inside Fresnel `ConfinementBubble` shells).
   - **Epoch 2 (`STELLAR_DAWN` — [StellarDawnStage.ts](src/universe-simulation/stages/StellarDawnStage.ts)):** Removed wireframe Strömgren spheres and hard cones; added `createJWSTDiffractionTexture()`, `3,000` wide-filament Pop III stars with 4-point JWST diffraction spikes, swirling H/He protostellar accretion disks, crossed collimated Gaussian Herbig-Haro polar plasma jet planes, and smooth Fresnel Strömgren UV reionization shells.
   - **Epoch 3 (`GALAXY_FORMATION` — [GalaxyStage.ts](src/universe-simulation/stages/GalaxyStage.ts), [GalaxyShaders.ts](src/universe-simulation/shaders/GalaxyShaders.ts), [GalaxyWorker.ts](src/universe-simulation/workers/GalaxyWorker.ts)):** 4-arm grand-design logarithmic spiral galaxy with differential Keplerian rotation curve on GPU, central **Supermassive Black Hole shadow + Einstein photon ring + Doppler-beamed accretion disk + perpendicular AGN Quasar jets**, H-II magenta/cyan nebulae, amber-violet dust lanes, and **Sol-Sector Spur Waypoint Beacon**.
3. **High-Visibility Panoramic Bubble Glass Cockpit ([CockpitSceneBuilder.js](src/universe-simulation/CockpitSceneBuilder.js)):**
   - **85%+ Unobstructed Canopy:** Inspired by *Elite Dangerous* / *Star Citizen*, widened slim A-pillars (`±1.44`, width `0.072`), raised the slim canopy arch (`y = 0.9`), and lowered consoles by `0.05` (`y = -0.63` / `-0.69`, matching lowered `0.05` dolly targets).
   - **Translucent Layered Smoked-Glass MFDs:** Replaced opaque chassis boxes with slim lower button trays and translucent smoked-glass MFD panels (`opacity: 0.72` backing, `rgba(..., 0.72)` canvas fill, neon perimeter rails) + peripheral diegetic canopy horizon/pitch ticks and hex shielding on `buildCanopyQuartzGlass`.
   - **Full Interactive Complement Preserved:** 3 live `CanvasTexture` wings (Atoms/Monomers, Chronometer/Spectrometer/Step, Bioreactor/Med-Bay/Biosphere), 6 floating 3D holograms, 3D warp throttle lever, and **10 physical raycasted 3D buttons** (5 full-screen lab launchers with 0.36s console camera dolly + 5 Bridge astrogation controls).

---

## 3. Next DevOps Plan (Phase 8 Engineering Backlog)

| Priority | Initiative | Scope & Acceptance Gate |
| :--- | :--- | :--- |
| **P0** | **GPU Frame-Time & Shader Compilation CI Gate** | Headless Chromium (ANGLE/SwiftShader & GPU runner) smoke suite visiting `BIG_BANG` (including detonation `t > 4.2s`), `PLASMA`, and `STELLAR_DAWN`, failing CI on any `shader`/WebGL error, `console.error`, uncaught exception, or sustained frame time `> 16.6 ms` (`< 55 FPS` telemetry budget). |
| **P1** | **WebGPU Compute Shader Pipeline & Progressive Fallback** | Offload high-density MHD & relativistic inflation advection (`PlasmaStage`, `BigBangStage`) to WebGPU compute storage buffers on capable browsers with transparent WebGL2 GLSL fallback. |
| **P1** | **Vite Chunk & Three.js Bundle Budget Guardrails** | CI post-build check asserting dynamic stage chunk splitting, Three.js tree-shaking, and gzip ceilings (`vendor-three`, `Universe`, and `index`) to prevent dependency bloat regressions. |
| **P2** | **Zero-Downtime RedServer (`:8080`) Systemd & Tailscale Funnel Deploy** | Atomic symlinked `dist/` release script targeting OptiPlex 5060 RedServer (`192.168.178.109:8080`) behind `systemd` (`Restart=always`) and Tailscale Funnel (`https://redserver.tail2cd01a.ts.net/`), gated by automated `/health` and hashed-asset verification before traffic cutover. |

---

## 4. Shutdown Hand-Off & Next-Session Resume Guide

- **Active Git Branch:** `argon` (`origin/argon`).
- **Workspace State:** All Phase 7 overhauls (`CockpitSceneBuilder.js` panoramic smoked-glass bridge, `BigBangStage.ts` / `BigBangShaders.ts` GPU freeze fix + 36k jet/blackbody detonation redo, `PlasmaStage.ts` / `PlasmaShaders.ts` MHD & 12 Hadron triads, `StellarDawnStage.ts` JWST Pop III disks/jets/Fresnel shells, hidden top/nav bars in Cosmos view, and DevOps backlog docs) are verified, committed, and ready to resume cleanly.
- **First Action Next Session:**
  1. Boot `npm run dev` on hardware GPU and trigger **Epoch 0 (`BIG_BANG`) → `ENTER HORIZON` → `PULSE SINGULARITY` → `EXPLOSION` → `Enter Cockpit`** to visually confirm 60 FPS hardware frame pacing during active detonation (software SwiftShader already confirmed zero shader/console errors and complete `boarded: true` flow).
  2. Begin **Phase 8 P0**: wire the headless Chromium shader & frame-budget gate into CI, followed by **P1** Vite chunk guardrails and WebGPU compute exploration.
- **Archived Specs:** Superseded planning drafts and historical logs live in [outdated ideas/README.md](file:///home/tsylop/protocol/origin-lab/outdated%20ideas/README.md).
