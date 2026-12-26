# Development Roadmap: Project Singularity & Cosmic Demiurge

This roadmap tracks technical milestones from the Big Bang to Human Consciousness, and the upcoming **Cosmic Architect (Demiurge)** architecture.

---

## 🟢 Phase 1: Foundation & System Optimization
*Status: Completed ✅*
- [x] **Unified Navigation:** Central Hub for all laboratories with OLED Sci-Fi HUD aesthetic.
- [x] **Bundle & Runtime Optimization:** 77% bundle size reduction via route-level code-splitting (`React.lazy`), manual Vite chunking, and SVG nucleon/electron capping.
- [x] **Periodic Table Expansion:** 118 elements with complete atomic numbers, symbols, recipes, and lineage registry.
- [x] **Universal Ledger & Inventory:** Real-time ledger synchronization across Physics, Chemistry, and Biology laboratories.
- [x] **Progression Loop Fixed:** Milestones and quests auto-check against discovered items with live XP progression.

---

## 🟢 Phase 2: Cosmic Universe Simulation V2
*Status: Completed ✅*
- [x] **6-Epoch GLSL Engine:** Full pro-graphics WebGL simulation (`BIG_BANG`, `PLASMA`, `STELLAR_DAWN`, `GALAXY`, `SOLAR_SYSTEM`, `EARTH`).
- [x] **Multithreaded Galaxy Accretion:** N-body spiral density waves computed via dedicated Web Worker (`GalaxyWorker.ts`).
- [x] **Disposal & Lifecycle Safeguards:** Zero GPU memory leaks across epoch transitions via `MemoryUtils.ts`.
- [x] **Legacy Cleanup:** Archived and later pruned unmounted legacy R3F universe files (`Universe.legacy.jsx`).

---

## 🟢 Phase 3: Chemistry & Biology Labs
*Status: Completed ✅*
- [x] **LUCA Prototyping:** Visual organelle & enzyme assembly with live biophysical metrics in `CellBuilder`.
- [x] **Environmental Bioreactor:** Real-time temperature, nutrient, and radiation controls in `IncubationChamber`.
- [x] **3D Protein Folder:** Real-time secondary peptide folding ($\alpha$-helices, $\beta$-sheets, $S-S$ bridges, $\Delta G$ score).
- [x] **Multi-Phase Chemistry:** Immiscible fluid stratification, precipitate settling, and Henry's law headspace partitioning.
- [x] **Apparatus Bench Expansion:** Modular hardware suite including Miller-Urey Spark Chamber and Distillation Column.

---

## 🟢 Phase 4: Planetary Evolution (Earth View)
*Status: Completed ✅*
- [x] **Planetary View HUD:** Geological epoch progression (Hadean $\to$ Archean $\to$ Proterozoic $\to$ Phanerozoic $\to$ Anthropocene).
- [x] **Catastrophic Geological Events:** Supervolcano calderas, Chicxulub asteroid strikes, and Snowball glaciations.
- [x] **Phylogenetic Lineage Cladogram:** Full 11-stage taxonomic tree tracing evolutionary leaps from LUCA to *Homo sapiens*.

---

## 🟢 Phase 5: The 206-Bone Anatomy Lab (Human Construction Bay)
*Status: Completed ✅*
- [x] **206 Granular Bones:** Exhaustive anatomical database cataloging all 80 Axial and 126 Appendicular bones.
- [x] **Clinical CT Node Matcher:** Precision mapping of 199 clinical CT scan nodes from LUMC model + 7 procedural micro-bones (Hyoid & Auditory ossicles).
- [x] **4 Anatomical Layers:** Articular Cartilage/Ligaments, Musculature (heatmaps), Pulsatile Vascular Loop, and Neural Connectome.
- [x] **Closed-Chain Biomechanics:** Real-time kinematic deformation of spine and limbs based on posture parameters.
- [x] **Consciousness Awakening:** Climactic awakening modal with procedural audio heartbeat and Gamma wave synchronization.

---

## 🟢 Phase 5.5: 5-Stop Bio-Assembly, Impostor Shaders & Anatomy Drag-Snap (2026-11-14)
*Status: Completed ✅*
- [x] **5-Stop Unified Bio-Assembly (`TopDownOrganogenesisLab`):** Empty-until-dragged 3D canvas across all 5 stops (1. Proteins & DNA → 2. Organelles → 3. Living Cell → 4. Tissue & ECM → 5. Human Organs) with greyed-out-until-built `TopTargetsBar` and draggable `LeftIngredientsDrawer`.
- [x] **GLSL Molecular Impostor Engine (`molecularImpostorEngine.js`):** Single-draw-call `InstancedBufferGeometry` spheres with Cryo-EM SSS & Goodsell Ink shaders, B-DNA double helix, 7 realistic macromolecules, and chemically distinct CPK 3D sub-ingredient geometries.
- [x] **Central Dogma Codon Stepper & Goals Tab:** Live DNA → mRNA P-site codon → tRNA anticodon → amino acid folding readout (`computeRibosomeStep`), plus `🧪 Codons` & `🎯 Goals` (`BioGoalsView`) tabs.
- [x] **Bio → Anatomy Positional Drag-and-Snap (`ANATOMICAL_DROP_ZONES`):** Organs fabricated in Bio Stop 5 appear in the Anatomy tray and snap into the 3D human body only when dropped in their matching anatomical zone.
- [x] **Sandbox vs Demiurge Survival Toggle & Dead-Code Cleanup:** Optional `useInventory` stock gating (`demiurgeSurvivalMode`) and removal of 6 unmounted legacy Bio UI files (`PetriDish`, `IncubationChamber`, `CellBuilder`, `Cell3DViewport`, `BioLabInventory`, `BioSidebar`).

---

## 🟢 Phase 6: The Cosmic Demiurge Architecture & Multiscale Engine (2026-11-18)
*Status: Completed ✅ (Verified: 43/43 test files, 219/219 tests passing)*
- [x] **Milestone 6.1: Living Background Universe Simulation Clock & Survival Bridges:**
  - `CosmicCommandBar` continuous simulation clock (`1x / 10x / 100x`), bidirectional epoch sync, and fixed `useInventory` compound/element ledger integration.
- [x] **Milestone 6.2: Astrophysical Element Gating & Resource Bridge:**
  - Supernova & stellar nucleosynthesis gates (`cosmicEpochGating.js`) unlocking Carbon/Oxygen (`>= 100 Ma`) and Calcium/Phosphorus/Iron (`>= 1.0 Ga`) for bone and hemoglobin synthesis.
- [x] **Milestone 6.3: 3D Macro-Blueprint compiler, Ramachandran Plot & Multiscale Homeostasis:**
  - `GenomicCompileModal.jsx` + `ProteinSynthesisStudio.jsx` Ramachandran $(\phi,\psi)$ fold purity (`proteinPurityScores`) & `boneMineralDensityScore` driving `computeSystemicHomeostasis` (`hemoglobinEfficiency`, `skeletalLoadCapacityG`).
- [x] **Milestone 6.4: Campaign (`A → Human Birth`) → Science Sandbox Mode & GPU Instancing:**
  - 4-store atomic `modeSyncRegistry.js`, `StarshipDeckMapModal.jsx`, `StarshipTransitOverlay.jsx`, `HumanBirthAwakeningModal.jsx` (`DEMIURGE-SAPIENS-001`), and `createBDNADoubleHelix` `THREE.InstancedMesh` refactor (5 draw calls).

---

## 🟢 Phase 7: Cosmos-Only Interactive 3D Starship Cockpit & 6-Epoch Visual/GPU Overhaul (2026-11-19)
*Status: Completed & Verified ✅ (43/43 test files, 220/220 tests passing, Vite build in 5.67s, Chromium WebGL 0 errors — See [STARSHIP_3D_COCKPIT_PLAN.md](./STARSHIP_3D_COCKPIT_PLAN.md))*
- [x] **Pre-Spacetime Meta-Void, GPU Freeze Fix & Big Bang Redo (`BigBangStage.ts`, `BigBangShaders.ts`):** Eliminated 100% GPU / ≤1 FPS explosion spike by capping `gl_PointSize` (`clamp(..., 1.5, 8.5)`), hiding the raymarched `multiverseSphere` (`48x48` single-sided `FrontSide`/`BackSide`) and `voidSkybox` upon detonation, and optimizing the Mandelbulb/void FBM shaders; replaced `250k` sprites with `36k` relativistic jet/expansion particles, a blackbody `fireballCore`, 4-ray diffraction `singularityFlare`, and smooth Fresnel `metricWaves` leading to `onArkEmergenceReady` at `4.2s`.
- [x] **Epochs 1–3 Visual & Physics Overhaul (`PlasmaStage.ts`, `PlasmaShaders.ts`, `StellarDawnStage.ts`, `GalaxyStage.ts`):** Rebuilt Quark-Gluon Plasma with domain-warped QCD filaments, BAO interference caustics, `32k` toroidal MHD vortex particles, a central Baryogenesis annihilation core, and `12` volumetric QCD Hadronization confinement triads (`RGB` quarks inside Fresnel bubbles); upgraded Stellar Dawn with JWST 4-point diffraction stars (`3k`), swirling H/He protostellar accretion disks, crossed collimated Gaussian Herbig-Haro plasma jets, and smooth Fresnel Strömgren reionization shells; built AGN SMBH + Doppler disk + 4-arm spiral galaxy.
- [x] **High-Visibility Panoramic Glass Starship Cockpit (`CockpitSceneBuilder.js`, `SimulationManager.ts`, `UniverseSimulationView.jsx`):** Depth-cleared 3D Captain's Bridge featuring slim wide A-pillars (`±1.44`, width `0.072`), raised canopy arch (`y = 0.9`), lowered slim trays & translucent smoked-glass MFD panels (`opacity: 0.72`) inspired by *Elite Dangerous* / *Star Citizen* for 85%+ sky visibility, peripheral diegetic horizon/pitch ticks + hex shielding on canopy quartz glass, 6 floating 3D holograms, and 10 physical raycasted 3D buttons (5 lab launchers with console dolly + 5 Bridge astrogation controls).

## 🟢 Phase 7.5: Open-Core Community Module Hub (Phase 1 SDK), IP Hygiene & Repo Polish (2026-12-03)
*Status: Completed ✅ (See [COMMUNITY_HUB_ARCHITECTURE.md](./COMMUNITY_HUB_ARCHITECTURE.md) & [CREDITS.md](../CREDITS.md))*
- [x] **Typed Core Bridge SDK (`src/core/bridge/`):** `OriginModuleManifest`, sandboxed `createModuleBridge()` with strict `<moduleId>.*` artifact isolation, dual-mode `hasUnlocked` / `consumeStock`, and automatic unmount listener disposal.
- [x] **Payload Expansion Bay & Reference Template (`src/modules/_template/`):** `CommunityModuleHost.jsx`, Payload Bay panel in `StarshipDeckMapModal.jsx`, `Silicon Logic Bench` 1-bit Half-Adder starter module, and resilient `modules` save namespace in `timeCapsule.js` (`2.0.0-argon`).
- [x] **IP Attribution & Repo Hygiene:** Added `CREDITS.md` + in-app `CreditsModal.jsx`, pruned unused 11 MB `public/big_bang.mp4` + `build_log.txt`, organized docs into `docs/`, and added GitHub Actions CI (`.github/workflows/ci.yml`).

## 🟢 Phase 7.6: UI Cleanup, Unified Audio/Log & 6-Lab Scientific Deepening — Sprints A–C (2026-12-03)
*Status: Completed & Verified ✅ (45/45 test suites, 231/231 tests passing, Vite build in 5.82s, 0 runtime CC-BY-NC meshes)*
- [x] **Sprint A — UI, Audio & Progression Consolidation:** Removed dead/duplicate modules (`universeLogic.js`, `ExchangeHub.jsx`, `ActionMenu.jsx`, `GameProgress.jsx`), unified Starship Log (`Goals.jsx`: Voyage / Quests / Milestones + Anatomy, Planetary & Engineering quests), bridged Chemistry `audioSystem` to global `cosmicAudioBus` with mute sync & unmount loop cleanup, eliminated the colliding floating Cockpit button, and gated `⚡` shortcut buttons behind Science Sandbox mode.
- [x] **Sprint B — Particle & Chemistry Mid-Scale Depth:** Added deterministic 118-element Aufbau/Madelung 3D quantum orbital engine (`atomicOrbitalGenerator.js` + `QuantumAtom3D.jsx`), Alpha-Ladder Nucleosynthesis Collider (`AlphaColliderPanel.jsx`, 9 fusion/spallation channels), Semiconductor & Metallurgy Chemistry (`ultrapure-silicon`, `n-doped-silicon`, `p-doped-silicon`, `refined-copper`, 5 reactions), and live `useInventory` sync in Chemistry Lab.
- [x] **Sprint C — Biology, Commercial-Clean Anatomy & Planetary Resilience:** Embedded live mRNA Codon Point-Mutation Biophysics (`codonFoldingPhysics.js`, HbS / Osteogenesis Imperfecta presets) into `ProteinSynthesisStudio.jsx` and retired `ProteinFolder.jsx`; replaced `CC-BY-NC` kidney meshes at runtime with MIT procedural 3D Kidneys (`buildRealisticKidneyOrganModel()`); added 8 functional skeletal sub-assemblies (= 206 bones) + multi-gravity stress visualizer (`0.16G`–`2.53G`); split `PlanetaryView.jsx` (< 300 lines) and wired genome-driven extinction resilience (`computeGenomicExtinctionResilience`).

## 🟢 Phase 7.7: Bundle Code-Splitting, Debounced Persistence, Audio Hygiene & Shared GLB Cache (2026-12-03)
*Status: Completed & Verified ✅ (46/46 test suites, 235/235 tests passing, Vite build in 6.06s, entry chunk -61.1%: 474.3 kB → 184.6 kB)*
- [x] **Initial Bundle & Lazy Shell (`App.jsx`, `CosmicCommandBar.jsx`, `vite.config.mjs`):** Lazy-loaded `LabNotebook`, gated all 3 top-level modals behind `isOpen`, dynamic-imported `timeCapsule.js` on click, and split static data (`data-matter-catalog`) and SVG icon sets (`ui-particle-icons`) into dedicated cacheable chunks.
- [x] **Debounced `localStorage` Persistence (`debouncedStorage.js`):** Coalesces high-frequency Zustand writes across 7 stores (`400ms` debounce with `beforeunload` / `visibilitychange` flush and synchronous Vitest mode).
- [x] **Atomic Selectors & Unified Audio/GLB Hygiene (`useShallow`, `cosmicAudioBus.js`, `AudioManager.ts`, `glbAssetCache.js`, `anatomyModelStreamer.js`, `anatomyInteraction.js`):** Converted hot shell/lab components to atomic selectors/`useShallow`, eliminated `AudioContext` leaks in `anatomy-lab/store.js` and `AudioManager.ts`, shared a single Draco/GLB asset cache across Biology and Anatomy labs, and extracted `AnatomyCanvas.jsx` streaming & raycasting utilities (`928 → ~597` lines).

## 🟢 Phase 7.8: R3F Dependency Pruning, 3D Monolith Splits & WebGL/Bundle CI Gates (2026-12-03)
*Status: Completed & Verified ✅ (46/46 test suites, 235/235 tests, entry chunk 180.68 KiB < 220 KiB, Headless Chromium WebGL 0 errors)*
- [x] **Pruned 63 Unused Packages (`package.json`):** Removed unused `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, and `postprocessing` dependencies.
- [x] **3D Monolith Modularization:** Split `CockpitSceneBuilder.js` (`2,200 → 1,081` lines via `cockpit/cockpitCanvasHud.js` & `cockpit/cockpitHolograms.js`), `organelle3DFactory.js` (`1,067 → 739` lines via `proceduralOrganModels.js`), and `chamberVisualEffects.js` (`1,047 → 357` lines via `chamberSpecimenModels.js`) with zero export regressions.
- [x] **Automated CI Gates (`scripts/check-bundle-budget.mjs`, `scripts/webgl-smoke.mjs`, `.github/workflows/ci.yml`):** Enforces `< 220 KiB` entry chunk budget and runs a zero-dependency Headless Chromium WebGL + console-error smoke check on every PR/push.

## 🟢 Phase 8: Unified Resource Economy, Darwinian Petri Dish, Cardiopulmonary Physiology & Planetary Contingency (2026-12-03)
*Status: Completed & Verified ✅*
- [x] **Unified Ledger Policy (`ledgerMode`):** `standard`, `strict` (hardcore conservation), and `blueprint` policies unified across Particle, Chemistry, Biology, Anatomy, and Community Modules.
- [x] **Darwinian Petri Dish (`DarwinianPetriDish.jsx`):** Mounted live 2D microbial predator-prey, metabolism, and mitosis simulator into Biology Stop 3 (`Living Cell`).
- [x] **Hill & Frank-Starling Physiology (`anatomy-lab/store.js`):** Nonlinear sigmoidal Hill `O₂`-hemoglobin dissociation ($n \approx 2.7$) and Frank-Starling cardiac output modeling.
- [x] **Branching Planetary Contingency (`planetaryStore.js`):** Ice-albedo Snowball hysteresis, K-Pg asteroid contingency shifting Sauropsida/Synapsida niche dominance, and carbonate-silicate climate dynamics.

## 🟢 Phase 9: Responsive Ergonomics & Dual-Viewport Stress Sweeps (2026-12-03)
*Status: Completed & Verified ✅*
- [x] **Responsive Shell & Labs:** Zero horizontal overflow across desktop (`1280×720`) and mobile (`390×844`) viewports verified by 12-sweep Headless Chromium WebGL smoke tests.

## 🟢 Phase 10: Stabilization, Arrhenius Kinetics, Open-Science 3D Assets & Bridge SDK v1.1 (2026-12-07)
*Status: Completed & Verified ✅ (50/50 test suites, < 220 KiB entry budget, 12/12 WebGL sweeps)*
- [x] **P0 Stabilization & State Triad:** Decompressed `AnatomyCanvas.jsx` (`496/600` lines), aligned standing `1.75 m` `ANATOMICAL_DROP_ZONES` across all 23 `ALL_206_BONES` subgroups, eliminated `DarwinianPetriDish` colony wipeout race, completed `useAnatomyStore` / `timeCapsule.js` / `storeReset.js` persistence, and closed sandbox/strict economy leaks.
- [x] **P1 Cosmic, Nuclear, Physiological & Planetary Accuracy:** Removed fictional 2nd moon & fixed `EarthStage` GPU disposal, balanced `²⁸Si + ⁴He → ³¹P + ¹H` + Campaign astrophysical gates, aligned `'alveolar_hypoxia'` Hill `52 mmHg` drop & Collagen I skeletal load, initialized anoxic Archean atmosphere & Snowball volcanic `CO₂` thaw + `1x/10x/25x` warp controls.
- [x] **P2 Arrhenius Chemistry & Studio Polish:** Implemented exponential Arrhenius $k(T)$, `-35%` catalytic barrier reduction, Gibbs $\Delta G = \Delta H - T\Delta S$ / $K_{\text{eq}}$ reversible equilibria (`Haber`, `Carbonic Acid`, `Ammonium Hydroxide`), interactive Fume Hood toggle, fractional distillation cutoff, and real `THREE.Plane` Haversian cross-section clipping.
- [x] **Open-Science 3D Assets & Shaders:** Integrated NIH HuBMAP HRA v1.2 clinical 3D kidneys (`CC-BY 4.0`, MIT procedural fallback preserved), NASA OSIRIS-REx Bennu asteroid (`Public Domain`), 18 PubChem 3D MMFF94s conformers (`CC0`, including 24-atom chair `α-D-Glucose` & 37-atom `AMP`), authentic NIST ASD `380–750 nm` emission spectra, and Rayleigh/Mie/Aurora/Night-Lights planetary shaders.
- [x] **Bridge SDK v1.1 & Flagship 7th Module (`src/modules/cmos-alu-lab/`):** Added `ledger.getPolicy()`, atomic `ledger.consumeBatch()`, auto-disposed `ledger.subscribe()`, `blueprint` prerequisite checks, and shipped the **CMOS Semiconductor & 4-Bit Starship ALU** workbench (raw Three.js 3D MOSFET wafer cross-section + zero-contention PMOS/NMOS gate bench + 80T 4-bit ripple-carry ALU).

## 🟢 Phase 11: Clinical 3D HuBMAP Suite, Starship Flight CPU, WebGPU Compute & SDK Phase 2 Worker Sandbox (2026-12-07)
*Status: Completed & Verified ✅ (51/51 test suites, < 220 KiB entry budget, 15+ WebGL & Cosmic Epoch Frame-Budget Sweeps)*
- [x] **Complete NIH HuBMAP Clinical 3D Organ Suite (`CC-BY 4.0`, Draco-Compressed):** Integrated Draco-compressed clinical `.glb` Heart (`v1.3`, 14 meshes), Lungs (`v1.2`, 67 bronchopulmonary segments), Liver (`v1.2`, 26 meshes), and Allen Human Brain (`v1.4`, 283 neuroanatomical regions) alongside Kidneys (`v1.2`) via `hubmapOrganSuiteLoader.js` (with MIT procedural fallbacks), Brain Chamber in Biology Stop 5, and `HuBMAP Organ Dissection Focus` in Anatomy Lab.
- [x] **Deck 7 Programmable Starship Guidance CPU (`src/modules/starship-cpu-lab/`):** Chained `cmos-alu-lab.starship_alu_4bit` → `starship-cpu-lab.guidance_cpu_ic` with 6T-SRAM `R0..R3` registers, 8-opcode micro-assembler, 3 orbital guidance ROMs, and raw Three.js 3D silicon bus visualizer.
- [x] **GPU Frame-Time & Shader Compilation CI Gate (`scripts/webgl-smoke.mjs`):** Sweeps `BIG_BANG`, `PLASMA`, `STELLAR_DAWN`, and Deck 7 WebGL/Worker modules with dual-tier hardware (`< 18.2 ms`) vs. SwiftShader CPU software (`< 750 ms`) frame-budget enforcement.
- [x] **Progressive WebGPU Compute Particle Advection (`WebGPUParticleCompute.ts`):** Zero-dependency WGSL `@compute @workgroup_size(64)` advection for `PlasmaStage` and `BigBangStage` with automatic WebGL2 GLSL fallback.
- [x] **SDK Phase 2 Isolated Web Worker Sandbox (`workerSandbox.ts`, `SandboxedModuleView.jsx`, `orbital-mechanics-worker`):** Runs untrusted plugin logic with zero DOM/store access, 64 KB payload cap, 60 msg/s rate limit, 3 s watchdog termination, XSS-free schema UI rendering, and bridge-mediated RPC.

## 🟢 Phase 12: Flagship Chemistry Lab Overhaul — Titration, Clausius-Clapeyron, 3D PBR Glassware & NIST FTIR (2026-12-07)
*Status: Completed & Verified ✅ (52/52 test suites, 268/268 tests, entry chunk 187.23 kB < 220 kB, VesselVisuals.jsx 57/100 lines, 0 WebGL/overflow errors)*
- [x] **Physical Chemistry Engine & Zero-Modal Ergonomics (`titrationEngine.js`, `phaseChanges.js`, `Vessel.jsx`, `Workstation.jsx`, `ChemistrySidebar.jsx`):** Henderson-Hasselbalch + charge-balance buffered pH solver, Universal / Phenolphthalein / Bromothymol Blue colorimetric indicators, Clausius-Clapeyron pressure-dependent boiling points (`0.1 atm` vacuum distillation → hyperbaric pressure), Quick-Dose (`1 mol / 5 mol / Stoich`), 1-click `+ Pour` dosing, and dockable `💧 Titration Burette`.
- [x] **Raw Three.js 3D PBR Borosilicate Glassware & Monolith Split (`Vessel3DCanvas.jsx`, `visuals/svgGlasswareShapes.jsx`, `VesselVisuals.jsx`):** `LatheGeometry` borosilicate/titanium/ceramic profiles (Beaker, Flask/Distillation/Column, Miller-Urey Spark Chamber with 3D lightning arc, Electrochemical Cell with electrodes, Reactor/Crucible), `InstancedMesh` bubbles, organic/aqueous layers, precipitate bed & heater coil; decompressed `VesselVisuals.jsx` from `704 → 57` lines (`< 100`).
- [x] **Live $E_a/\Delta G$ Reaction Oscilloscope, NIST SRD 69 FTIR Spectrometer & Auto-Synced 3D Conformer Dock (`ReactionSpectraPanel.jsx`, `nistIrSpectra.js`, `MoleculeViewer3D.jsx`, `ChemistryApp.jsx`):** 3-tab real-time instrument (`Ea/ΔG`, `NIST FTIR 4000–500 cm⁻¹`, `Titration S-Curve`) docked with an auto-tracking 3D PubChem conformer viewer.

## 🟢 Phase 13: Causal Closure, Binary IP Cleanroom, Physical Biosphere Shaders, Strict TypeScript & Hardened Sandbox (2026-12-08, `carbon`)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, 0 CC-BY-NC binary nodes on disk, 88/88 Lavoisier stoichiometry `Δ = 0`, 53/53 Vitest suites / 272 tests, entry chunk 187.24 kB < 220 kB, 0 WebGL/overflow errors)*
- [x] **Binary IP Cleanroom (`scripts/prune-glb-ip.mjs`, `scripts/check-glb-licenses.mjs`, `public/models/visceral.glb`):** Physically stripped `Kidney.l` & `Kidney.r` (`CC-BY-NC 4.0`) nodes, meshes, and Draco `bufferViews` from `visceral.glb` (`118 → 116` nodes) and enforced `0` `CC-BY-NC` binary nodes in CI.
- [x] **Lavoisier Stoichiometric Closure (`speciesFormulaRegistry.js`, `reactions.js`, `scripts/check-stoichiometry.mjs`):** Registered `sodium-acetate` & `ammonium-chloride`, balanced all 88 reactions to `Δatoms = 0`, gated 1-step raw-elemental shortcuts out of `strict` conservation mode, and enforced `scripts/check-stoichiometry.mjs` in CI.
- [x] **Physical 3D Biosphere Shaders, Cosmos Sync & VRAM Disposal (`planetUniformBridge.js`, `EarthShaders.ts`, `PlanetGlobe3D.jsx`, `EarthStage.ts`):** Decoupled `uIceFraction`, `uCivLights`, `uO2Atm`, and `uCO2Atm` from `evolution` (eliminating frozen warm Proterozoic and Phanerozoic dinosaur city lights), synced Deck 1 `EarthStage.ts` live with `planetaryStore.js`, and disposed all 6 geometries + 6 materials on unmount.
- [x] **Strict TypeScript Compiler Gate & Hardened Worker Sandbox (`tsconfig.json`, `workerSandbox.ts`, `types.ts`):** Enforced `tsc --noEmit` (`0` errors across 40 `.ts`/`.tsx` files) in CI, restricted in-process sandbox kernels strictly to test environments, replaced `JSON.stringify` payload checks with $O(\text{limit})$ `estimatePayloadBytes`, and enforced deny-by-default manifest RPC `permissions`.
- [x] **Causal CDP Stability Sweep & Atomic RedServer Deployer (`scripts/webgl-smoke.mjs`, `scripts/deploy-redserver.sh`):** Added cross-deck biosphere canvas-leak check (`<= 2` canvases) and offline-verified `--dry-run` atomic RedServer deployment script.

## 🟢 Phase 14: Lab Loading Speed, Cantera-Lite Reaction Engine & 6-Lab Spatial UI/UX Overhaul (2026-12-08, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, 0 CC-BY-NC binary nodes, 124/124 Lavoisier stoichiometry `Δ = 0`, 32+ elements activated, 54/54 Vitest suites / 277 tests, entry chunk 189.90 kB < 220 kB, 0 WebGL/overflow errors)*
- [x] **Lab Loading Speed Optimization (`Vessel3DCanvas.jsx`, `ChemistryApp.jsx`, `Bio3DIcon.jsx`, `anatomyModelStreamer.js`, `PlanetGlobe3D.jsx`):** Replaced 3 heavy `MeshPhysicalMaterial`s with `MeshStandardMaterial`s, lazy-loaded `MoleculeViewer3D` & `ReactionSpectraPanel`, switched `Bio3DIcon` to instant frame-1 fallback + idle-frame 3D queue, streamed Anatomy layers on demand (cutting cold mount to `521 ms`), and reduced `PlanetGlobe3D` tessellation (`2,889 → 1,434 ms` warm mount).
- [x] **Cantera-Lite Unified Reaction Catalog & Cross-Lab Interactions (`reactions.js`, `Vessel.jsx`, `AlphaColliderPanel.jsx`, `ParticleCanvas.jsx`):** Expanded Chemistry to `124/124` Lavoisier-balanced reactions with NIST $\Delta H^\circ / E_a / \Delta S^\circ$ metadata activating `32+` Periodic Table elements (Thermite, Golden Rain, alkali hydrolysis, Pt/Au catalysis, ozone arc, 4-base nucleotides & dipeptides), added vessel-to-vessel `🫗 Pour →`, expanded Particle Collider to `16` channels (`pp_chain` → `gold_rprocess`), and added interactive `☢️ Decay` button.
- [x] **6-Lab Spatial UI/UX Overhaul (`Navigation.jsx`, `CosmicCommandBar.jsx`, `UniverseSimulationView.jsx`, `LabSidebar.jsx`, `ChemistryApp.jsx`, `BioModeSelector.jsx`, `PlanetaryView.jsx`, `AnatomyWorkbench.jsx`):** Eliminated duplicate nav controls & floating-pill collisions, added `[H] Pure Space` Cosmos toggle, unified Particle 3-tab right workbench, single docked Chemistry Top Bench Bar, single-rail horizontal Biology 5-stop pipeline + Stop 3 Cell Stress Test, locked 3-zone Planetary Mission Control (`243` lines) + 3D globe raycast seeding/bolide strikes, and 3-mode Anatomy Workbench (`Build` | `Dissect` | `Physiology` with Sprint/Hypoxia/2.2G presets, cutting visible buttons `72 → 46`).

## 🟢 Phase 15: Unified Cross-Lab Codex, Tier-Accurate 3D Spectroscope & Lineage Map, Always-Visible Game Settings & Start Page (2026-12-15, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, 0 CC-BY-NC binary nodes, 124/124 Lavoisier stoichiometry `Δ = 0`, 55/55 Vitest suites / 283 tests, entry chunk 187.05 kB < 220 kB, 0 WebGL/overflow errors — See [PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md](./PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md))*
- [x] **Unified Cross-Lab Discovery Pipeline & 306-Item Codex Catalog (`particles.js`, `useDecay.js`, `ParticleCanvas.jsx`, `LabSidebar.jsx`, `ChemistrySidebar.jsx`, `chemistry-lab/store.js`, `Vessel.jsx`, `ProteinSynthesisStudio.jsx`, `biology-lab/store.js`):** Completed `CODEX_PARTICLES_BY_CATEGORY` with all 306 defined species (`0` duplicates, all 118 elements, 31 Phase 13/14 compounds, neutrinos & antiquarks); propagated Physics decay unlocks to `useInventory`; exposed `Atoms` in Physics `LabSidebar`; auto-populated Chemistry Pantry & Vessel drag-drops and Biology sub-ingredients from `discoveredItems`; added direct `📖 Codex` triggers across Physics, Chemistry, Biology, Cosmos + global `'c'` hotkey.
- [x] **Clean 3-Tab Universal Codex, Tier-Accurate `Spectroscope3D` & Bidirectional `LineageMap` (`LabNotebook.jsx`, `Codex.jsx`, `Spectroscope3D.jsx`, `lineageTree.js`):** Removed `Settings`, `System`, and `Goals` tabs from `LabNotebook`; unified OLED `UNIVERSAL CODEX` shell (`Encyclopedia` | `3D Spectroscope` | `Lineage Map`) with specimen switcher & `⚡ Send to Active Lab`; rebuilt `Spectroscope3D` across 3 physical tiers (Standard Model quantum numbers + quark/gluon flux tubes for subatomics with zero fake optical bars, Bohr/Aufbau 3D shells + NIST ASD `380–750 nm` spectrum for atoms, PubChem/CPK 3D models + molar mass + NIST FTIR for molecules & organelles); achieved 100% lineage resolution across all 306 Codex items with clickable `🚀 Used To Forge →` downstream pathways.
- [x] **Always-Visible `⚙️` Game Settings & Zero-WebGL Atmospheric `StartPage` (`GameSettingsModal.jsx`, `StartPage.jsx`, `CosmicCommandBar.jsx`, `UniverseSimulationView.jsx`, `cosmicAudioBus.js`, `store.js`, `timeCapsule.js`, `App.jsx`):** Created lazy-loaded `GameSettingsModal` (Simulation Mode, Ledger Law, Bussard Trickle, 3D Quality/LOD, 3D Glassware toggle, `uiScale`, Reduced Motion, Audio Mute/Master Volume + Test Chime, Time Capsule Save/Load, Start Page return, Credits, 2-step Factory Reset) accessible everywhere via `aria-label="Game Settings"`; built zero-VRAM OLED `StartPage` with Quantum-to-Cosmos SVG Astrolabe, 6-Stage Scientific Arc cards, Campaign vs. Sandbox mode cards, `🚀 Start Simulation`, and `▶ Resume Voyage`.

## 🟢 Phase 16: `v1.0 Carbon` Release Polish — Zero-Stall Campaign Playthrough Closure, 6-Deck Universal Academy & Carbon Edition Branding (2026-12-15, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, 0 CC-BY-NC binary nodes, 125/125 Lavoisier stoichiometry `Δ = 0`, 56/56 Vitest suites / 288 tests, entry chunk 187.35 kB < 220 kB, 17 multi-viewport WebGL sweeps `0` errors)*
- [x] **Zero-Stall Campaign Closure (`BioModeSelector.jsx`, `reactions.js`, `chemistry-lab/store.js`, `starshipDecks.js`):** Fixed Stop 5 `0/5` organ counter bug; replaced ghost catalysts (`lipase → sulfuric-acid`, `polymerase → titanium-dioxide`) and added 4 balanced multi-step reactions (`urea_bosch_meiser`, `methane_pyrolysis_acetylene`, oxidative glucose `citric_acid_condensation`, `formose_hexose_synthesis`) achieving 100% prebiotic reachability from Collider elements in both Standard and Strict modes; synced live vessel synthesis to `useInventory.markDiscovered` & Step 3 objective progression; verified full 10-step `Quarks → Human Birth` E2E with `autoHarvestEnabled: false`.
- [x] **6-Deck Universal Academy (`Tutorials.jsx`, `StartPage.jsx`):** Rebuilt `Tutorials.jsx` into an OLED 6-deck field manual (`01 • Cosmos` → `06 • Planetary`) with exact 16-channel Collider tables, searchable `125`-reaction Chemistry Atlas with 1-click **`⚗️ Pin & Open →`**, 5-Stop Bio Organogenesis, 206-Bone Anatomy + Physiology, Planetary Thermostat & Awakening, and direct `📚 Academy` trigger on `StartPage.jsx`.
- [x] **Carbon Edition Branding Sweep (`index.html`, `App.jsx`, `timeCapsule.js`, `README.md`, `webgl-smoke.mjs`):** Aligned user-facing titles/loaders/README to `Origin Lab // CARBON` while preserving `TIME_CAPSULE_VERSION = '2.0.0-argon'` backward compatibility and verifying all 17 headless Chromium WebGL sweeps.

## 🟢 Phase 17: Progressive Milestone-Unlocked Galaxy Astrogation Map & Lightweight Kinematic Ship Steering (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, `phase17_galaxy_astrogation_and_ship_steering.test.jsx` 6/6, `GalaxyAstrogationModal` 14.30 kB lazy 0-WebGL SVG, `CockpitSceneBuilder.js` untouched at 1080/1100 lines, live WebGL smoke verified)*
- [x] **12-Sector Progressive Astrogation Registry & State Triad (`galaxySectors.js`, `astrogationStore.js`, `timeCapsule.js`, `storeReset.js`):** 10 main-route sectors (`48.0 → 0.0 kly` toward Target Planet) unlocking automatically 1-to-1 with each Campaign milestone plus 2 deep-space anomaly spurs (`AGB Carbon-Star Drift`, `Neutron-Star Kilonova`) awarding one-time heavy elements, fully synced across Zustand `persist`, `.origin.json` Time Capsule, Factory Reset, and `science_sandbox` mode.
- [x] **Ultra-Lightweight Kinematic `FlightController.ts` & Bridge Flight HUD (`FlightController.ts`, `SimulationManager.ts`, `UniverseSimulationView.jsx`):** Zero-allocation kinematic steering (`WASD`/Arrows/`Q`/`E`/`Shift` + on-screen Thrust/Brake/Autopilot buttons, `[F]` toggle), 1-draw-call 220-point recycled star-streak field, low-poly 3D Waypoint Beacon Gate that charges approach progress on nose alignment, and `0.85s` autopilot hyperspace warp with full GPU/listener disposal.
- [x] **Interactive OLED 2D SVG Astrogation Chart (`GalaxyAstrogationModal.jsx`, `App.jsx`):** Zero-WebGL tactical star map (`[M]` hotkey) displaying fog-of-war locked vectors, unlock hints, anomaly harvests, `Lock Beacon & Steer Ship`, and `Autopilot Hyperspace Jump`.

## 🟢 Phase 18: Unified Starship OLED Zen Design System & Lab-by-Lab Spatial/Button-Budget UI/UX Overhaul (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, 58/58 Vitest suites / 299 tests, entry chunk 176.79 kB < 220 kB, `PlanetaryView.jsx` 255/310 lines, Headless Chromium multi-viewport WebGL smoke 0 overflow & 0 errors)*
- [x] **OLED Zen Tokens, Shared Shell Primitives & Global Chrome (`index.css`, `LabShellPrimitives.jsx`, `CosmicCommandBar.jsx`, `Navigation.jsx`):** Standardized `--ol-*` OLED Zen surfaces (`#040811` / `#080f1d`), `1px` crisp hairlines, `.ol-tactile-btn`, removed purple/indigo gradient clutter, added `🗺️ Galaxy (S1/10)` trigger & cross-deck milestone sync to `CosmicCommandBar`, and removed the accidental 1-click reset button from `Navigation`.
- [x] **Lab-by-Lab Spatial & Button-Budget Overhaul (`ParticleCanvasOverlay.jsx`, `ActionToolbar.jsx`, `ChemistryApp.jsx`, `Vessel.jsx`, `TopDownOrganogenesisLab.jsx`, `AnatomyWorkbench.jsx`, `PlanetarySubViews.jsx`, `PlanetaryView.jsx`):** Consolidated Particle Lab's 4 floating corners into one docked `h-11` canvas bar; compacted Chemistry Quick Dose & Kinetics Speed into `<select>` controls (`-7` top-bar buttons) and slimmed unselected multi-vessel footers; grouped Biology secondary tools into `⚙️ Bio Tools`; collapsed Anatomy Gravity/Pathology under `Advanced Biomechanics & Pathology`; added `📖 Codex` parity & collapsible `☄️ Extinction & Geo-Events` to Planetary Mission Control.

## 🟢 Phase 19: Multi-Exoplanet Astrogation Terminus & Adaptive Planetary Survival (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, `phase19_multi_exoplanet_adaptive_survival.test.jsx` 5/5)*
- [x] **4 Candidate Target Worlds (`src/constants/exoplanets.js`, `store.js`, `GalaxyAstrogationModal.jsx`):** Added progressively unlocked target exoplanets (`Earth Sol-III 1.00G`, `Kepler-452b 1.65G`, `TRAPPIST-1e 2.4× UV`, `Gliese-667Cc 68 mmHg pO₂ / 254 K Snowball`) synced cleanly via zero-cycle listener registry into Deck 04, Deck 05, Deck 06, and engraved Birth Certificates.
- [x] **Adaptive Survival Gating (`TopDownOrganogenesisLab.jsx`, `anatomy-lab/store.js`, `planetaryStore.js`, `HumanBirthAwakeningModal.jsx`):** Coupled high-UV LUCA stress defense on `TRAPPIST-1e`, `1.65G` skeletal BMD/Collagen load verification on `Kepler-452b`, and thin-O₂ Hill saturation + volcanic thaw on `Gliese-667Cc`.

## 🟢 Phase 20: Starship Log & Quests 2.0, 3D Cockpit Astrogation MFD, Tablet Tap-to-Snap & `v1.0.0-carbon` (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`phase20_quests_cockpit_mfd_touch_parity.test.jsx` 5/5, `CockpitSceneBuilder.js` untouched at 1080/1100 lines)*
- [x] **32-Quest Starship Log (`quests.js`, `progressionStore.js`, `inventory.js`, `Goals.jsx`):** Expanded quests across all 6 Decks + Astrogation + Engineering with real Universal Ledger feedstock rewards, OLED Zen styling, `10-Step Voyage` default view, and 1-click `Open Deck →` buttons.
- [x] **3D Cockpit Astrogation MFD & Touch Parity (`cockpitCanvasHud.js`, `UniverseSimulationView.jsx`, `StarshipDeckMapModal.jsx`, `AnatomyWorkbench.jsx`, `package.json`):** Rendered live `SEC-XX • XX.X KLY` telemetry on the 3D Cockpit center MFD, added 1-tap `TAP / DRAG` organ snapping for tablets/touchscreens, and bumped `package.json` to `origin-lab@1.0.0-carbon`.

## 🟢 Phase 21: Diegetic Procedural Audio Sonification (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`phase21_procedural_audio_sonification.test.jsx` 3/3, `0` KB audio asset bloat)*
- [x] **Shared WebAudio Physical Telemetry (`cosmicAudioBus.js`, `useDecay.js`, `ParticleCanvas.jsx`, `chemistry-lab/hooks/useSimulation.js`, `AnatomyWorkbench.jsx`, `GalaxyAstrogationModal.jsx`, `UniverseSimulationView.jsx`):** Added Geiger clicks on radioactive decay, rate-limited Arrhenius thermal bubbling, opt-in ECG `lub-dub` cardiac pulse audio in Physiology mode, and dual-oscillator hyperspace doppler warp sweeps.

## 🟢 Phase 22: Gray-Scott Turing Reaction-Diffusion Morphogenesis & Standalone Module SDK Verifier (2026-12-16, `carbon` mainline)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, `verify-module-sdk.mjs` 4/4 modules, 62/62 Vitest suites / 315 tests, entry chunk 187.54 kB < 220 kB, WebGL smoke PASSED)*
- [x] **Gray-Scott Turing Morphogenesis PDE (`turingMorphogenesisCompute.ts`, `CambrianMorphogenesisLab.jsx`):** Added `64×64` reaction-diffusion morphogen solver + WGSL `@compute @workgroup_size(8, 8)` shader (`Spots`, `Stripes`, `Labyrinth`, `Somites`) driving live `DataTexture` `MeshStandardMaterial` organism skins with full scene GPU disposal.
- [x] **Standalone Module SDK Contract Verifier (`scripts/verify-module-sdk.mjs`, `package.json`, `.github/workflows/ci.yml`):** Automated CLI verifier (`npm run verify:modules`) auditing manifest metadata, `<id>.*` artifact isolation, forbidden core-store/R3F/`eval` imports, and `< 5 MB` asset budgets in CI.

## 🟢 OriginCraft Engine (v2 → v3): ClockworkBio 3D Molecular Animation & Game-Wide Visual/Icon Unification (2026-12-26, `carbon` → `origincraft-v3`)
*Status: Completed & Verified ✅ (`tsc --noEmit` 0 errors, `0` CC-BY-NC binary nodes, `125/125` Lavoisier stoichiometry `Δ = 0`, `4/4` SDK modules, `67/67` Vitest suites / `340/340` tests, entry chunk `62.76 kB < 220 kB`, `17` multi-viewport WebGL sweeps `0` errors)*
- [x] **OriginCraft Engine v2 & Biology Stops 1–4 (`src/core/OriginCraftEngine.ts`, `KinematicBioViewport.jsx`, `carbon` through `9ad3051`):** Promoted ClockworkBio packed-sphere AO/SSS/Fresnel shader engine with zero-cost micro-relief, cutaway clipping, `21` Stop 1–4 machines (led by `F₀F₁ ATP Synthase` `6,596/12` & `DNA Replication Fork` `5,572/8`), full-width `col-span-12` viewports (deleted `ChamberTelemetryScreen`), speed-only toggle (`⏸ / 0.25× / 1× / 2×`), floating subunit hover cards, and announced `1. Protein → 5. Organs` pipeline.
- [x] **Phase 3 — Deck 03 Chemistry & 306-Item Universal Codex (`OriginChemistryEngine.ts`, `OriginSpecimenMachines.ts`, `MoleculeViewer3D.jsx`, `Spectroscope3D.jsx`, `OriginIconRecipes.ts`, `OriginCraftIcon.jsx`, `origincraft-v3` `acc4562`):** ClockworkBio CPK ball-and-stick & vdW molecular shading, QCD valence quark/gluon flux subatomic clusters, `Clockwork`/`Goodsell` toggles, `interactive: false` bond linkers + exact per-atom hit spheres for `count <= 14` (`water` `O`/`H`, Heme B `+Z Oxygen` / `-Z Iron`), and `30` chemistry + `13` subatomic icon recipes.
- [x] **Phase 4 — Deck 02 Particle & Deck 06 Planetary (`ParticleIcon.jsx`, `PlanetarySubViews.jsx`, `origincraft-v3` `acc4562`):** Unified handcrafted subatomic SVGs, `MoleculeStructure`, all **306** Universal Codex cards (via `ParticleIcon`), and all **11** `INITIAL_CLADOGRAM` milestone cards with instant-fallback, idle-rendered `<OriginCraftIcon>` upgrades.
- [x] **Biology Stop 5 Hover Polish & Bonus Hero Nanomachines (`bonusHeroMachines.ts`, `anatomyHoverPicker.js`, `OrganIncubatorChamber.jsx`, `BoneOssificationStudio.jsx`, `origincraft-v3` `acc4562`):** Added Stop 1 bonus switcher for `Kinesin-1 on Microtubule` (`4,444/6`) and `CRISPR-Cas9 Gene Editor` (`4,873/6`) (with `prevMolIdRef` mount-effect race fix), luminous radial ClockworkBio backdrops, and floating clinical `Anatomical Hover Card` raycasting.

## 🔵 Phase 23 (Final Release Polish — Deferred Until Core Systems Locked)
- [ ] **AI Cinematic Videos, Intro Flow & Interactive Onboarding:** Drop-in lazy `<video>` briefing hooks (`StartPage` intro cinematic, Big Bang ignition, Exoplanet Landing / Awakening) + final Tutorial/Micro-Coach polish.

---

> **Archived Documentation:** Historical pre-cockpit sprint plans, proposals, and early vision drafts have been moved to [`docs/archive/README.md`](./archive/README.md).
