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

- **Last Updated:** `2026-12-15 21:15 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — Phase 14 (`026fd7e`, Waves 1–5) verified, committed, and pushed to `origin/carbon`; **Phase 15** ([`docs/PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md`](docs/PHASE15_CODEX_SETTINGS_STARTPAGE_PLAN.md)) documented and active across Waves 1–4 (private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `40` `.ts`/`.tsx` files
  - **Binary IP & Stoichiometry Judges:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files on disk) + `scripts/check-stoichiometry.mjs` (`124/124` Cantera-Lite reactions `Δ = 0`, `32+` Periodic Table elements activated)
  - **Vitest:** `54/54` suites, `277/277` tests passing
  - **Vite Production Build:** `7.65s`, Entry Chunk `189.90 kB < 220 kB` (`ChemistryApp` `116.02 kB`, `MoleculeViewer3D` `8.58 kB` lazy, `ReactionSpectraPanel` `11.06 kB` lazy, `Universe` `153.85 kB`)
  - **WebGL Smoke & 5-Lab CDP Benchmark (`1440×900` SwiftShader):** `15` view sweeps (`1280×720` & `1024×768`) + `3` cosmic epochs (`0 px` overflow across all labs, `0` uncaught errors, `0` shader errors); Anatomy `72 → 46` buttons (`-36%`, `521 ms` cold mount), Planetary `44 → 41` buttons (`2,889 → 1,434 ms` warm mount, `-50%`), Chemistry `61 → 55` buttons (zero floating-pill overlap), Biology `69 → 63` buttons (single-rail top 5-stop bar), Particle `35` buttons (`147 ms` warm mount).
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **243/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-06` → `2026-12-08`)
- **Phase 10 (`c028183`..`a47bf35`):** Evergreen `start.md` protocol, P0 stabilization, P1 cosmic/nuclear/Hill/Archean-Snowball accuracy, P2 Arrhenius $k(T)$ & reversible $\Delta G$ chemistry, NIH HuBMAP kidneys + NASA Bennu + 18 PubChem 3D conformers + NIST spectra + Rayleigh/Aurora shaders, and SDK v1.1 + `cmos-alu-lab`.
- **Phase 11 (`86c28db`..`5a96051`):** Complete NIH HuBMAP Clinical 3D Organ Suite (`CC-BY 4.0`), Deck 7 Programmable Starship Guidance CPU, WebGPU Compute Particle Advection (`WebGPUParticleCompute.ts`), and SDK Phase 2 Isolated Web Worker Sandbox.
- **Phase 12 (`6721b3b`..`9764ac6`):** Flagship Chemistry Lab Overhaul (Henderson-Hasselbalch titration, Clausius-Clapeyron boiling points, 3D PBR borosilicate glassware, NIST SRD 69 FTIR spectrometer, `Ea/ΔG` oscilloscope).
- **Phase 13 (`carbon`, `f77442a`..`77762f1`):** Binary IP Cleanroom (`0` `CC-BY-NC` nodes in `visceral.glb`), Lavoisier Stoichiometric Closure (`speciesFormulaRegistry.js` + CI gate), Physical 3D Biosphere Shaders (`planetUniformBridge.js`), Strict TypeScript (`tsc --noEmit`), and Hardened Worker Sandbox.
- **Phase 14 (`carbon`, `756dbd6`, `007c691`, `900fb10`, `8f3777b` + Wave 5 — Speed, Cantera-Lite Reaction Engine & 6-Lab Spatial UI/UX Overhaul):**
  - **Wave 1 (`756dbd6`):** Eliminated `MeshPhysicalMaterial` shader stalls in `Vessel3DCanvas.jsx`, lazy-loaded `MoleculeViewer3D` & `ReactionSpectraPanel`, switched `Bio3DIcon` to non-blocking frame-1 fallback + idle queue, streamed Anatomy GLB layers on demand, and reduced `PlanetGlobe3D` tessellation.
  - **Wave 2 (`007c691`):** Added 23 laboratory compounds + normalized Cantera-Lite Reaction Catalog (`124/124` reactions `Δ = 0`, `32+` elements, NIST $\Delta H^\circ / E_a / \Delta S^\circ$), vessel-to-vessel `🫗 Pour →`, 16-channel Alpha/r-process Collider, and interactive `☢️ Decay` button.
  - **Wave 3 (`900fb10`):** Deduped `Navigation.jsx`, added `⚙️` System Popover in `CosmicCommandBar.jsx` (keeping Sandbox `Seed` visible), `[H] Pure Space` in Cosmos, unified 3-tab Particle right workbench, docked Chemistry Top Bench Bar (zero floating-pill overlaps), and searchable Cantera-Lite Recipes tab with `+ Pour Reactants`.
  - **Wave 4 (`8f3777b`):** Single-rail horizontal Biology 5-stop bar + Stop 3 Cell Stress Test, locked 3-zone Planetary Mission Control (`243` lines) + 3D globe raycast seeding/bolide strikes, slim Anatomy HUD + 3-mode Workbench (`Build` | `Dissect` | `Physiology` with Rest/Sprint/Hypoxia/2.2G presets).
  - **Wave 5:** Removed obsolete `scripts/deploy-redserver.sh` (pure client-side app), parked Community/SDK CLI under Post-1.0, added `phase14_speed_cantera_ux_overhaul.test.jsx` (`54/54` suites / `277` tests), verified all Outside-Judge gates + CDP benchmark, synced docs, and pushed `origin/carbon`.

### Remaining / Next-Session Goals (Post-1.0 Backlog)
1. **WebGPU Compute Morphogenesis:** Turing reaction-diffusion & N-body biosphere advection on Deck 6.
2. **Community Modder Ecosystem (`npx origin-sdk verify`):** Parked for Post-1.0 once core 6-lab gameplay is complete.
<!-- DYNAMIC_STATE_END -->
