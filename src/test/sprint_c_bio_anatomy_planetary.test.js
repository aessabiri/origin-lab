import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  CODON_TABLE_RNA,
  evaluateCodonMutationImpact,
  CLINICAL_MUTATION_PRESETS,
} from '../biology-lab/utils/codonFoldingPhysics.js';
import { buildRealisticKidneyOrganModel } from '../biology-lab/utils/zAnatomyOrganLoader.js';
import {
  SKELETAL_SUB_ASSEMBLIES,
  computeGravitationalBoneStress,
} from '../anatomy-lab/data/skeletalSubAssemblies.js';
import { useAnatomyStore } from '../anatomy-lab/store.js';
import {
  usePlanetaryStore,
  computeGenomicExtinctionResilience,
} from '../store/planetaryStore.js';

describe('Sprint C — Biology Codons, Commercial-Clean Kidneys, Skeletal Sub-Assemblies & Planetary Resilience', () => {
  beforeEach(() => {
    useAnatomyStore.getState().resetSkeleton();
    usePlanetaryStore.getState().resetPlanet();
  });

  it('evaluates wild-type, HbS sickle-cell, Collagen OI, and nonsense codon point mutations', () => {
    expect(Object.keys(CODON_TABLE_RNA)).toHaveLength(64);

    const hbWT = evaluateCodonMutationImpact('hemoglobin', CLINICAL_MUTATION_PRESETS.hemoglobin[0].codons);
    expect(hbWT.severity).toBe('native');
    expect(hbWT.purityPenalty).toBe(0);

    const hbS = evaluateCodonMutationImpact('hemoglobin', CLINICAL_MUTATION_PRESETS.hemoglobin[1].codons);
    expect(hbS.severity).toBe('pathogenic');
    expect(hbS.purityPenalty).toBeGreaterThanOrEqual(25);
    expect(hbS.clinicalLabel).toMatch(/Sickle-Cell/i);

    const colOI = evaluateCodonMutationImpact('collagen_i', CLINICAL_MUTATION_PRESETS.collagen_i[1].codons);
    expect(colOI.severity).toBe('pathogenic');
    expect(colOI.clinicalLabel).toMatch(/Osteogenesis Imperfecta/i);

    const stopMut = evaluateCodonMutationImpact('hemoglobin', ['AUG', 'UAG', 'CAU', 'CUG', 'ACU', 'CCU', 'GAG', 'GAG']);
    expect(stopMut.severity).toBe('pathogenic');
    expect(stopMut.purityPenalty).toBeGreaterThanOrEqual(35);
  });

  it('builds a commercial-clean MIT-Procedural 3D Kidney pair tagged visc_gi_renal', () => {
    const kidneyGroup = buildRealisticKidneyOrganModel();
    expect(kidneyGroup.name).toBe('ProceduralRenalSystem');

    let meshCount = 0;
    kidneyGroup.traverse((child) => {
      if (child.isMesh) {
        meshCount += 1;
        expect(child.userData.subPartId).toBe('visc_gi_renal');
        expect(child.userData.license).toBe('MIT-Procedural');
      }
    });
    expect(meshCount).toBeGreaterThanOrEqual(16);
  });

  it('partitions all 206 bones cleanly across 8 functional sub-assemblies and detects 2.53G overload', () => {
    expect(SKELETAL_SUB_ASSEMBLIES).toHaveLength(8);
    const allIds = SKELETAL_SUB_ASSEMBLIES.flatMap((u) => u.boneIds);
    expect(allIds).toHaveLength(206);
    expect(new Set(allIds).size).toBe(206);

    const ok = useAnatomyStore.getState().assembleSubAssembly('cranial_vault');
    expect(ok).toBe(true);
    expect(useAnatomyStore.getState().assembledBones).toHaveLength(22);

    useAnatomyStore.getState().assembleAllBones();
    const earthStress = computeGravitationalBoneStress({
      gravityG: 1.0,
      assembledBones: useAnatomyStore.getState().assembledBones,
      boneMineralDensityScore: 100,
      collagenPurity: 100,
    });
    expect(earthStress.isOverloaded).toBe(false);

    const highGStress = computeGravitationalBoneStress({
      gravityG: 2.53,
      assembledBones: useAnatomyStore.getState().assembledBones,
      boneMineralDensityScore: 100,
      collagenPurity: 100,
    });
    expect(highGStress.isOverloaded).toBe(true);
  });

  it('preserves exact baseline extinction physics without compiledGenome and cushions with compiledGenome', () => {
    expect(computeGenomicExtinctionResilience('ASTEROID_IMPACT', 0.25, null)).toBe(0.25);

    const resilient = computeGenomicExtinctionResilience('ASTEROID_IMPACT', 0.25, {
      integrityScore: 95,
      environmentalFitness: { structuralStrength: 95 },
    });
    expect(resilient).toBeGreaterThan(0.25);
    expect(resilient).toBeLessThan(0.92);

    // Verify PlanetaryView.jsx was slimmed below 310 lines
    const pvPath = path.resolve(process.cwd(), 'src/components/PlanetaryView.jsx');
    const lines = fs.readFileSync(pvPath, 'utf8').split('\n').length;
    expect(lines).toBeLessThan(310);
  });
});
