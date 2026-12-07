import React from 'react';
import fs from 'fs';
import path from 'path';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useInventory } from '../store/inventory.js';
import { useBioStore } from '../biology-lab/store.js';
import {
  useAnatomyStore,
  ANATOMICAL_DROP_ZONES,
  resolveBoneDropRegionKey,
  computeSystemicHomeostasis,
} from '../anatomy-lab/store.js';
import { ALL_206_BONES } from '../anatomy-lab/data/humanSkeletalDatabase.js';
import { usePlanetaryStore } from '../store/planetaryStore.js';
import { useProgressionStore } from '../store/progressionStore.js';
import { useCosmicClockStore } from '../store/cosmicClockStore.js';
import { createTimeCapsuleSnapshot, restoreTimeCapsuleSnapshot } from '../utils/timeCapsule.js';
import { resetAllOriginStores } from '../utils/storeReset.js';
import { computeReactionThermodynamics } from '../chemistry-lab/logic/chemistry.js';
import { REACTIONS } from '../chemistry-lab/data/reactions.js';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers.js';
import { NIST_VISIBLE_SPECTRAL_LINES, wavelengthToHex } from '../constants/nistSpectralLines.js';
import { loadHuBMAPClinicalKidneys } from '../anatomy-lab/utils/hubmapKidneyLoader.js';
import {
  getRegisteredModules,
  auditModuleImportBoundaries,
  checkModulePrerequisites,
} from '../core/bridge/moduleRegistry';
import { createModuleBridge } from '../core/bridge/createModuleBridge';
import { cmosAluManifest } from '../modules/cmos-alu-lab/manifest';
import {
  evaluateMosfet,
  evaluateCmosGate,
  evaluateFourBitAlu,
} from '../modules/cmos-alu-lab/cmosPhysics';
import CmosAluWorkbench from '../modules/cmos-alu-lab/index';
import DarwinianPetriDish from '../biology-lab/components/assembly/DarwinianPetriDish.jsx';

describe('Phase 10 — Waves 1–5 Stabilization, Arrhenius, Open-Science Assets & CMOS ALU', () => {
  beforeEach(() => {
    resetAllOriginStores();
  });

  it('Wave 1: standing 1.75 m ANATOMICAL_DROP_ZONES & all 23 ALL_206_BONES subgroups resolve cleanly', () => {
    [...Object.values(ANATOMICAL_DROP_ZONES.organs), ...Object.values(ANATOMICAL_DROP_ZONES.boneRegions)].forEach(
      (zone) => {
        expect(zone.y).toBeGreaterThanOrEqual(0.0);
        expect(zone.y).toBeLessThanOrEqual(1.75);
      }
    );

    const subgroups = new Set(ALL_206_BONES.map((b) => b.subgroup));
    expect(subgroups.size).toBe(23);
    for (const bone of ALL_206_BONES) {
      const regionKey = resolveBoneDropRegionKey(bone);
      expect(ANATOMICAL_DROP_ZONES.boneRegions[regionKey]).toBeDefined();
    }
  });

  it('Wave 1: DarwinianPetriDish inoculates colony via colonyNonce and survives > 200 ms', async () => {
    useBioStore.getState().inoculatePetriColony(
      [
        {
          id: 'test-cell-1',
          x: 200,
          y: 160,
          vx: 1,
          vy: 0,
          energy: 90,
          maxEnergy: 120,
          radius: 9,
          generation: 1,
          traits: { diet: 'phototroph', speed: 1.1, size: 1.0, metabolism: 1.0 },
        },
      ],
      [{ id: 'food-1', x: 240, y: 160, energy: 25 }]
    );

    const { unmount } = render(<DarwinianPetriDish />);
    await new Promise((resolve) => setTimeout(resolve, 220));
    expect(useBioStore.getState().agents.length).toBeGreaterThanOrEqual(1);
    unmount();
  });

  it('Wave 1: useAnatomyStore partialize, timeCapsule & storeReset round-trip full State Triad', () => {
    const partialize = useAnatomyStore.persist?.getOptions?.().partialize;
    expect(typeof partialize).toBe('function');
    useAnatomyStore.setState({
      testGravityG: 1.6,
      activePathology: 'alveolar_hypoxia',
      consciousnessScore: 84,
      bioprintedTissues: { heart: 100 },
      fabricatedOrgans: ['heart'],
    });
    const partial = partialize(useAnatomyStore.getState());
    expect(partial.testGravityG).toBe(1.6);
    expect(partial.bioprintedTissues).toEqual({ heart: 100 });
    expect(partial.fabricatedOrgans).toEqual(['heart']);

    useInventory.setState({ ledgerMode: 'strict', energy: 777 });
    useProgressionStore.setState({ xp: 450, level: 3, completedMilestones: ['first_atom'] });
    usePlanetaryStore.setState({ nicheDominance: { sauropsida: 0.25, synapsida: 0.75 } });
    useCosmicClockStore.setState({ cosmicAgeYears: 4.5e9, timeScale: 10 });

    const snap = createTimeCapsuleSnapshot();
    resetAllOriginStores();
    expect(useCosmicClockStore.getState().cosmicAgeYears).toBe(0);
    expect(useInventory.getState().ledgerMode).toBe('standard');

    restoreTimeCapsuleSnapshot(snap);
    expect(useInventory.getState().ledgerMode).toBe('strict');
    expect(useProgressionStore.getState().xp).toBe(450);
    expect(usePlanetaryStore.getState().nicheDominance.synapsida).toBe(0.75);
    expect(useAnatomyStore.getState().testGravityG).toBe(1.6);
  });

  it('Wave 2: AlphaCollider 31P nucleon balance, Hill alveolar_hypoxia & Archean/Snowball climate', () => {
    const alphaSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/particle-lab/components/AlphaColliderPanel.jsx'),
      'utf-8'
    );
    expect(alphaSrc).toContain('²⁸Si + ⁴He → ³¹P + ¹H');
    expect(alphaSrc).toContain('checkAstrophysicalElementGate');

    const healthy = computeSystemicHomeostasis({
      assembledBones: new Array(206).fill('b'),
      bioprintedTissues: { neural: true, endothelial: true, visceral: true, myofibril: true, osteoid: true },
      activePathology: null,
      boneMineralDensityScore: 100,
      proteinPurityScores: { hemoglobin: 100, collagen_i: 100 },
    });
    const hypoxic = computeSystemicHomeostasis({
      assembledBones: new Array(206).fill('b'),
      bioprintedTissues: { neural: true, endothelial: true, visceral: true, myofibril: true, osteoid: true },
      activePathology: 'alveolar_hypoxia',
      boneMineralDensityScore: 100,
      proteinPurityScores: { hemoglobin: 100, collagen_i: 100 },
    });
    expect(hypoxic.arterialSaO2Pct).toBeLessThan(healthy.arterialSaO2Pct - 8);

    usePlanetaryStore.getState().seedPlanet({ name: 'LUCA', species: 'Prokaryote' });
    const seededAtm = usePlanetaryStore.getState().atmosphere;
    expect(seededAtm.oxygen).toBeLessThanOrEqual(0.5);
    expect(seededAtm.co2).toBeGreaterThanOrEqual(2.0);
  });

  it('Wave 3: Arrhenius k(T) temperature & catalyst scaling + reversible Haber ΔG / Keq', () => {
    const haber = REACTIONS.find((r) => r.outputs?.ammonia && r.reversible === true);
    expect(haber).toBeDefined();
    expect(haber.reversible).toBe(true);

    const cold = computeReactionThermodynamics(haber, 120, 200, false);
    const warm = computeReactionThermodynamics(haber, 220, 200, false);
    const warmCat = computeReactionThermodynamics(haber, 220, 200, true);

    expect(warm.rateConstantK).toBeGreaterThan(cold.rateConstantK);
    expect(warmCat.eaKjMol).toBeLessThan(warm.eaKjMol);
    expect(warmCat.rateConstantK).toBeGreaterThan(warm.rateConstantK);
    expect(Number.isFinite(warmCat.deltaGKjMol)).toBe(true);
    expect(warmCat.equilibriumKeq).toBeGreaterThan(0);
  });

  it('Wave 4: PubChem 24-atom α-D-Glucose conformer, NIST spectra & HuBMAP MIT kidney fallback', async () => {
    const glucose = PUBCHEM_3D_CONFORMERS.glucose;
    expect(glucose).toBeDefined();
    expect(glucose.pubchemCid).toBe(5793);
    expect(glucose.atoms.length).toBe(24);
    expect(glucose.bonds.length).toBe(24);

    expect(NIST_VISIBLE_SPECTRAL_LINES.hydrogen[0].nm).toBeCloseTo(656.28, 1);
    expect(NIST_VISIBLE_SPECTRAL_LINES.sodium.some((l) => Math.abs(l.nm - 589.0) < 0.5)).toBe(true);
    expect(wavelengthToHex(656.28)).toMatch(/^#[0-9a-f]{6}$/i);

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const kidneyGroup = await loadHuBMAPClinicalKidneys();
    warnSpy.mockRestore();
    expect(kidneyGroup).toBeDefined();
    expect(kidneyGroup.name).toBe('ProceduralRenalSystem');
    expect(kidneyGroup.children.length).toBeGreaterThan(0);
  });

  it('Wave 5: SDK v1.1 policies, dynamic import-boundary audit & flagship cmos-alu-lab workbench', () => {
    const modules = getRegisteredModules();
    expect(modules.some((m) => m.id === 'cmos-alu-lab')).toBe(true);

    for (const mod of modules) {
      const modDir = path.resolve(process.cwd(), 'src/modules', mod.id === 'silicon-logic-template' ? '_template' : mod.id);
      if (!fs.existsSync(modDir)) continue;
      for (const file of fs.readdirSync(modDir)) {
        if (!/\.(ts|tsx|js|jsx)$/.test(file)) continue;
        const src = fs.readFileSync(path.join(modDir, file), 'utf-8');
        const audit = auditModuleImportBoundaries(src);
        expect(audit.clean, `Boundary violation in ${mod.id}/${file}: ${audit.violations.join('; ')}`).toBe(true);
      }
    }

    // Physics verification
    expect(evaluateMosfet(0.4).channelConducting).toBe(false);
    expect(evaluateMosfet(1.8).channelConducting).toBe(true);
    expect(evaluateCmosGate('NAND', 1, 1).shortCircuitContention).toBe(false);
    expect(evaluateCmosGate('NAND', 1, 1).output).toBe(0);
    const aluAdd = evaluateFourBitAlu(9, 8, 'ADD');
    expect(aluAdd.result).toBe(1);
    expect(aluAdd.carryOut).toBe(true);
    expect(aluAdd.transistorCount).toBe(80);

    // Blueprint prerequisite check
    const bpCheck = checkModulePrerequisites(cmosAluManifest, {
      inventoryState: {
        compounds: { 'n-doped-silicon': 1, 'p-doped-silicon': 1, 'refined-copper': 1 },
        ledgerMode: 'blueprint',
      },
      simulationMode: 'campaign',
    });
    expect(bpCheck.unlocked).toBe(true);

    // Bridge SDK v1.1 atomic consumeBatch + Workbench render & fabrication
    useInventory.getState().addResource('compounds', 'n-doped-silicon', 4);
    useInventory.getState().addResource('compounds', 'p-doped-silicon', 4);
    useInventory.getState().addResource('compounds', 'refined-copper', 4);

    const handle = createModuleBridge(cmosAluManifest);
    expect(handle.bridge.ledger.getPolicy()).toBe('standard');

    const { unmount } = render(<CmosAluWorkbench manifest={handle.manifest} bridge={handle.bridge} />);
    expect(screen.getByText(/4-Bit Ripple-Carry Starship ALU/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Fabricate 4-Bit Starship ALU/i }));
    expect(useInventory.getState().artifacts['cmos-alu-lab.starship_alu_4bit']).toBe(1);

    unmount();
    handle.dispose();
  });
});
