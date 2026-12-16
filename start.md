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

- **Last Updated:** `2026-12-16 18:15 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phase 17 (Progressive Galaxy Astrogation Map + Kinematic Ship Steering)** and **Phase 18 (Unified Starship OLED Zen Design System & 6-Deck Spatial/Button-Budget UI/UX Overhaul)** verified, committed (`f499a58`, `d54b95a`, `875407f` + Wave 6 CI/docs sync), and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files (including `src/universe-simulation/FlightController.ts`)
  - **Binary IP & Stoichiometry Judges:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files on disk) + `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`, `0` ghost catalysts, 100% Biology Stop 1–5 precursor reachability in both Standard & Strict modes)
  - **Vitest (`npm test -- --run`):** `58/58` suites, `299/299` tests passing (`testTimeout: 30000` in `vite.config.mjs` for zero-flake 58-suite parallel runs)
  - **Vite Production Build:** `5.98s`, Main Entry Chunk **`176.79 kB < 220 kB`** (`GalaxyAstrogationModal` `14.30 kB` lazy, `StartPage` `11.46 kB` lazy, `GameSettingsModal` `18.92 kB` lazy, `Tutorials` `24.91 kB` lazy, `Spectroscope3D` `28.14 kB` lazy, `LabNotebook` `32.90 kB` lazy, `Universe` `172.96 kB`)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `Origin Lab // CARBON` `StartPage` readiness poll (`0 px` overflow) → `Start Simulation` launch (`introComplete === true`), `17` view sweeps (`1280×720` & `1024×768` across 6 labs + `Universal Academy` + Deck 7), `Universal Codex` + `GameSettingsModal` + `GalaxyAstrogationModal` zero-overflow checks, live Deck 01 `FlightController` frame sweep, `3` cosmic epochs (`BIG_BANG` `134.85 ms`, `PLASMA` `207.56 ms`, `STELLAR_DAWN` `403.02 ms` on SwiftShader), `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **255/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-15` → `2026-12-16`)
- **Phase 15 (`d603401`..`d27e87f`) & Phase 16 (`8b35bd1`..`ccc100c`):** Unified 306-item Cross-Lab Codex, 3-tier `Spectroscope3D`, `LineageMap`, `GameSettingsModal`, zero-VRAM `StartPage`, zero-stall Campaign closure (`125/125` `Δ = 0`), 6-Deck Universal Academy, and `Origin Lab // CARBON` branding.
- **Phase 17 (`f499a58` — Progressive Galaxy Astrogation Map & Lightweight Kinematic Ship Steering):**
  - Built 10-sector progressive galaxy route (`48.0 → 0.0 kly` toward Target Planet, unlocking step-by-step on each Campaign milestone) + 2 anomaly harvest spurs (`src/constants/galaxySectors.js`) and State-Triad-synced `src/store/astrogationStore.js` (`persist`, `timeCapsule.js`, `storeReset.js`, `modeSyncRegistry.js`).
  - Engineered zero-allocation `src/universe-simulation/FlightController.ts` (1-draw-call 220-point star-streak field, low-poly 3D Waypoint Beacon Gate, `WASD`/Arrows/`Q`/`E`/`Shift` + HUD Thrust/Brake, `0.85s` `triggerAutopilotJump`, full `dispose()`) wired into `SimulationManager.ts` (zero edits to `CockpitSceneBuilder.js`), lazy OLED 2D SVG `GalaxyAstrogationModal.jsx` (`[M]`), Bridge Flight HUD (`[F]`), and `phase17_galaxy_astrogation_and_ship_steering.test.jsx` (`6/6`).
- **Phase 18 (`d54b95a`, `875407f` + Wave 6 — Unified Starship OLED Zen Design System & 6-Deck UI/UX Overhaul):**
  - Standardized `--ol-*` OLED Zen tokens (`src/index.css`) & `LabShellPrimitives.jsx`, stripped purple gradient clutter & accidental 1-click reset from `CosmicCommandBar.jsx` / `Navigation.jsx`, and added `🗺️ Galaxy (S1/10)` + cross-deck milestone unlock sync.
  - Overhauled button budgets across all 6 decks: docked `h-11` Particle top canvas bar (`ParticleCanvasOverlay.jsx`, `ActionToolbar.jsx`); compact Chemistry `<select>` dose/speed controls + slim unselected vessel footers (`ChemistryApp.jsx`, `Vessel.jsx`); Biology `⚙️ Bio Tools` popover (`TopDownOrganogenesisLab.jsx`); Anatomy collapsible `Advanced Biomechanics & Pathology` (`AnatomyWorkbench.jsx`); Planetary `📖 Codex` parity + collapsible `☄️ Extinction & Geo-Events` (`PlanetarySubViews.jsx`, `PlanetaryView.jsx`); added `phase18_starship_design_system_ux_overhaul.test.jsx` (`5/5`) and upgraded `scripts/webgl-smoke.mjs`.

### Previous Completed Phases (`2026-12-06` → `2026-12-08`)
- **Phases 10–14 (`c028183`..`026fd7e`):** Evergreen `start.md`, P0–P2 Arrhenius/Hill/Archean accuracy, NIH HuBMAP clinical 3D organs, CMOS ALU + Guidance CPU + WebGPU compute + Worker Sandbox, Flagship Chemistry 3D PBR/FTIR/Titration, Binary IP Cleanroom, Lavoisier Cantera-Lite stoichiometry, Physical 3D Biosphere Shaders, Strict TypeScript, On-Demand Asset Streaming, and 6-Lab Spatial UI/UX Overhaul (see [`CHANGELOG.md`](./CHANGELOG.md)).

### Remaining / Next-Session Goals (Post-1.0 Backlog)
1. **WebGPU Compute Morphogenesis:** Turing reaction-diffusion & N-body biosphere advection on Deck 6.
2. **Community Modder Ecosystem (`npx origin-sdk verify`):** Parked for Post-1.0 once core 6-lab gameplay is complete.
<!-- DYNAMIC_STATE_END -->
