#!/usr/bin/env node
/**
 * Standalone Origin Lab Module SDK Contract Verifier (`npm run verify:modules`)
 *
 * Audits every community/discipline payload module in `src/modules/` for:
 *  1. Valid manifest metadata (kebab-case `id`, SemVer `version`, discipline, saveSchemaVersion)
 *  2. Strict `<moduleId>.*` artifact namespace isolation
 *  3. Forbidden core-store / R3F / dynamic-eval import boundaries
 *  4. Asset directory size budget (< 5 MB / 5120 KB)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MODULES_DIR = path.join(ROOT_DIR, 'src', 'modules');

const KEBAB_CASE_ID = /^[a-z][a-z0-9-]{1,48}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(-[a-z0-9.-]+)?$/i;
const VALID_DISCIPLINES = new Set([
  'physics',
  'chemistry',
  'biology',
  'computing',
  'engineering',
  'astronomy',
]);

const FORBIDDEN_PATTERNS = [
  {
    pattern: /from\s+['"][^'"]*(?:^|\/)store(?:\/[^'"]*)?['"]/,
    reason: 'Direct core/lab store import forbidden (use ModuleBridgeProps).',
  },
  {
    pattern: /from\s+['"]@react-three\/(?:fiber|drei|postprocessing)['"]/,
    reason: 'R3F/Drei packages forbidden (use raw Three.js + MemoryUtils).',
  },
  {
    pattern: /\beval\s*\(/,
    reason: 'eval() is strictly forbidden.',
  },
  {
    pattern: /\bnew\s+Function\s*\(/,
    reason: 'new Function() is strictly forbidden.',
  },
];

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function getDirectorySizeBytes(dir) {
  return walkFiles(dir).reduce((acc, f) => acc + fs.statSync(f).size, 0);
}

export function verifyAllModules(modulesRoot = MODULES_DIR) {
  if (!fs.existsSync(modulesRoot)) {
    return { passed: true, modules: [], errors: [] };
  }

  const subdirs = fs
    .readdirSync(modulesRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const summary = [];
  const allErrors = [];

  for (const dirName of subdirs) {
    const modDir = path.join(modulesRoot, dirName);
    const errors = [];

    const manifestPath = ['manifest.ts', 'manifest.js']
      .map((f) => path.join(modDir, f))
      .find((p) => fs.existsSync(p));

    if (!manifestPath) {
      errors.push(`Missing manifest.ts or manifest.js in src/modules/${dirName}`);
      summary.push({ dirName, id: null, ok: false, errors });
      allErrors.push(...errors);
      continue;
    }

    const manifestText = fs.readFileSync(manifestPath, 'utf8');
    const idMatch = manifestText.match(/\bid\s*:\s*['"]([^'"]+)['"]/);
    const versionMatch = manifestText.match(/\bversion\s*:\s*['"]([^'"]+)['"]/);
    const disciplineMatch = manifestText.match(/\bdiscipline\s*:\s*['"]([^'"]+)['"]/);
    const schemaMatch = manifestText.match(/\bsaveSchemaVersion\s*:\s*(\d+)/);

    const id = idMatch ? idMatch[1] : null;
    const version = versionMatch ? versionMatch[1] : null;
    const discipline = disciplineMatch ? disciplineMatch[1] : null;
    const saveSchemaVersion = schemaMatch ? Number(schemaMatch[1]) : 0;

    if (!id || !KEBAB_CASE_ID.test(id)) {
      errors.push(`Invalid or missing kebab-case manifest id in ${dirName}.`);
    }
    if (!version || !SEMVER_RE.test(version)) {
      errors.push(`Invalid or missing SemVer version in ${dirName}.`);
    }
    if (!discipline || !VALID_DISCIPLINES.has(discipline)) {
      errors.push(`Invalid or missing discipline "${discipline}" in ${dirName}.`);
    }
    if (!Number.isInteger(saveSchemaVersion) || saveSchemaVersion < 1) {
      errors.push(`saveSchemaVersion must be >= 1 in ${dirName}.`);
    }

    // Validate output artifact namespacing (`<id>.*`)
    const artifactsBlock = manifestText.match(/artifacts\s*:\s*\[([^\]]*)\]/s);
    if (!artifactsBlock) {
      errors.push(`Missing outputs.artifacts array in ${dirName}.`);
    } else if (id) {
      const artifactStrings = [...artifactsBlock[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
      for (const art of artifactStrings) {
        if (!art.startsWith(`${id}.`) || art.length <= id.length + 1) {
          errors.push(`Artifact "${art}" in ${dirName} must be prefixed with "${id}."`);
        }
      }
    }

    // Boundary & security audit across all source files in the module
    const sourceFiles = walkFiles(modDir).filter((f) => /\.(ts|tsx|js|jsx)$/.test(f));
    for (const file of sourceFiles) {
      const src = fs.readFileSync(file, 'utf8');
      for (const { pattern, reason } of FORBIDDEN_PATTERNS) {
        if (pattern.test(src)) {
          errors.push(`${path.relative(ROOT_DIR, file)}: ${reason}`);
        }
      }
    }

    // Enforce < 5 MB asset cap
    const assetsDir = path.join(modDir, 'assets');
    const assetBytes = fs.existsSync(assetsDir) ? getDirectorySizeBytes(assetsDir) : 0;
    const assetKb = Math.ceil(assetBytes / 1024);
    if (assetKb > 5120) {
      errors.push(`assets/ directory (${assetKb} KB) exceeds 5120 KB (5 MB) cap in ${dirName}.`);
    }

    summary.push({
      dirName,
      id,
      version,
      discipline,
      assetKb,
      ok: errors.length === 0,
      errors,
    });
    allErrors.push(...errors);
  }

  return {
    passed: allErrors.length === 0,
    modules: summary,
    errors: allErrors,
  };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const report = verifyAllModules();
  for (const mod of report.modules) {
    const status = mod.ok ? '✅' : '❌';
    console.log(
      `${status} Module ${mod.dirName} (${mod.id || 'unknown'}@${mod.version || '?'} • ${mod.discipline || '?'} • assets ${mod.assetKb ?? 0} KB)`
    );
    for (const err of mod.errors) {
      console.error(`   ↳ ${err}`);
    }
  }
  if (!report.passed) {
    console.error(`❌ Module SDK Verification FAILED (${report.errors.length} error(s)).`);
    process.exit(1);
  }
  console.log(`✅ Module SDK Contract Verifier PASSED (${report.modules.length}/${report.modules.length} modules verified).`);
}
