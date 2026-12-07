import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateModuleManifest,
  auditModuleImportBoundaries,
  getRegisteredModules,
  getModuleById,
  checkModulePrerequisites,
} from '../core/bridge/moduleRegistry';
import { createModuleBridge } from '../core/bridge/createModuleBridge';
import { useModuleSaveStore } from '../core/bridge/moduleSaveStore';
import { templateModuleManifest } from '../modules/_template/manifest';
import SiliconLogicTemplateLab from '../modules/_template/index';
import { useStore } from '../store';
import { useInventory } from '../store/inventory';
import { useCosmicClockStore } from '../store/cosmicClockStore';
import {
  createTimeCapsuleSnapshot,
  restoreTimeCapsuleSnapshot,
  TIME_CAPSULE_VERSION,
} from '../utils/timeCapsule';
import type { OriginModuleManifest } from '../core/bridge/types';

describe('Origin Lab Core Module Bridge SDK & Community Hub Contract', () => {
  beforeEach(() => {
    useInventory.getState().resetUniverse();
    useStore.getState().executeReset();
    useModuleSaveStore.getState().resetAllModuleSaves();
    useCosmicClockStore.setState({
      cosmicAgeYears: 4.5e9,
      timeScale: 1,
    });
  });

  it('validates OriginModuleManifest strictly and rejects malformed or un-namespaced manifests', () => {
    const valid = validateModuleManifest(templateModuleManifest);
    expect(valid.valid).toBe(true);
    expect(valid.errors).toHaveLength(0);

    const invalid = validateModuleManifest({
      id: 'Invalid_ID',
      name: '',
      version: 'not-semver',
      author: '',
      discipline: 'magic' as any,
      outputs: { artifacts: ['other-lab.cpu'] },
      saveSchemaVersion: 0,
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(5);
  });

  it('passes import boundary audit on the official _template module and blocks forbidden store/R3F/eval patterns', () => {
    const templatePath = path.resolve(process.cwd(), 'src/modules/_template/index.tsx');
    const sourceText = fs.readFileSync(templatePath, 'utf8');
    const audit = auditModuleImportBoundaries(sourceText);
    expect(audit.clean).toBe(true);
    expect(audit.violations).toHaveLength(0);

    const badSource = `
      import { useInventory } from '../../store/inventory';
      import { Canvas } from '@react-three/fiber';
      const x = eval('1+1');
    `;
    const badAudit = auditModuleImportBoundaries(badSource);
    expect(badAudit.clean).toBe(false);
    expect(badAudit.violations.length).toBeGreaterThanOrEqual(3);
  });

  it('enforces strict <moduleId>.* artifact namespacing and dual-mode consumeStock semantics', () => {
    const handle = createModuleBridge(templateModuleManifest);

    // Campaign mode: depletes stock atomically
    useStore.getState().setSimulationMode('campaign');
    expect(handle.bridge.ledger.hasUnlocked('elements', 'silicon')).toBe(false);
    expect(handle.bridge.ledger.consumeStock('elements', 'silicon', 1)).toBe(false);

    useInventory.getState().addResource('elements', 'silicon', 3);
    expect(handle.bridge.ledger.hasUnlocked('elements', 'silicon')).toBe(true);
    expect(handle.bridge.ledger.consumeStock('elements', 'silicon', 2)).toBe(true);
    expect(handle.bridge.ledger.getCount('elements', 'silicon')).toBe(1);

    // Science Sandbox mode: unlocked & non-depleting
    useStore.getState().setSimulationMode('science_sandbox');
    expect(handle.bridge.ledger.hasUnlocked('elements', 'copper')).toBe(true);
    expect(handle.bridge.ledger.consumeStock('elements', 'silicon', 1)).toBe(true);
    expect(handle.bridge.ledger.getCount('elements', 'silicon')).toBe(1);

    // Artifact namespace isolation & declaration checks
    expect(() => handle.bridge.ledger.emitArtifact('other-lab.hacked_cpu')).toThrow(
      /Namespace violation/
    );
    expect(() => handle.bridge.ledger.emitArtifact('undeclared_chip')).toThrow(
      /Undeclared artifact/
    );

    const emitted = handle.bridge.ledger.emitArtifact('half_adder_ic', 1, { tested: true });
    expect(emitted).toBe('silicon-logic-template.half_adder_ic');
    expect(useInventory.getState().artifacts['silicon-logic-template.half_adder_ic']).toBe(1);

    handle.dispose();
    expect(handle.isDisposed()).toBe(true);
    expect(() => handle.bridge.ledger.emitArtifact('half_adder_ic')).toThrow(/disposed module/);
  });

  it('auto-disposes cosmic clock and simulation mode listeners on unmount/dispose', () => {
    const handle = createModuleBridge(templateModuleManifest);
    const seenAges: number[] = [];
    const seenModes: string[] = [];

    handle.bridge.clock.subscribe((age) => seenAges.push(age));
    handle.bridge.mode.subscribe((mode) => seenModes.push(mode));

    useCosmicClockStore.getState().setCosmicAgeYears(5.1e9);
    useStore.getState().setSimulationMode('science_sandbox');
    expect(seenAges).toContain(5.1e9);
    expect(seenModes).toContain('science_sandbox');

    const prevAgeLen = seenAges.length;
    const prevModeLen = seenModes.length;

    handle.dispose();

    useCosmicClockStore.getState().setCosmicAgeYears(9.2e9);
    useStore.getState().setSimulationMode('campaign');
    expect(seenAges).toHaveLength(prevAgeLen);
    expect(seenModes).toHaveLength(prevModeLen);
  });

  it('persists module saves & artifacts in timeCapsule.js, migrates schema versions, and survives unknown modules & legacy 2.0.0 snapshots', () => {
    const handle = createModuleBridge(templateModuleManifest);
    handle.bridge.save.setState({ inputA: true, inputB: false, verifiedCount: 2 });
    handle.bridge.ledger.emitArtifact('half_adder_ic', 1);

    const snapshot = createTimeCapsuleSnapshot('Hub Test');
    expect(snapshot.version).toBe(TIME_CAPSULE_VERSION);
    expect(snapshot.inventory.artifacts['silicon-logic-template.half_adder_ic']).toBe(1);
    expect(snapshot.modules['silicon-logic-template'].data.verifiedCount).toBe(2);

    // Inject an unknown/removed community module into snapshot JSON
    snapshot.modules['removed-quantum-lab'] = {
      schemaVersion: 3,
      data: { entangledPairs: 42 },
      updatedAt: new Date().toISOString(),
    };

    useInventory.getState().resetUniverse();
    useModuleSaveStore.getState().resetAllModuleSaves();

    restoreTimeCapsuleSnapshot(JSON.stringify(snapshot));
    expect(useInventory.getState().artifacts['silicon-logic-template.half_adder_ic']).toBe(1);
    expect(
      useModuleSaveStore.getState().getModuleState('silicon-logic-template').verifiedCount
    ).toBe(2);
    expect(useModuleSaveStore.getState().modules['removed-quantum-lab'].data.entangledPairs).toBe(
      42
    );

    // Legacy 2.0.0-argon snapshot without `modules` or `inventory.artifacts` restores without throwing
    expect(() =>
      restoreTimeCapsuleSnapshot({
        version: '2.0.0-argon',
        inventory: { elements: { carbon: 7 }, compounds: {}, discoveredItems: ['carbon'] },
      })
    ).not.toThrow();
    expect(useInventory.getState().elements.carbon).toBe(7);

    // Schema migration hook verification
    const v2Manifest: OriginModuleManifest<{ upgraded: boolean; count: number }> = {
      ...(templateModuleManifest as unknown as OriginModuleManifest<{ upgraded: boolean; count: number }>),
      id: 'migratable-lab',
      outputs: { artifacts: ['migratable-lab.chip'] },
      saveSchemaVersion: 2,
      migrateSave: (oldVersion, rawData: any) => ({
        upgraded: oldVersion === 1,
        count: (rawData?.oldCount || 0) * 10,
      }),
    };
    useModuleSaveStore.getState().hydrateSerializedModules(
      {
        'migratable-lab': {
          schemaVersion: 1,
          data: { oldCount: 3 },
          updatedAt: new Date().toISOString(),
        },
      },
      { 'migratable-lab': v2Manifest }
    );
    const migrated = useModuleSaveStore.getState().modules['migratable-lab'];
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.data).toEqual({ upgraded: true, count: 30 });

    handle.dispose();
  });

  it('mounts the Silicon Logic Bench starter module, verifies the Half-Adder, emits an artifact, and unmounts cleanly', () => {
    expect(getRegisteredModules().length).toBeGreaterThanOrEqual(1);
    expect(getModuleById('silicon-logic-template')?.id).toBe('silicon-logic-template');

    useInventory.getState().addResource('elements', 'silicon', 2);
    useInventory.getState().addResource('elements', 'copper', 2);

    const prereq = checkModulePrerequisites(templateModuleManifest, {
      inventoryState: useInventory.getState() as any,
      simulationMode: 'campaign',
    });
    expect(prereq.unlocked).toBe(true);

    const handle = createModuleBridge(templateModuleManifest);
    const { unmount } = render(
      React.createElement(SiliconLogicTemplateLab, {
        manifest: handle.manifest,
        bridge: handle.bridge,
      })
    );

    expect(screen.getByText(/Silicon Logic Bench/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Verify Truth Table/i));

    expect(screen.getByTestId('emitted-ic-count').textContent).toBe('1');
    expect(useInventory.getState().artifacts['silicon-logic-template.half_adder_ic']).toBe(1);
    expect(useInventory.getState().elements.silicon).toBe(1);
    expect(useInventory.getState().elements.copper).toBe(1);

    unmount();
    handle.dispose();
  });

  it('enforces repository hygiene & IP attribution deliverables on disk', () => {
    const root = process.cwd();
    expect(fs.existsSync(path.join(root, 'CREDITS.md'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'docs/COMMUNITY_HUB_ARCHITECTURE.md'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'docs/CONTRIBUTING.md'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'public/big_bang.mp4'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'build_log.txt'))).toBe(false);
  });
});
