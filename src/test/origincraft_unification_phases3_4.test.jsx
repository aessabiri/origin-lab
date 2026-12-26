import React from 'react';
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { OriginCraftEngine } from '../core/OriginCraftEngine';
import {
  buildChemistryMoleculeMachine,
  buildLayoutFromAtomMap,
  CPK_META,
} from '../core/OriginChemistryEngine';
import {
  buildSubatomicSpecimenMachine,
  buildOriginSpecimenMachine,
} from '../core/OriginSpecimenMachines';
import {
  hasExtendedOriginCraftIcon,
  buildExtendedOriginCraftIconAtoms,
} from '../core/OriginIconRecipes';
import {
  hasOriginCraftIcon,
  buildOriginCraftIconAtoms,
} from '../core/OriginIconRenderer';
import {
  ALL_BIO_MACHINES,
  ALL_ORIGIN_BIO_MACHINES,
  BONUS_HERO_MACHINES,
  KINESIN_MICROTUBULE_MACHINE,
  CRISPR_CAS9_MACHINE,
  getBioMachineForMolecule,
} from '../biology-lab/kinematics/machines';
import { resolveAnatomyHoverInfo } from '../biology-lab/utils/anatomyHoverPicker';
import { PUBCHEM_3D_CONFORMERS } from '../chemistry-lab/data/pubchemConformers';
import { INITIAL_CLADOGRAM } from '../store/planetaryStore';
import MoleculeViewer3D, { VSEPR_MOLECULES } from '../chemistry-lab/components/MoleculeViewer3D';
import Spectroscope3D from '../components/Spectroscope3D';
import BiologyApp from '../biology-lab/BiologyApp';

describe('OriginCraft Unification — Phases 3 & 4 + Bonus Hero Nanomachines', () => {
  it('builds Chemistry molecules in both ball-stick & vdW modes with element hover picking', () => {
    const engine = new OriginCraftEngine();

    // Water in ball-stick & vdW
    const waterBall = buildChemistryMoleculeMachine(PUBCHEM_3D_CONFORMERS.water, {
      vdw: false,
      showBackdrop: true,
    });
    engine.loadMachine(waterBall);
    const ballStats = engine.getStats();
    expect(ballStats.atomCount).toBeGreaterThan(3);
    expect(ballStats.drawCalls).toBeLessThanOrEqual(12);
    const waterTel = engine.update(0.05);
    expect(Number.isFinite(waterTel.cyclePhase)).toBe(true);

    // Aim straight at scaled Oxygen (-0.575, -0.425, 0.300) and Hydrogen (-0.033, 1.316, 0.798)
    const waterHit = engine.pickHoverTarget(
      new THREE.Ray(new THREE.Vector3(-0.575, -0.425, 8), new THREE.Vector3(0, 0, -1))
    );
    expect(waterHit).not.toBeNull();
    expect(waterHit.name).toMatch(/Oxygen/i);
    expect(waterHit.role.length).toBeGreaterThan(10);

    const waterH = engine.pickHoverTarget(
      new THREE.Ray(new THREE.Vector3(-0.033, 1.316, 8), new THREE.Vector3(0, 0, -1))
    );
    expect(waterH).not.toBeNull();
    expect(waterH.name).toMatch(/Hydrogen/i);

    const waterVdw = buildChemistryMoleculeMachine(PUBCHEM_3D_CONFORMERS.water, {
      vdw: true,
      showBackdrop: true,
    });
    engine.loadMachine(waterVdw);
    const vdwStats = engine.getStats();
    const vdwTel = engine.update(0.05);
    expect(vdwStats.atomCount).toBeGreaterThan(3);
    expect(vdwStats.drawCalls).toBeLessThan(ballStats.drawCalls);
    expect(vdwTel.states.some((s) => /vdW/i.test(s.state))).toBe(true);

    // Heme (VSEPR_MOLECULES.heme)
    expect(VSEPR_MOLECULES.heme).toBeDefined();
    expect(CPK_META.Fe.name).toMatch(/Iron/i);
    const hemeDef = buildChemistryMoleculeMachine(VSEPR_MOLECULES.heme, {
      vdw: false,
      showBackdrop: true,
    });
    engine.loadMachine(hemeDef);
    expect(engine.getStats().atomCount).toBeGreaterThan(20);
    const hemeFrontHit = engine.pickHoverTarget(
      new THREE.Ray(new THREE.Vector3(0, 0, 8), new THREE.Vector3(0, 0, -1))
    );
    expect(hemeFrontHit).not.toBeNull();
    expect(hemeFrontHit.name).toMatch(/Oxygen/i);
    const hemeBackHit = engine.pickHoverTarget(
      new THREE.Ray(new THREE.Vector3(0, 0, -8), new THREE.Vector3(0, 0, 1))
    );
    expect(hemeBackHit).not.toBeNull();
    expect(hemeBackHit.name).toMatch(/Iron/i);

    // Fallback layout builder for arbitrary element map
    const fallbackSpec = buildLayoutFromAtomMap('test_mol', 'Test Molecule', { C: 2, O: 1, H: 4 });
    expect(fallbackSpec.atoms.length).toBe(7);
    expect(fallbackSpec.bonds.length).toBe(6);

    engine.dispose();
  });

  it('renders MoleculeViewer3D with Clockwork/Goodsell and Ball & Stick/CPK Space toggles', () => {
    render(<MoleculeViewer3D />);

    const styleBtn = screen.getByRole('button', { name: /Clockwork/i });
    expect(styleBtn).toBeInTheDocument();
    fireEvent.click(styleBtn);
    expect(screen.getByRole('button', { name: /Goodsell/i })).toBeInTheDocument();

    const modeBtn = screen.getByRole('button', { name: /Ball & Stick/i });
    expect(modeBtn).toBeInTheDocument();
    fireEvent.click(modeBtn);
    expect(screen.getByRole('button', { name: /CPK Space/i })).toBeInTheDocument();
  });

  it('builds & hover-picks Subatomic specimens (proton, neutron, photon) and renders Spectroscope3D', () => {
    const engine = new OriginCraftEngine();

    for (const [id, name, pattern] of [
      ['proton', 'Proton', /Quark|Gluon|Strong|Up|Down|Proton/i],
      ['neutron', 'Neutron', /Quark|Gluon|Strong|Up|Down|Neutron/i],
      ['photon', 'Photon', /Photon|Boson|Field|Electromagnetic/i],
    ]) {
      const def = buildSubatomicSpecimenMachine(id, { name });
      engine.loadMachine(def);
      const stats = engine.getStats();
      expect(stats.atomCount).toBeGreaterThan(20);
      const tel = engine.update(0.05);
      expect(Number.isFinite(tel.cyclePhase)).toBe(true);

      const hit = engine.pickHoverTarget(
        new THREE.Ray(new THREE.Vector3(0, 0, 8), new THREE.Vector3(0, 0, -1))
      );
      expect(hit).not.toBeNull();
      expect(hit.name).toMatch(pattern);
      expect(hit.role.length).toBeGreaterThan(10);
    }

    // Unified resolver returns null for atomic tier (preserves crisp Bohr/Cloud shells)
    expect(buildOriginSpecimenMachine('atomic', 'carbon', { name: 'Carbon' }, null, 'ball-stick')).toBeNull();
    expect(buildOriginSpecimenMachine('subatomic', 'proton', { name: 'Proton' }, null, 'ball-stick')).not.toBeNull();
    expect(buildOriginSpecimenMachine('molecular', 'water', { name: 'Water' }, null, 'ball-stick')).not.toBeNull();

    engine.dispose();

    const { rerender } = render(<Spectroscope3D itemId="proton" />);
    expect(screen.getByTestId('spectroscope-tier1-quantum')).toBeInTheDocument();

    rerender(<Spectroscope3D itemId="water" />);
    expect(screen.getByTestId('spectroscope-tier3-molecular')).toBeInTheDocument();
  });

  it('covers Chemistry compounds, subatomic particles, and all 11 INITIAL_CLADOGRAM IDs in OriginIconRecipes', () => {
    const sampleChem = ['water', 'glucose', 'atp', 'heme'];
    const sampleSubatomic = ['proton', 'neutron', 'electron', 'photon', 'alpha'];
    const cladogramIds = INITIAL_CLADOGRAM.map((c) => c.id);
    expect(cladogramIds).toHaveLength(11);

    for (const id of [...sampleChem, ...sampleSubatomic, ...cladogramIds]) {
      expect(hasExtendedOriginCraftIcon(id)).toBe(true);
      expect(hasOriginCraftIcon(id)).toBe(true);
      const extAtoms = buildExtendedOriginCraftIconAtoms(id);
      expect(extAtoms).not.toBeNull();
      expect(extAtoms.length).toBeGreaterThanOrEqual(3);
      const atoms = buildOriginCraftIconAtoms(id);
      expect(atoms.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('loads & steps Bonus Hero Nanomachines (Kinesin-1 & CRISPR-Cas9) without altering 7/21 registries', () => {
    expect(ALL_BIO_MACHINES).toHaveLength(7);
    expect(ALL_ORIGIN_BIO_MACHINES).toHaveLength(21);
    expect(BONUS_HERO_MACHINES).toHaveLength(2);
    expect(getBioMachineForMolecule('kinesin_microtubule')).toBe(KINESIN_MICROTUBULE_MACHINE);
    expect(getBioMachineForMolecule('crispr_cas9')).toBe(CRISPR_CAS9_MACHINE);

    const engine = new OriginCraftEngine();

    engine.loadMachine(KINESIN_MICROTUBULE_MACHINE);
    const kinStats = engine.getStats();
    expect(kinStats.atomCount).toBeGreaterThanOrEqual(4000);
    expect(kinStats.drawCalls).toBeLessThanOrEqual(10);
    expect(Number.isFinite(engine.update(0.05).cyclePhase)).toBe(true);
    expect(
      engine.pickHoverTarget(new THREE.Ray(new THREE.Vector3(0, -1.5, 8), new THREE.Vector3(0, 0, -1)))
    ).not.toBeNull();

    engine.loadMachine(CRISPR_CAS9_MACHINE);
    const crisprStats = engine.getStats();
    expect(crisprStats.atomCount).toBeGreaterThanOrEqual(4200);
    expect(crisprStats.drawCalls).toBeLessThanOrEqual(10);
    expect(Number.isFinite(engine.update(0.05).cyclePhase)).toBe(true);
    expect(
      engine.pickHoverTarget(new THREE.Ray(new THREE.Vector3(0, 0, 8), new THREE.Vector3(0, 0, -1)))
    ).not.toBeNull();

    engine.dispose();
  });

  it('switches Bonus Hero Nanomachines live inside BiologyApp Stop 1', async () => {
    render(<BiologyApp />);

    const bonusGroup = await waitFor(
      () => screen.getByLabelText('Bonus Hero Nanomachines'),
      { timeout: 6000 }
    );
    const kinesinBtn = within(bonusGroup).getByRole('button', { name: /Kinesin-1/i });
    const crisprBtn = within(bonusGroup).getByRole('button', { name: /CRISPR-Cas9/i });

    fireEvent.click(kinesinBtn);
    expect(kinesinBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Kinesin-1/i, { selector: 'h2' })).toBeInTheDocument();

    fireEvent.click(crisprBtn);
    expect(crisprBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/CRISPR-Cas9/i, { selector: 'h2' })).toBeInTheDocument();
  });

  it('resolves clinical anatomy hover cards for Stop 5 organs, bones, and generic fallbacks', () => {
    expect(resolveAnatomyHoverInfo('left_ventricle_mesh').name).toBe('Cardiac Ventricle');
    expect(resolveAnatomyHoverInfo('lung_lobe_upper').name).toBe('Pulmonary Parenchyma');
    expect(resolveAnatomyHoverInfo('cerebral_cortex_l').name).toBe('Cerebral Cortex');
    expect(resolveAnatomyHoverInfo('femur_diaphysis').name).toBe('Long Bone Cortex');
    expect(resolveAnatomyHoverInfo('bio_custom_construct', 'Fallback Organ', '#10b981').name).toBe(
      'custom construct'
    );
    expect(resolveAnatomyHoverInfo('Sphere_01', 'Fallback Organ', '#10b981').name).toBe(
      'Fallback Organ'
    );
  });
});
