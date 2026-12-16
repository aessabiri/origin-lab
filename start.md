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

- **Last Updated:** `2026-12-16 19:56 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phases 17–22 (`origin-lab@1.0.0-carbon`) + Starship Glass-Lab 2.0 UI/UX Overhaul Waves 1–2** verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files (including `FlightController.ts` & `turingMorphogenesisCompute.ts`)
  - **Outside-Judge CI Gates:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files), `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`), `scripts/verify-module-sdk.mjs` (`4/4` Deck 7 modules verified)
  - **Vitest (`npm test -- --run`):** `63/63` suites, `319/319` tests passing
  - **Vite Production Build:** `6.53s`, Main Entry Chunk **`187.70 kB < 220 kB`** (`CambrianMorphogenesisLab` `15.90 kB` lazy, `GalaxyAstrogationModal` `16.27 kB` lazy, `StartPage` `11.49 kB` lazy, `Goals` `13.59 kB` lazy, `GameSettingsModal` `18.95 kB` lazy, `Tutorials` `24.95 kB` lazy, `LabNotebook` `32.94 kB` lazy)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `Origin Lab // CARBON` `StartPage` → `Start Simulation` (`introComplete === true`), `17` view sweeps (`1280×720` & `1024×768`), `Universal Codex` + `GameSettingsModal` + `GalaxyAstrogationModal` lazy polling check, live Deck 01 `FlightController` frame sweep, `3` cosmic epochs (`BIG_BANG` `137.87 ms`, `PLASMA` `204.53 ms`, `STELLAR_DAWN` `399.98 ms` on SwiftShader), `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **255/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-15` → `2026-12-16`)
- **Phases 15–18 (`d603401`..`0c68dc9`):** Unified 306-item Codex, 3-tier `Spectroscope3D`, `GameSettingsModal`, zero-VRAM `StartPage`, zero-stall Campaign closure (`125/125`), 6-Deck Universal Academy, Progressive 12-Sector Galaxy Astrogation Map + Kinematic `FlightController`, and Unified Starship OLED Zen Design System & 6-Deck Button-Budget Overhaul.
- **Phase 19 (`9f891e3` — Multi-Exoplanet Astrogation Terminus & Adaptive Survival):** Added `src/constants/exoplanets.js` (`Earth Sol-III 1.00G`, `Kepler-452b 1.65G`, `TRAPPIST-1e 2.4× UV`, `Gliese-667Cc 68 mmHg pO₂ / 254 K Snowball`) synced via zero-cycle listeners into `store.js`, `planetaryStore.js`, `anatomy-lab/store.js`, `TopDownOrganogenesisLab.jsx`, `HumanBirthAwakeningModal.jsx`, and `GalaxyAstrogationModal.jsx`.
- **Phase 20 (`91cc475` + TDZ fix — Starship Log & Quests 2.0, Cockpit MFD & Touch Parity):** Expanded `quests.js` to 32 quests with real Universal Ledger rewards, overhauled `Goals.jsx` (OLED Zen, `10-Step Voyage` default, `Open Deck →` CTAs), wired live `SEC-XX • XX.X KLY` onto `cockpitCanvasHud.js` & `StarshipDeckMapModal.jsx`, added tablet 1-tap organ snapping in `AnatomyWorkbench.jsx`, fixed `unlockedMainCount` memo ordering in `UniverseSimulationView.jsx`, and updated `package.json` to `origin-lab@1.0.0-carbon`.
- **Phase 21 (`ffd29b8` — Diegetic Procedural Audio Sonification):** Added Geiger decay clicks, rate-limited Arrhenius thermal bubbles, opt-in ECG `lub-dub` cardiac pulse toggle, and hyperspace doppler warp sweeps to `cosmicAudioBus.js` (`0` KB audio assets).
- **Phase 22 (`62daf9d` — Turing Morphogenesis PDE & Module SDK Verifier):** Shipped `turingMorphogenesisCompute.ts` (`64×64` Gray-Scott PDE + WGSL `@compute @workgroup_size(8, 8)` + 4 biological presets) wired to `CambrianMorphogenesisLab.jsx` with full GPU disposal, plus `scripts/verify-module-sdk.mjs` (`npm run verify:modules`) wired into `.github/workflows/ci.yml`.
- **Starship Glass-Lab 2.0 UI/UX Overhaul — Waves 1 & 2 (`0d4a2f3` + Wave 2):** Consolidated global shell (`CosmicCommandBar.jsx` `12 → 7` controls, `Navigation.jsx` `10 → 8`, unified `useStore` toast bus across Particle & Chemistry), removed duplicate in-lab Codex buttons & competing local toasts in Decks 02–03, added `± Anti` filter (`LabSidebar.jsx`) & `All / Ready` collider filter (`AlphaColliderPanel.jsx`), removed manual Chemistry `Global Import Ledger` accordion (`ChemistrySidebar.jsx` auto-sync), and added compact unselected `VesselMonitor.jsx` cards (`wave1_wave2_starship_ux_overhaul.test.jsx` `4/4`).

### Next Session Queue (Resume After Quota Reset)
1. **Starship Glass-Lab 2.0 UI/UX Overhaul — Waves 3–6:**
   - **Wave 3 (Deck 04 Biology):** Collapse 4 stacked horizontal bars into 1 `42px` subheader + Left Target Rail (`208px`), dock Stop 3 stress trials, and add collapsible Stop 1 codon/shader drawer.
   - **Wave 4 (Deck 05 Anatomy & Deck 06 Planetary):** Remove `HD/Med/Eco` from `BiomechanicsHUD`, add floating 3-vital pill + clean snap rows in `AnatomyWorkbench.jsx`; collapse `PlanetaryView.jsx` (`< 310` line ceiling) into 1 slim top telemetry ribbon + collapsible glass drawers expanding 3D globe from `16% → 55%+`.
   - **Wave 5 (Touch & Media Readiness):** `44×44px` coarse-pointer hit areas, desktop shortcut badges (`[M/F/C/H]`), and `16:9` `data-briefing-slot` hooks for future Phase 23 AI videos.
   - **Wave 6 (Verification Gate):** Full Vitest + multi-viewport Headless Chromium WebGL smoke (`1280×720`, `1024×768`, `390×844`) & live DOM button-budget re-benchmark.
2. **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding (Parked Until Final Release):** Drop-in lazy `<video>` briefings (`StartPage` intro cinematic, Big Bang ignition, Exoplanet Landing / Human Birth Awakening) + final Tutorial / First-Visit Micro-Coach polish once user generates AI videos.
<!-- DYNAMIC_STATE_END -->
