# Origin Lab — Developer & Session Handoff Guide

**Last Updated:** December 26, 2026 (`22:36 CET`) · **Branch:** `origincraft-v3` (`acc4562`, pushed to `origin/origincraft-v3`; `carbon` checkpoint at `9ad3051`) · **Package:** `origin-lab@1.0.0-carbon` · **Status:** Phases 1–22 + Glass-Lab 2.0/2.1 + Waves A–C + OriginCraft Bio v2 + OriginCraft v3 Phases 3–4 (Chemistry, Codex, Particle, Planetary, Stop 5 Hover Polish & Bonus Hero Nanomachines `Kinesin-1` / `CRISPR-Cas9`) Complete, Verified & Handed Off

---

## 1. Current Git, Branch & Privacy State

* **Active Development Branch:** `origincraft-v3` (`acc4562`, synced with `origin/origincraft-v3`); mainline `carbon` checkpointed at `9ad3051` (`origin/carbon`).
* **Active Mainline Reference:** Merge `origincraft-v3` into `carbon` after visual playtest.
* **Live Rolling State:** Always read [`start.md`](../start.md) §5 first at the start of any session and [`CHANGELOG.md`](../CHANGELOG.md) for permanent reverse-chronological history.
* **Privacy Guardrail (CRITICAL):** `chat.pdf` and `origin_lab_bielefeld_pitch_team_funding_strategy.md` are local-only, git-ignored (`!!` in `git status --ignored -s`). **Never** read them into tracked files, force-add (`git add -f`), or commit them.

---

## 2. Verified Baseline & Full CI Judge Battery

```bash
# 1. Start local dev server (http://localhost:5173)
npm run dev

# 2. Run strict TypeScript, Binary GLB IP, Stoichiometry & Module SDK judges
npm run typecheck
node scripts/check-glb-licenses.mjs
node scripts/check-stoichiometry.mjs
npm run verify:modules

# 3. Run full Vitest suite (67 suites / 340 tests)
npm test -- --run

# 4. Build production bundle & verify < 220 kB entry budget + multi-viewport WebGL smoke
npm run build && node scripts/check-bundle-budget.mjs && node scripts/webgl-smoke.mjs
```

**Verified Baseline (`origincraft-v3`):**
* **TypeScript:** `tsc --noEmit` `0` errors across all `.ts`/`.tsx` files
* **Vitest:** `67/67` suites, `340/340` tests passing (`0` failures)
* **Entry Bundle:** **`62.76 kB < 220 kB`** (`BiologyApp` `95.14 kB`, lazy `KinematicBioViewport` `97.15 kB` housing 21+2 ClockworkBio machines + `OriginCraftEngine`, `ChemistryApp` `118.89 kB`, `ParticleLab` `123.81 kB`, `BASE_URL`-safe public asset paths via `resolvePublicAssetUrl`)
* **Live Chromium CDP (`1280×720`):** `F₀F₁ ATP Synthase` `6,596/12`, `Kinesin-1` `4,444/6`, `CRISPR-Cas9` `4,873/6`, Chemistry `MoleculeViewer3D` live `Oxygen (O)` hover card, Stop 5 radial backdrop, `0 px` overflow, `0` console/GLSL errors
* **IP, Stoichiometry & SDK Hygiene:** `0` `CC-BY-NC` binary `.glb` nodes across `15` `.glb` files; `125/125` Cantera-Lite reactions `Δ = 0`; `4/4` Deck 7 SDK modules verified
* **WebGL CI Smoke Gate:** `PASSED` (`17` sweeps across `1280×720` & `1024×768`, `maxOverflowPx: 0`, `0` uncaught/shader errors)

---

## 3. Core Architecture Snapshot (Phases 1 → 22)

1. **Deck 01 — Bridge, Progressive Galaxy Astrogation (`[M]`) & Kinematic Steering (`[F]`):** Panoramic 3D Starship Cockpit (`CockpitSceneBuilder.js` + live Astrogation MFD in `cockpitCanvasHud.js`), 10 milestone-unlocked sectors (`48.0 → 0.0 kly`) + 2 anomaly harvest spurs, 4 surveyable Candidate Exoplanets (`Earth Sol-III 1.00G`, `Kepler-452b 1.65G`, `TRAPPIST-1e 2.4× UV`, `Gliese-667Cc 68 mmHg pO₂ / 254 K Snowball`), and zero-allocation `FlightController.ts`.
2. **Deck 02 — Particle Lab & 16-Channel Alpha/s/r-Process Collider:** Unified OLED `h-11` canvas bar, 118-element Periodic Table, 3D Quantum Orbitals, and interactive Geiger-sonified `☢️ Decay`.
3. **Deck 03 — Chemistry Lab:** `125/125` Lavoisier-balanced Arrhenius/Gibbs/Clausius-Clapeyron reactions (`32+` elements), 3D PBR borosilicate glassware, NIST SRD 69 FTIR, PubChem 3D conformers, and compact `<select>` dose/kinetics controls.
4. **Deck 04 — Biology 5-Stop Organogenesis:** AlphaFold DB + 64-codon translation, Cryo-EM organelles, Stop 3 Darwinian Petri Dish & UV/Osmotic/Anoxic Stress Trials, and `⚙️ Bio Tools` popover.
5. **Deck 05 — 206-Bone Anatomy Lab:** Clinical LUMC CT osteology + NIH HuBMAP 3D Organ Suite (`CC-BY 4.0`), Hill $O_2$ / Frank-Starling physiology presets, opt-in ECG pulse audio, 1-tap `TAP / DRAG` tablet organ snapping, and collapsible `Advanced Biomechanics & Pathology`.
6. **Deck 06 — Planetary Biosphere & Turing Morphogenesis:** Physical GLSL atmosphere/ice/aurora shaders, Walker silicate thermostat, K-Pg contingency, Gray-Scott Turing reaction-diffusion (`turingMorphogenesisCompute.ts` + WGSL), and Human Birth Awakening.
7. **Deck 07 — Open Modular Payload Hub (`src/core/bridge/` & `src/modules/`):** 4-Bit CMOS ALU, Programmable Starship Guidance CPU, Isolated Web Worker Orbital Solver, and standalone `npm run verify:modules` CLI judge.
8. **Unified Cross-Lab Codex, 6-Deck Universal Academy, 32-Quest Starship Log & Procedural Audio Bus:** 306-item 3-tab Codex (`[C]`), 32 quests with real ledger rewards, and shared WebAudio synthesis (`0` KB audio assets).

---

## 4. Guardrails to Preserve in Future Sessions

* **100% Raw Three.js:** Never install `@react-three/fiber`, `@react-three/drei`, or `postprocessing`.
* **Line-Count Guardrails ([`src/test/architecture_and_performance.test.js`](../src/test/architecture_and_performance.test.js)):**
  * `AnatomyCanvas.jsx < 600` (`518`), `PlanetaryView.jsx < 310` (`272`), `organelle3DFactory.js < 760` (`738`), `chamberVisualEffects.js < 380` (`348`), `Spectroscope3D.jsx < 520` (`505`), `ProteinSynthesisStudio.jsx < 800` (`499`), `AnatomyWorkbench.jsx < 550` (`525`), `Tutorials.jsx < 520` (`506`), `VesselVisuals.jsx < 100` (`57`).
* **Public Contracts:** `STARSHIP_DECKS` (`6`), `CockpitRig.interactiveButtons` (`10`), `INITIAL_CLADOGRAM` (`11`), `TIME_CAPSULE_VERSION === '2.0.0-argon'`, `0` `CC-BY-NC` binary nodes, entry JS chunk `< 220 kB`.

---

## 5. Next Session Playtest, Merge & Final Milestone (Phase 23)

* **Handoff Playtest Checklist (`origincraft-v3`):**
  1. Biology Stop 1: switch `ATP Synthase` / `DNA Replication` / bonus `Kinesin-1` / `CRISPR-Cas9`, test subunit hover cards, `Clockwork`/`Goodsell`, `Cutaway`, speed toggle.
  2. Biology Stop 5: verify full-width radial backdrop & floating `Anatomical Hover Card` across organs/bones.
  3. Chemistry (`3D & Spectra Dock`) & Codex (`[C]`): verify `MoleculeViewer3D` (`O`/`H`/`Fe` hover cards, `Ball & Stick`/`CPK Space`) and `Spectroscope3D` (`proton` & `water`).
  4. Particle (`02`) & Planetary (`06`): verify unified `OriginCraftIcon` badges across subatomics and all `11` cladogram cards.
* **Merge Gate:** Fast-forward or PR merge `origincraft-v3` → `carbon` once visually verified.
* **Phase 23 — AI Cinematic Videos, Intro Flow & Interactive Onboarding:** Drop-in lazy `<video>` briefing slots in `public/videos/` (resolved via `resolvePublicAssetUrl('/videos/...')` with `0 kB` JS bundle impact) + final Tutorial / First-Visit Micro-Coach polish once AI videos are generated.
