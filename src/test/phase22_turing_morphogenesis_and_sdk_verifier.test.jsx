import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

import {
  TURING_GRID_SIZE,
  TURING_MORPHOGEN_PRESETS,
  GRAY_SCOTT_WGSL_SHADER,
  createTuringGrid,
  stepGrayScottGrid,
  renderTuringRgbaBuffer,
} from '../biology-lab/utils/turingMorphogenesisCompute';
import CambrianMorphogenesisLab from '../biology-lab/components/CambrianMorphogenesisLab';
import { useBioStore } from '../biology-lab/store';

describe('Phase 22: Gray-Scott Turing Morphogenesis & Standalone Module SDK Verifier', () => {
  it('converges Gray-Scott reaction-diffusion PDE with non-trivial spatial variance across all 4 presets', () => {
    expect(GRAY_SCOTT_WGSL_SHADER).toContain('@compute @workgroup_size(8, 8)');
    const presetIds = Object.keys(TURING_MORPHOGEN_PRESETS);
    expect(presetIds).toEqual(['spots', 'stripes', 'labyrinth', 'somites']);

    for (const id of presetIds) {
      const grid = createTuringGrid(TURING_GRID_SIZE, 0);
      stepGrayScottGrid(grid, id, 60, 1.0);
      expect(grid.stepsCompleted).toBe(60);

      let minV = 1;
      let maxV = 0;
      for (let i = 0; i < grid.v.length; i++) {
        if (grid.v[i] < minV) minV = grid.v[i];
        if (grid.v[i] > maxV) maxV = grid.v[i];
      }
      expect(maxV - minV).toBeGreaterThan(0.05);

      const rgba = renderTuringRgbaBuffer(grid, 0x2dd4bf, 0x082f49);
      expect(rgba.length).toBe(TURING_GRID_SIZE * TURING_GRID_SIZE * 4);
      expect(rgba[3]).toBe(255);
    }
  });

  it('CambrianMorphogenesisLab renders Turing Morphogen PDE selector and mutates coat without errors', () => {
    const { unmount } = render(<CambrianMorphogenesisLab />);
    expect(screen.getByText(/Turing Morphogen PDE/i)).toBeTruthy();

    const labyrinthBtn = screen.getByRole('button', { name: 'Labyrinth' });
    fireEvent.click(labyrinthBtn);
    expect(useBioStore.getState().morphogenesisConfig.turingPattern).toBe('labyrinth');

    const mutateBtn = screen.getByRole('button', { name: /Mutate Coat/i });
    fireEvent.click(mutateBtn);
    unmount();
  });

  it('scripts/verify-module-sdk.mjs validates all Deck 7 modules cleanly and exits 0', () => {
    const scriptPath = path.resolve(process.cwd(), 'scripts/verify-module-sdk.mjs');
    const out = execFileSync(process.execPath, [scriptPath], { encoding: 'utf8' });
    expect(out).toContain('Module SDK Contract Verifier PASSED');
    expect(out).toContain('cmos-alu-lab');
    expect(out).toContain('starship-cpu-lab');
    expect(out).toContain('orbital-mechanics-worker');
  });
});
