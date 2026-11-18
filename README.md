# 🌌 Origin Lab — The Cosmic Architect & 206-Bone Demiurge Sandbox

**Origin Lab** is an interactive, multi-scale scientific simulation game. You act as the **Cosmic Architect (Demiurge)**: engineering human macro-anatomy in 3D, compiling it into a synthetic genetic seed, and deploying it into primordial Earth while a **living universe evolves in the background**.

---

## 🧭 The 6 Core Pillars

```mermaid
flowchart LR
    U["🌌 Living Background Universe\n(Big Bang ➔ Supernovae ➔ Earth)"] -.->|Element Nucleosynthesis\nH, C, N, O, Ca, P, Fe| L["🧪 Labs (Physics, Chem, Bio)"]
    A["🦴 3D Anatomy Constructor\n(206-Bone Human Scaffold)"] -->|Genomic Compilation| S["🌱 Primordial Seed (LUCA)\n(Encoded Morphogenetic Blueprint)"]
    S -->|Panspermia Inoculation| E["🌍 Planetary Evolution\n(Hadean ➔ Anthropocene)"]
    E -->|Unfolds Blueprint| C["👁️ Sentience Awakens\n(Self-Aware Observer)"]
    C -->|Cosmic Ouroboros| U
```

---

### 🌌 1. [Cosmos View & 3D Starship Cockpit (`USV Demiurge Ark`)](file:///home/tsylop/protocol/origin-lab/src/universe-simulation/UniverseSimulationView.jsx)
* **Pure 3D Captain's Bridge ([CockpitSceneBuilder.js](file:///home/tsylop/protocol/origin-lab/src/universe-simulation/CockpitSceneBuilder.js)):** In Cosmos View, 2D top bars and navigation drawers disappear (`Navigation.jsx` / `CosmicCommandBar.jsx` hidden), placing you inside a panoramic glass cockpit (85%+ unobstructed canopy view, slim wide A-pillars, translucent smoked-glass MFD screens, 6 floating 3D holograms, 3D warp throttle lever, and 10 physical raycasted 3D buttons launching full-screen labs with camera dolly-in).
* **6 Overhauled GLSL Epochs:**
  1. **Big Bang Meta-Void (`BIG_BANG`):** Non-Euclidean hyper-lattice void & Black Horizon sphere opening a raymarched **Mandelbulb Quantum Nexus**; user-pulsed symmetry breaking detonates `36,000` relativistic jet/expansion particles, blackbody fireball core, and Fresnel spacetime shockwaves before boarding the Starship Cockpit.
  2. **Quark-Gluon Plasma (`PLASMA`):** Domain-warped QCD filaments & BAO caustics, `32,000` toroidal MHD vortex particles, Baryogenesis core, and `12` volumetric QCD Hadronization confinement bubbles (`RGB` quarks).
  3. **Stellar Dawn (`STELLAR_DAWN`):** `3,000` JWST diffraction-spiked stars and **7 Hero Pop III Blue Hypergiants** with swirling H/He accretion disks, crossed collimated Herbig-Haro plasma jets, and smooth Fresnel Strömgren reionization shells.
  4. **Galaxy Accretion (`GALAXY_FORMATION`):** Differential 4-arm spiral galaxy around an AGN Supermassive Black Hole shadow, photon ring, Doppler accretion disk, and quasar jets (`GalaxyWorker.ts`).
  5. **Solar System & Supernovae (`SOLAR_SYSTEM`):** Planetary orbital dynamics unlocking **Calcium, Phosphorus, and Iron**.
  6. **Habitable Earth (`EARTH`):** Magma ocean cooling, volatile outgassing, and Panspermia inoculation target.

### ⚛️ 2. [Particle Lab](file:///home/tsylop/protocol/origin-lab/src/particle-lab/ParticleLab.jsx) (Subatomic Physics)
* HTML5 Canvas engine with Coulomb forces, strong nuclear binding, and radioactive decay cascades.
* Fuse Quarks $\to$ Nucleons $\to$ Complete Periodic Table (118 elements).
* Assemble foundational organic molecules: Nucleotides, Amino Acids, and DNA/RNA backbones.

### ⚗️ 3. [Chemistry Lab](file:///home/tsylop/protocol/origin-lab/src/chemistry-lab/ChemistryApp.jsx) (Thermodynamics & Kinetics)
* Tick-based Arrhenius chemical kinetics with $\Delta H$, $\Delta G$, and dynamic pH titrations.
* Modular glassware: Autoclaves, Condensers, Distillation Columns, and Bunsen burners.
* Synthesize prebiotic compounds: Strecker glycine, Formose sugars, and lipid micelles.

### 🧫 4. [Biology Lab & 5-Stop Bio-Assembly](file:///home/tsylop/protocol/origin-lab/src/biology-lab/BiologyApp.jsx)
* **5-Stop Unified Assembly:** Proteins & B-DNA (`InstancedMesh`) → Cryo-EM Organelles → Living Cell (`StageBioreactorStudio.jsx`) → Tissue & ECM (`BoneOssificationStudio.jsx`) → Human Organs (`OrganIncubatorChamber.jsx`), with GLSL Molecular Impostors (`molecularImpostorEngine.js`).
* **64-Codon Genetic Studio & 3D Protein Folding:** $5' \to 3'$ DNA transcription $\to$ mRNA translation $\to$ real-time WebGL secondary ribbons, Ramachandran $(\phi,\psi)$ fold purity, and $\Delta G$ thermodynamic telemetry (`ProteinSynthesisStudio.jsx`).

### 🦴 5. [206-Bone Anatomy Lab](file:///home/tsylop/protocol/origin-lab/src/anatomy-lab/AnatomyLab.jsx) (The Macro-Architect)
* **Full Granular Human Assembly:** Pick up and snap all **206 individual human bones** (80 Axial, 126 Appendicular) with Latin nomenclature and landmark coordinates.
* **Bio → Anatomy Drag-and-Snap:** Drop Stop-5 fabricated organs into anatomical zones, inspect 4 clinical layers, calibrate closed-chain posture kinematics, and compile the certified LUCA blueprint (`GenomicCompileModal.jsx`).

### 🌍 6. [Planetary Evolution & Human Awakening](file:///home/tsylop/protocol/origin-lab/src/components/PlanetaryView.jsx)
* Deploy your engineered **Panspermia Seed (LUCA)** into Earth's primordial oceans, explore the **Cambrian Morphogenesis Lab**, and guide evolution through extinctions until `DEMIURGE-SAPIENS-001` awakens (`HumanBirthAwakeningModal.jsx`).

---

## 🛠️ Tech Stack & Performance

* **Core:** React 18 + Vite (`npm run build` in `5.67s`, `vendor-three` slimmed `-51.9%` to `546.23 kB` / `139.38 kB` gzip via R3F/Drei elimination).
* **3D & Shaders:** Raw Three.js + WebGL custom GLSL shaders + depth-cleared `CockpitRig` bridge pass.
* **State Management:** Zustand (`useStore`, `useInventory`, `useCosmicClockStore`, `usePlanetaryStore`, `useProgressionStore`, `modeSyncRegistry.js`).
* **Automated Tests:** Vitest (`43` test suites, `220` unit & integration tests, `100%` green) + headless Chromium WebGL verification (`0` shader/console errors).

---

## 📚 Documentation Index

| Document | Focus |
| :--- | :--- |
| [STARSHIP_3D_COCKPIT_PLAN.md](file:///home/tsylop/protocol/origin-lab/STARSHIP_3D_COCKPIT_PLAN.md) | 3D Starship Cockpit spec, 6-epoch overhaul, hand-off & DevOps backlog |
| [ROADMAP.md](file:///home/tsylop/protocol/origin-lab/ROADMAP.md) | Phases 1–8 engineering & DevOps roadmap |
| [3droadmap.md](file:///home/tsylop/protocol/origin-lab/3droadmap.md) | WebGL pipelines, depth-cleared cockpit pass & `InstancedMesh` architecture |
| [CODE_QUALITY.md](file:///home/tsylop/protocol/origin-lab/CODE_QUALITY.md) | VRAM disposal, fill-rate guards, JSDOM safety & build invariants |
| [gemini.md](file:///home/tsylop/protocol/origin-lab/gemini.md) | AI Lead Architect context, store topology & 6-pillar summary |
| [outdated ideas/README.md](file:///home/tsylop/protocol/origin-lab/outdated%20ideas/README.md) | Archive of superseded proposals, sprint plans & early drafts |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run automated test suite
npm test -- --run

# 4. Build production bundle
npm run build
```
