import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { CANDIDATE_EXOPLANETS, getExoplanetById } from '../constants/exoplanets';
import { useStore } from '../store';
import { usePlanetaryStore } from '../store/planetaryStore';
import { useAnatomyStore, computeSystemicHomeostasis } from '../anatomy-lab/store';
import { useBioStore } from '../biology-lab/store';
import { useAstrogationStore } from '../store/astrogationStore';
import { ALL_206_BONES } from '../anatomy-lab/data/humanSkeletalDatabase';
import GalaxyAstrogationModal from '../components/GalaxyAstrogationModal';
import TopDownOrganogenesisLab from '../biology-lab/components/TopDownOrganogenesisLab';
import { resetAllOriginStores } from '../utils/storeReset';

describe('Phase 19: Multi-Exoplanet Astrogation Terminus & Adaptive Planetary Survival', () => {
  beforeEach(() => {
    resetAllOriginStores();
    useStore.getState().setSimulationMode('campaign');
  });

  it('defines 4 distinct candidate exoplanets with physical survival parameters', () => {
    expect(CANDIDATE_EXOPLANETS).toHaveLength(4);
    expect(getExoplanetById('sol_iii_earth')?.gravityG).toBe(1.0);
    expect(getExoplanetById('kepler_452b')?.gravityG).toBe(1.65);
    expect(getExoplanetById('trappist_1e')?.requiresUvStressPass).toBe(true);
    expect(getExoplanetById('gliese_667cc')?.alveolarPO2MmHg).toBe(68);
  });

  it('selectCandidateExoplanet couples planetary environment and anatomy testGravityG synchronously', () => {
    // Gliese-667Cc starts in Snowball lock (254 K, iceAlbedoFraction 0.58)
    useStore.getState().selectCandidateExoplanet('gliese_667cc');
    expect(useStore.getState().targetPlanet.id).toBe('gliese_667cc');
    expect(usePlanetaryStore.getState().temperature).toBe(254);
    expect(usePlanetaryStore.getState().nicheDominance.iceAlbedoFraction).toBe(0.58);
    expect(useAnatomyStore.getState().testGravityG).toBe(0.72);

    // TRAPPIST-1e pushes high red-dwarf UV flux (195%)
    useStore.getState().selectCandidateExoplanet('trappist_1e');
    expect(usePlanetaryStore.getState().ecoMetrics.surfaceUVFlux).toBe(195);
    expect(useAnatomyStore.getState().testGravityG).toBe(0.93);
  });

  it('Kepler-452b (1.65G) fails low-BMD gravitySafe and passes with 206 bones + high BMD/Collagen', () => {
    const kepler = getExoplanetById('kepler_452b');
    const allBones = ALL_206_BONES.map((b) => b.id);
    const fullOrgans = {
      osteoid: true,
      myofibril: true,
      visceral: true,
      endothelial: true,
      neural: true,
    };

    const weakSkeleton = computeSystemicHomeostasis({
      assembledBones: allBones,
      bioprintedTissues: fullOrgans,
      boneMineralDensityScore: 60,
      proteinPurityScores: { collagen_i: 60, hemoglobin: 95 },
      targetPlanet: kepler,
    });
    expect(weakSkeleton.gravitySafe).toBe(false);
    expect(weakSkeleton.skeletalLoadCapacityG).toBeLessThan(1.65);

    const strongSkeleton = computeSystemicHomeostasis({
      assembledBones: allBones,
      bioprintedTissues: fullOrgans,
      boneMineralDensityScore: 95,
      proteinPurityScores: { collagen_i: 95, hemoglobin: 95 },
      targetPlanet: kepler,
    });
    expect(strongSkeleton.gravitySafe).toBe(true);
    expect(strongSkeleton.skeletalLoadCapacityG).toBeGreaterThanOrEqual(1.65);

    // Gliese-667Cc thin alveolar pO2 (68 mmHg) produces lower SaO2 than Earth (95 mmHg)
    const gliese = getExoplanetById('gliese_667cc');
    const gliesePhys = computeSystemicHomeostasis({
      assembledBones: allBones,
      bioprintedTissues: fullOrgans,
      proteinPurityScores: { hemoglobin: 100 },
      targetPlanet: gliese,
    });
    const earthPhys = computeSystemicHomeostasis({
      assembledBones: allBones,
      bioprintedTissues: fullOrgans,
      proteinPurityScores: { hemoglobin: 100 },
      targetPlanet: getExoplanetById('sol_iii_earth'),
    });
    expect(gliesePhys.arterialSaO2Pct).toBeLessThan(earthPhys.arterialSaO2Pct);
  });

  it('TRAPPIST-1e blocks LUCA ocean seeding until UV defense is achieved', () => {
    useStore.getState().selectCandidateExoplanet('trappist_1e');
    useBioStore.setState({
      demiurgeSurvivalMode: false,
      foldedProteins: [],
      assembledOrganelles: [],
      stressTrial: null,
    });

    const { unmount } = render(
      <TopDownOrganogenesisLab activeStage="cell" setActiveStage={() => {}} />
    );
    const seedBtn = screen.getByRole('button', { name: /Seed LUCA to Earth/i });
    fireEvent.click(seedBtn);
    expect(usePlanetaryStore.getState().seededOrganism).toBeNull();
    expect(useStore.getState().message).toMatch(/High-UV Flare Hazard/i);

    // Passing UV defense via Nucleus allows seeding
    useBioStore.setState({ assembledOrganelles: ['nucleus'] });
    fireEvent.click(screen.getByRole('button', { name: /UV Burst/i }));
    expect(useBioStore.getState().stressTrial?.uvPassed).toBe(true);
    fireEvent.click(seedBtn);
    expect(usePlanetaryStore.getState().seededOrganism).not.toBeNull();
    unmount();
  });

  it('GalaxyAstrogationModal renders Candidate Target Worlds and locks Kepler-452b on click', () => {
    useAstrogationStore.getState().syncMilestoneProgress(10, {}, { silent: true });
    useAstrogationStore.getState().setIsGalaxyMapOpen(true);

    render(<GalaxyAstrogationModal />);
    expect(screen.getByLabelText('Candidate Target Exoplanets')).toBeTruthy();
    expect(screen.getByText('Kepler-452b')).toBeTruthy();

    const lockBtns = screen.getAllByRole('button', { name: /Lock Target/i });
    fireEvent.click(lockBtns[0]); // First unlocked non-Earth world is Kepler-452b
    expect(useStore.getState().targetPlanet.id).toBe('kepler_452b');
    expect(useAnatomyStore.getState().testGravityG).toBe(1.65);
  });
});
