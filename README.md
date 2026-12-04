# 🌌 Origin Lab — Reclaiming Deep Science Through From-Scratch 3D Simulation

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

### 🌌 1. Cosmos View & 3D Starship Cockpit (`USV Demiurge Ark`)
* **Panoramic 3D Captain's Bridge ([CockpitSceneBuilder.js](src/universe-simulation/CockpitSceneBuilder.js)):** 85%+ unobstructed canopy view, translucent smoked-glass MFD wings, 6 floating 3D holograms, 3D warp throttle lever, 10 physical raycasted 3D buttons, and an unobtrusive top-right Guided Objective + Payload Hub pill for 1-tap navigation on desktop & mobile.
* **6 Custom GLSL Cosmic Epochs:** `BIG_BANG` (Meta-Void & Mandelbulb Nexus with GPU-safe 36k relativistic detonation) → `PLASMA` (QCD filaments & 12 Hadron confinement bubbles) → `STELLAR_DAWN` (JWST Pop III hypergiants & Herbig-Haro jets) → `GALAXY_FORMATION` (AGN SMBH + Web Worker 4-arm spiral) → `SOLAR_SYSTEM` (Supernova nucleosynthesis) → `EARTH`.

### ⚛️ 2. Particle Lab (`src/particle-lab/`)
* HTML5 Canvas subatomic physics with Coulomb forces, strong nuclear binding, and decay cascades.
* Fuse Quarks $\to$ Nucleons $\to$ Complete 118-element Periodic Table and foundational organic monomers.

### ⚗️ 3. Chemistry Lab (`src/chemistry-lab/`)
* Tick-based Arrhenius kinetics ($\Delta H$, $\Delta G$, dynamic pH titrations) and modular glassware (Autoclaves, Condensers, Distillation Columns, Miller-Urey Spark Chamber).
* Synthesize prebiotic compounds (Strecker glycine, Formose sugars, phospholipids) and refine industrial feedstocks (Silicon, Copper) for community engineering modules.

### 🧫 4. Biology Lab & 5-Stop Bio-Assembly (`src/biology-lab/`)
* **5-Stop Unified Organogenesis:** Proteins & B-DNA (`InstancedMesh`) → Cryo-EM Organelles (RCSB PDB) → Living Cell → Tissue & ECM → Human Organs, rendered with GLSL molecular impostors.
* **64-Codon Genetic Studio & AlphaFold DB 3D Folding:** $5' \to 3'$ transcription $\to$ translation $\to$ real-time WebGL secondary ribbons, Ramachandran $(\phi,\psi)$ fold purity, and $\Delta G$ telemetry.

### 🦴 5. 206-Bone Anatomy Lab (`src/anatomy-lab/`)
* Granular assembly of all **206 human bones** (80 Axial, 126 Appendicular) with clinical LUMC CT osteology, Bio → Anatomy organ drag-and-snap, 4 clinical layers, closed-chain posture kinematics, and LUCA Genomic Seed compilation.

### 🌍 6. Planetary Evolution & Human Awakening (`src/components/PlanetaryView.jsx`)
* Inoculate primordial oceans with your engineered LUCA seed, navigate mass extinctions and the Cambrian Morphogenesis Lab, and awaken `DEMIURGE-SAPIENS-001` to permanently unlock Sovereign Science Sandbox mode.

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

* **Core:** React 18 + Vite + Tailwind CSS + Zustand (Swiss-OLED dark HUD).
* **3D & Shaders:** **Raw Three.js only** + custom GLSL shaders + Web Workers (`GalaxyWorker.ts`) + Draco-compressed cryo-EM/medical GLBs (`vendor-three` slimmed to ~`139 kB` gzip).
* **Automated Verification:** Vitest (`49` test suites, `253` unit, integration & architecture/performance tests, `100%` green) + `< 220 kB` entry-chunk budget & multi-viewport (`1280×720` + `1024×768`) 6-lab Headless Chromium WebGL smoke gates in GitHub Actions CI (`.github/workflows/ci.yml`).
* **Open Science & IP Hygiene:** Verified attributions for EMBL-EBI AlphaFold DB (`CC-BY-4.0`), RCSB PDB (`CC0 1.0`), LUMC AnatomyTOOL, BodyParts3D, and Z-Anatomy (`CC-BY-SA 4.0`) in [`CREDITS.md`](CREDITS.md) and the in-app Credits modal.

---

## 📚 Documentation Index

| Document | Focus |
| :--- | :--- |
| [docs/HANDOFF.md](docs/HANDOFF.md) | Current branch state, verified baseline, guardrails & quick developer/agent handoff |
| [docs/SCIENTIFIC_AND_PROJECT_AUDIT.md](docs/SCIENTIFIC_AND_PROJECT_AUDIT.md) | Full 7-scale scientific accuracy, architecture & UX audit (all P0–P4 items resolved) |
| [docs/COMMUNITY_HUB_ARCHITECTURE.md](docs/COMMUNITY_HUB_ARCHITECTURE.md) | Modular hub vision, `OriginModuleManifest`, `ModuleBridgeProps` SDK & guardrails |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | 5-step contributor & Community Module Builder guide |
| [CREDITS.md](CREDITS.md) | Scientific datasets, 3D anatomy attributions & open-source license audit |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phases 1–8 engineering, Cockpit, Modular Hub & DevOps roadmap |
| [docs/STARSHIP_3D_COCKPIT_PLAN.md](docs/STARSHIP_3D_COCKPIT_PLAN.md) | 3D Starship Cockpit spec & 6-epoch GLSL overhaul |
| [docs/CODE_QUALITY.md](docs/CODE_QUALITY.md) | VRAM disposal, fill-rate guards, Raw Three.js invariant & build budgets |
| [docs/README.md](docs/README.md) | Full documentation index (including lab guides & `docs/archive/`) |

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
