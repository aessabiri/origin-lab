import fs from 'node:fs';
import path from 'node:path';

export const PROHIBITED_CC_BY_NC_PATTERNS = [
  /^kidney(\.(l|r))?$/i,
  /\b(inner[\s_-]*ear|bony[\s_-]*labyrinth|membranous[\s_-]*labyrinth|organ[\s_-]*of[\s_-]*corti)\b/i,
];

export function auditGlbDirectory(modelsDir = path.resolve(process.cwd(), 'public/models')) {
  const files = fs
    .readdirSync(modelsDir)
    .filter((f) => f.toLowerCase().endsWith('.glb'))
    .sort();

  const violations = [];
  const summary = [];

  for (const file of files) {
    const fullPath = path.join(modelsDir, file);
    const raw = fs.readFileSync(fullPath);
    if (raw.length < 20 || raw.subarray(0, 4).toString('ascii') !== 'glTF') {
      violations.push({ file, reason: 'Invalid glTF magic header' });
      continue;
    }
    const version = raw.readUInt32LE(4);
    const jsonLen = raw.readUInt32LE(12);
    const jsonType = raw.subarray(16, 20).toString('ascii');
    if (version !== 2 || jsonType !== 'JSON') {
      violations.push({ file, reason: `Unsupported glTF header (v${version}, ${jsonType})` });
      continue;
    }

    const gltf = JSON.parse(raw.subarray(20, 20 + jsonLen).toString('utf8'));
    // NIH HuBMAP clinical kidneys (hubmap_kidney_*.glb) are CC-BY 4.0 and explicitly permitted.
    const isHuBMAPKidney = file.startsWith('hubmap_kidney_');

    if (!isHuBMAPKidney) {
      for (const node of gltf.nodes || []) {
        const name = String(node?.name || '');
        if (PROHIBITED_CC_BY_NC_PATTERNS.some((rx) => rx.test(name))) {
          violations.push({ file, kind: 'node', name });
        }
      }
      for (const mesh of gltf.meshes || []) {
        const name = String(mesh?.name || '');
        if (PROHIBITED_CC_BY_NC_PATTERNS.some((rx) => rx.test(name))) {
          violations.push({ file, kind: 'mesh', name });
        }
      }
    }

    summary.push({
      file,
      kb: Number((raw.length / 1024).toFixed(1)),
      nodes: (gltf.nodes || []).length,
      meshes: (gltf.meshes || []).length,
    });
  }

  return { filesScanned: files.length, violations, summary };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const result = auditGlbDirectory();
  if (result.violations.length > 0) {
    console.error('❌ GLB Binary IP Cleanroom Check FAILED:');
    for (const v of result.violations) {
      console.error('  -', JSON.stringify(v));
    }
    process.exit(1);
  }
  console.log(
    `✅ GLB Binary IP Cleanroom Check PASSED across ${result.filesScanned} .glb files (0 CC-BY-NC nodes on disk).`
  );
}
