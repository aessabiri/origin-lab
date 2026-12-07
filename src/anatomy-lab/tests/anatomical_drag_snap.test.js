import { describe, it, expect, beforeEach } from 'vitest';
import { useAnatomyStore, resolveBoneDropRegionKey } from '../store';
import { ALL_206_BONES } from '../data/humanSkeletalDatabase';

describe('Anatomy Lab Positional Drag-and-Snap Validation', () => {
  beforeEach(() => {
    useAnatomyStore.getState().resetSkeleton();
  });

  it('fabricates organs in Bio Lab without auto-snapping them onto the body', () => {
    const store = useAnatomyStore.getState();
    store.fabricateOrganForAnatomy('endothelial');

    const next = useAnatomyStore.getState();
    expect(next.fabricatedOrgans.endothelial).toBe(true);
    expect(next.bioprintedTissues.endothelial).toBe(false);
  });

  it('rejects an organ dropped in the wrong anatomical zone and snaps when dropped in the correct zone', () => {
    const store = useAnatomyStore.getState();
    store.fabricateOrganForAnatomy('endothelial');

    // Drop Heart in the Lower Limb (wrong — standing rig feet ~ 0.0, shin ~ 0.35)
    const badDrop = store.attemptAnatomicalSnap('organ', 'endothelial', { x: 0, y: 0.3, z: 0 });
    expect(badDrop.snapped).toBe(false);
    expect(useAnatomyStore.getState().bioprintedTissues.endothelial).toBe(false);

    // Drop Heart in the Thorax (correct — standing rig heart y ~ 1.28)
    const goodDrop = store.attemptAnatomicalSnap('organ', 'endothelial', { x: 0, y: 1.28, z: 0 });
    expect(goodDrop.snapped).toBe(true);
    expect(useAnatomyStore.getState().bioprintedTissues.endothelial).toBe(true);
  });

  it('only snaps individual bones when dropped in their matching anatomical region (standing 1.75m rig & subgroup keys)', () => {
    const store = useAnatomyStore.getState();
    const femur = ALL_206_BONES.find((b) => b.id === 'femur_r');
    expect(resolveBoneDropRegionKey(femur?.subgroup)).toBe('Lower Limb');

    // Drop Femur on the Cranium (wrong — standing rig skull y ~ 1.62)
    const badBone = store.attemptAnatomicalSnap('bone', 'femur_r', { x: 0, y: 1.62, z: 0 }, femur?.subgroup || 'Lower Limb');
    expect(badBone.snapped).toBe(false);
    expect(useAnatomyStore.getState().assembledBones).not.toContain('femur_r');

    // Drop Femur in the Lower Limb (correct — standing rig lower limb y ~ 0.46)
    const goodBone = store.attemptAnatomicalSnap('bone', 'femur_r', { x: 0, y: 0.46, z: 0 }, femur?.subgroup || 'Lower Limb');
    expect(goodBone.snapped).toBe(true);
    expect(useAnatomyStore.getState().assembledBones).toContain('femur_r');
  });
});
