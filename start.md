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

- **Last Updated:** `2026-12-08 00:24 CET`
- **Active Branch & Git State:** `carbon` (branched cleanly from up-to-date `argon @ 9764ac6`) — Phase 13 (Waves 1–5) verified, committed, and pushed to `origin/carbon` (clean working tree; private ignored files `chat.pdf` & `origin_lab_bielefeld_pitch_team_funding_strategy.md` untouched).
- **Verified Health Baseline:**
  - **TypeScript (`npm run typecheck`):** `tsc --noEmit` `0` errors across all `40` `.ts`/`.tsx` files
  - **Binary IP & Stoichiometry Judges:** `scripts/check-glb-licenses.mjs` (`0` `CC-BY-NC` nodes across `15` `.glb` files on disk) + `scripts/check-stoichiometry.mjs` (`88/88` reactions `Δ = 0`)
  - **Vitest:** `53/53` suites, `272/272` tests passing
  - **Vite Production Build:** `5.74s`, Entry Chunk `187.24 kB < 220 kB` (`ChemistryApp` `132.26 kB`, `Universe` `153.40 kB`, `planetUniformBridge` `15.64 kB`)
  - **WebGL & Causal Smoke:** `15` view sweeps (`1280×720` & `1024×768` + 3 Deck 7 modules) + `4`-deck causal biosphere stability sweep (`canvases: 1 <= 2`) + `3` cosmic epochs (`BIG_BANG` `133.3 ms`, `PLASMA` `203.0 ms`, `STELLAR_DAWN` `407.6 ms` on SwiftShader; `< 18.2 ms` hardware GPU gate), `0` overflow, `0` uncaught errors, `0` shader errors
  - **Guarded Line Headroom:** `AnatomyCanvas.jsx` **517/600**, `PlanetaryView.jsx` **299/310**, `CockpitSceneBuilder.js` **1080/1100**, `organelle3DFactory.js` **738/760**, `chamberVisualEffects.js` **348/380**, `VesselVisuals.jsx` **57/100**

### What Was Done This Session (`2026-12-06` → `2026-12-07`)
- **Phase 10 (`c028183`..`a47bf35`):** Evergreen `start.md` protocol, P0 stabilization (`AnatomyCanvas` decompression, standing `1.75 m` 23-subgroup drag-snap, `DarwinianPetriDish` `colonyNonce`, State Triad persistence), P1 cosmic/nuclear/Hill/Archean-Snowball accuracy, P2 Arrhenius $k(T)$ & reversible $\Delta G$ chemistry, NIH HuBMAP kidneys + NASA Bennu + 18 PubChem 3D conformers + NIST spectra + Rayleigh/Aurora shaders, and SDK v1.1 + `cmos-alu-lab`.
- **Phase 11 Wave 1 (`86c28db` — Complete Clinical 3D HuBMAP Organ Suite):** Downloaded & Draco-compressed (`26.6 MB → 4.57 MB`, `-83%`, 436 intact meshes) NIH HuBMAP HRA `CC-BY 4.0` clinical 3D Heart (`v1.3`), Lungs (`v1.2`), Liver (`v1.2`), Allen Human Brain (`v1.4`), and Kidneys (`v1.2`); created `hubmapOrganSuiteLoader.js` (with MIT procedural fallbacks), added Brain Chamber in Biology Stop 5 and `HuBMAP Organ Dissection Focus` in Anatomy Lab, and updated `CREDITS.md` / `CreditsModal.jsx`.
- **Phase 11 Wave 2 (`d6d31d6` — Deck 7 Programmable Starship Guidance CPU):** Built `src/modules/starship-cpu-lab/` chaining `cmos-alu-lab.starship_alu_4bit` → `starship-cpu-lab.guidance_cpu_ic` with 6T-SRAM `R0..R3` registers, 8-opcode micro-assembler, 3 orbital guidance ROMs, and raw Three.js 3D silicon bus die (`CpuWaferBus3D.tsx`).
- **Phase 11 Wave 3 (`453e933` — WebGPU Compute & Frame-Budget CI Gate):** Added progressive WGSL compute particle advection (`WebGPUParticleCompute.ts`) for `PlasmaStage` & `BigBangStage` with automatic WebGL2 GLSL fallback, and upgraded `scripts/webgl-smoke.mjs` with cosmic epoch & Deck 7 module sweeps + dual-tier frame-time enforcement.
- **Phase 11 Wave 4 (`5a96051` — SDK Phase 2 Isolated Web Worker Sandbox):** Built `workerSandbox.ts` (64 KB payload cap, 60 msg/s rate limit, 3 s watchdog termination, XSS-free schema sanitization, bridge RPC mediation), `SandboxedModuleView.jsx`, and reference Worker-sandboxed module `src/modules/orbital-mechanics-worker/`.
- **Phase 11 Wave 5 (Regression Suite, Docs & Remote Push):** Added `phase11_organs_cpu_webgpu_sandbox.test.jsx`, fixed `CpuWaferBus3D.tsx` light position assignment, synced `ROADMAP.md` & `COMMUNITY_HUB_ARCHITECTURE.md`, verified `51/51` suites + build + WebGL smoke, and pushed `argon` to `origin/argon`.
- **Master Engineering Chronicle (`50a5835`):** Reconstructed the complete 15-month, 200-commit R&D timeline (`2025-09-11` → `2026-12-07`, Eras 1–5 & Phases 1–11) into `CHANGELOG.md`, indexed it in `docs/README.md`, and wired automatic append-only updates into `start.md` §4.
- **Phase 12 (`6721b3b`, `1efcb30`, `0a7d686` + Wave 4 — Flagship Chemistry Lab Overhaul):**
  - **Wave 1 (`6721b3b`):** Henderson-Hasselbalch buffered pH + colorimetric indicators (`titrationEngine.js`), Clausius-Clapeyron pressure-dependent boiling points (`phaseChanges.js` + `0.1 atm` vacuum dial), Quick-Dose (`1 mol / 5 mol / Stoich`), 1-click `+ Pour` sidebar dosing, and dockable `💧 Titration Burette`.
  - **Wave 2 (`1efcb30`):** Raw Three.js 3D PBR borosilicate glassware (`Vessel3DCanvas.jsx`) with `LatheGeometry` vessels, `InstancedMesh` bubbles, Miller-Urey 3D lightning, electrodes & heater coil; decompressed `VesselVisuals.jsx` (`704 → 57` lines via `visuals/svgGlasswareShapes.jsx`); added live `VAC / atm` pressure badge.
  - **Wave 3 (`0a7d686`):** Built `nistIrSpectra.js` (NIST SRD 69 FTIR `4000–500 cm⁻¹` Lorentzian evaluator) and `ReactionSpectraPanel.jsx` (`⚡ Ea/ΔG` reaction-coordinate oscilloscope, `🌈 NIST FTIR`, `📈 Titration` S-curve), auto-synced `MoleculeViewer3D.jsx` to the selected vessel, docked both in `ChemistryApp.jsx`, and credited NIST SRD 69.
  - **Wave 4 (Regression Suite & Docs Sync):** Added `src/test/phase12_chemistry_3d_titration_ftir.test.jsx` (`52/52` suites / `268/268` tests), synced `CHANGELOG.md`, `docs/ROADMAP.md`, and `start.md` §5, and pushed `argon` to `origin/argon`.
- **Phase 13 (`carbon`, `f77442a`, `32e7e80`, `07f959a`, `92e5651` + Wave 5 — Causal Closure, Binary IP Cleanroom & Compiler/Sandbox Hardening):**
  - **Wave 1 (`f77442a`):** Physically stripped `Kidney.l` & `Kidney.r` (`CC-BY-NC 4.0`, `18.7 KB`) from `public/models/visceral.glb` via `scripts/prune-glb-ip.mjs` and wired `scripts/check-glb-licenses.mjs` into CI (`0` NC nodes on disk).
  - **Wave 2 (`32e7e80`):** Added `sodium-acetate` & `ammonium-chloride`, created `speciesFormulaRegistry.js`, balanced all `88/88` reactions (`Δatoms = 0`), blocked 1-step elemental shortcuts in `strict` mode, upgraded `data.test.js`, and wired `scripts/check-stoichiometry.mjs` into CI.
  - **Wave 3 (`07f959a`):** Decoupled `uIceFraction`, `uCivLights`, `uO2Atm`, `uCO2Atm` in `EarthShaders.ts` via `planetUniformBridge.js` (fixing frozen warm Proterozoic & Phanerozoic dinosaur city lights), synced Deck 1 `EarthStage.ts` live to `planetaryStore.js`, and disposed all 6 geometries + 6 materials in `PlanetGlobe3D.jsx`.
  - **Wave 4 (`92e5651`):** Added strict `tsconfig.json` + `tsc --noEmit` CI gate (`0` errors across 40 `.ts`/`.tsx` files) and hardened `workerSandbox.ts` (production Worker-only enforcement, $O(\text{limit})$ `estimatePayloadBytes`, deny-by-default manifest RPC `permissions`).
  - **Wave 5 (Causal Smoke, RedServer Deployer & Docs Sync):** Upgraded `scripts/webgl-smoke.mjs` with cross-deck canvas stability check, added `scripts/deploy-redserver.sh` (verified via `--dry-run`), added `src/test/phase13_ip_stoichiometry_planet_sandbox.test.jsx` (`53/53` suites / `272` tests), synced `CHANGELOG.md`/`ROADMAP.md`/`start.md`, and pushed `origin/carbon`.

### Remaining / Next-Session Goals (Deferred Backlog)
1. **Phase 14 Candidate — Standalone SDK Verifier CLI (`npx origin-sdk verify`) & WebGPU Morphogenesis:** Portable contract/sandbox verifier for external Deck 7 module authors + reaction-diffusion Turing patterns on Deck 6.
2. **Zero-Downtime RedServer (`:8080`) Live Cutover:** Activate `bash scripts/deploy-redserver.sh` once OptiPlex 5060 RedServer (`192.168.178.109`) is powered back on.
<!-- DYNAMIC_STATE_END -->
