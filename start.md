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

### Multi-Store Map (11 Stores)
| Domain | Store File | Responsibility |
| :--- | :--- | :--- |
| Shell & Mode | `src/store.js` + `src/store/modeSyncRegistry.js` | Active view, modals, Campaign completion, atomic `campaign` / `science_sandbox` sync |
| Universal Ledger | `src/store/inventory.js` | Quarks, 118 elements, compounds, `<moduleId>.*` artifacts, `ledgerMode` (`standard \| strict \| blueprint`) |
| Cosmic Clock | `src/store/cosmicClockStore.js` | `cosmicAgeYears`, 6-epoch timeline, warp scale, `compiledGenome` |
| Astrogation & Flight | `src/store/astrogationStore.js` | Progressive 12-sector galaxy unlock state, current/waypoint sector, anomaly claims, flight mode & Galaxy Map modal |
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

- **Last Updated:** `2026-12-23 19:01 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phases 17–22 (`origin-lab@1.0.0-carbon`) + Starship Glass-Lab 2.0 (Waves 1–6) + Glass-Lab 2.1 (6 Spatial 3D, Command Palette, Flight HUD & Cross-Lab Tracks)** verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files (including `FlightController.ts` & `turingMorphogenesisCompute.ts`)
  - **Outside-Judge CI Gates:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files), `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`), `scripts/verify-module-sdk.mjs` (`4/4` Deck 7 modules verified)
  - **Vitest (`npm test -- --run`):** `65/65` suites, `329/329` tests passing
  - **Vite Production Build:** `6.08s`, Main Entry Chunk **`189.38 kB < 220 kB`** (`StarshipCommandPalette` `9.82 kB` lazy, `CambrianMorphogenesisLab` `15.90 kB` lazy, `GalaxyAstrogationModal` `16.27 kB` lazy, `StartPage` `11.92 kB` lazy, `Goals` `13.60 kB` lazy, `GameSettingsModal` `19.03 kB` lazy, `Tutorials` `25.40 kB` lazy, `LabNotebook` `32.94 kB` lazy)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `Origin Lab // CARBON` `StartPage` → `Start Simulation` (`introComplete === true`), `17` view sweeps (`1280×720` & `1024×768`), `3` cosmic epochs (`BIG_BANG` `134.84 ms`, `PLASMA` `198.48 ms`, `STELLAR_DAWN` `419.69 ms` on SwiftShader), `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Live `PlanetGlobe3D` WebGL Expansion (`1280×720`):** Fixed `384×384 (16%)` → **`557×577 (35%)`** open drawers → **`1150×577 (72% live canvas / 77% stage)`** collapsed drawers.
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **272/310**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-23`)
- **Starship Glass-Lab 2.1 — All 6 Spatial 3D, Command Palette, Flight HUD & Cross-Lab Ergonomics Tracks:**
  - **Track 1 (Deck 06 Planetary):** Upgraded `PlanetGlobe3D.jsx` to full-bleed responsive `ResizeObserver` WebGL canvas (`16% → 35%` open / **`72%`** collapsed), smooth wheel & `−/↺/+` orbital zoom (`3.6 → 8.8`), and live exoplanet lighting/rim profiles (`Earth`, `Kepler-452b`, `TRAPPIST-1e`, `Gliese-667Cc`).
  - **Track 2 (Global `Ctrl+K` / `⌘K` Command Palette & `1–6` Deck Hotkeys):** Added lazy-loaded `StarshipCommandPalette.jsx` (`9.82 kB`) indexing all Decks, Deck 7 modules, 12 Galaxy Sectors, 125 Chemistry Reactions (auto-pinning to Wet-Chem), and 306 Codex entries, plus `⌘K` button in `CosmicCommandBar.jsx` and bare-digit `1–6` deck switching in `App.jsx`.
  - **Track 3 (Deck 03 Chemistry Bench Flow):** Added persistent bottom `Quick Deploy Apparatus` strip and tightened `720p` padding in `Workstation.jsx`; added visible touch-friendly `Vessel Transfer Controls` (`Bottle`, target selector, `🫗 50%`, `All`) in `Vessel.jsx`.
  - **Track 4 (Deck 02 Particle Power-User Shortcuts):** Added `Space` (Assemble), `R` (Decay), `Del`/`Backspace` (Remove), `Ctrl/Cmd+A` (Select All), `Esc` (Clear) in `ParticleCanvas.jsx` plus live bottom-center `Particle Assembly Hint` pill in `ParticleCanvasOverlay.jsx`.
  - **Track 5 (Deck 01 Flight Navigation HUD):** Extended zero-allocation `FlightController.ts` with `headingDeg`, `waypointBearingDeg`, `waypointElevationDeg`, `waypointOffscreen`, and `setBoostInput`; added `Off-Screen Waypoint Edge Chevron`, `HDG` badge, pointer-capture `Virtual Flight Gimbal`, and `🔥 Boost` button in `UniverseSimulationView.jsx`.
  - **Track 6 (Decks 04 & 05 Cross-Lab Ergonomics):** Added collapsible `Toggle Biology Target Rail` (`TopDownOrganogenesisLab.jsx`), `precursorChemBridge.js` + 1-click `⚗️ Make <Precursor> →` button (`ProteinSynthesisStudio.jsx`), and floating `Selected Anatomy Inspector` pill with Latin nomenclature, `G`-load, and `X-Ray / Peel / Restore` controls (`BiomechanicsHUD.jsx`).
  - **Tests:** Added `src/test/glass_lab_2_1_spatial_power_user.test.jsx` (`6/6`).

### Next Session Queue
1. **Continued Core Dev & UI/UX Polish:** Optional visual playtest (`npm run dev`), Chemistry reaction-chain auto-balancer/wizard, Biology Stop 2–4 precursor bridge polish, Anatomy muscle/organ pathology overlays, or additional Deck 7 payload modules.
2. **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding (Parked Until Final Release):** Drop `16:9` AI clips into `public/videos/` and wire into dormant `data-briefing-slot` hooks (`StartPage.jsx`, `Tutorials.jsx`).
<!-- DYNAMIC_STATE_END -->
