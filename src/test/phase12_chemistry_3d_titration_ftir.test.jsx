import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { computeEffectiveBoilingPoint, processPhaseChanges } from '../chemistry-lab/logic/phaseChanges';
import {
  computeBufferedPH,
  resolveIndicatorColor,
  simulateTitrationCurve,
} from '../chemistry-lab/logic/titrationEngine';
import { resolveStoichiometricDose } from '../chemistry-lab/logic/chemistry';
import {
  getIrBandsForMolecule,
  evaluateFtirTransmittance,
} from '../chemistry-lab/data/nistIrSpectra';
import ReactionSpectraPanel from '../chemistry-lab/components/ReactionSpectraPanel';
import ChemistryApp from '../chemistry-lab/ChemistryApp';
import { useChemistryStore } from '../chemistry-lab/store';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Phase 12 — Flagship Chemistry Lab Overhaul (Clausius-Clapeyron, Titration, 3D PBR Glassware & NIST FTIR)', () => {
  beforeEach(() => {
    useChemistryStore.getState().resetLab();
  });

  it('Wave 1: Clausius-Clapeyron lowers boiling point under vacuum and raises it in hyperbaric autoclaves', () => {
    const water = MATTER_DEFINITIONS.water;
    expect(computeEffectiveBoilingPoint(water, 1.0, 'water')).toBe(100);

    const vacBp = computeEffectiveBoilingPoint(water, 0.2, 'water');
    expect(vacBp).toBeLessThan(70);
    expect(vacBp).toBeGreaterThan(45);

    const highBp = computeEffectiveBoilingPoint(water, 5.0, 'water');
    expect(highBp).toBeGreaterThan(140);

    // Vacuum distillation boils water at 65°C when P = 0.2 atm
    const vacRes = processPhaseChanges(
      { id: 'v_vac', contents: { water: 50 }, temp: 65, pressure: 0.2, isOpen: true },
      1
    );
    expect(vacRes.visualEffect).toBe('steam');
    expect(vacRes.changes.water).toBeLessThan(0);

    // Hyperbaric autoclave keeps water liquid at 120°C when P = 5 atm
    const hyperRes = processPhaseChanges(
      { id: 'v_hyper', contents: { water: 50 }, temp: 120, pressure: 5.0, isOpen: false },
      1
    );
    expect(hyperRes.visualEffect).toBeNull();
  });

  it('Wave 1: Henderson-Hasselbalch weak-acid buffering, equivalence S-curve & optical pH indicators', () => {
    // 50 mL vinegar (0.1M = 5 mmol) + 2.5 mL NaOH (1.0M = 2.5 mmol) -> 50% neutralized -> pH ≈ pKa (4.76)
    const halfNeutPH = computeBufferedPH({ water: 100, vinegar: 50, 'sodium-hydroxide': 2.5 });
    expect(halfNeutPH).toBeGreaterThan(4.4);
    expect(halfNeutPH).toBeLessThan(5.1);

    // Past equivalence (10 mL NaOH = 10 mmol > 5 mmol) -> strongly basic
    const pastEquivPH = computeBufferedPH({ water: 100, vinegar: 50, 'sodium-hydroxide': 10 });
    expect(pastEquivPH).toBeGreaterThan(11.0);

    // Optical indicator transitions
    expect(resolveIndicatorColor({ phenolphthalein: 1 }, 7.0)).toBeNull();
    expect(resolveIndicatorColor({ phenolphthalein: 1 }, 10.5)?.color).toBe('#db2777');
    expect(resolveIndicatorColor({ 'bromothymol-blue': 1 }, 5.0)?.color).toBe('#eab308');
    expect(resolveIndicatorColor({ 'bromothymol-blue': 1 }, 7.0)?.color).toBe('#10b981');
    expect(resolveIndicatorColor({ 'bromothymol-blue': 1 }, 9.0)?.color).toBe('#2563eb');

    const curve = simulateTitrationCurve({ water: 100, vinegar: 50 }, 'sodium-hydroxide', 20, 10);
    expect(curve.length).toBe(11);
    expect(curve[curve.length - 1].ph).toBeGreaterThan(curve[0].ph + 6);

    // Stoichiometric quick-dose helper
    const h2ForO2 = resolveStoichiometricDose({ oxygen: 10 }, 'hydrogen', 25);
    expect(h2ForO2).toBe(20); // 2 H2 + O2 -> 2 H2O
  });

  it('Wave 2: VesselVisuals.jsx monolith decompressed strictly below 100 lines', () => {
    const lines = fs
      .readFileSync(path.resolve(process.cwd(), 'src/chemistry-lab/components/VesselVisuals.jsx'), 'utf8')
      .split('\n').length;
    expect(lines).toBeLessThan(100);
  });

  it('Wave 3: NIST FTIR vibrational spectra, Ea/ΔG oscilloscope & Analytical Dock UI integration', () => {
    const hcnBands = getIrBandsForMolecule('hydrogen-cyanide');
    expect(hcnBands.some((b) => b.bond === 'C≡N')).toBe(true);

    const waterBands = getIrBandsForMolecule('water');
    const tAt3400 = evaluateFtirTransmittance(waterBands, 3400);
    const tAt2200 = evaluateFtirTransmittance(waterBands, 2200);
    expect(tAt3400).toBeLessThan(tAt2200 - 40);

    const { unmount } = render(
      <ReactionSpectraPanel
        vessel={{ contents: { hydrogen: 30, nitrogen: 10, iron: 2 }, temp: 350, pressure: 150 }}
        dominantChemId="water"
        currentPH={7.0}
      />
    );
    expect(screen.getByText(/CATALYST -35% Ea/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /NIST FTIR/i }));
    expect(screen.getByText(/NIST SRD 69/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Titration/i }));
    expect(screen.getByText(/Now: pH 7.00/i)).toBeTruthy();
    unmount();

    // Quick-Dose & 3D PBR toggle present in ChemistryApp
    const app = render(<ChemistryApp />);
    expect(screen.getByRole('button', { name: /3D PBR/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /3D & Spectra Dock/i })).toBeTruthy();
    app.unmount();
  });
});
