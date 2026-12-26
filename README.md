# 🌌 Origin Lab (`v1.0 Carbon`) — Reclaiming Deep Science Through From-Scratch 3D Simulation

> **The Antidote to AI Cognitive Debt:** In an era of instant AI answers, learners get polished outputs without ever building the mental models required to recreate or debug the underlying systems. **Origin Lab** is an open-core, multi-scale 3D scientific game and **modular simulation hub** where knowledge is earned by building reality from first principles—from quarks and Arrhenius chemistry to 3D protein folding, a 206-bone human rig, planetary evolution, and community-engineered disciplines.

---

## 🧭 Architecture: 6 Core Pillars + Open Modular Payload Hub

```mermaid
flowchart LR
    U["🌌 Living Background Universe\n(3D Starship Cockpit • 6 GLSL Epochs)"] -.->|Nucleosynthesis\nH, C, N, O, Si, Cu, Ca, P, Fe| L["🧪 Core Labs\n(Particle • Chemistry • Biology)"]
    L -->|5-Stop Organogenesis| A["🦴 206-Bone Anatomy Lab\n(Macro-Architect & Genome Compiler)"]
    A -->|Panspermia Seed| E["🌍 Planetary Evolution\n(Hadean ➔ Anthropocene)"]
    L -.->|ModuleBridgeProps SDK| M["🧩 Community Payload Hub\n(src/modules/ • Electronics, Networking, Quantum)"]
    M -.->|Verified Artifacts| U
```

---

### 🌌 1. Cosmos View, Galaxy Astrogation & Kinematic Ship Steering (`USV Demiurge Ark`)
* **Panoramic 3D Captain's Bridge ([CockpitSceneBuilder.js](src/universe-simulation/CockpitSceneBuilder.js)):** 85%+ unobstructed canopy view, translucent smoked-glass MFD wings, 6 floating 3D holograms, 3D warp throttle lever, 10 physical raycasted 3D buttons, and an unobtrusive top-right Guided Objective + Galaxy + Steering HUD pill.
* **Progressive Galaxy Astrogation (`[M]`), 4 Candidate Exoplanets & Lightweight Ship Steering (`[F]`):** 10 milestone-unlocked galactic sectors (`48.0 → 0.0 kly` approaching your Target World) + 2 anomaly harvest spurs + 4 surveyable Candidate Exoplanets (`Sol-III 1.00G`, `Kepler-452b 1.65G`, `TRAPPIST-1e 2.4× UV`, `Gliese-667Cc 68 mmHg pO₂`) in a zero-WebGL OLED SVG chart (`GalaxyAstrogationModal.jsx`), coupled to zero-allocation kinematic ship flight (`FlightController.ts`), live 3D Cockpit Astrogation MFD, and `0.85s` autopilot hyperspace jump.
* **6 Custom GLSL Cosmic Epochs:** `BIG_BANG` (Meta-Void & Mandelbulb Nexus with GPU-safe 36k relativistic detonation) → `PLASMA` (QCD filaments & 12 Hadron confinement bubbles) → `STELLAR_DAWN` (JWST Pop III hypergiants & Herbig-Haro jets) → `GALAXY_FORMATION` (AGN SMBH + Web Worker 4-arm spiral) → `SOLAR_SYSTEM` (Supernova nucleosynthesis) → `EARTH`.

### ⚛️ 2. Particle Lab (`src/particle-lab/`)
* HTML5 Canvas subatomic physics with Coulomb forces, strong nuclear binding, interactive `☢️ Decay` cascades, 3D Aufbau/Madelung Quantum Orbitals (`QuantumAtom3D`), and a **16-Channel Alpha-Ladder, s-Process & Kilonova r-Process Collider** (`pp_chain` → `gold_rprocess`).
* Fuse Quarks $\to$ Nucleons $\to$ Complete 118-element Periodic Table and foundational organic monomers, syncing automatically across all laboratories via the **306-Item Universal Codex** with unified idle-rendered **`OriginCraftIcon`** 3D badges (`ParticleIcon.jsx`) and QCD valence quark/gluon flux clusters (`OriginSpecimenMachines.ts`).

### ⚗️ 3. Chemistry Lab (`src/chemistry-lab/`)
* Tick-based Arrhenius kinetics ($\Delta H^\circ$, $\Delta G$, $E_a$, Clausius-Clapeyron vacuum boiling, Henderson-Hasselbalch pH titration) across **125 Lavoisier-balanced Cantera-Lite reactions (`Δ = 0`)** activating `32+` Periodic Table elements.
* Raw Three.js 3D PBR borosilicate glassware, NIST SRD 69 FTIR (`4000–500 cm⁻¹`) spectrometer, **`OriginChemistryEngine.ts`** PubChem 3D MMFF94s CPK/vdW conformer dock (`Clockwork`/`Goodsell` toggles + exact per-atom element hover cards), vessel-to-vessel pouring, and strict-mode prebiotic synthesis from Collider elements.

### 🧫 4. Biology Lab & 5-Stop Bio-Assembly (`src/biology-lab/`)
* **OriginCraft ClockworkBio 3D Engine (`src/core/OriginCraftEngine.ts`):** Full-width `col-span-12` molecular viewports (`KinematicBioViewport.jsx`) powering **21** Stop 1–4 assemblies (led by `F₀F₁ ATP Synthase` `6,596/12` & `DNA Replication Fork` `5,572/8`) plus **2** bonus Stop 1 hero nanomachines (`Kinesin-1 on Microtubule` `4,444/6` & `CRISPR-Cas9 Gene Editor` `4,873/6`), GPU micro-relief + AO/SSS/Fresnel shading, floating subunit & clinical Stop 5 `Anatomical Hover Card`s (`anatomyHoverPicker.js`), speed-only toggle, and an announced `1. Protein → 5. Organs` pipeline.
* **64-Codon Genetic Studio & AlphaFold DB 3D Folding:** $5' \to 3'$ transcription $\to$ translation $\to$ real-time WebGL secondary ribbons, Ramachandran $(\phi,\psi)$ fold purity, and $\Delta G$ telemetry.

### 🦴 5. 206-Bone Anatomy Lab (`src/anatomy-lab/`)
* Granular assembly of all **206 human bones** (80 Axial, 126 Appendicular) with clinical LUMC CT osteology, NIH HuBMAP Clinical 3D Organ Suite (`CC-BY 4.0`, `0` `CC-BY-NC` binary nodes on disk), Bio → Anatomy organ drag-and-snap, Hill $O_2$ & Frank-Starling physiology stress presets, and LUCA Genomic Seed compilation.

### 🌍 6. Planetary Evolution & Human Awakening (`src/components/PlanetaryView.jsx`)
* Inoculate primordial oceans with your engineered LUCA seed, click the 3D planet globe to seed biomes or trigger bolide strikes, navigate Great Oxidation (`≥ 12% O₂`) & Snowball hysteresis, and awaken `DEMIURGE-SAPIENS-001` to permanently unlock Sovereign Science Sandbox mode.

### 📖 Unified Cross-Lab Codex, 6-Deck Universal Academy & Game Settings
* **3-Tab Universal Codex (`LabNotebook.jsx`, `Spectroscope3D.jsx`, `lineageTree.js`):** 306 unique items unified via `<OriginCraftIcon>` with 3-tier physical spectroscopy (OriginCraft QCD quark/gluon flux tubes for subatomics, Bohr/Aufbau shells + NIST ASD `380–750 nm` for atoms, OriginCraft CPK/vdW 3D + molar mass + NIST FTIR for molecules & organelles) and bidirectional `Used To Forge →` lineage pathways.
* **6-Deck Universal Academy (`Tutorials.jsx`), Always-Visible `GameSettingsModal` & Zero-VRAM `StartPage`:** Full interactive field manuals across all 6 Starship Decks with 1-click lab launch and reaction pinning.

---

## 🧩 Open-Core Community Module Hub (`src/core/bridge/` & `src/modules/`)

Origin Lab is designed as a **compile-time modular scientific platform** (Monorepo PR architecture). Contributors can build self-contained, playable discipline workbenches—such as an **Electronics & Starship CPU Lab** (Silicon + Copper $\to$ Transistors $\to$ Logic Gates $\to$ ALU), **3D Networking / Cisco CLI Vault**, or **Quantum Cryptography (BB84)**—that plug directly into the shared Universal Ledger and Cosmic Clock without touching core engine code:

* **Typed Core Bridge SDK (`src/core/bridge/`):** Exposes `OriginModuleManifest` (`manifest.ts`) and sandboxed `ModuleBridgeProps` (`bridge.ledger`, `bridge.clock`, `bridge.mode`, `bridge.audio`, `bridge.save`) with strict `<moduleId>.*` artifact namespacing and automatic unmount subscription disposal.
* **Payload Expansion Bay (`StarshipDeckMapModal.jsx` & `CommunityModuleHost.jsx`):** Community modules mount dynamically at `module:<id>` behind isolated ErrorBoundaries while keeping the 6 core Starship Hull Decks and 10 physical 3D Cockpit buttons untouched.
* **Resilient `.origin.json` Saves (`src/utils/timeCapsule.js`):** Namespaced `modules` envelope with schema migrations and graceful unknown-module fallback.
* **Reference Starter Template (`src/modules/_template/`):** Includes a live, playable **Silicon Logic Bench (1-Bit Half-Adder)** proving the full Bridge contract end-to-end.

👉 Read [`docs/COMMUNITY_HUB_ARCHITECTURE.md`](docs/COMMUNITY_HUB_ARCHITECTURE.md) and [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) to build your own module.

---

## 🛠️ Tech Stack & Engineering Discipline

* **Core:** React 18 + Vite + Tailwind CSS + Zustand + Strict TypeScript (`tsc --noEmit` `0` errors) + OLED Zen HUD.
* **3D & Shaders:** **Raw Three.js only** + custom GLSL/WGSL compute shaders + Web Workers (`GalaxyWorker.ts`, isolated SDK `workerSandbox.ts`) + Draco-compressed clinical GLBs.
* **Automated Verification:** Vitest (`67` test suites, `340` tests, `100%` green) + `tsc --noEmit` + Binary GLB IP Cleanroom gate (`0` `CC-BY-NC` nodes) + Lavoisier Stoichiometry gate (`125/125` `Δ = 0`) + Standalone Module SDK Contract Verifier (`npm run verify:modules`, `4/4` modules) + **`62.76 kB < 220 kB`** entry-chunk budget & multi-viewport (`1280×720` + `1024×768`) Headless Chromium WebGL smoke gates in GitHub Actions CI (`.github/workflows/ci.yml`).
* **Open Science & IP Hygiene:** Verified commercial-clean attributions for NIH HuBMAP (`CC-BY 4.0`), EMBL-EBI AlphaFold DB (`CC-BY 4.0`), PubChem & RCSB PDB (`CC0 1.0`), NIST ASD & SRD 69, NASA OSIRIS-REx, LUMC AnatomyTOOL, BodyParts3D, and Z-Anatomy (`CC-BY-SA 4.0`) in [`CREDITS.md`](CREDITS.md) and the in-app Credits modal.

---

## 📚 Documentation Index

| Document | Focus |
| :--- | :--- |
| [start.md](start.md) | Live `carbon` mainline state, engineering invariants & session boot protocol |
| [CHANGELOG.md](CHANGELOG.md) | Permanent 15-month reverse-chronological engineering chronicle (`Phases 1–22` + `OriginCraft v2–v3`) |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Complete Phases 1–22 milestone tracker & Phase 23 final polish |
| [docs/HANDOFF.md](docs/HANDOFF.md) | Architectural invariants & quick developer handoff |
| [docs/COMMUNITY_HUB_ARCHITECTURE.md](docs/COMMUNITY_HUB_ARCHITECTURE.md) | Modular hub vision, `OriginModuleManifest`, `ModuleBridgeProps` SDK & Worker Sandbox |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | 5-step contributor & Community Module Builder guide |
| [CREDITS.md](CREDITS.md) | Scientific datasets, 3D anatomy attributions & binary GLB license audit |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run automated test & module contract suite
npm test -- --run

# 4. Build production bundle & run CI budget + 6-lab WebGL smoke gates
npm run build
node scripts/check-bundle-budget.mjs
node scripts/webgl-smoke.mjs
```
