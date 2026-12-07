import type {
  ModuleDiscipline,
  OriginModuleManifest,
  SimulationMode,
} from './types';
import { templateModuleManifest } from '../../modules/_template/manifest';
import { cmosAluManifest } from '../../modules/cmos-alu-lab/manifest';
import { starshipCpuManifest } from '../../modules/starship-cpu-lab/manifest';
import { orbitalMechanicsWorkerManifest } from '../../modules/orbital-mechanics-worker/manifest';

const VALID_DISCIPLINES = new Set<ModuleDiscipline>([
  'physics',
  'chemistry',
  'biology',
  'computing',
  'engineering',
  'astronomy',
]);

const KEBAB_CASE_ID = /^[a-z][a-z0-9-]{1,48}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(-[a-z0-9.-]+)?$/i;

export interface ManifestValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateModuleManifest(
  manifest: Partial<OriginModuleManifest<any>> | null | undefined
): ManifestValidationResult {
  const errors: string[] = [];

  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, errors: ['Manifest must be an object.'] };
  }

  if (typeof manifest.id !== 'string' || !KEBAB_CASE_ID.test(manifest.id)) {
    errors.push('Manifest "id" must be kebab-case (2–49 lowercase alphanumeric/hyphen chars).');
  }

  if (typeof manifest.name !== 'string' || manifest.name.trim().length < 2) {
    errors.push('Manifest "name" is required.');
  }

  if (typeof manifest.version !== 'string' || !SEMVER_RE.test(manifest.version)) {
    errors.push('Manifest "version" must be valid SemVer (e.g., "1.0.0").');
  }

  if (typeof manifest.author !== 'string' || manifest.author.trim().length < 1) {
    errors.push('Manifest "author" is required.');
  }

  if (!manifest.discipline || !VALID_DISCIPLINES.has(manifest.discipline)) {
    errors.push('Manifest "discipline" must be a supported scientific discipline.');
  }

  if (typeof manifest.saveSchemaVersion !== 'number' || manifest.saveSchemaVersion < 1) {
    errors.push('Manifest "saveSchemaVersion" must be a positive integer >= 1.');
  }

  if (manifest.executionMode === 'worker-sandbox') {
    if (typeof manifest.workerFactory !== 'function' && typeof manifest.sandboxKernel !== 'function') {
      errors.push('Worker-sandboxed manifest must define "workerFactory" or "sandboxKernel".');
    }
  } else if (typeof manifest.entryPoint !== 'function') {
    errors.push('Manifest "entryPoint" must be a lazy dynamic import function.');
  }

  const artifacts = manifest.outputs?.artifacts;
  if (!Array.isArray(artifacts)) {
    errors.push('Manifest "outputs.artifacts" must be an array of namespaced artifact IDs.');
  } else if (typeof manifest.id === 'string') {
    const prefix = `${manifest.id}.`;
    for (const artifactId of artifacts) {
      if (typeof artifactId !== 'string' || !artifactId.startsWith(prefix) || artifactId.length <= prefix.length) {
        errors.push(`Output artifact "${String(artifactId)}" must be prefixed with "${prefix}".`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

const FORBIDDEN_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /from\s+['"][^'"]*(?:^|\/)store(?:\/[^'"]*)?['"]/,
    reason: 'Direct imports from core or lab stores are forbidden; use ModuleBridgeProps instead.',
  },
  {
    pattern: /from\s+['"]@react-three\/(?:fiber|drei|postprocessing)['"]/,
    reason: 'R3F/Drei packages are forbidden; use raw Three.js + MemoryUtils.ts.',
  },
  {
    pattern: /\beval\s*\(/,
    reason: 'Dynamic eval() is strictly forbidden for security.',
  },
  {
    pattern: /\bnew\s+Function\s*\(/,
    reason: 'Dynamic Function() construction is strictly forbidden for security.',
  },
];

export function auditModuleImportBoundaries(sourceText: string): {
  clean: boolean;
  violations: string[];
} {
  const violations: string[] = [];
  for (const { pattern, reason } of FORBIDDEN_PATTERNS) {
    if (pattern.test(sourceText)) {
      violations.push(reason);
    }
  }
  return {
    clean: violations.length === 0,
    violations,
  };
}

export interface PrerequisiteCheckResult {
  unlocked: boolean;
  missingResources: Array<{ category: string; type: string; required: number; current: number }>;
  missingMilestones: string[];
}

export function checkModulePrerequisites(
  manifest: OriginModuleManifest<any>,
  context: {
    inventoryState?: Record<string, Record<string, number>> & {
      discoveredItems?: string[];
      ledgerMode?: 'standard' | 'strict' | 'blueprint';
    };
    completedMilestones?: string[];
    simulationMode?: SimulationMode;
  } = {}
): PrerequisiteCheckResult {
  if (context.simulationMode === 'science_sandbox') {
    return { unlocked: true, missingResources: [], missingMilestones: [] };
  }

  const inv = context.inventoryState || {};
  const isBlueprint = inv.ledgerMode === 'blueprint';
  const completed = new Set(context.completedMilestones || []);
  const missingResources: PrerequisiteCheckResult['missingResources'] = [];
  const missingMilestones: string[] = [];

  for (const req of manifest.prerequisites?.resources || []) {
    const current = Number(inv[req.category]?.[req.type] || 0);
    const hasEnough = isBlueprint ? current > 0 : current >= req.amount;
    if (!hasEnough) {
      missingResources.push({
        category: req.category,
        type: req.type,
        required: isBlueprint ? 1 : req.amount,
        current,
      });
    }
  }

  for (const milestone of manifest.prerequisites?.milestones || []) {
    if (!completed.has(milestone)) {
      missingMilestones.push(milestone);
    }
  }

  return {
    unlocked: missingResources.length === 0 && missingMilestones.length === 0,
    missingResources,
    missingMilestones,
  };
}

const REGISTERED_MODULES: OriginModuleManifest<any>[] = [
  templateModuleManifest,
  cmosAluManifest,
  starshipCpuManifest,
  orbitalMechanicsWorkerManifest,
];

export function getRegisteredModules(): OriginModuleManifest<any>[] {
  return [...REGISTERED_MODULES];
}

export function getModuleById(moduleId: string): OriginModuleManifest<any> | null {
  return REGISTERED_MODULES.find((m) => m.id === moduleId) || null;
}

export function getRegisteredManifestMap(): Record<string, OriginModuleManifest<any>> {
  const map: Record<string, OriginModuleManifest<any>> = {};
  for (const mod of REGISTERED_MODULES) {
    map[mod.id] = mod;
  }
  return map;
}
