# Origin Lab — Developer & Session Handoff Guide

**Last Updated:** December 4, 2026 · **Branch:** `argon` · **Status:** All P0–P4 Audit Roadmap Items **Done**, Working Tree Clean

---

## 1. Current Git & Privacy State

* **Active Local Branch:** `argon` (`6` feature commits ahead of `origin/argon`, plus this handoff commit — intentionally **unpushed**).
  * `99f1488` — `perf(core,anatomy,audio): lazy-load shell modals, debounce persistence & share GLB cache`
  * `282a0c2` — `chore(arch,ci): prune unused R3F deps, split 3D monoliths & add WebGL/bundle CI gates`
  * `5f9b025` — `fix(biology,audio): restore chamberSpecimenModels imports, defer AudioListener & smoke-test all 6 labs`
  * `0cb0805` — `feat(science): 118-element Periodic Table icons/symbols, P0 scientific accuracy patch & repo audit doc`
  * `d4a1b32` — `feat(phase8): unified ledger policy, branching Darwinian niches, 2D Petri dish & Hill O2 physiology`
  * `0888fcf` — `feat(phase9): responsive 1280px/tablet ergonomics, collapsible anatomy workbench & multi-viewport WebGL gate`
* **To Publish When Ready:** Run `git push origin argon`.
* **Privacy Guardrail (CRITICAL):** `chat.pdf` and `origin_lab_bielefeld_pitch_team_funding_strategy.md` are local-only, git-ignored (`!!` in `git status --ignored -s`). **Never** force-add (`git add -f`) or commit them.

---

## 2. Verified Baseline & Quick Health Check

```bash
# 1. Start local dev server (http://localhost:5173)
npm run dev

# 2. Run full automated test suite (49 suites / 253 tests)
npm test -- --run

# 3. Build production bundle & verify < 220 kB entry budget (currently 185.12 kB)
npm run build && node scripts/check-bundle-budget.mjs

# 4. Run multi-viewport 6-lab Headless Chromium WebGL smoke check (1280x720 + 1024x768)
node scripts/webgl-smoke.mjs
```

**Verified Baseline:**
* **Vitest:** `49/49` suites, `253/253` tests passing (`0` failures)
* **Entry Bundle:** `185.12 kB < 220 kB` (`-61%` from original `474.32 kB`; `63` unused R3F packages pruned)
* **WebGL CI Smoke Gate:** `12/12` lab/viewport sweeps (`1280×720` Laptop & `1024×768` Tablet × all 6 labs), `maxOverflowPx: 0`, `0` uncaught exceptions, `0` WebGL shader errors
* **IP Hygiene:** `0` runtime `CC-BY-NC` meshes (MIT procedural kidneys + verified `CC-BY-4.0` EMBL-EBI AlphaFold DB v6 + `CC0` RCSB PDB + `CC-BY-SA 4.0` LUMC/Z-Anatomy in [`CREDITS.md`](../CREDITS.md))

---

## 3. Summary of Completed Work (Phases 7.7 → 9)

1. **Architecture, Performance & CI (`99f1488`, `282a0c2`, `5f9b025`):**
   * Lazy-loaded `LabNotebook`, modals, and `timeCapsule.js`; split `data-matter-catalog` & `ui-particle-icons` in [`vite.config.mjs`](../vite.config.mjs).
   * Added debounced persistence ([`src/utils/debouncedStorage.js`](../src/utils/debouncedStorage.js)), shared Draco/GLB prototype cache ([`src/utils/glbAssetCache.js`](../src/utils/glbAssetCache.js)), and unified audio hygiene ([`src/utils/cosmicAudioBus.js`](../src/utils/cosmicAudioBus.js)).
   * Split 3D monoliths (`CockpitSceneBuilder`, `AnatomyCanvas`, `PlanetaryView`, `organelle3DFactory`, `chamberVisualEffects`) and pruned all unused `@react-three/*` & `postprocessing` dependencies.
2. **P0 Scientific Accuracy & 118-Element Periodic Table (`0cb0805`):**
   * Backfilled all `118` IUPAC chemical symbols & mapped all `118` elements in [`src/constants/particles.js`](../src/constants/particles.js) and [`src/constants/periodicTableLayout.js`](../src/constants/periodicTableLayout.js); added luminous Madelung/Bohr SVG icons inside every tile + live hover Quantum Inspector in [`src/particle-lab/components/PeriodicTable.jsx`](../src/particle-lab/components/PeriodicTable.jsx).
   * Replaced AlphaFold DB structures with genuine EMBL-EBI v6 **`AF-P68871-F1` (`HBB`, 147 AA, mature β6 `GLU`)** and **`AF-Q15858-F1` (`SCN9A` `NaV1.7`)** in [`public/proteins/alphafold_structures.json`](../public/proteins/alphafold_structures.json); surfaced the monomeric preprocollagen `pLDDT 52.72` note.
   * Fixed Cosmology (*"eight planets"*, Venus `177.4°` retrograde tilt, BBN `< 200 Myr` gating), Nuclear/Particle (`⁵⁶Ni → ⁵⁶Fe`, `A=63` s-process `⁶³Cu`, lepton-flavor conservation `ν_μ`/`ν_τ`, LHC Higgs branching, `Lr` `7p¹`), and Chemistry stoichiometry (`Si + O₂`, conserved `H₂SO₄` electrorefining, atom-balanced glutamate, `2'-OH` DNA reduction).
3. **Phase 8 — Economy, Emergence & Physiology (`d4a1b32`):**
   * **P1:** Unified 3-mode Universal Ledger conservation policy (`Standard`, `Strict Mass`, `Blueprint`) in [`src/store/inventory.js`](../src/store/inventory.js) + 1-click toggle pill in [`src/components/CosmicCommandBar.jsx`](../src/components/CosmicCommandBar.jsx).
   * **P2:** Branching Mesozoic Sauropsida vs. Synapsida niche competition with K-Pg ecological release (`1.75×` Cenozoic radiation) + Walker Carbonate-Silicate Weathering Thermostat & Snowball Ice-Albedo Hysteresis in [`src/store/planetaryStore.js`](../src/store/planetaryStore.js) & [`src/components/planetary/PlanetarySubViews.jsx`](../src/components/planetary/PlanetarySubViews.jsx).
   * **P3:** Mounted the live 2D Darwinian Microbial Petri Dish ([`src/biology-lab/components/assembly/DarwinianPetriDish.jsx`](../src/biology-lab/components/assembly/DarwinianPetriDish.jsx)) inside Biology Stop 3 (`cell`) with dark-field Canvas microscopy, 30s Stress Certification, and 1-click *"Seed Fittest Survivor to Earth"*.
   * **Scale 5 Physiology:** Added nonlinear Hill `O₂`-Hemoglobin dissociation (`n = 2.7`, `P₅₀ = 26.6 mmHg`) + Bohr acidosis shift in [`src/anatomy-lab/store.js`](../src/anatomy-lab/store.js).
4. **Phase 9 — Responsive Ergonomics & Multi-Viewport CI (`0888fcf`):**
   * **P4:** Made `AnatomyWorkbench` responsive & collapsible (`Collapse Workbench` / `Expand Workbench`), surfaced Hill `SaO₂`/`P₅₀` telemetry, tightened `ChemistryApp`, `LabSidebar`, `ParticleLab`, `Navigation`, and `CosmicCommandBar`, and upgraded [`scripts/webgl-smoke.mjs`](../scripts/webgl-smoke.mjs) to enforce `0` horizontal overflow across `1280×720` and `1024×768`.

---

## 4. Guardrails to Preserve in Future Sessions

* **100% Raw Three.js:** Do not add `@react-three/fiber` or `@react-three/drei`.
* **Line-Count Guardrails ([`src/test/architecture_and_performance.test.js`](../src/test/architecture_and_performance.test.js)):**
  * `AnatomyCanvas.jsx < 600`, `PlanetaryView.jsx < 310`, `organelle3DFactory.js < 760`, `chamberVisualEffects.js < 380`, `CockpitSceneBuilder.js < 1100`.
* **Public Contracts:** `STARSHIP_DECKS` length `6`, `CockpitRig.interactiveButtons` length `10`, `INITIAL_CLADOGRAM` length `11`, `TIME_CAPSULE_VERSION === '2.0.0-argon'`, `0` runtime `CC-BY-NC` meshes, entry JS chunk `< 220 kB`.

---

## 5. Optional Phase 10+ Ideas (When Ready to Expand)

1. **Arrhenius Rate Kinetics & Reversible `ΔG` Equilibrium** in Chemistry Lab (`k = A exp(-E_a / RT)`).
2. **Physical CMOS Transistor Switching** (`PMOS` + `NMOS` using `p-doped-silicon` & `n-doped-silicon`) in the Silicon Logic Bench module (`src/modules/_template/`).
3. **Community Hub SDK Phase 2:** Worker / sandboxed `iframe` isolation for untrusted third-party module uploads.
