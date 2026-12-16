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

- **Last Updated:** `2026-12-16 23:26 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **Phases 17–22 (`origin-lab@1.0.0-carbon`) + Complete Starship Glass-Lab 2.0 UI/UX Overhaul (Waves 1–6)** verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files (including `FlightController.ts` & `turingMorphogenesisCompute.ts`)
  - **Outside-Judge CI Gates:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files), `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`), `scripts/verify-module-sdk.mjs` (`4/4` Deck 7 modules verified)
  - **Vitest (`npm test -- --run`):** `64/64` suites, `323/323` tests passing
  - **Vite Production Build:** `6.10s`, Main Entry Chunk **`187.88 kB < 220 kB`** (`CambrianMorphogenesisLab` `15.90 kB` lazy, `GalaxyAstrogationModal` `16.27 kB` lazy, `StartPage` `11.92 kB` lazy, `Goals` `13.59 kB` lazy, `GameSettingsModal` `18.95 kB` lazy, `Tutorials` `25.40 kB` lazy, `LabNotebook` `32.94 kB` lazy)
  - **WebGL Smoke (`scripts/webgl-smoke.mjs`):** `Origin Lab // CARBON` `StartPage` → `Start Simulation` (`introComplete === true`), `17` view sweeps (`1280×720` & `1024×768`), `Universal Codex` + `GameSettingsModal` + `GalaxyAstrogationModal` lazy polling check, live Deck 01 `FlightController` frame sweep, `3` cosmic epochs (`BIG_BANG` `137.88 ms`, `PLASMA` `204.55 ms`, `STELLAR_DAWN` `412.11 ms` on SwiftShader), `canvases: 1 <= 2`, `0 px` overflow, `0` uncaught errors, `0` shader errors.
  - **Live 6-Deck `1280×720` Chrome & Viewport Re-Audit:** `01 Cosmos` (`7` btns, `100%`), `02 Particle` (`36→26` btns, `58%`), `03 Chemistry` (`43→35` btns), `04 Biology` (`~52→46` btns, 4 stacked bars collapsed to 1 `h-10` bar + `w-48/52` Left Target Rail, `635×394` 3D AlphaFold viewport), `05 Anatomy` (`46→36` btns, `63%` viewport, live 3-Vital HUD), `06 Planetary` (`39→33` btns open / `21` collapsed, globe stage `38%` open → **`77%`** with drawers collapsed).
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **270/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-15` → `2026-12-16`)
- **Phases 15–22 (`d603401`..`b7de49b`):** Unified 306-item Codex, 3-tier `Spectroscope3D`, `GameSettingsModal`, zero-VRAM `StartPage`, zero-stall Campaign (`125/125`), 6-Deck Universal Academy, 12-Sector Progressive Galaxy Map + `FlightController`, 4 Candidate Exoplanets, 32-Quest Starship Log & Cockpit MFD, Diegetic WebAudio Sonification, Gray-Scott Turing Morphogenesis PDE + Standalone Module SDK Verifier (`npm run verify:modules`).
- **Starship Glass-Lab 2.0 UI/UX Overhaul — Waves 1–6 Complete (`0d4a2f3`, `ea9f150`, Waves 3–6):**
  - **Waves 1–2:** Consolidated global shell (`CosmicCommandBar.jsx` `12→7` controls, `Navigation.jsx` `10→8`, unified `useStore` toast bus), deduplicated Codex/toasts on Decks 02–03, added `± Anti` (`LabSidebar.jsx`) & `All/Ready` (`AlphaColliderPanel.jsx`), live-synced Chemistry pantry (`ChemistrySidebar.jsx`), and compact unselected `VesselMonitor.jsx` cards.
  - **Wave 3 (Deck 04 Biology):** Removed duplicate `📖 Codex` from `BioModeSelector.jsx` (`h-10`), collapsed 4 stacked horizontal bars in `TopDownOrganogenesisLab.jsx` into a full-height 2-column Glass Bioreactor Studio (`aside[aria-label="Biology Stage Targets"]` housing `Seed LUCA`, `Bio Tools`, vertical target rail, and Stop 3 embedded `Cell Stress Trials`), and converted Stop 1's `ProteinSynthesisStudio.jsx` `Codon Mutator` into a collapsible disclosure (`aria-expanded`).
  - **Wave 4 (Decks 05 & 06):** Replaced `HD/Med/Eco` buttons in `BiomechanicsHUD.jsx` with a live 3-Vital readout (`BPM • SpO₂ • G`), highlighted `⚡ Snap Next` vs quiet `+ Snap` in `AnatomyWorkbench.jsx`, replaced `PlanetaryView.jsx` bulky TopBar/Footer & duplicate Codex with one slim deduplicated `Planetary Telemetry Ribbon` + collapsible Left Terraforming & Right Evolution drawers (`lg:col-span-6 → 9 → 12`, expanding globe stage up to `77%`).
  - **Waves 5–6:** Added `@media (pointer: coarse)` `44×44px` touch ergonomics (`src/index.css`), `[M]/[C]/[F]/[H]` shortcut hints (`CosmicCommandBar.jsx`, `UniverseSimulationView.jsx`), dormant Phase 23 `16:9` `data-briefing-slot` video hooks (`StartPage.jsx`, `Tutorials.jsx` via `resolvePublicAssetUrl`), and `src/test/wave3_wave6_starship_ux_overhaul.test.jsx` (`4/4`) + full CI/WebGL verification.

### Next Session Queue
1. **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding (Final Release Polish):** Drop user-generated `16:9` AI videos into `public/videos/` and wire `introVideoSrc` (`StartPage.jsx` `[data-briefing-slot="intro-cinematic"]`) + `briefingVideos` (`Tutorials.jsx` `[data-briefing-slot="academy-*"]`), plus final Intro / First-Visit Micro-Coach polish.
<!-- DYNAMIC_STATE_END -->
