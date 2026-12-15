# 🚀 Origin Lab — `agy` Session Boot & Continuity Protocol (`start.md`)

> **Purpose:** Read this file at the start of every `agy` terminal session. Sections **1–4** are **evergreen project law** (valid across all phases). Section **5** is the **live rolling state**, which the AI **must update at the end of every coding session**.

---

## 1. Mandatory `agy` Session Boot Sequence (Run First Every Session)

Whenever a session begins (e.g., user types `start` or references `start.md`), execute these 5 read-only checks **before** proposing or writing edits:

1. **Git, Branch & Privacy Audit:**
   - Run `git status --ignored -s`, `git branch -vv`, `git stash list`, and `git log -n 8 --oneline`.
   - **Privacy Invariant:** Confirm private local files (`chat.pdf`, `origin_lab_bielefeld_pitch_team_funding_strategy.md`, `docs/private/`) remain untracked (`!!`). Never read them into tracked files or force-add (`git add -f`) them.
2. **Previous Session & Continuity Forensics:**
   - Read **Section 5 (`Current Session State`)** below and [`docs/HANDOFF.md`](docs/HANDOFF.md).
   - Check the most recent Antigravity session directory in `~/.gemini/antigravity-cli/brain/` (artifacts & tail of `.system_generated/logs/transcript.jsonl`) to catch any interrupted tasks, runtime errors, or deferred follow-ups from the last session.
3. **Code-Over-Docs Deep Context:**
   - Read [`gemini.md`](gemini.md) for architecture/persona, then **inspect actual source files** in `src/` for any subsystem in scope. Never assume markdown docs match code—verify store wiring, persistence, and physics/chemistry/biology math directly.
4. **Baseline Health & Headroom Check:**
   - Verify tests & bundle budgets (`npm test -- --run && npm run build && node scripts/check-bundle-budget.mjs`), WebGL smoke (`node scripts/webgl-smoke.mjs` when touching UI/3D), and check line-count headroom on guarded files (`wc -l` against `src/test/architecture_and_performance.test.js`).
5. **High-Signal Readiness Brief (AuDHD-Friendly):**
   - Present a concise bulleted status: **(a)** git & build health, **(b)** unfinished work or risks carried over from last session, and **(c)** prioritized next actions—then execute once aligned.

---

## 2. Evergreen Vision & System Architecture

### Core Thesis
**The Antidote to AI Cognitive Debt:** Learners earn deep first-principles mental models by building reality from scratch across coupled physical scales—never passive multiple-choice or toy shortcuts.

### Dual Gameplay & Platform Spine
1. **The Demiurge Campaign (`A → Human Birth`) → Sovereign Science Sandbox:**
   - Architect the macro-organism in the **3D Anatomy Lab** (`compiledGenome`) → ignite the **Big Bang** (`USV Demiurge Ark` 3D Cockpit) → synthesize quarks, 118 elements, prebiotic/semiconductor molecules, AlphaFold proteins, cryo-EM organelles, cells, tissues, and 206 bones → seed **Planetary Evolution** (`LUCA` → `Homo sapiens`) → awaken `DEMIURGE-SAPIENS-001` to unlock **Science Sandbox**.
2. **Open-Core Modular Payload Hub (`src/core/bridge/` & `src/modules/`):**
   - Self-contained discipline modules mount lazily at `module:<id>` via `CommunityModuleHost.jsx` and interact with core state **exclusively** through `OriginModuleManifest` & sandboxed `ModuleBridgeProps` (`bridge.ledger`, `bridge.clock`, `bridge.mode`, `bridge.audio`, `bridge.save`) with strict `<moduleId>.*` artifact isolation.

### Multi-Store Map (10 Stores)
| Domain | Store File | Responsibility |
| :--- | :--- | :--- |
| Shell & Mode | `src/store.js` + `src/store/modeSyncRegistry.js` | Active view, modals, Campaign completion, atomic `campaign` / `science_sandbox` sync |
| Universal Ledger | `src/store/inventory.js` | Quarks, 118 elements, compounds, `<moduleId>.*` artifacts, `ledgerMode` (`standard \| strict \| blueprint`) |
| Cosmic Clock | `src/store/cosmicClockStore.js` | `cosmicAgeYears`, 6-epoch timeline, warp scale, `compiledGenome` |
| Progression | `src/store/progressionStore.js` | XP, levels, quests, and cosmic milestones |
| Specialist Labs | `src/particle-lab/store.js`, `src/chemistry-lab/store.js`, `src/biology-lab/store.js`, `src/anatomy-lab/store.js` | Per-lab simulation state, bioreactor stops, 206 bones & 5 organ systems |
| Biosphere | `src/store/planetaryStore.js` | Geological eras, ocean/atmosphere thermostat, branching cladogram & catastrophes |
| Module Saves | `src/core/bridge/moduleSaveStore.ts` | Namespaced per-module save state & schema migrations |

---

## 3. Non-Negotiable Engineering & Scientific Standards

1. **100% Raw Three.js & Leak-Free GPU/Audio Lifecycle:**
   - **Zero R3F:** Never install `@react-three/fiber`, `@react-three/drei`, or `postprocessing`.
   - Dispose all geometries, materials, textures, `Lensflare`s, and `requestAnimationFrame` loops on unmount (`MemoryUtils.ts`); share GLBs via `glbAssetCache.js`; route all audio through `cosmicAudioBus.js` (`0` rogue `AudioContext`s).
2. **The State Triad Rule (No Silent Data Loss):**
   - Every persistent state field added or modified **must** be synchronized across all four boundaries: **(a)** Zustand `persist` (`createDebouncedStorage`), **(b)** `src/utils/timeCapsule.js` (`.origin.json` export/import), **(c)** `src/utils/storeReset.js` (factory reset), and **(d)** `modeSyncRegistry.js` + `ledgerMode` (`standard | strict | blueprint`).
3. **"Professor-Proof" Scientific & IP Rigor:**
   - Conserve mass/nucleon number ($A$), charge ($Z$), lepton flavor, and atom-for-atom stoichiometry; prefer real equations (Arrhenius, Gibbs $\Delta G$, Hill $O_2$, Madelung/Aufbau, Walker weathering) over fake timers.
   - Maintain **`0` runtime `CC-BY-NC` assets**; document every external dataset/mesh in [`CREDITS.md`](CREDITS.md) and `CreditsModal.jsx`.
4. **Hard CI Gates & Monolith Ceilings (`src/test/architecture_and_performance.test.js`):**
   - Entry JS chunk `< 220 kB` (`scripts/check-bundle-budget.mjs`); `0` uncaught/shader errors & `0` horizontal overflow on `1280×720` and `1024×768` (`scripts/webgl-smoke.mjs`); `< 5 MB` per `src/modules/<id>/assets/`.
   - File line ceilings: `AnatomyCanvas.jsx < 600`, `PlanetaryView.jsx < 310`, `organelle3DFactory.js < 760`, `chamberVisualEffects.js < 380`, `CockpitSceneBuilder.js < 1100`.
   - Stable contracts: `STARSHIP_DECKS` (`6`), `CockpitRig.interactiveButtons` (`10`), `INITIAL_CLADOGRAM` (`11`), `TIME_CAPSULE_VERSION` (`'2.0.0-argon'`).

---

## 4. Mandatory End-of-Session Wrap-Up Protocol

Before closing any coding session or handing off, the AI **must**:
1. Run `npm test -- --run && npm run build && node scripts/check-bundle-budget.mjs` (plus `node scripts/webgl-smoke.mjs` if UI/WebGL changed).
2. Verify `git status --ignored -s` (clean working tree or intentional staged state; private ignored files untouched).
3. **Update Section 5 (`Current Session State`) below** to reflect the exact date/time, HEAD commit, verified metrics, work completed today, and remaining/next-session goals.
4. **Append to [`CHANGELOG.md`](./CHANGELOG.md):** Prepend a concise dated entry (commit hash, scope, key files/techniques, and verified metrics) under the top milestone section whenever a phase, wave, or feature lands—keeping Section 5 below ultra-lean (rolling state only) while `CHANGELOG.md` preserves permanent project history.

---

<!-- DYNAMIC_STATE_START: AI MUST UPDATE THIS SECTION AFTER EVERY CODING SESSION -->
## 5. 🔄 Current Session State & Active Backlog *(Mutable — Update Every Session)*

- **Last Updated:** `2026-12-15 21:30 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phase 15 (Waves 1–4)** verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `40` `.ts`/`.tsx` files
  - **Binary IP & Stoichiometry Judges:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files on disk) + `scripts/check-stoichiometry.mjs` (`124/124` Cantera-Lite reactions `Δ = 0`, `32+` Periodic Table elements activated)
  - **Vitest:** `55/55` suites, `283/283` tests passing
  - **Vite Production Build:** `5.77s`, Entry Chunk `187.05 kB < 220 kB` (`StartPage` `10.97 kB` lazy, `GameSettingsModal` `17.73 kB` lazy, `Spectroscope3D` `28.04 kB` lazy, `LabNotebook` `32.74 kB` lazy, `ChemistryApp` `120.06 kB`, `Universe` `158.24 kB`)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `StartPage` boot (`0 px` overflow) → `Start Simulation` launch (`introComplete === true`), `15` view sweeps (`1280×720` & `1024×768`), `Universal Codex` (`Encyclopedia` / `3D Spectroscope` / `Lineage Map`) + `GameSettingsModal` sweeps, `3` cosmic epochs (`BIG_BANG` `133 ms`, `PLASMA` `200 ms`, `STELLAR_DAWN` `405 ms` on SwiftShader), Deck 7 modules, `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **243/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-15`)
- **Phase 15 (`carbon`, `d603401`, `61415ea`, `bdd9c04`, `81557ad` + Wave 4 — Unified Cross-Lab Codex, Tier-Accurate 3D Spectroscope & Lineage Map, Always-Visible Game Settings & Atmospheric Start Page):**
  - **Plan Checkpoint (`d603401`):** Documented full 4-wave Phase 15 specification in [`docs/PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md`](docs/PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md).
  - **Wave 1 (`61415ea`):** Completed `CODEX_PARTICLES_BY_CATEGORY` with all `306/306` defined `PARTICLE_INFO` species (`0` duplicates, all 118 elements, 31 Phase 13/14 compounds, neutrinos & antiquarks); propagated Physics decay unlocks (`useDecay.js`, `ParticleCanvas.jsx`) to `useInventory`; added `Atoms` tab in Physics `LabSidebar.jsx`; auto-populated Chemistry Pantry, `addToVessel`, Vessel Codex drops & Biology `getInventoryStockForSub` from `discoveredItems`; added direct `📖 Codex` triggers across Physics, Chemistry, Biology, Cosmos + global `'c'` hotkey.
  - **Wave 2 (`bdd9c04`):** Stripped `Settings`, `System`, and `Goals` tabs from `LabNotebook.jsx` → clean 3-tab OLED `UNIVERSAL CODEX` (`Encyclopedia` | `3D Spectroscope` | `Lineage Map`) with specimen switcher & `⚡ Send to Active Lab`; rebuilt `Spectroscope3D.jsx` across 3 physical tiers (Standard Model quantum numbers + quark/gluon flux tubes with zero fake optical bars, Bohr/Aufbau shells + NIST ASD `380–750 nm`, PubChem/CPK 3D models + molar mass + NIST FTIR + procedural organelles); upgraded `lineageTree.js` to 100% lineage coverage across all 306 items + bidirectional `🚀 Used To Forge →` downstream pathways.
  - **Wave 3 (`81557ad`):** Added `masterVolume` scaling to `cosmicAudioBus.js`, `isSettingsModalOpen` + `introComplete: false` default + `reduce-motion` sync in `store.js`, and `globalSettings`/`autoHarvestEnabled` persistence in `timeCapsule.js`; created lazy-loaded `GameSettingsModal.jsx` with always-visible `aria-label="Game Settings"` buttons in `CosmicCommandBar.jsx`, `UniverseSimulationView.jsx`, and `StartPage.jsx`; built zero-WebGL OLED `StartPage.jsx` with SVG Quantum-to-Cosmos Astrolabe, 6-stage arc cards, Campaign vs. Sandbox mode cards, `Start Simulation`, and `Resume Voyage`.
  - **Wave 4:** Updated `scripts/webgl-smoke.mjs` for Start Page + Codex + Settings sweeps, added `src/test/phase15_unified_codex_settings_startpage.test.jsx` (`55/55` suites / `283` tests), passed all Outside-Judge CI gates, synced docs, and pushed `origin/carbon`.

### Previous Completed Phases (`2026-12-06` → `2026-12-08`)
- **Phases 10–14 (`c028183`..`026fd7e`):** Evergreen `start.md`, P0–P2 Arrhenius/Hill/Archean accuracy, NIH HuBMAP clinical 3D organs, CMOS ALU + Guidance CPU + WebGPU compute + Worker Sandbox, Flagship Chemistry 3D PBR/FTIR/Titration, Binary IP Cleanroom, Lavoisier `124/124` Cantera-Lite stoichiometry, Physical 3D Biosphere Shaders, Strict TypeScript, On-Demand Asset Streaming, and 6-Lab Spatial UI/UX Overhaul (see [`CHANGELOG.md`](./CHANGELOG.md)).

### Remaining / Next-Session Goals (Post-1.0 Backlog)
1. **WebGPU Compute Morphogenesis:** Turing reaction-diffusion & N-body biosphere advection on Deck 6.
2. **Community Modder Ecosystem (`npx origin-sdk verify`):** Parked for Post-1.0 once core 6-lab gameplay is complete.
<!-- DYNAMIC_STATE_END -->
