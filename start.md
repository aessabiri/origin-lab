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

- **Last Updated:** `2026-12-07 18:50 CET`
- **Active Branch & Git State:** `argon` — All Phase 10 Waves 0–5 verified & committed locally (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **Vitest:** `50/50` suites, `260/260` tests passing
  - **Vite Production Build:** `5.87s`, Entry Chunk `186.50 kB < 220 kB` (`pubchemConformers` lazy `13.08 kB`, `cmos-alu-lab` lazy `15.37 kB`)
  - **WebGL Smoke:** `12/12` lab sweeps (`1280×720` & `1024×768`), `0` overflow (`maxOverflowPx: 0`), `0` uncaught errors, `0` shader errors
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **496/600**, `PlanetaryView.jsx` **299/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**

### What Was Done This Session (`2026-12-06` → `2026-12-07`)
- **Wave 0 (`c028183`):** Established evergreen `start.md` session protocol & `gemini.md` trigger hook.
- **Wave 1 (`486ff38` — P0 Stabilization):** Decompressed `AnatomyCanvas.jsx` (`599 → 496`), aligned standing `1.75 m` `ANATOMICAL_DROP_ZONES` across all 23 `ALL_206_BONES` subgroups, fixed `DarwinianPetriDish` 100 ms wipeout race (`colonyNonce`), completed State Triad persistence (`anatomy-lab/store.js` `partialize`, `timeCapsule.js`, `storeReset.js`, `progressionStore.js`, `inventory.js`), and closed Campaign mode/economy leaks.
- **Wave 2 (`5a534ef` — P1 Scientific & Cosmic/Planetary Accuracy):** Removed fictional 2nd moon & fixed `EarthStage.ts` GPU disposal, synced `UniverseSimulationView.jsx` purity/clock selectors, balanced `²⁸Si + ⁴He → ³¹P + ¹H` + Campaign astrophysical gates in `AlphaColliderPanel.jsx`, matched `'alveolar_hypoxia'` Hill `52 mmHg` drop & Collagen I skeletal load, initialized anoxic Archean air (`O₂: 0.15%, CO₂: 2.5%`) + Snowball volcanic `CO₂` thaw + `1x/10x/25x` warp controls.
- **Wave 3 (`59bb3c8` — P2 Arrhenius Chemistry & Studio Polish):** Implemented exponential Arrhenius $k(T)$, `-35%` catalyst barrier reduction, and Gibbs $\Delta G / K_{\text{eq}}$ reversible equilibria (`Haber`, `Carbonic Acid`, `Ammonium Hydroxide`), wired Fume Hood toggle, `hasPressureControl`, fractional distillation cutoff, real `THREE.Plane` Haversian cross-section clipping, and removed orphaned `biology-lab/utils/renderer.js`.
- **Wave 4 (`f79dad9` — Open-Science 3D Assets & Shaders):** Integrated NIH HuBMAP HRA v1.2 clinical 3D kidneys (`hubmap_kidney_l/r/vasculature.glb`, `CC-BY 4.0`, MIT procedural fallback preserved), NASA OSIRIS-REx Bennu asteroid (`nasa_bennu.glb`, Public Domain), 18 PubChem 3D MMFF94s conformers (`pubchemConformers.js`, `CC0`, including 24-atom chair `α-D-Glucose` & 37-atom `AMP`), authentic NIST ASD `380–750 nm` optical spectra (`nistSpectralLines.js`), Rayleigh/Mie/Aurora/Night-Lights planetary shaders in `EarthShaders.ts`, and updated `CREDITS.md` / `CreditsModal.jsx`.
- **Wave 5 (SDK v1.1, Flagship CMOS Module, Docs, CI & Regression Suite):** Upgraded `createModuleBridge.ts` & `types.ts` (`getPolicy`, atomic `consumeBatch`, auto-disposed `subscribe`), added `blueprint` prerequisite checks & milestone display in `StarshipDeckMapModal.jsx`, built flagship 7th module `src/modules/cmos-alu-lab/` (raw Three.js 3D MOSFET die + zero-contention PMOS/NMOS gate bench + 80T 4-bit Ripple-Carry Starship ALU), synced `docs/` & `.github/workflows/ci.yml`, and added `src/test/phase10_stabilization_arrhenius_cmos.test.jsx`.

### Remaining / Next-Session Goals (Phase 11 — DevOps & Production Engineering Backlog)

1. **GPU Frame-Time & Shader Compilation CI Gate:** Extend Headless Chromium WebGL telemetry to assert sustained `≥ 55 FPS` / `< 16.6 ms` frame budgets across `BIG_BANG` detonation, `PLASMA`, and `STELLAR_DAWN` camera sweeps.
2. **WebGPU Compute Shader Pipeline & Progressive WebGL2 Fallback:** Offload high-density MHD & relativistic inflation particle advection (`PlasmaStage`, `BigBangStage`) to WebGPU compute buffers with transparent WebGL2 GLSL fallback.
3. **Zero-Downtime RedServer (`:8080`) Systemd & Tailscale Funnel Deploy:** Automate atomic `dist/` release swap behind RedServer's self-healing `systemd` (`Restart=always`) service and Tailscale Funnel HTTPS ingress (`https://redserver.tail2cd01a.ts.net/`).
4. **SDK Phase 2 Sandboxing & Remote Sync:** Design Worker/iframe isolation for untrusted third-party community modules, and run `git push origin argon` when requested by the user.
<!-- DYNAMIC_STATE_END -->
