# Phase 15 Execution Plan — Unified Cross-Lab Codex, Tier-Accurate 3D Spectroscope & Lineage Map, Always-Visible Game Settings & Atmospheric Start Page

- **Branch:** `carbon` (permanent mainline — never merge back into `argon`)
- **Status:** Completed & Verified ✅ (`2026-12-15` — `tsc --noEmit` `0` errors, `0` CC-BY-NC binary nodes, `124/124` Lavoisier stoichiometry `Δ = 0`, `55/55` Vitest suites / `283/283` tests, Vite entry chunk `187.05 kB < 220 kB`, Headless Chromium WebGL smoke `PASSED` with `0 px` overflow & `0` errors)
- **Scope:** 4 engineering waves delivering unified cross-lab progression, a clean 3-tab Universal Codex with physically accurate 3D spectroscopy and bidirectional lineage, an always-visible Game Settings modal, and a zero-VRAM atmospheric Start Page.

---

## Wave 1: Unified Cross-Lab Discovery Pipeline, Complete Codex Catalog & In-Lab Codex Buttons

1. **Complete `CODEX_PARTICLES_BY_CATEGORY` (`src/constants/particles.js`):**
   - Zero duplicate keys across all categories; 100% of real species defined in `PARTICLE_INFO` included:
     - `Fundamental`: add `anti-bottom-quark` (Antimatter), `muon-neutrino` & `tau-neutrino` (Leptons).
     - `Atomic`: add all remaining 45 periodic table elements (`cerium`..`tennessine`) so all 118 elements appear in the Unified Codex.
     - `Molecular`: add 4 structured subcategories (`Bases & Hydroxides`, `Salts & Precipitates`, `Metal Oxides & Ceramics`, `Semiconductors & Refined Metals`) covering all 31 Phase 13/14 compounds.
2. **Physics Lab Unlock Propagation (`src/particle-lab/hooks/useDecay.js`, `src/particle-lab/components/ParticleCanvas.jsx`, `src/particle-lab/components/LabSidebar.jsx`):**
   - Sync radioactive decay products via `syncSynthesisUtil` so isotopes and elements produced by decay immediately unlock in `useInventory` (`discoveredItems` + stock).
   - Add an `Atoms` category tab (`🌐`) to `LabSidebar.jsx` populated from `useDiscoveredMatter().discoveredAtoms`, preserving `aria-label="Particle Palette"` and responsive width classes (`w-64 lg:w-72 xl:w-80`).
3. **Chemistry Lab Automatic Availability (`src/chemistry-lab/components/ChemistrySidebar.jsx`, `src/chemistry-lab/store.js`, `src/chemistry-lab/components/Vessel.jsx`):**
   - Fix `ResourceExchange` `allowedCategories` to `['Atomic', 'Molecular', 'Biological']`.
   - Auto-populate `mergedReagents` from `useInventory.discoveredItems` for any chemical/element (enforcing finite stock only in `strict` mode; immediately ready to pour in `standard`/`blueprint`/`sandbox`).
   - Allow `addToVessel` for globally discovered species in non-`strict` modes and accept `text/plain` JSON drops from the Unified Codex directly onto open Vessels.
4. **Biology Lab Automatic Availability (`src/biology-lab/components/assembly/ProteinSynthesisStudio.jsx`, `src/biology-lab/store.js`):**
   - Upgrade `getInventoryStockForSub` (and its internal component callers) to honor `discoveredItems` in non-`strict` modes.
   - Mark completed organelles (`membrane`, `nucleus`, `mitochondrion`, `ribosome`) discovered in `useInventory` inside `snapOrganellePart`.
5. **Direct `📖 Codex` Triggers & Global Hotkey:**
   - Ensure direct `aria-label="Open Universal Codex"` triggers in Physics (`ParticleCanvasOverlay.jsx`), Chemistry (`ChemistryApp.jsx`), Biology (`BioModeSelector.jsx`), and Cosmos (`UniverseSimulationView.jsx`), plus a global `'c'` hotkey in `App.jsx`.

---

## Wave 2: Clean 3-Tab `LabNotebook`, Tier-Accurate `Spectroscope3D` & Bidirectional `LineageMap`

1. **Clean 3-Tab `LabNotebook.jsx`:**
   - Remove `Settings`, `System`, and `Goals` tabs — retain only `📖 Encyclopedia` (`Codex`), `🔬 3D Spectroscope` (`Spectroscope`), and `🌳 Lineage Map` (`Lineage`).
   - Unified OLED Zen shell (`UNIVERSAL CODEX`), live `X / Y Unlocked` counter, non-empty default specimen fallback, quick specimen switcher `<select aria-label="Select Codex Specimen">`, and contextual `⚡ Send to Active Lab` button.
2. **Upgraded `Codex.jsx` (Preserving `codex.test.jsx` Mock Contract):**
   - Keep strictly 1 `useInventory` and 1 `useStore` hook call; add formula/symbol badges, cross-lab usability dots (`⚛️`/`⚗️`/`🧫`), `Unlocked Only` filter toggle (default `false`), dual drag payloads (`text/plain` + `chemicalId`), and 1-click `🔬 3D` shortcut.
3. **3-Tier Physical `Spectroscope3D.jsx`:**
   - Uses fast `THREE.MeshStandardMaterial` (zero `MeshPhysicalMaterial` stalls) with complete GPU disposal on unmount.
   - **Tier 1 (Subatomic — Elementary, Hadrons & Radiation):** Valence quark/nucleon spheres + QCD confinement shell + gluon flux tubes for hadrons; quantum spinor core + orthogonal gauge rings for elementary particles; **Standard Model Quantum Numbers** panel (no fake `380–750 nm` optical spectrum).
   - **Tier 2 (Atoms & Isotopes):** Packed 3D proton/neutron nucleus + concentric Bohr/Aufbau electron shells (`Orbiting Shells` | `Quantum Cloud` toggle) + authentic **NIST ASD Optical Spectrum (`380–750 nm`)** (`Emission` | `Absorption` toggle) and `Z`, `N`, `A`, `electronConfig`.
   - **Tier 3 (Molecules, Compounds, Alloys, Semiconductors & Organelles):** Procedural 3D organelle models for organelles; PubChem MMFF94s conformers or deterministic CPK VSEPR/lattice 3D geometry (`Ball & Stick` | `Space-Filling (vdW)` toggle) + chemical formula, molar mass (`g/mol`), constituent atom pills, and **NIST FTIR (`4000–500 cm⁻¹`)** / elemental signature.
4. **Complete & Bidirectional `lineageTree.js` + `LineageView`:**
   - Add missing elementary leptons/antiquarks, explicit organelle/radiation fallbacks (`chloroplast`, `flagellum`, `vacuole`, `crispr-array`, `gamma-ray`), `SPECIES_ATOM_VECTORS` fallback for compounds, and guarded `ELEMENTAL_ATOM_SET` fallback via `buildQuantumAtomDescriptor` for all 118 elements.
   - Export `getDownstreamPathways(type, limit)` across recipes and `REACTIONS` and render clickable **`🚀 Used To Forge →`** downstream synthesis cards alongside smart depth-capped lineage trees and exact Up Quark / Down Quark / Electron / Net Charge totals.

---

## Wave 3: Always-Visible `⚙️` Settings Icon, `GameSettingsModal.jsx` & Atmospheric `StartPage.jsx`

1. **Audio Volume, Store & State Triad (`cosmicAudioBus.js`, `store.js`, `timeCapsule.js`):**
   - Add `masterVolume` (`0..1`) scaling to `CosmicAudioBus`.
   - Add `isSettingsModalOpen` to `useStore`, default `introComplete: false` (while `setCurrentView` sets `introComplete: true` and `executeReset` resets `introComplete: false`), sync `masterVolume` & `reducedMotion` DOM class, and persist `globalSettings` + `autoHarvestEnabled` in `timeCapsule.js` (`2.0.0-argon`).
2. **`GameSettingsModal.jsx` & Always-Visible `⚙️` (`aria-label="Game Settings"`):**
   - Lazy-loaded modal with 4 sections: Simulation & Economy Rules (`simulationMode`, `ledgerMode`, `autoHarvestEnabled`), 3D Graphics & Lab Ergonomics (`graphicsQuality` + Anatomy `meshLodRatio`, 3D Chemistry Glassware toggle, `uiScale`, `reducedMotion`), Acoustic Synthesizer (Mute, Master Volume, Test Chime), and Time Capsule & System (Export/Import Save, Return to Start Page, Credits, 2-step Factory Reset).
   - Always-visible `⚙️` icon placed in `CosmicCommandBar.jsx`, `UniverseSimulationView.jsx` (visible even in Pure Space), and `StartPage.jsx`.
3. **Atmospheric Zero-WebGL `StartPage.jsx` (`App.jsx`):**
   - Lazy-loaded OLED Zen obsidian (`#03060c`) start screen with animated SVG Quantum-to-Cosmos Astrolabe (`u·u·d` quark triad + orbital rings + NIST bar), 6-Stage Scientific Arc cards (`Cosmos` → `Planetary`), Campaign vs. Science Sandbox mode cards, `🚀 Start Simulation` (`aria-label="Start Simulation"`), conditional `▶ Resume Voyage`, and top-right utility bar (`📂 Load Save`, `⚖️ Credits`, `⚙️ Game Settings`).

---

## Wave 4: Verification, CI Gates & Documentation Sync

1. Update `scripts/webgl-smoke.mjs` to validate `StartPage` overflow & `Start Simulation` transition, Codex & Settings modal sweeps, multi-viewport 6-lab sweeps, 3 cosmic epoch frame budgets, Deck 7 modules, and `canvases <= 2`.
2. Add `src/test/phase15_unified_codex_settings_startpage.test.jsx` covering all 6 Phase 15 contracts (`55/55` suites).
3. Pass all Outside-Judge CI gates (`tsc --noEmit`, `check-glb-licenses.mjs`, `check-stoichiometry.mjs`, Vitest, Vite build, `check-bundle-budget.mjs` `< 220 kB`, line-count ceilings, `webgl-smoke.mjs`).
4. Sync `CHANGELOG.md`, `docs/ROADMAP.md`, `docs/PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md`, and `start.md` §5, commit on `carbon`, and push `origin/carbon`.
