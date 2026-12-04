import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench.jsx';
import LabSidebar from '../particle-lab/components/LabSidebar.jsx';

vi.mock('../anatomy-lab/components/AnatomyCanvas', () => ({
  default: () => <div data-testid="mock-anatomy-canvas" />,
}));

import AnatomyLab from '../anatomy-lab/AnatomyLab.jsx';

describe('Phase 9 (P4) — Responsive 1280px Laptop & 1024px Tablet Ergonomics', () => {
  it('renders collapsible responsive AnatomyWorkbench and exposes Hill SaO2/P50 telemetry', () => {
    render(<AnatomyLab />);

    // Initially open with responsive width classes
    const workbench = screen.getByLabelText('Anatomical Workbench');
    expect(workbench).toBeInTheDocument();
    expect(workbench.className).toContain('w-72');
    expect(workbench.className).toContain('lg:w-80');

    // Hill SaO2 / P50 telemetry is surfaced in Systemic Homeostasis
    expect(screen.getByText(/SaO₂ \/ P₅₀ \/ Load/i)).toBeInTheDocument();

    // Collapse workbench for full-bleed 3D inspection on laptops/tablets
    const collapseBtn = screen.getByLabelText('Collapse Workbench');
    fireEvent.click(collapseBtn);
    expect(screen.queryByLabelText('Anatomical Workbench')).not.toBeInTheDocument();

    // Re-expand workbench cleanly
    const expandBtn = screen.getByLabelText('Expand Workbench');
    fireEvent.click(expandBtn);
    expect(screen.getByLabelText('Anatomical Workbench')).toBeInTheDocument();
  });

  it('uses fluid responsive container classes in Physics LabSidebar (no fixed w-72 overflow)', () => {
    const { container } = render(<LabSidebar onDragStart={() => {}} />);
    const aside = screen.getByLabelText('Particle Palette');
    expect(aside.className).toContain('w-64');
    expect(aside.className).toContain('lg:w-72');
    expect(aside.className).toContain('xl:w-80');

    const innerDiv = container.querySelector('aside > div');
    expect(innerDiv.className).toContain('w-full');
    expect(innerDiv.className).not.toContain('w-72');
  });

  it('renders AnatomyWorkbench standalone with Hill saturation metrics', () => {
    render(<AnatomyWorkbench />);
    expect(screen.getByText(/Osteogenesis Matrix/i)).toBeInTheDocument();
    expect(screen.getByText(/SaO₂ \/ P₅₀ \/ Load/i)).toBeInTheDocument();
  });
});
