# Origin Lab — Scientific Credits, Attributions & Open-Source Licenses

Origin Lab is built on open scientific data, clinical anatomical atlases, and open-source web engineering libraries. This document lists every third-party scientific dataset, 3D mesh source, citation, and license compliance note.

---

## 1. Core Software Stack

| Library / Tool | License | Role in Origin Lab |
| :--- | :--- | :--- |
| **React 18** (`react`, `react-dom`) | `MIT` | Interactive UI & modular lab host |
| **Three.js** (`three`) | `MIT` | Raw WebGL / GLSL 3D cosmic, molecular & anatomical rendering |
| **Vite** (`vite`, `@vitejs/plugin-react`) | `MIT` | Build tooling & route/module code splitting |
| **Zustand** (`zustand`) | `MIT` | Multi-store state & Universal Ledger persistence |
| **Tailwind CSS** (`tailwindcss`) | `MIT` | Swiss-OLED HUD styling |
| **Lucide React** (`lucide-react`) | `ISC` | Vector telemetry & UI iconography |
| **Vitest** (`vitest`) | `MIT` | Automated unit, integration & module contract test suite |
| **Draco 3D Decoder** (`public/draco/`) | `Apache-2.0` | Compressed `.glb` anatomical & cryo-EM mesh decoding |

---

## 2. Macromolecular & Protein Structure Data

### AlphaFold Protein Structure Database (EMBL-EBI / Google DeepMind)
* **License:** `CC-BY-4.0` (Commercial & educational use permitted with attribution)
* **Asset File:** `public/proteins/alphafold_structures.json`
* **Verified Database Entries (all sourced from EMBL-EBI AlphaFold DB, *not* AlphaFold 3 Server):**
  * `AF-P68871-F1` (`UniProt: P68871`) — Hemoglobin subunit beta (`HBB`, 147 AA)
  * `AF-P68133-F1` (`UniProt: P68133`) — Actin, alpha skeletal muscle (`ACTA1`, 377 AA)
  * `AF-P25705-F1` (`UniProt: P25705`) — ATP synthase subunit alpha, mitochondrial (`ATP5F1A`, 553 AA)
  * `AF-P02452-F1` (`UniProt: P02452`) — Collagen alpha-1(I) chain (`COL1A1`, 1,464 AA)
  * `AF-Q15858-F1` (`UniProt: Q15858`) — Voltage-gated sodium channel subunit alpha NaV1.7 (`SCN9A`, 1,988 AA)
* **Required Scientific Citations:**
  * Jumper, J. et al. *Highly accurate protein structure prediction with AlphaFold.* **Nature** 596, 583–589 (2021). https://doi.org/10.1038/s41586-021-03819-2
  * Varadi, M. et al. *AlphaFold Protein Structure Database in 2024: providing structure coverage for over 214 million protein sequences.* **Nucleic Acids Research** 52(D1), D368–D375 (2024).

### RCSB Protein Data Bank & NIH/NLM PubChem 3D Conformers
* **License:** `CC0 1.0` / U.S. Government Public Domain
* **Assets:**
  * `src/chemistry-lab/data/pubchemConformers.js` — 18 quantum-minimized (MMFF94s) 3D molecular conformers (including full 24-atom chair-conformation α-D-Glucose CID 5793, Glycine CID 750, Citric Acid CID 311, Adenine CID 190, and AMP CID 6083) from **NIH/NLM PubChem** (https://pubchem.ncbi.nlm.nih.gov/).
  * Structural cryo-EM references from **RCSB Protein Data Bank** (https://www.rcsb.org/).

### NIST Atomic Spectra Database (ASD) & NASA 3D Resources
* **License:** U.S. Government Public Domain
* **Assets:**
  * `src/constants/nistSpectralLines.js` — Authentic visible emission/absorption wavelengths (`380–750 nm`, Fraunhofer & Balmer lines) from the **NIST Atomic Spectra Database** (https://physics.nist.gov/PhysRefData/ASD/).
  * `src/chemistry-lab/data/nistIrSpectra.js` — Authentic FTIR infrared vibrational absorption bands (`4000–500 cm⁻¹`) and thermodynamic vaporization enthalpies from the **NIST Chemistry WebBook (SRD 69)** (https://webbook.nist.gov/chemistry/).
  * `public/models/nasa_bennu.glb` — OSIRIS-REx laser-altimetry 3D shape model of Asteroid `101955 Bennu` (`1999 RQ36`) from **NASA 3D Resources** (https://github.com/nasa/NASA-3D-Resources).

---

## 3. Clinical 3D Osteology & Anatomical Models

| Dataset / Source | License | Asset Files | Attribution |
| :--- | :--- | :--- | :--- |
| **NIH HuBMAP Human Reference Atlas (HRA v1.2–v1.4)** | `CC-BY 4.0` | `public/models/hubmap_heart.glb` (v1.3), `hubmap_lungs.glb` (v1.2), `hubmap_liver.glb` (v1.2), `hubmap_brain.glb` (v1.4 / Allen Human Brain), `hubmap_kidney_l.glb`, `hubmap_kidney_r.glb`, `hubmap_kidney_vasculature.glb` (v1.2) | NIH Common Fund Human BioMolecular Atlas Program (HuBMAP) CCF 3D Reference Object Library (Draco-compressed; https://humanatlas.io/3d-reference-library). |
| **LUMC AnatomyTOOL** | `CC-BY-SA 4.0` | `public/models/lumc_skeleton.glb` | Leiden University Medical Center (LUMC) / AnatomyTOOL (3D human skeletal CT dataset; Origin Lab uses its own MIT/custom Three.js renderer, no GPL viewer code). |
| **BodyParts3D** | `CC-BY-SA 2.1 Japan` | `public/models/cardiovascular.glb`, `nervous.glb`, `visceral.glb`, `lymphatic.glb`, `joints.glb`, `fullbody.glb` | BodyParts3D — The Database Center for Life Science (DBCLS), University of Tokyo. |
| **Z-Anatomy** | `CC-BY-SA 4.0` | Derivative meshes in `public/models/` | Z-Anatomy — The Open Source Atlas of Anatomy (Gauthier Kervyn), derived from BodyParts3D. |
| **University of Washington ("Brainder")** | `CC-BY-SA` | Adapted cortical & white-matter structures in `nervous.glb` | "Brainder" and White Matter models from the University of Washington. |
| **University of Dundee, CAHID** | `CC-BY 4.0` | Cranial nerve structures in `nervous.glb` | Cranial Nerves and Foramina — University of Dundee, Centre for Anatomy and Human Identification (CAHID). |
| **Wikipedia Contributors** | `CC-BY-SA 3.0` | Anatomical structure descriptions & nomenclature | Wikipedia anatomical terminology (https://en.wikipedia.org/wiki/Wikipedia:Copyrights). |

See [`public/models/License.txt`](./public/models/License.txt) for the upstream Z-Anatomy license notice. Any modified `.glb` derivatives of `CC-BY-SA` anatomical meshes remain distributed under `CC-BY-SA 4.0`, cleanly separated from Origin Lab's simulation engine source code.

---

## 4. IP & Commercial Readiness Audit Note

An automated GLB node-level audit was performed across all shipped 3D anatomical assets (`public/models/*.glb`) and protein datasets (`public/proteins/alphafold_structures.json`):

1. **AlphaFold Protein Structures (`alphafold_structures.json`):** Verified **100% EMBL-EBI AlphaFold DB (`CC-BY-4.0`)** — cleared for both open-source and commercial use with attribution.
2. **Upstream Z-Anatomy `Inner Ear` (`CC-BY-NC-SA 4.0`):** Verified **`0` inner-ear mesh nodes** exist in any shipped `.glb` file (`nervous.glb` contains only Cranial Nerve VIII / vestibulocochlear nerve tracts under `CC-BY 4.0`).
3. **Upstream Z-Anatomy `Kidney` (`CC-BY-NC 4.0` by `lissiecowley`):** **Physically stripped from `public/models/visceral.glb` on disk** (nodes, meshes, accessors, and Draco binary `bufferViews` removed via `scripts/prune-glb-ip.mjs` and enforced in CI via `scripts/check-glb-licenses.mjs`), with runtime safeguards preserved in `zAnatomyOrganLoader.js` and `anatomyModelStreamer.js`. Both labs render genuine **NIH HuBMAP HRA v1.2 (`CC-BY 4.0`) clinical 3D Left/Right Kidneys + Renal Blood Vasculature** (`hubmapKidneyLoader.js`, with Origin Lab's MIT procedural kidney model as synchronous offline fallback), achieving **`0` `CC-BY-NC` meshes both on disk and at runtime** across the entire repository and production bundle.
