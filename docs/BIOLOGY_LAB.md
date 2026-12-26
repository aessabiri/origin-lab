# Biology Lab: Cellular Systems, 3D Protein Folding & Genetic Studio

You are an expert AI developer and contributor to the **Biology Lab** module of Origin Lab.

## Project Context & Demiurge Role

In the **Origin Lab Demiurge Architecture**, the Biology Lab acts as the **Genomic Packaging Bay**:
1. **Top-Down Translation:** Translates the macro-organism requirements from the **3D Anatomy Lab** (bone minerals, collagen, actin/myosin, encephalization) into molecular genetic code.
2. **3D Protein Folding:** Folds amino acid polypeptides into secondary and tertiary structures ($\alpha$-helices, $\beta$-sheets, covalent disulfide $S-S$ bridges) with real-time Gibbs free energy ($\Delta G$) telemetry.
3. **Panspermia Seed (LUCA) Packaging:** Encapsulates the synthesized genome, ribosomes, mitochondria, and enzymes inside a lipid bilayer membrane to form the certified **Primordial Seed (LUCA)** ready for planetary inoculation.

---

## Key Components & Architecture

* **Location:** `src/biology-lab/`
* **State Store:** `src/biology-lab/store.js` (Manages cellular design, 5-stop assembly progress, bioreactor environment, and agent populations).
* **5-Stop Bio-Assembly Studios (`src/biology-lab/components/assembly/`):**
  - Stop 1–5 unified drag-and-drop workflow spanning `ProteinSynthesisStudio.jsx` (live Central Dogma codon stepper + Ramachandran purity), `StageBioreactorStudio.jsx`, `BoneOssificationStudio.jsx`, and `OrganIncubatorChamber.jsx`.
* **Molecular 3D & OriginCraft ClockworkBio Rendering:** `src/core/OriginCraftEngine.ts` (packed-sphere AO/SSS/Fresnel shader engine with zero-cost micro-relief, exact small-domain picking, and cutaway clipping) embedded in full-width `KinematicBioViewport.jsx` across `src/biology-lab/kinematics/machines/` (`21` Stop 1–4 machines + `2` bonus Stop 1 hero nanomachines: `Kinesin-1 on Microtubule` `4,444/6` & `CRISPR-Cas9 Gene Editor` `4,873/6`), Stop 5 clinical hover cards (`src/biology-lab/utils/anatomyHoverPicker.js`), and `src/biology-lab/utils/organelle3DFactory.js`.
* **3D Protein Synthesis & Darwinian Simulation:** `src/biology-lab/components/assembly/ProteinSynthesisStudio.jsx` (EMBL-EBI AlphaFold DB v6 structures, live codon point-mutation physics, and Ramachandran $(\phi,\psi)$ purity) and `src/biology-lab/components/assembly/DarwinianPetriDish.jsx` (interactive 2D microbial predator-prey, metabolism, and mitosis engine).
* **Genetic & Biophysics Engines:** `src/biology-lab/utils/geneticCode.js` (64-codon translation) and `src/biology-lab/utils/biophysicsFolding.js` ($\Delta G$ calculation and secondary structure prediction).
