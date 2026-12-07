import type React from 'react';

export type ModuleDiscipline =
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'computing'
  | 'engineering'
  | 'astronomy';

export type LedgerCategory = 'quarks' | 'elements' | 'compounds' | 'artifacts';

export type LedgerPolicy = 'standard' | 'strict' | 'blueprint';

export type SimulationMode = 'campaign' | 'science_sandbox';

export type ModuleExecutionMode = 'trusted-react' | 'worker-sandbox';

export type SandboxPermission =
  | 'ledger:read'
  | 'ledger:consume'
  | 'ledger:emit'
  | 'save:write'
  | 'audio:play';

export interface WorkerEndpoint {
  postMessage: (msg: unknown) => void;
  addEventListener: (type: string, listener: (ev: { data: unknown }) => void) => void;
  removeEventListener: (type: string, listener: (ev: { data: unknown }) => void) => void;
  terminate: () => void;
}

export type SandboxUiNode =
  | { type: 'kpi'; id: string; label: string; value: string; unit?: string; accent?: string }
  | { type: 'slider'; id: string; label: string; min: number; max: number; step: number; value: number; unit?: string }
  | { type: 'select'; id: string; label: string; value: string; options: Array<{ value: string; label: string }> }
  | { type: 'button'; id: string; label: string; actionId: string; variant?: 'primary' | 'secondary' }
  | { type: 'telemetry-bar'; id: string; label: string; percent: number; detail?: string }
  | { type: 'table'; id: string; label: string; headers: string[]; rows: string[][] }
  | { type: 'notice'; id: string; text: string; tone?: 'info' | 'success' | 'error' };

export interface SandboxUiSchema {
  title: string;
  subtitle?: string;
  nodes: SandboxUiNode[];
}

export interface LedgerBatchItem {
  category: LedgerCategory;
  type: string;
  amount: number;
}

export interface ModuleResourceRequirement {
  category: LedgerCategory;
  type: string;
  amount: number;
}

export interface ModuleSaveEnvelope<TSave = Record<string, unknown>> {
  schemaVersion: number;
  data: TSave;
  updatedAt: string;
}

export interface OriginModuleManifest<TSave = Record<string, unknown>> {
  id: string;
  name: string;
  shortLabel: string;
  version: string;
  author: string;
  discipline: ModuleDiscipline;
  badge: string;
  color: string;
  description: string;
  prerequisites: {
    resources?: ModuleResourceRequirement[];
    milestones?: string[];
  };
  outputs: {
    artifacts: string[];
  };
  usesCosmicClock: boolean;
  usesWebGL: boolean;
  saveSchemaVersion: number;
  migrateSave?: (oldVersion: number, rawData: unknown) => TSave;
  isTemplate?: boolean;
  executionMode?: ModuleExecutionMode;
  permissions?: SandboxPermission[];
  entryPoint?: () => Promise<{ default: React.ComponentType<ModuleBridgeProps<TSave>> }>;
  workerFactory?: () => Worker;
  sandboxKernel?: (ctx: {
    postMessage: (msg: unknown) => void;
    onMessage: (handler: (msg: unknown) => void) => void;
  }) => void;
}

export interface ModuleBridge<TSave = Record<string, unknown>> {
  mode: {
    getCurrent: () => SimulationMode;
    subscribe: (listener: (mode: SimulationMode) => void) => () => void;
  };
  ledger: {
    getPolicy: () => LedgerPolicy;
    getCount: (category: LedgerCategory, type: string) => number;
    hasUnlocked: (category: LedgerCategory, type: string) => boolean;
    consumeStock: (category: LedgerCategory, type: string, amount?: number) => boolean;
    consumeBatch: (inputs: LedgerBatchItem[]) => boolean;
    subscribe: (listener: () => void) => () => void;
    emitArtifact: (
      artifactId: string,
      amount?: number,
      metadata?: Record<string, unknown>
    ) => string;
  };
  clock: {
    getCosmicAgeYears: () => number;
    subscribe: (listener: (cosmicAgeYears: number) => void) => () => void;
  };
  audio: {
    playChime: (freq?: number, duration?: number, type?: OscillatorType) => void;
    playSynthesisChord: () => void;
  };
  save: {
    getState: (defaultState?: TSave) => TSave;
    setState: (updater: Partial<TSave> | ((prev: TSave) => TSave)) => void;
  };
}

export interface ModuleBridgeProps<TSave = Record<string, unknown>> {
  manifest: Readonly<OriginModuleManifest<TSave>>;
  bridge: ModuleBridge<TSave>;
}
