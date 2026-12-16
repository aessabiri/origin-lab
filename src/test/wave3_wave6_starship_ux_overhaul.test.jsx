import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';

import BiologyApp from '../biology-lab/BiologyApp';
import TopDownOrganogenesisLab from '../biology-lab/components/TopDownOrganogenesisLab';
import BiomechanicsHUD from '../anatomy-lab/components/BiomechanicsHUD';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench';
import PlanetaryView from '../components/PlanetaryView';
import StartPage from '../components/StartPage';
import Tutorials from '../components/Tutorials';
import { useAnatomyStore } from '../anatomy-lab/store';
import { useStore } from '../store';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Starship Glass-Lab 2.0 — Waves 3–6 UX Overhaul Contracts', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
  });

  it('Wave 3 (Biology): renders 2-column Left Target Rail, embeds Cell Stress Trials on Stop 3, deduplicates Codex, and collapses Codon Mutator', () => {
    const { unmount } = render(<BiologyApp />);

    // Single-home Codex deduplication
    expect(screen.queryByLabelText('Open Universal Codex')).toBeNull();

    // Left vertical target rail exists
    const rail = screen.getByLabelText('Biology Stage Targets');
    expect(rail).toBeTruthy();
    expect(within(rail).getByRole('button', { name: /Seed LUCA to Earth/i })).toBeTruthy();
    expect(within(rail).getByRole('button', { name: /Bio Tools/i })).toBeTruthy();

    // Stop 1 Codon Mutator is collapsed by default (aria-expanded=false) and expands on click
    const mutatorToggle = screen.getByRole('button', { name: /Codon Mutator/i });
    expect(mutatorToggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(mutatorToggle);
    expect(mutatorToggle.getAttribute('aria-expanded')).toBe('true');

    unmount();

    // Stop 3 embeds Cell Stress Test inside the Left Target Rail
    render(<TopDownOrganogenesisLab activeStage="cell" setActiveStage={() => {}} />);
    const cellRail = screen.getByLabelText('Biology Stage Targets');
    const stressCard = within(cellRail).getByLabelText('Cell Stress Test');
    expect(stressCard).toBeTruthy();
    expect(within(stressCard).getByRole('button', { name: /UV Burst/i })).toBeTruthy();
  });

  it('Wave 4 (Anatomy): BiomechanicsHUD removes HD/Med/Eco LOD clutter and displays live 3-Vital readout; Workbench highlights Snap Next', () => {
    useAnatomyStore.setState({
      vitalSigns: {
        ...useAnatomyStore.getState().vitalSigns,
        heartRate: 142,
        oxygenSaturation: 96,
      },
      testGravityG: 1.65,
    });

    const { unmount } = render(<BiomechanicsHUD />);
    expect(screen.queryByRole('button', { name: /^HD$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Med$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Eco$/i })).toBeNull();

    const vitals = screen.getByLabelText('Live Biomechanics Vitals');
    expect(vitals.textContent).toContain('142 BPM');
    expect(vitals.textContent).toContain('96%');
    expect(vitals.textContent).toContain('1.65G');
    unmount();

    render(<AnatomyWorkbench />);
    const snapNextBtns = screen.getAllByRole('button', { name: /Snap Next/i });
    expect(snapNextBtns.length).toBe(1);
    const quietSnapBtns = screen.getAllByRole('button', { name: /^\+ Snap$/i });
    expect(quietSnapBtns.length).toBeGreaterThanOrEqual(1);
  });

  it('Wave 4 (Planetary): deduplicates Telemetry Ribbon & collapses Left/Right drawers to expand 3D Globe stage to 12 columns', () => {
    const { container } = render(<PlanetaryView />);

    const ribbon = screen.getByLabelText('Planetary Telemetry Ribbon');
    expect(ribbon).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Open Universal Codex/i })).toBeNull();

    const globeStage = container.querySelector('[data-planetary-globe-stage]');
    expect(globeStage).toBeTruthy();
    expect(globeStage.className).toContain('lg:col-span-6');

    const leftToggle = screen.getByRole('button', { name: /Toggle Terraforming Drawer/i });
    const rightToggle = screen.getByRole('button', { name: /Toggle Evolution Drawer/i });
    expect(leftToggle.getAttribute('aria-expanded')).toBe('true');
    expect(rightToggle.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(leftToggle);
    expect(leftToggle.getAttribute('aria-expanded')).toBe('false');
    expect(globeStage.className).toContain('lg:col-span-9');

    fireEvent.click(rightToggle);
    expect(rightToggle.getAttribute('aria-expanded')).toBe('false');
    expect(globeStage.className).toContain('lg:col-span-12');
  });

  it('Wave 5 (Phase 23 Video Hooks): StartPage and Tutorials expose dormant 16:9 briefing slots hidden by default and render video when supplied', () => {
    const { container: startEmpty, unmount: unmountStartEmpty } = render(<StartPage />);
    const hiddenIntroSlot = startEmpty.querySelector('[data-briefing-slot="intro-cinematic"]');
    expect(hiddenIntroSlot).toBeTruthy();
    expect(hiddenIntroSlot.getAttribute('data-aspect')).toBe('16:9');
    expect(hiddenIntroSlot.className).toContain('hidden');
    expect(hiddenIntroSlot.querySelector('video')).toBeNull();
    unmountStartEmpty();

    const { container: startWithVideo, unmount: unmountStartVideo } = render(
      <StartPage introVideoSrc="videos/intro.mp4" />
    );
    const activeIntroSlot = startWithVideo.querySelector('[data-briefing-slot="intro-cinematic"]');
    expect(activeIntroSlot.className).toContain('aspect-video');
    const videoEl = activeIntroSlot.querySelector('video');
    expect(videoEl).toBeTruthy();
    expect(videoEl.getAttribute('src')).toContain('videos/intro.mp4');
    unmountStartVideo();

    const { container: tutContainer } = render(<Tutorials />);
    const hiddenAcademySlot = tutContainer.querySelector('[data-briefing-slot="academy-cosmos"]');
    expect(hiddenAcademySlot).toBeTruthy();
    expect(hiddenAcademySlot.getAttribute('data-aspect')).toBe('16:9');
    expect(hiddenAcademySlot.className).toContain('hidden');
  });
});
