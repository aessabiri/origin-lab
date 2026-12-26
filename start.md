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

- **Last Updated:** `2026-12-26 22:36 CET`
- **Active Branch & Git State:** `origincraft-v3` at **`acc4562`** (synced with `origin/origincraft-v3`; branched from `carbon` checkpoint **`9ad3051`**; pure `.md` handoff polish pushed on top). Private/test local files (`src/assets-test`, `src/assets-tests/`, `chat.pdf`, `origin_lab_bielefeld_pitch_team_funding_strategy.md`) untouched.
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors
  - **CI Judges:** `check-glb-licenses.mjs` (`15/15` `.glb`, `0` CC-BY-NC), `check-stoichiometry.mjs` (`125/125`, `Δ = 0`), `verify:modules` (`4/4`)
  - **Vitest (`npm test -- --run`):** **`67/67` suites (`340/340` tests)** green
  - **Vite Production Build:** `8.94s`, Main Entry Chunk **`62.76 kB < 220 kB`**, `BiologyApp` **`95.14 kB`**, lazy `KinematicBioViewport` **`97.15 kB`**, `ChemistryApp` **`118.89 kB`**, `ParticleLab` **`123.81 kB`**
  - **Live Headless Chromium CDP (`1280×720`):**
    - Deck 04 Biology Stop 1: `F₀F₁ ATP Synthase` (**`6,596 Atoms • 12 Draw Calls`**), bonus **`Kinesin-1 on Microtubule`** (**`4,444 Atoms • 6 Draw Calls`**, hover `Coiled Stalk & Secretory Cargo`), bonus **`CRISPR-Cas9 Gene Editor`** (**`4,873 Atoms • 6 Draw Calls`**, hover `SpCas9 REC Recognition Lobe`).
    - Deck 04 Biology Stop 5: full-width canvas with radial ClockworkBio backdrop (`hasBackdrop: true`, `0 px` overflow).
    - Deck 03 Chemistry `MoleculeViewer3D` (`3D & Spectra Dock`): `Clockwork`/`Goodsell` toggle active, live hover **`Oxygen (O)`**.
    - Deck 02 Particle & Deck 06 Planetary: `canvases: 1`, `0 px` overflow, **`0` console/GLSL errors**.
  - **WebGL Smoke Gate (`scripts/webgl-smoke.mjs`):** **`PASSED`** (`17` sweeps, `2` viewports, `0 px` overflow, `0` uncaught/shader errors).
  - **Guarded Line Headroom (`architecture_and_performance.test.js`):** `Spectroscope3D.jsx` **505/520**, `ProteinSynthesisStudio.jsx` **499/800**, `AnatomyCanvas.jsx` **518/600**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `AnatomyWorkbench.jsx` **525/550**, `Tutorials.jsx` **506/520**, `VesselVisuals.jsx` **57/100**.

### What Was Done This Session (`2026-12-26`, Branch `origincraft-v3`)
- **Phase 3 — Deck 03 Chemistry & Universal Codex Unification:** Added `src/core/OriginChemistryEngine.ts` (CPK packed-sphere ball-and-stick & vdW modes, non-interactive `covalent_bonds` so elements cleanly pick), `src/core/OriginSpecimenMachines.ts` (QCD valence quarks + gluon flux tubes), `src/core/OriginIconRecipes.ts` (`30` chem templates, `13` subatomic, all `11` `INITIAL_CLADOGRAM` IDs), and `src/components/ui/OriginCraftIcon.jsx`. Upgraded `MoleculeViewer3D.jsx`, `Spectroscope3D.jsx` (`505/520`), and `ChemicalIcon.jsx` with `Clockwork`/`Goodsell` toggles and hover cards.
- **Phase 4 — Deck 02 Particle & Deck 06 Planetary Unification:** Wrapped `ParticleIcon.jsx` (automatically unifying all 306 Universal Codex cards via `Codex.jsx`) and all 11 cladogram cards in `PlanetarySubViews.jsx` with `<OriginCraftIcon>`.
- **Biology Stop 5 Polish + Bonus Hero Nanomachines:** Added `src/biology-lab/kinematics/machines/bonusHeroMachines.ts` (`kinesin_microtubule` `4,444/6`, `crispr_cas9` `4,873/6`) with Stop 1 switcher in `KinematicBioViewport.jsx` (plus guarded `prevMolIdRef` mount-effect fix), and `src/biology-lab/utils/anatomyHoverPicker.js` + radial studio backdrops + floating `Anatomical Hover Card` in `OrganIncubatorChamber.jsx` and `BoneOssificationStudio.jsx`.
- **Hover Picking Precision & Tests:** Added optional `interactive?: boolean` and exact per-atom hit spheres for small domains (`count <= 14`) in `src/core/OriginCraftEngine.ts` (fixing water `O`/`H` and Heme B `+Z Oxygen` / `-Z Iron` precision). Added `src/test/origincraft_unification_phases3_4.test.jsx` (`7/7`) and raised lazy Command Palette `waitFor` timeout to `6000ms` in `glass_lab_2_1_spatial_power_user.test.jsx`.

### Next Session Queue (Handoff Checklist)
1. **Visual Playtest on `origincraft-v3` (`npm run dev`):**
   - Deck 04 Biology Stop 1: switch between `ATP Synthase`, `DNA Replication Fork`, bonus **`Kinesin-1`**, and bonus **`CRISPR-Cas9`**; test subunit hover cards, `Clockwork`/`Goodsell`, `Cutaway`, and speed toggle.
   - Deck 04 Biology Stop 5: verify full-width radial backdrop + floating `Anatomical Hover Card` on organs/bones.
   - Deck 03 Chemistry (`3D & Spectra Dock`) & Universal Codex (`[C]`): verify `MoleculeViewer3D` (`Clockwork`/`Goodsell`, `Ball & Stick`/`CPK Space`, exact `O`/`H`/`Fe` hover cards) and `Spectroscope3D` on `proton` & `water`.
   - Deck 02 Particle & Deck 06 Planetary: verify idle-upgraded `OriginCraftIcon` badges & 11 cladogram cards.
2. **Merge `origincraft-v3` → `carbon`:** Open PR (`origincraft-v3` → `carbon`) or fast-forward merge once playtested.
3. **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding (Final Release):** Drop `16:9` AI clips into `public/videos/` and wire into dormant `data-briefing-slot` hooks (`StartPage.jsx`, `Tutorials.jsx`).
<!-- DYNAMIC_STATE_END -->
