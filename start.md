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

---

<!-- DYNAMIC_STATE_START: AI MUST UPDATE THIS SECTION AFTER EVERY CODING SESSION -->
## 5. 🔄 Current Session State & Active Backlog *(Mutable — Update Every Session)*

- **Last Updated:** `2026-12-07 18:36 CET`
- **Active Branch & Git State:** `argon` — Wave 1 P0 stabilization verified & committed (`9` commits ahead of `origin/argon`, `187` ahead of `main`).
- **Verified Health Baseline:**
  - **Vitest:** `49/49` suites, `253/253` tests passing
  - **Entry Chunk:** `185.12 kB < 220 kB`
  - **WebGL Smoke:** `12/12` lab sweeps (`1280×720` & `1024×768`), `0` overflow, `0` shader/runtime errors
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **496/600**, `PlanetaryView.jsx` 297/310, `CockpitSceneBuilder.js` 1081/1100, `organelle3DFactory.js` 739/760, `chamberVisualEffects.js` 349/380

### What Was Done This Session (`2026-12-06` → `2026-12-07`)
- Established evergreen `start.md` session protocol & `gemini.md` trigger hook (`c028183`).
- Completed **Wave 1 (P0 Stabilization)**: decompressed `AnatomyCanvas.jsx` (`599 → 496`), aligned 3D drop zones to `[0.0, 1.75]` + all 23 bone subgroups, fixed `DarwinianPetriDish` 100 ms wipeout race (`colonyNonce`), fixed State Triad persistence (`anatomy-lab/store.js`, `timeCapsule.js`, `storeReset.js`, `progressionStore.js`, `inventory.js`), and closed Campaign mode/economy leaks.

### Remaining / Next-Session Goals (Prioritized Queue)

1. **Wave 1 (P0 — Fix First: Campaign, Persistence & CI Headroom):** *(Completed ✅)*
   - [x] Decompress `AnatomyCanvas.jsx` (`599/600` → `496` lines) to restore CI safety margin.
   - [x] Fix 3D Anatomy drop-zone coordinates (`[-0.95, +0.85]` → `[0.0, 1.75]` standing rig) & bone `subgroup` mapping (`src/anatomy-lab/store.js`, `AnatomyWorkbench.jsx`).
   - [x] Fix `DarwinianPetriDish` + `useBioSimulation.js` 100 ms microbe wipeout race on mount/re-inoculation.
   - [x] Fix reload/save/reset data loss: add `bioprintedTissues`/`fabricatedOrgans` to `anatomy-lab/store.js` `partialize`; fix `timeCapsule.js` (`progressionStore` `xp/level/completedMilestones/completedQuests`, `ledgerMode`, `quarks`, `artifactMetadata`, `planetary.nicheDominance`); reset `useCosmicClockStore` in `storeReset.js`; preserve all element/compound keys in `inventory.js` resets.
   - [x] Fix boot/reload `simulationMode` broadcast (`src/store.js`, `biology-lab/store.js`), gate `MoleculeViewer3D.jsx` `+5` button behind `isSandboxMode`, fix `autoSynthesizeBioOrder` double-credit, and align `addToVessel` / `AlphaColliderPanel` / `BIO_TISSUE_RECIPES` with `ledgerMode` & valid inventory IDs.
2. **Wave 2 (P1 — Scientific & Cosmic/Planetary Accuracy):**
   - [ ] `EarthStage.ts` & `UniverseSimulationView.jsx`: Remove fictional 2nd moon (`this.moon2`), fix `Lensflare`/meteor GPU leaks, fix Bridge `useBioStore` homeostasis selectors & Earth scan score (`88% → 51%`), and sync Cockpit Warp/Pause with `useCosmicClockStore`.
   - [ ] `AlphaColliderPanel.jsx`: Fix `²⁸Si + ¹H → ³¹P` ($28+1 \neq 31$) → `²⁸Si + ⁴He → ³¹P + ¹H` and wire `cosmicEpochGating.js` in Campaign mode.
   - [ ] `anatomy-lab/store.js` & `HumanBirthAwakeningModal.jsx`: Fix `'hypoxia'` → `'alveolar_hypoxia'` Hill $O_2$ check, emit `environmentalFitness` in `blueprintCompiler.js`, pass `targetPlanet` to Birth modal, and move `cosmic_ouroboros` milestone to actual Human Birth.
   - [ ] `PlanetaryView.jsx` & `planetaryStore.js`: Add `1x / 10x / 50x` Time-Warp controls, start `seedPlanet()` with anoxic Archean air (`O₂ ≈ 0.1%, CO₂ ≈ 4%`), and fix Snowball `< 258 K` hysteresis + photosynthetic `CO₂` drain trap.
3. **Wave 3 (P2 — Finish Half-Wired Lab Mechanics):**
   - [ ] Upgrade `chemistry.js` from binary `tempMin` thresholds to true Arrhenius $k(T) = A\exp(-E_a/RT)$ + reversible $\Delta G$ multi-reaction equilibrium; fix uppercase `TOXIC_GASES` + wire Fume Hood toggle, `hasPressureControl`, `fractional_column` cutoffs, and `C₆H₁₂O₆` VSEPR atoms.
   - [ ] Require `▶ Assemble` before Stop 2 marks organelles built; fix/remove `BoneOssificationStudio` no-op `Cross-Section` & `CambrianMorphogenesisLab` `unlockSubstage`; delete orphaned `biology-lab/utils/renderer.js`.
4. **Wave 4 (P3 — Bridge SDK v1.1, Flagship CMOS Module & Docs/Remote Sync):**
   - [ ] Add `consumeBatch()`, `getPolicy()`, and `ledger.subscribe()` to `createModuleBridge.ts`; pass `artifacts` + `completedMilestones` into `StarshipDeckMapModal.jsx`.
   - [ ] Build flagship CMOS / Semiconductor module consuming `n-doped-silicon`, `p-doped-silicon`, and `refined-copper`.
   - [ ] Sync `docs/ROADMAP.md`, `docs/SCIENTIFIC_AND_PROJECT_AUDIT.md`, fix 19 broken `docs/` links, add Wave 1 regression tests, and push `argon` when ready.
<!-- DYNAMIC_STATE_END -->
