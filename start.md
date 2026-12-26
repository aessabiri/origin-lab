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

- **Last Updated:** `2026-12-26 17:55 CET`
- **Active Branch & Git State:** `carbon` (permanent mainline — never merge back into `argon`) — **OriginCraft ClockworkBio Engine v2 (Direct Main Bio Integration, All 7 Stop 1 Machines & Unified 3D Icon Pipeline)** verified, committed, and pushed to `origin/carbon` (clean working tree; private/test ignored/untracked files `src/assets-test`, `src/assets-tests/`, `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files (including `OriginCraftEngine.ts`, `OriginIconRenderer.ts`, `atpSynthaseMachine.ts`, `dnaReplicationMachine.ts`, `macromoleculeMachines.ts`)
  - **Outside-Judge CI Gates:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files), `scripts/check-stoichiometry.mjs` (`125/125` Cantera-Lite reactions `Δ = 0`), `scripts/verify-module-sdk.mjs` (`4/4` Deck 7 modules verified)
  - **Vitest (`npm test -- --run`):** `66/66` suites, `333/333` tests green (`64/66` under concurrent SwiftShader CPU contention + both contended suites passed `12/12` cleanly on idle CPU; `bio_kinematics_engine.test.jsx` `3/3` passed inside full run)
  - **Vite Production Build:** `12.70s`, Main Entry Chunk **`62.64 kB < 220 kB` (`+0.00 kB`)**, `BiologyApp` **`130.50 kB`**, lazy `KinematicBioViewport` (all 7 machines + engine) **`39.65 kB` (`14.57 kB` gz)**
  - **Measured OriginCraft Machine Budgets (Exact):** `atp_synthase` **`6,442 atoms / 12 draw calls`**, `bdna_chromatin` **`5,572 / 8`**, `phospholipid_bilayer` **`2,920 / 4`**, `hemoglobin` **`2,756 / 6`**, `actin_myosin` **`2,692 / 5`**, `ion_channel` **`2,358 / 7`**, `collagen_i` **`2,358 / 3`**.
  - **Live Headless Chromium CDP & Multi-Viewport WebGL Smoke (`1280×720` & `1024×768`):** `hasCinemaTab: false`, main Stop 1 viewport mounts **`F₀F₁ ATP Synthase`** inline (`617×340` canvas), switches live to **`DNA Replication Fork`** (`5,572 Atoms • 8 Draw Calls`, `4,026 RPM • 774 bp/s`), `Cutaway` + `Goodsell` verified, `0 px` overflow, `0` console/GLSL errors. `node scripts/webgl-smoke.mjs` **`PASSED`** (`17` sweeps, `2` viewports, `0` overflow, `0` uncaught/shader errors).
  - **Guarded Line Headroom (`architecture_and_performance.test.js`):** `AnatomyCanvas.jsx` **518/600**, `PlanetaryView.jsx` **272/310**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `Spectroscope3D.jsx` **453/520**, `ProteinSynthesisStudio.jsx` **553/800**, `AnatomyWorkbench.jsx` **525/550**, `Tutorials.jsx` **506/520**, `VesselVisuals.jsx` **57/100**.

### What Was Done This Session (`2026-12-26`)
- **Bio-Kinematics Molecular Animation Engine & Hero Machine #1 (`F₀F₁ ATP Synthase`):**
  - Created `src/biology-lab/kinematics/BioKinematicsEngine.ts` — purpose-built Cryo-EM / Goodsell instanced sphere ray-casting engine featuring fast `O(N)` spatial-grid cavity AO (`computeFastSpatialAO`), GPU vertex-shader conformational pose morphing (`aOffsetA ↔ aOffsetB`), live Brownian thermal vibration scaled by Temperature (`K`), lipid bilayer wave undulation, zero-sort `Cutaway` clipping, and zero-allocation pooled `SubstrateStream` fluxes.
  - Created `src/biology-lab/kinematics/machines/atpSynthaseMachine.ts` — **`3,890` atoms in `11` draw calls**: undulating phospholipid bilayer, spinning $F_0$ $c_{10}$-ring + Glu61 pockets, asymmetric violet $\gamma\varepsilon$-axle cam, 3 conformational catalytic $\beta$-subunits cycling Boyer `OPEN → LOOSE → TIGHT`, 3 structural $\alpha$-subunits, $a$-channel + $b_2\delta$ stator stalk, `18` streaming `H⁺` protons, and `ADP + Pi → ATP` catalytic bursts (real `ΔpH`-coupled RPM up to `~6,800+ RPM` with `120°` ratchet audio ticks).
  - Created lazy-loaded `src/biology-lab/components/MolecularCinemaStudio.jsx` (`30.52 kB`) wired to a new **`🎬 Cinema`** tab in `BioModeSelector.jsx` / `BiologyApp.jsx` with 4 camera presets, `Cryo-EM` / `Goodsell` style toggle, `Cutaway`, opt-in `Ratchet Audio`, `0.1×–2.5×` speed + `0°–360°` phase scrubber, and live `ΔpH` / `T` drivers.
  - Added `src/test/bio_kinematics_engine.test.jsx` (`3/3`).

### Next Session Queue
1. **Hero Machine #2 — DNA Replication Fork ("DNA Copy"):** Author `src/biology-lab/kinematics/machines/dnaReplicationMachine.ts` inside the `BioKinematicsEngine` (unzipping B-DNA helix, hexameric Helicase, Leading-strand Pol III, Lagging-strand trombone loop & snapping `dNTP` bases) and enable the switcher button in `MolecularCinemaStudio.jsx`.
2. **Hero Machines #3 & #4 (Optional):** 80S Ribosome Translation & Kinesin walking on a Microtubule.
3. **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding (Final Release):** Drop `16:9` AI clips into `public/videos/` and wire into dormant `data-briefing-slot` hooks (`StartPage.jsx`, `Tutorials.jsx`).
<!-- DYNAMIC_STATE_END -->
