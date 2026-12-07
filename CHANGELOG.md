# Origin Lab — Master Engineering Chronicle & Changelog

> **Purpose & Continuity Architecture:**
> This file is Origin Lab's **permanent, append-only historical ledger** of all engineering eras, phases, scientific milestones, open-science asset integrations, architectural pivots, and verified commit provenance—reconstructed directly from Git history (`2025-09-11` → present, `200+` commits across 7 branch lineages).
>
> - For fast AI/developer boot and *current* rolling state, see [`start.md`](./start.md) §5.
> - Every coding session that lands a phase, wave, or feature prepends a concise entry here per [`start.md`](./start.md) §4.

---

## Executive 15-Month R&D Timeline (`2025-09-11` → `2026-12-07`)

| Era | Dates | Branch Lineage | Commit Span | Headline Architectural & Scientific Breakthroughs |
| :--- | :--- | :--- | :--- | :--- |
| **Era 5 — Starship Ark, Open-Science 3D & Flagship Chemistry** | `2026-11-12` – `2026-12-07` | `argon` | `6264e55`..`0a7d686` | 5-Stop Organogenesis, Panoramic 3D Starship Cockpit, `-61%` bundle cut & R3F pruning, AlphaFold/PubChem/NIST/NASA/HuBMAP clinical 3D organs, Arrhenius kinetics, 4-Bit CMOS ALU & Guidance CPU, WebGPU WGSL compute, Worker Sandbox & Flagship 3D Chemistry Lab |
| **Era 4 — 6-Epoch Cosmos & 206-Bone Anatomy** | `2026-08-13` – `2026-11-12` | `genesis-evolution` | `bbaaac6`..`150fe3e` | Raw WebGL 6-Epoch Universe V2 (`GalaxyWorker.ts`), LUMC 206-bone clinical CT Anatomy Lab, Planetary Evolution cladogram, Genetic Code Studio & Cosmic Demiurge architecture |
| **Era 3 — Cosmic Timeline & 3D Spectroscope** | `2026-02-02` – `2026-04-08` | `biggerPicture` | `28dcc87`..`faf9481` | Hierarchical matter registry, bidirectional Resource Bridge, 3D Molecular Spectroscope & lineage explorer |
| **Era 2 — Multilab Expansion & Universal Ledger** | `2025-11-21` – `2026-01-31` | `v3.0` → `newera` | `53b0482`..`8f184ae` | Zustand multi-store architecture, functional Chemistry Lab glassware/reactions, Biology Lab cells/metabolism/mitosis, graph-validated DNA/polypeptides & early Universe/Earth views |
| **Era 1 — Genesis & Subatomic Sandbox** | `2025-09-11` – `2025-10-31` | `main` → `second` | `649fc01`..`fd0040b` | Initial Particle Lab, first Periodic Table, inorganic molecules, single/double covalent bonds, QCD quark composition & first amino acids/DNA |

---

## Detailed Reverse-Chronological Milestone Ledger

### Phase 12 — Flagship Chemistry Lab Overhaul: Titration, Clausius-Clapeyron, 3D PBR Glassware & NIST FTIR (`2026-12-07`, `argon`)
*Verified Baseline: `52/52` Vitest suites (`268/268` tests), Vite build `5.79s`, entry chunk `187.23 kB < 220 kB` (`ChemistryApp` lazy chunk `132.13 kB`), `VesselVisuals.jsx` decompressed `704 → 57` lines (`< 100`), `15` view sweeps + `3` cosmic epochs (`0` overflow, `0` uncaught/shader errors).*
- **Wave 4 (Regression Suite & Docs Sync):** Added `src/test/phase12_chemistry_3d_titration_ftir.test.jsx` covering Henderson-Hasselbalch buffered pH & titration curves, Phenolphthalein/Bromothymol Blue indicator colorimetry, Clausius-Clapeyron vacuum/hyperbaric boiling points, NIST SRD 69 FTIR Lorentzian dips, and `ReactionSpectraPanel` oscilloscope rendering; synced `CHANGELOG.md`, `docs/ROADMAP.md`, and `start.md` §5.
- **`0a7d686` — Wave 3 (Live $E_a/\Delta G$ Reaction Oscilloscope, NIST FTIR & Auto-Synced 3D Dock):** Built `src/chemistry-lab/data/nistIrSpectra.js` (NIST Chemistry WebBook SRD 69 FTIR absorption bands `4000–500 cm⁻¹` + Beer-Lambert Lorentzian `evaluateFtirTransmittance`) and `ReactionSpectraPanel.jsx` (`⚡ Ea / ΔG` uncatalyzed vs `-35%` catalyzed reaction-coordinate curve with live $k(T)$/$\Delta G$/$K_{\text{eq}}$, `🌈 NIST FTIR` `%T` spectrum, `📈 Titration` S-curve); upgraded `MoleculeViewer3D.jsx` to auto-track the selected vessel's dominant compound and docked both into `ChemistryApp.jsx` alongside NIST SRD 69 attribution in `CREDITS.md` & `CreditsModal.jsx`.
- **`1efcb30` — Wave 2 (3D PBR Borosilicate Glassware & Monolith Split):** Created `src/chemistry-lab/components/Vessel3DCanvas.jsx` (raw Three.js `LatheGeometry` borosilicate/titanium/ceramic glassware for Beaker, Flask/Distillation/Column, Miller-Urey Spark Chamber with 3D jagged lightning arc, Electrochemical Cell with graphite/copper electrodes, Reactor/Crucible, `InstancedMesh` bubbles, immiscible layers, precipitate bed & glowing heater coil, mounted on the selected vessel to cap WebGL contexts `<= 2`); extracted 2D vector glassware into `visuals/svgGlasswareShapes.jsx`, decompressing `VesselVisuals.jsx` from `704 → 57` lines, and added live `VAC / atm` pressure readout to `VesselMonitor.jsx`.
- **`6721b3b` — Wave 1 (Physical Chemistry Engine & Ergonomics):** Created `src/chemistry-lab/logic/titrationEngine.js` (Henderson-Hasselbalch + charge-balance buffered pH solver, Universal/Phenolphthalein/Bromothymol Blue colorimetric indicators, titration S-curve generator), added Clausius-Clapeyron `computeEffectiveBoilingPoint` in `phaseChanges.js` (`100°C @ 1 atm`, `< 70°C @ 0.2 atm`, `> 140°C @ 5 atm`) wired into `chemistry.js` & `physics.js` with `0.1 atm` vacuum dial control on distillation/column glassware, and shipped zero-modal Quick-Dose (`1 mol / 5 mol / Stoich`), 1-click `+ Pour` sidebar dosing, and dockable `💧 Titration Burette` (`0.1 / 0.5 / 1.0 mol` drips).

---

### Phase 11 — Clinical 3D HuBMAP Suite, Starship Flight CPU, WebGPU Compute & SDK Phase 2 (`2026-12-07`, `argon`)
*Verified Baseline: `51/51` Vitest suites (`264/264` tests), Vite build `6.09s`, entry chunk `186.65 kB < 220 kB`, `15` view sweeps + `3` cosmic epoch frame-budget sweeps (`0` overflow, `0` uncaught/shader errors).*
- **`d93c8d8` — Wave 5 (Regression Suite, CPU 3D Fix & Docs Sync):** Added `src/test/phase11_organs_cpu_webgpu_sandbox.test.jsx`, fixed Three.js read-only `DirectionalLight.position` assignment in `CpuWaferBus3D.tsx` caught by `webgl-smoke.mjs`, synced `docs/ROADMAP.md`, `docs/COMMUNITY_HUB_ARCHITECTURE.md`, and `start.md` §5, and pushed `argon` to `origin/argon`.
- **`5a96051` — Wave 4 (SDK Phase 2 Isolated Web Worker Sandbox):** Built `src/core/bridge/workerSandbox.ts` (`64 KB` payload cap, `60 msg/s` rate limit, `3 s` watchdog `terminate()` circuit-breaker, XSS-free JSON schema sanitizer, capability-checked bridge RPC), `SandboxedModuleView.jsx`, `CommunityModuleHost.jsx` (`🔒 WORKER SANDBOX` badge), and reference Worker module `src/modules/orbital-mechanics-worker/` (Keplerian Vis-Viva & Hohmann $\Delta v$ solver).
- **`453e933` — Wave 3 (Progressive WebGPU Compute & Frame-Budget CI Gate):** Created zero-dependency WGSL `@compute @workgroup_size(64)` particle advection engine (`src/universe-simulation/compute/WebGPUParticleCompute.ts`) for `BigBangStage.ts` and `PlasmaStage.ts` with automatic WebGL2 GLSL fallback, and upgraded `scripts/webgl-smoke.mjs` with `BIG_BANG`/`PLASMA`/`STELLAR_DAWN` epoch + Deck 7 module sweeps and dual-tier hardware (`< 18.2 ms`) vs. SwiftShader (`< 750 ms`) frame-budget enforcement.
- **`d6d31d6` — Wave 2 (Deck 7 Programmable Starship Guidance CPU):** Shipped `src/modules/starship-cpu-lab/` chaining `cmos-alu-lab.starship_alu_4bit` → `starship-cpu-lab.guidance_cpu_ic` with 6T-SRAM `R0..R3` registers, 8-opcode micro-assembler, 3 orbital guidance ROMs, and raw Three.js 3D silicon bus die (`CpuWaferBus3D.tsx`).
- **`86c28db` — Wave 1 (Complete NIH HuBMAP Clinical 3D Organ Suite, `CC-BY 4.0`):** Downloaded and Draco-compressed (`26.6 MB → 4.57 MB`, `-83%`, 436 intact meshes) NIH HuBMAP HRA clinical 3D Heart (`v1.3`), Lungs (`v1.2`), Liver (`v1.2`), Allen Human Brain (`v1.4`), and Kidneys (`v1.2`); added `hubmapOrganSuiteLoader.js` (with MIT procedural fallbacks), Brain Chamber in Biology Stop 5, and `HuBMAP Organ Dissection Focus` in Anatomy Lab; updated `CREDITS.md` & `CreditsModal.jsx`.

---

### Phase 10 — Stabilization, Arrhenius Kinetics, Open-Science 3D Assets & Bridge SDK v1.1 (`2026-12-06` – `2026-12-07`, `argon`)
*Verified Baseline: `50/50` Vitest suites (`260/260` tests), entry chunk `186.50 kB < 220 kB`, `12/12` WebGL sweeps green.*
- **`a47bf35` — Wave 5 (Bridge SDK v1.1 & Flagship CMOS ALU):** Added `ledger.getPolicy()`, atomic `ledger.consumeBatch()`, auto-disposed `ledger.subscribe()`, and `blueprint` prerequisite checks; shipped flagship 7th module `src/modules/cmos-alu-lab/` (raw Three.js 3D MOSFET die + zero-contention PMOS/NMOS gate bench + 80T 4-bit Ripple-Carry Starship ALU); added `phase10_stabilization_arrhenius_cmos.test.jsx` and synced `docs/` + `.github/workflows/ci.yml`.
- **`f79dad9` — Wave 4 (Open-Science 3D Assets & Planetary Shaders):** Integrated NIH HuBMAP HRA v1.2 3D Kidneys & Renal Vasculature (`CC-BY 4.0`), NASA OSIRIS-REx Asteroid `101955 Bennu` (`Public Domain`), 18 NIH/NLM PubChem 3D MMFF94s conformers (`pubchemConformers.js`, `CC0`, including 24-atom chair `α-D-Glucose` & 37-atom `AMP`), authentic NIST ASD `380–750 nm` optical spectra (`nistSpectralLines.js`), and Rayleigh/Mie/Aurora/Night-Lights planetary shaders in `EarthShaders.ts`.
- **`59bb3c8` — Wave 3 (Arrhenius Chemistry & Studio Polish):** Implemented exponential Arrhenius $k(T)$, `-35%` catalytic barrier reduction, and Gibbs $\Delta G = \Delta H - T\Delta S$ / $K_{\text{eq}}$ reversible equilibria (`Haber`, `Carbonic Acid`, `Ammonium Hydroxide`), wired interactive Fume Hood toggle, pressure control, fractional distillation cutoff, real `THREE.Plane` Haversian bone cross-section clipping, and pruned orphaned `biology-lab/utils/renderer.js`.
- **`5a534ef` — Wave 2 (Cosmic, Nuclear, Physiological & Planetary Accuracy):** Removed fictional 2nd moon & fixed `EarthStage.ts` GPU disposal, balanced `²⁸Si + ⁴He → ³¹P + ¹H` + Campaign astrophysical gates in `AlphaColliderPanel.jsx`, matched `'alveolar_hypoxia'` Hill `52 mmHg` drop & Collagen I skeletal load, and initialized anoxic Archean air (`O₂: 0.15%, CO₂: 2.5%`) + Snowball volcanic `CO₂` thaw + `1x/10x/25x` warp controls.
- **`486ff38` — Wave 1 (P0 Stabilization & State Triad):** Decompressed `AnatomyCanvas.jsx` (`599 → 496` lines via `anatomyVisualSync.js`), aligned standing `1.75 m` `ANATOMICAL_DROP_ZONES` across all 23 `ALL_206_BONES` subgroups, fixed `DarwinianPetriDish` 100 ms colony wipeout race (`colonyNonce`), completed `useAnatomyStore`/`timeCapsule.js`/`storeReset.js`/`progressionStore.js`/`inventory.js` persistence, and closed Campaign/Sandbox economy leaks.
- **`c028183` — Wave 0 (Evergreen Session Protocol):** Created `start.md` (`§1–§4` permanent boot/wrap-up protocol + `§5` rolling state) and added the `start` trigger hook in `gemini.md`.

---

### Phases 7.5 – 9 — Modular Hub, R3F Pruning, P0 Scientific Audit, Unified Economy & Responsive Ergonomics (`2026-12-03` – `2026-12-04`, `argon`)
- **`0888fcf` — Phase 9 (Responsive Ergonomics):** Eliminated horizontal overflow across `1280×720` laptop & `1024×768` tablet viewports, added collapsible Anatomy workbench, and expanded `webgl-smoke.mjs` to multi-viewport checks.
- **`d4a1b32` — Phase 8 (Unified Economy, Darwinian Petri Dish, Hill O₂ & Branching Niches):** Unified `ledgerMode` (`standard` / `strict` / `blueprint`), mounted live 2D `DarwinianPetriDish.jsx` in Biology Stop 3, added nonlinear Hill $O_2$ ($n = 2.7$) & Frank-Starling physiology, and implemented branching Sauropsida/Synapsida planetary niches & Snowball hysteresis.
- **`0cb0805` — P0 Scientific Accuracy & 118-Element Periodic Table Overhaul:** Backfilled exact IUPAC symbols & luminous Bohr/Aufbau SVG icons for all 118 elements (`Z = 1..118`), fixed `⁵⁶Ni → ⁵⁶Fe`, `⁶³Cu` s-process, lepton-flavor conservation, LHC Higgs branching, Period 7 `Th`/`Lr` anomalies, atom-balanced chemistry stoichiometry, and aligned EMBL-EBI AlphaFold DB v6 `HBB` (`AF-P68871-F1`) & `SCN9A` (`AF-Q15858-F1`); authored `docs/SCIENTIFIC_AND_PROJECT_AUDIT.md`.
- **`99f1488`, `282a0c2`, `5f9b025` — Phases 7.7 & 7.8 (Bundle Cut, R3F Pruning & CI Gates):** Cut entry JS chunk `-61.1%` (`474.3 kB → 180.7 kB`), added `debouncedStorage.js` across 7 stores, shared Draco `glbAssetCache.js`, eliminated `AudioContext` leaks, pruned 63 unused `@react-three/*` & `postprocessing` packages, split 3D monoliths (`CockpitSceneBuilder.js`, `organelle3DFactory.js`, `chamberVisualEffects.js`), and introduced `scripts/check-bundle-budget.mjs` + `scripts/webgl-smoke.mjs`.
- **`5cbe086` — Phase 7.6 (Sprints A–C UI Cleanup & 6-Lab Deepening):** Consolidated Starship Log (`Goals.jsx`), unified `cosmicAudioBus`, added 118-element 3D quantum orbitals (`QuantumAtom3D.jsx`), Alpha-Ladder Collider, Semiconductor Chemistry (`n/p-doped-silicon`, `refined-copper`), codon point-mutation biophysics, and MIT procedural kidneys (`0` runtime `CC-BY-NC` meshes).
- **`b8d3a33` — Phase 7.5 (Open-Core Community Hub SDK v1.0 & IP Hygiene):** Built `src/core/bridge/` (`createModuleBridge`, `moduleRegistry`, `moduleSaveStore`), `CommunityModuleHost.jsx`, Payload Expansion Bay, `src/modules/_template/` (*Silicon Logic Bench*), `CREDITS.md`, `CreditsModal.jsx`, and `.github/workflows/ci.yml`.

---

### Phases 5.5 – 7 — Panoramic 3D Starship Cockpit, Demiurge Multiscale Loop & 5-Stop Organogenesis (`2026-11-12` – `2026-11-19`, `argon`)
- **`7bc0397` — Phase 7 (Panoramic 3D Starship Cockpit & Epochs 0–3 Overhaul):** Built depth-cleared smoked-glass 3D Captain's Bridge (`CockpitSceneBuilder.js`, 85%+ canopy visibility, 10 physical raycasted 3D buttons), fixed Big Bang GPU freeze (`250k → 36k` clamped particles + blackbody core + Fresnel metric waves), and overhauled Plasma (32k MHD + 12 RGB Hadron triads), Stellar Dawn (3k JWST diffraction stars + Herbig-Haro jets), and Galaxy (SMBH Doppler disk + Quasar jets).
- **`a000a72` — Phase 6 (Cosmic Demiurge Multiscale Engine):** Unified Campaign (`A → Human Birth`) ↔ Science Sandbox via zero-circular-import `modeSyncRegistry.js`, `CosmicCommandBar` continuous simulation clock, astrophysical element epoch gating, Ramachandran $(\phi,\psi)$ purity → systemic homeostasis, `StarshipDeckMapModal`, `HumanBirthAwakeningModal`, and `InstancedMesh` B-DNA (5 draw calls, `-94%`).
- **`d8b2647`..`4954420` — Phase 5.5 (5-Stop Organogenesis, AlphaFold DB, Cryo-EM GLBs & HD Z-Anatomy):** Built 5-stop modular Biology assembly (`ProteinSynthesisStudio` with AlphaFold DB `a22c502`, RCSB PDB cryo-EM organelle GLBs `c2c5fcd`, `BoneOssificationStudio` `6475e12`, `OrganIncubatorChamber` `483c139`, 3D stratified Skin `fd7aa0d`), GLSL Cryo-EM/Goodsell `molecularImpostorEngine` (`89a0870`), and HD Z-Anatomy/Draco progressive `<0.5s` streaming + 2,200-structure X-Ray/Peel inspector (`4835b10`, `7d7a8e2`).
- **`6264e55`, `9cee231`, `a294f89` — Argon Branch Genesis:** Swiss-OLED UI overhaul, standalone Universe engine import, Time Capsule `.origin.json` save/load, 3D Cambrian Morphogenesis Lab, and multi-gravity biomechanics.

---

### Era 4 — Phases 2, 4 & 5: 6-Epoch Universe V2, Planetary Evolution & 206-Bone Anatomy (`2026-08-13` – `2026-11-12`, `genesis-evolution`)
- **`150fe3e`, `c86fc42`, `981895d` — Phase 5 (206-Bone Clinical Anatomy Lab & Universe V2 Merge):** Integrated LUMC clinical CT skeleton (`lumc_skeleton.glb`), 206/206 bone matching, procedural micro-ossicles, 4 anatomical layers, kinematic posture deformation, and merged 6-Epoch raw WebGL Universe Simulation V2 (`GalaxyWorker.ts`) with Cosmic Demiurge documentation (`643f8a8`).
- **`0552e12`, `bbaaac6`, `ab3bf5a`, `9010312` — Phases 3 & 4 (Planetary Evolution, Cladogram & Genetic Studio):** Built Planetary View HUD (Hadean → Anthropocene catastrophes & 11-stage taxonomic cladogram), interactive Genetic Code & 3D Protein Folding Studio, recursive Subatomic Lineage Tree, and modernized collapsible Navigation & Codex UI (`968e6a3`).

---

### Era 3 — Cosmic Timeline, Resource Bridge & 3D Spectroscope (`2026-02-02` – `2026-04-08`, `biggerPicture`)
- **`faf9481`, `3aab6c6` — 3D Molecular Spectroscope Overhaul:** Introduced 3D Spectroscope with Clockwork aesthetic, smart 3D loader, and comprehensive subatomic-to-molecular lineage data.
- **`103dbec` — Hierarchical Matter Registry & Resource Bridge:** Unified matter definitions and bidirectional production/consumption feedback across Physics, Chemistry, and Biology labs.
- **`28dcc87`..`70806f3` — Universe Reboot & Expanded Element Catalog:** Rebuilt Universe simulation from scratch (`28dcc87`) and expanded Particle Lab elements and mechanics.

---

### Era 2 — Multilab Expansion: Zustand, Chemistry Lab & Biology Lab (`2025-11-21` – `2026-01-31`, `v3.0` → `newera`)
- **`8f184ae`, `2d648db`, `d53ecf2`, `6030c7b` — Complete 20 Amino Acids, Organelles & Earth View:** Added all 20 proteinogenic amino acids, insulin/heme pockets, organelle icons, automated UI tests (`afebe83`), and initial Earth View.
- **`946dde1`, `9fcaf2f`, `68787e8` — First Universe Prototype & `gemini.md`:** Added initial Universe / Star Formation mechanics, milestone progression, and AI coding rules (`gemini.md`).
- **`d7dc6f0`, `9c6275f`, `027e71b`, `da47ef7`, `bb371ca` — Biology Lab & Graph-Validated Biochemistry:** Created `src/biology-lab/`, added graph-structured polypeptide bond validation, realistic ribose/sugars/dAMP/DNA, mitochondria/lipids, and triple covalent bonds.
- **`72e1600`, `b922753`, `3e5f054`, `3daf41c` — Zustand Migration & Functional Chemistry Lab (`v3.0`):** Migrated state management to Zustand (`72e1600`) and built the functional Chemistry Lab with dynamic flasks, temperature controls, chemical synthesis, and Game vs. Sandbox modes.

---

### Era 1 — Genesis: Subatomic & Molecular Sandbox (`2025-09-11` – `2025-10-31`, `main` → `second`)
- **`58ede29`, `90a779a`, `fd0040b` — Road to DNA & Amino Acids:** Added Sandbox mode, first DNA/RNA structures, and amino acid formation.
- **`9d899de`, `a916986` (`origin/second`) — Quantum Chromodynamics & UI Scale:** Added QCD quark composition to protons/neutrons and cleaned up menus/icon scaling.
- **`a573e21`, `c9a1ef4`, `298498e`, `f4377ed` — First Periodic Table & Covalent Bonds:** Added initial Periodic Table, inorganic molecules (water, ammonia, acids/bases), React hooks refactor, and single/double covalent bonds with glow effects.
- **`649fc01` (`2025-09-11`) — Day 1 Genesis Commit:** Initial Origin Lab / Particle Lab repository creation.
