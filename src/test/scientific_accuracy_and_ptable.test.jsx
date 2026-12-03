import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PARTICLE_TYPES, PARTICLE_INFO } from '../constants/particles.js';
import { ATOMIC_NUMBER_TO_TYPE } from '../constants/periodicTableLayout.js';
import {
  ELEMENT_SYMBOLS,
  buildQuantumAtomDescriptor,
} from '../particle-lab/utils/atomicOrbitalGenerator.js';
import PeriodicTable from '../particle-lab/components/PeriodicTable.jsx';
import ParticleIcon from '../particle-lab/components/ParticleIcon.jsx';
import { ALPHA_COLLIDER_CHANNELS } from '../particle-lab/components/AlphaColliderPanel.jsx';
import { DECAY_CONFIG } from '../particle-lab/hooks/useDecay.js';
import { REACTIONS } from '../chemistry-lab/data/reactions.js';
import { SolarSystemStage } from '../universe-simulation/stages/SolarSystemStage';
import { AudioManager } from '../universe-simulation/AudioManager';
import { computeGravitationalBoneStress } from '../anatomy-lab/data/skeletalSubAssemblies.js';

describe('P0 Scientific Accuracy & 118-Element Periodic Table Icon Overhaul', () => {
  it('maps all 118 IUPAC elements in ATOMIC_NUMBER_TO_TYPE with exact chemical symbols in PARTICLE_INFO', () => {
    expect(Object.keys(ATOMIC_NUMBER_TO_TYPE)).toHaveLength(118);

    for (let z = 1; z <= 118; z++) {
      const type = ATOMIC_NUMBER_TO_TYPE[z];
      expect(type, `Missing ATOMIC_NUMBER_TO_TYPE[${z}]`).toBeDefined();
      const info = PARTICLE_INFO[type];
      expect(info, `Missing PARTICLE_INFO[${type}]`).toBeDefined();
      expect(info.symbol, `Wrong IUPAC symbol for Z=${z} (${type})`).toBe(ELEMENT_SYMBOLS[z]);
      expect(info.atomicNumber).toBe(z);
    }

    // Spot-check elements previously broken by substring(0, 2)
    expect(PARTICLE_INFO[PARTICLE_TYPES.HYDROGEN].symbol).toBe('H');
    expect(PARTICLE_INFO[PARTICLE_TYPES.CARBON].symbol).toBe('C');
    expect(PARTICLE_INFO[PARTICLE_TYPES.NITROGEN].symbol).toBe('N');
    expect(PARTICLE_INFO[PARTICLE_TYPES.OXYGEN].symbol).toBe('O');
    expect(PARTICLE_INFO[PARTICLE_TYPES.SODIUM].symbol).toBe('Na');
    expect(PARTICLE_INFO[PARTICLE_TYPES.POTASSIUM].symbol).toBe('K');
    expect(PARTICLE_INFO[PARTICLE_TYPES.IRON].symbol).toBe('Fe');
    expect(PARTICLE_INFO[PARTICLE_TYPES.COPPER].symbol).toBe('Cu');
    expect(PARTICLE_INFO[PARTICLE_TYPES.SILVER].symbol).toBe('Ag');
    expect(PARTICLE_INFO[PARTICLE_TYPES.TIN].symbol).toBe('Sn');
    expect(PARTICLE_INFO[PARTICLE_TYPES.GOLD].symbol).toBe('Au');
    expect(PARTICLE_INFO[PARTICLE_TYPES.LEAD].symbol).toBe('Pb');
    expect(PARTICLE_INFO[PARTICLE_TYPES.URANIUM].symbol).toBe('U');
    expect(PARTICLE_INFO[PARTICLE_TYPES.LAWRENCIUM].symbol).toBe('Lr');
    expect(PARTICLE_INFO[PARTICLE_TYPES.OGANESSON].symbol).toBe('Og');
  });

  it('renders all 118 tiles with SVG Bohr/Aufbau icons and live hover inspector in PeriodicTable', () => {
    const { container, getByText, getByTestId } = render(
      <PeriodicTable
        isSandboxMode={true}
        discoveredParticles={[]}
        onDragStart={() => {}}
        onParticleClick={() => {}}
        onClose={() => {}}
        onPinToggle={() => {}}
      />
    );

    expect(getByText('118 / 118 Discovered')).toBeTruthy();

    const ironTile = container.querySelector('[data-element-z="26"]');
    expect(ironTile).toBeTruthy();
    expect(ironTile.textContent).toContain('Fe');
    expect(ironTile.querySelector('svg')).toBeTruthy();

    const goldTile = container.querySelector('[data-element-z="79"]');
    expect(goldTile).toBeTruthy();
    expect(goldTile.textContent).toContain('Au');
    expect(goldTile.querySelector('svg')).toBeTruthy();

    const ceriumTile = container.querySelector('[data-element-z="58"]');
    expect(ceriumTile).toBeTruthy();
    expect(ceriumTile.textContent).toContain('Ce');
    expect(ceriumTile.querySelector('svg')).toBeTruthy();

    // Hovering Gold updates the Quantum Element Inspector Strip
    fireEvent.mouseEnter(goldTile);
    const inspector = getByTestId('periodic-element-inspector');
    expect(inspector.textContent).toContain('Au · Gold');
    expect(inspector.textContent).toContain('Z=79');
  });

  it('renders procedural Bohr/Aufbau NeoAtomIcon SVGs for newly mapped elements (Ce, Lr, Ts) and dark elements (C)', () => {
    ['cerium', 'lawrencium', 'tennessine', 'carbon'].forEach((elType) => {
      const { container } = render(<ParticleIcon type={elType} color="#1f2937" compact />);
      const circles = container.querySelectorAll('svg circle');
      expect(circles.length, `Expected Nucleus + ElectronShells circles for ${elType}`).toBeGreaterThan(4);
    });
  });

  it('models Period 7 relativistic ground-state anomalies (Th 6d², Lr 7p¹) with exact electron sums', () => {
    const lr = buildQuantumAtomDescriptor(103);
    expect(lr.symbol).toBe('Lr');
    expect(lr.fullConfig).toContain('5f¹⁴');
    expect(lr.fullConfig).toContain('7s²');
    expect(lr.fullConfig).toContain('7p¹');
    expect(lr.shells.reduce((a, b) => a + b, 0)).toBe(103);

    const th = buildQuantumAtomDescriptor(90);
    expect(th.symbol).toBe('Th');
    expect(th.fullConfig).toContain('6d²');
    expect(th.shells.reduce((a, b) => a + b, 0)).toBe(90);
  });

  it('conserves nucleon count in AlphaColliderPanel (⁵⁶Ni → ⁵⁶Fe and ⁵⁶Fe + 7 n → ⁶³Cu)', () => {
    const ironPeak = ALPHA_COLLIDER_CHANNELS.find((c) => c.id === 'iron_peak');
    expect(ironPeak).toBeDefined();
    expect(ironPeak.equation).toContain('⁵⁶Ni');

    const copperS = ALPHA_COLLIDER_CHANNELS.find((c) => c.id === 'copper_sprocess');
    expect(copperS).toBeDefined();
    expect(copperS.equation).toContain('7 n');
    const hInput = copperS.inputs.find((i) => i.type === 'hydrogen');
    expect(hInput?.amount).toBe(7);
  });

  it('enforces Standard Model lepton-flavor conservation and LHC Higgs branching in DECAY_CONFIG', () => {
    const muonProducts = DECAY_CONFIG[PARTICLE_TYPES.MUON].products.map((p) => p.type);
    expect(muonProducts).toContain(PARTICLE_TYPES.ELECTRON);
    expect(muonProducts).toContain(PARTICLE_TYPES.ELECTRON_ANTINEUTRINO);
    expect(muonProducts).toContain(PARTICLE_TYPES.MUON_NEUTRINO);

    const tauProducts = DECAY_CONFIG[PARTICLE_TYPES.TAU].products.map((p) => p.type);
    expect(tauProducts).toContain(PARTICLE_TYPES.TAU_NEUTRINO);

    const higgsChannels = DECAY_CONFIG[PARTICLE_TYPES.HIGGS_BOSON].channels;
    const totalWeight = higgsChannels.reduce((acc, ch) => acc + ch.weight, 0);
    expect(totalWeight).toBeCloseTo(1.0, 5);
    const bbChannel = higgsChannels.find((ch) =>
      ch.products.some((p) => p.type === PARTICLE_TYPES.ANTI_BOTTOM_QUARK)
    );
    expect(bbChannel).toBeDefined();
    expect(bbChannel.weight).toBeGreaterThan(0.5);
  });

  it('balances key Chemistry Lab stoichiometry (Si + O₂, Cu electrorefining, Glu + CO₂ + H₂O, 2\'-OH DNA)', () => {
    const silica = REACTIONS.find((r) => r.inputs.silicon === 1 && r.outputs['silicon-dioxide'] === 1);
    expect(silica).toBeDefined();
    expect(silica.inputs.oxygen).toBe(1);

    const cuRefine = REACTIONS.find((r) => r.outputs['refined-copper'] === 2);
    expect(cuRefine).toBeDefined();
    expect(cuRefine.inputs['sulfuric-acid']).toBe(1);
    expect(cuRefine.outputs['sulfuric-acid']).toBe(1);

    const glu = REACTIONS.find((r) => r.inputs['citric-acid'] === 1 && r.outputs['glutamic-acid'] === 1);
    expect(glu).toBeDefined();
    expect(glu.outputs['carbon-dioxide']).toBe(1);
    expect(glu.outputs.water).toBe(1);

    const dnaRxn = REACTIONS.find((r) => r.outputs.dna === 1);
    expect(dnaRxn).toBeDefined();
    expect(dnaRxn.inputs.hydrogen).toBe(1);
  });

  it('ships UniProt-aligned EMBL-EBI AlphaFold DB v6 coordinates (HBB P68871 & SCN9A Q15858)', () => {
    const afPath = path.resolve(process.cwd(), 'public/proteins/alphafold_structures.json');
    const af = JSON.parse(fs.readFileSync(afPath, 'utf8'));

    expect(af.hemoglobin.uniprotId).toBe('P68871');
    expect(af.hemoglobin.modelEntityId).toBe('AF-P68871-F1');
    expect(af.hemoglobin.residueCount).toBe(147);
    expect(af.hemoglobin.atoms[6][4]).toBe('GLU'); // Mature β6 Glu target for HbS Glu6Val

    expect(af.ion_channel.uniprotId).toBe('Q15858');
    expect(af.ion_channel.modelEntityId).toBe('AF-Q15858-F1');
    expect(af.ion_channel.atoms.length).toBeGreaterThan(400);

    expect(af.collagen_i.structuralNote).toContain('preprocollagen');
  });

  it('models Venus retrograde 177.4° tilt, eight-planet narration, and chronic trabecular high-G framing', () => {
    const stage = new SolarSystemStage(null, null, null, null);
    const venus = stage.planets.find((p) => p.name === 'Venus');
    expect(venus.tilt).toBeGreaterThan(3.0);
    expect(venus.atmosphere).toContain('96.5% CO₂');

    const audio = new AudioManager();
    expect(audio.narrativeVoices.SOLAR_SYSTEM).toContain('eight planets');

    const stress = computeGravitationalBoneStress({ gravityG: 2.53, assembledBones: [] });
    expect(stress.isOverloaded).toBe(true);
    expect(stress.statusLabel).toContain('Chronic Trabecular Fatigue');
  });
});
