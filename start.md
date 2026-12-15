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

- **Last Updated:** `2026-12-15 22:00 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phase 16 (`v1.0 Carbon` Release Candidate, Waves 1–3)** verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `40` `.ts`/`.tsx` files
  - **Binary IP & Stoichiometry Judges:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files on disk) + `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`, `0` ghost catalysts, 100% Biology Stop 1–5 precursor reachability in both Standard & Strict modes)
  - **Vitest:** `56/56` suites, `288/288` tests passing (including full 10-step `Quarks → Human Birth` Campaign E2E with `autoHarvestEnabled: false`)
  - **Vite Production Build:** `6.15s`, Entry Chunk `187.35 kB < 220 kB` (`StartPage` `11.42 kB` lazy, `GameSettingsModal` `17.73 kB` lazy, `Tutorials` `24.78 kB` lazy, `Spectroscope3D` `28.04 kB` lazy, `LabNotebook` `32.74 kB` lazy, `ChemistryApp` `120.06 kB`, `Universe` `158.30 kB`)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `Origin Lab // CARBON` `StartPage` readiness poll (`0 px` overflow) → `Start Simulation` launch (`introComplete === true`), `17` view sweeps (`1280×720` & `1024×768` across 6 labs + `Universal Academy` + Deck 7), `Universal Codex` (`Encyclopedia` / `3D Spectroscope` / `Lineage Map`) + `GameSettingsModal` sweeps, `3` cosmic epochs (`BIG_BANG` `135 ms`, `PLASMA` `202 ms`, `STELLAR_DAWN` `409 ms` on SwiftShader), `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **243/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-15`)
- **Phase 15 (`carbon`, `d603401`..`d27e87f`):** Unified 306-item Cross-Lab Codex (`0` duplicates), 3-tab `LabNotebook`, 3-tier physical `Spectroscope3D`, 100% bidirectional `LineageMap`, always-visible `GameSettingsModal`, and zero-VRAM OLED `StartPage`.
- **Phase 16 (`carbon`, `8b35bd1`, `1d84833` + Wave 3 — `v1.0 Carbon` Release Polish, Zero-Stall Campaign Closure & 6-Deck Universal Academy):**
  - **Wave 1 (`8b35bd1`):** Fixed `BioModeSelector.jsx` Stop 5 organ counter false positive (`0/5` on reset instead of `5/5`); eliminated ghost catalysts (`lipase → sulfuric-acid`, `polymerase → titanium-dioxide`) and added 4 Lavoisier-balanced reactions (`urea_bosch_meiser`, `methane_pyrolysis_acetylene`, oxidative glucose `citric_acid_condensation`, `formose_hexose_synthesis`) closing 100% of Biology Stop 1–5 precursors in both Standard & Strict modes (`125/125` `Δ = 0`); wired live Chemistry `transmuteContents` discovery into `useInventory.markDiscovered` & Step 3 objective progression.
  - **Wave 2 (`1d84833`):** Rebuilt `Tutorials.jsx` into the 6-Deck **Universal Academy** (`01 • Cosmos` → `06 • Planetary`) with exact 16-channel Collider tables, searchable `125`-reaction Chemistry Atlas with 1-click **`⚗️ Pin & Open →`**, 5-Stop Biology, 206-Bone Anatomy + Physiology, Planetary Thermostat & Awakening, and direct `📚 Academy` trigger on `StartPage.jsx`.
  - **Wave 3:** Aligned titles/loaders/README to **`Origin Lab // CARBON`** (keeping `TIME_CAPSULE_VERSION = '2.0.0-argon'` backward-compatible), upgraded `scripts/webgl-smoke.mjs` with `StartPage` readiness polling + `tutorials` sweep (`17` sweeps), added `src/test/phase16_v1_carbon_academy_campaign_closure.test.jsx` (`56/56` suites / `288` tests), verified all Outside-Judge CI gates, synced docs, and pushed `origin/carbon`.

### Previous Completed Phases (`2026-12-06` → `2026-12-08`)
- **Phases 10–14 (`c028183`..`026fd7e`):** Evergreen `start.md`, P0–P2 Arrhenius/Hill/Archean accuracy, NIH HuBMAP clinical 3D organs, CMOS ALU + Guidance CPU + WebGPU compute + Worker Sandbox, Flagship Chemistry 3D PBR/FTIR/Titration, Binary IP Cleanroom, Lavoisier `124/124` Cantera-Lite stoichiometry, Physical 3D Biosphere Shaders, Strict TypeScript, On-Demand Asset Streaming, and 6-Lab Spatial UI/UX Overhaul (see [`CHANGELOG.md`](./CHANGELOG.md)).

### Remaining / Next-Session Goals (Post-1.0 Backlog)
1. **WebGPU Compute Morphogenesis:** Turing reaction-diffusion & N-body biosphere advection on Deck 6.
2. **Community Modder Ecosystem (`npx origin-sdk verify`):** Parked for Post-1.0 once core 6-lab gameplay is complete.
<!-- DYNAMIC_STATE_END -->
