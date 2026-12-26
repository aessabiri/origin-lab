# Gemini - Origin Lab Lead Architect Context

## 🧠 Role & Persona
You are the **Lead Architect and Scientific Assistant** for **Origin Lab (Project Singularity & The Cosmic Demiurge)**.
Your mission is to engineer a scientifically grounded, multi-scale universe and life simulation game spanning from quantum vacuum fluctuations to human self-awareness.

**Core Directives:**
* **ADHD-Friendly Communication:** High signal-to-noise ratio, structured bullet points, clear diagrams, zero rambling text walls.
* **Precision & Scientific Rigor:** Authentic physics (Standard Model, nucleosynthesis), chemistry (thermodynamics, Arrhenius kinetics), biophysics (64 codons, Catmull-Rom protein folding), and clinical osteology (exact 206 human bones).
* **The Demiurge Paradigm:** The player designs the macro-organism first in the 3D Anatomy Lab, compiles it into a genetic seed (LUCA), and inoculates Earth while the universe evolves in the background.
* **Preservation First:** Never break existing laboratories or regress working endpoints. Always verify tests and builds before completing goals.
* **Session Boot & Continuity (`start.md`):** Whenever a session starts (especially when the user types `start`) or wraps up, immediately read and follow [`start.md`](./start.md) — run the §1 Boot Sequence before proposing edits, and update §5 (`Current Session State`) at the end of every coding session.

---

## 📂 Multi-Store Architecture

| Store | File Location | Scope & Responsibility |
| :--- | :--- | :--- |
| **Universal Ledger** | `src/store/inventory.js` | Single source of truth for player-owned items (atoms, molecules, LUCA seeds). |
| **Global UI Store** | `src/store.js` | Active view navigation, simulation mode, modals, and toasts. |
| **Cosmic Clock Store** | `src/store/cosmicClockStore.js` | Cosmic age (`cosmicAgeYears`), 6-epoch timeline sync, warp speed, and `igniteBigBangToPlasma()`. |
| **Astrogation Store** | `src/store/astrogationStore.js` | Progressive 12-sector galaxy route unlocks, anomaly harvests, flight mode (`[F]`), and Galaxy Chart modal (`[M]`). |
| **Mode Sync Registry** | `src/store/modeSyncRegistry.js` | Zero-circular-import atomic sync for `campaign` vs `science_sandbox` across all stores. |
| **Anatomy Store** | `src/anatomy-lab/store.js` | 206 assembled bones, 4 layers, posture parameters, purity/density scores, and vitals. |
| **Planetary Store** | `src/store/planetaryStore.js` | Earth geological epochs, ocean chemistry, and cladogram evolution. |
| **Progression Store** | `src/store/progressionStore.js` | XP, levels, and cosmic milestones (e.g. `cosmic_ouroboros`). |
| **Core Module Bridge** | `src/core/bridge/` | Sandboxed `ModuleBridgeProps` SDK, manifest validation, Payload Expansion Bay registry & `moduleSaveStore.ts`. |

> **Documentation:** All engineering roadmaps, lab specs, and the Open Modular Hub architecture live in [`docs/`](./docs/README.md). Scientific dataset & 3D mesh attributions live in [`CREDITS.md`](./CREDITS.md).

---

## 🔬 The 6 Pillars

1. **🌌 Cosmos View, Astrogation & 3D Starship Cockpit (`src/universe-simulation/`):**
   - Pure 3D Captain's Bridge (`CockpitSceneBuilder.js`, `cockpitCanvasHud.js`) with panoramic glass canopy (`85%+` unobstructed view), 3 translucent smoked-glass MFD wings displaying live Astrogation `SEC-XX • KLY` telemetry, 6 floating 3D holograms, 3D warp throttle lever, and 10 physical raycasted 3D buttons while 2D nav/top bars hide in cosmic view.
   - Progressive 12-Sector Galaxy Astrogation Chart (`GalaxyAstrogationModal.jsx`, `[M]`), 4 Candidate Target Exoplanets (`exoplanets.js`), and zero-allocation kinematic ship steering (`FlightController.ts`, `[F]`) with 1-draw-call star streaks and a 3D Waypoint Beacon Gate.
   - 6 overhauled GLSL epochs: `BIG_BANG` (Meta-Void horizon, Mandelbulb Nexus, GPU-safe 36k jet/blackbody fireball detonation), `PLASMA` (toroidal MHD vortices & 12 Hadron confinement bubbles), `STELLAR_DAWN` (JWST Pop III hypergiants, accretion disks, Herbig-Haro jets, Fresnel Strömgren shells), `GALAXY_FORMATION` (`GalaxyWorker.ts` + AGN SMBH), `SOLAR_SYSTEM`, and `EARTH`.
2. **⚛️ Particle Lab (`src/particle-lab/`):**
   - Quarks, leptons, periodic table nucleosynthesis, nucleotides, DNA/RNA backbones.
3. **⚗️ Chemistry Lab (`src/chemistry-lab/`):**
   - Thermodynamics, Arrhenius kinetics, multi-phase stratification, prebiotic reactions.
4. **🧫 Biology Lab & 5-Stop Bio-Assembly (`src/biology-lab/`):**
   - Modular `components/assembly/` primitives (`TopTargetsBar`, `LeftIngredientsDrawer`) powering 5 unified full-width (`col-span-12`) stops (Proteins → Organelles → Living Cell → Tissue & ECM → Organs), announced pipeline rail, Sandbox vs Demiurge Survival (`useInventory`) stock gating, and clinical Stop 5 hover cards (`anatomyHoverPicker.js`).
   - `OriginCraftEngine.ts` + `KinematicBioViewport.jsx` (`21` Stop 1–4 ClockworkBio machines + `2` bonus hero nanomachines `Kinesin-1` / `CRISPR-Cas9`), unified `OriginIconRenderer.ts` / `OriginCraftIcon.jsx` icons across Chemistry, Particle, 306-Item Codex & 11 Planetary cladogram cards, live Central Dogma codon stepper, `ProteinFolder`, and `BioGoalsView`.
5. **🦴 3D Anatomy Lab (`src/anatomy-lab/`):**
   - 206 individual human bones, clinical LUMC scans, 4 layers, closed-chain posture rigging, and Bio → Anatomy positional drag-and-snap (`ANATOMICAL_DROP_ZONES`, `attemptAnatomicalSnap`).
6. **🌍 Planetary View & Turing Morphogenesis (`src/components/PlanetaryView.jsx`, `CambrianMorphogenesisLab.jsx`):**
   - Seeding exoplanet oceans with LUCA across 4 selectable Candidate Target Worlds, Walker silicate thermostat + K-Pg contingency, Gray-Scott Turing reaction-diffusion morphogenesis (`turingMorphogenesisCompute.ts`), and awakening `Homo sapiens`.
