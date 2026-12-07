import fs from 'node:fs';
import path from 'node:path';

const PROHIBITED_NODE_PATTERNS = [
  /^kidney(\.(l|r))?$/i,
  /\b(inner[\s_-]*ear|bony[\s_-]*labyrinth|membranous[\s_-]*labyrinth|organ[\s_-]*of[\s_-]*corti)\b/i,
];

function isProhibitedName(name = '') {
  return PROHIBITED_NODE_PATTERNS.some((rx) => rx.test(String(name)));
}

function pad4(buf, padByte) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem, padByte)]);
}

export function pruneGlbFile(filePath) {
  const raw = fs.readFileSync(filePath);
  if (raw.length < 20 || raw.subarray(0, 4).toString('ascii') !== 'glTF') {
    throw new Error(`Invalid GLB header in ${filePath}`);
  }
  const version = raw.readUInt32LE(4);
  if (version !== 2) {
    throw new Error(`Unsupported glTF version ${version} in ${filePath}`);
  }

  const jsonLen = raw.readUInt32LE(12);
  const jsonType = raw.subarray(16, 20).toString('ascii');
  if (jsonType !== 'JSON') {
    throw new Error(`Expected JSON chunk first in ${filePath}`);
  }
  const gltf = JSON.parse(raw.subarray(20, 20 + jsonLen).toString('utf8'));

  const binHeaderOffset = 20 + jsonLen;
  let binBuf = Buffer.alloc(0);
  if (binHeaderOffset + 8 <= raw.length) {
    const binLen = raw.readUInt32LE(binHeaderOffset);
    const binType = raw.subarray(binHeaderOffset + 4, binHeaderOffset + 8).toString('ascii');
    if (binType === 'BIN\0') {
      binBuf = raw.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLen);
    }
  }

  const nodes = gltf.nodes || [];
  const removedNodeSet = new Set();
  const removedNames = [];
  nodes.forEach((n, idx) => {
    if (isProhibitedName(n?.name)) {
      removedNodeSet.add(idx);
      removedNames.push(n.name);
    }
  });

  if (removedNodeSet.size === 0) {
    return { changed: false, removedNames: [], beforeBytes: raw.length, afterBytes: raw.length };
  }

  // 1. Rebuild nodes array & remap node indices
  const nodeRemap = new Map();
  const keptNodes = [];
  nodes.forEach((n, oldIdx) => {
    if (!removedNodeSet.has(oldIdx)) {
      nodeRemap.set(oldIdx, keptNodes.length);
      keptNodes.push(n);
    }
  });
  for (const n of keptNodes) {
    if (Array.isArray(n.children)) {
      n.children = n.children
        .filter((c) => nodeRemap.has(c))
        .map((c) => nodeRemap.get(c));
      if (n.children.length === 0) delete n.children;
    }
  }
  for (const sc of gltf.scenes || []) {
    if (Array.isArray(sc.nodes)) {
      sc.nodes = sc.nodes
        .filter((idx) => nodeRemap.has(idx))
        .map((idx) => nodeRemap.get(idx));
    }
  }
  gltf.nodes = keptNodes;

  // 2. Retain only meshes referenced by kept nodes
  const usedMeshSet = new Set();
  for (const n of keptNodes) {
    if (typeof n.mesh === 'number') usedMeshSet.add(n.mesh);
  }
  const meshRemap = new Map();
  const keptMeshes = [];
  (gltf.meshes || []).forEach((m, oldIdx) => {
    if (usedMeshSet.has(oldIdx)) {
      meshRemap.set(oldIdx, keptMeshes.length);
      keptMeshes.push(m);
    }
  });
  for (const n of keptNodes) {
    if (typeof n.mesh === 'number') n.mesh = meshRemap.get(n.mesh);
  }
  gltf.meshes = keptMeshes;

  // 3. Retain only accessors referenced by kept meshes
  const usedAccessorSet = new Set();
  for (const m of keptMeshes) {
    for (const p of m.primitives || []) {
      if (typeof p.indices === 'number') usedAccessorSet.add(p.indices);
      for (const accIdx of Object.values(p.attributes || {})) {
        if (typeof accIdx === 'number') usedAccessorSet.add(accIdx);
      }
      for (const tgt of p.targets || []) {
        for (const accIdx of Object.values(tgt || {})) {
          if (typeof accIdx === 'number') usedAccessorSet.add(accIdx);
        }
      }
    }
  }
  const accessorRemap = new Map();
  const keptAccessors = [];
  (gltf.accessors || []).forEach((a, oldIdx) => {
    if (usedAccessorSet.has(oldIdx)) {
      accessorRemap.set(oldIdx, keptAccessors.length);
      keptAccessors.push(a);
    }
  });
  for (const m of keptMeshes) {
    for (const p of m.primitives || []) {
      if (typeof p.indices === 'number') p.indices = accessorRemap.get(p.indices);
      if (p.attributes) {
        for (const [k, v] of Object.entries(p.attributes)) {
          if (typeof v === 'number') p.attributes[k] = accessorRemap.get(v);
        }
      }
      if (Array.isArray(p.targets)) {
        for (const tgt of p.targets) {
          for (const [k, v] of Object.entries(tgt || {})) {
            if (typeof v === 'number') tgt[k] = accessorRemap.get(v);
          }
        }
      }
    }
  }
  gltf.accessors = keptAccessors;

  // 4. Retain only bufferViews referenced by kept accessors, Draco primitives, or images
  const usedBvSet = new Set();
  for (const a of keptAccessors) {
    if (typeof a.bufferView === 'number') usedBvSet.add(a.bufferView);
    if (typeof a.sparse?.indices?.bufferView === 'number') usedBvSet.add(a.sparse.indices.bufferView);
    if (typeof a.sparse?.values?.bufferView === 'number') usedBvSet.add(a.sparse.values.bufferView);
  }
  for (const m of keptMeshes) {
    for (const p of m.primitives || []) {
      const dracoBv = p.extensions?.KHR_draco_mesh_compression?.bufferView;
      if (typeof dracoBv === 'number') usedBvSet.add(dracoBv);
    }
  }
  for (const img of gltf.images || []) {
    if (typeof img.bufferView === 'number') usedBvSet.add(img.bufferView);
  }

  const bvRemap = new Map();
  const keptBvs = [];
  const binSlices = [];
  let newOffset = 0;

  (gltf.bufferViews || []).forEach((bv, oldIdx) => {
    if (!usedBvSet.has(oldIdx)) return;
    bvRemap.set(oldIdx, keptBvs.length);
    const oldOff = bv.byteOffset || 0;
    const len = bv.byteLength || 0;
    const slice = binBuf.subarray(oldOff, oldOff + len);
    const padded = pad4(slice, 0x00);
    const clonedBv = { ...bv, byteOffset: newOffset, byteLength: len };
    keptBvs.push(clonedBv);
    binSlices.push(padded);
    newOffset += padded.length;
  });

  for (const a of keptAccessors) {
    if (typeof a.bufferView === 'number') a.bufferView = bvRemap.get(a.bufferView);
    if (typeof a.sparse?.indices?.bufferView === 'number') {
      a.sparse.indices.bufferView = bvRemap.get(a.sparse.indices.bufferView);
    }
    if (typeof a.sparse?.values?.bufferView === 'number') {
      a.sparse.values.bufferView = bvRemap.get(a.sparse.values.bufferView);
    }
  }
  for (const m of keptMeshes) {
    for (const p of m.primitives || []) {
      if (typeof p.extensions?.KHR_draco_mesh_compression?.bufferView === 'number') {
        p.extensions.KHR_draco_mesh_compression.bufferView = bvRemap.get(
          p.extensions.KHR_draco_mesh_compression.bufferView
        );
      }
    }
  }
  for (const img of gltf.images || []) {
    if (typeof img.bufferView === 'number') img.bufferView = bvRemap.get(img.bufferView);
  }

  const newBin = Buffer.concat(binSlices);
  gltf.bufferViews = keptBvs;
  if (Array.isArray(gltf.buffers) && gltf.buffers.length > 0) {
    gltf.buffers[0].byteLength = newBin.length;
  }

  // 5. Serialize back to glTF 2.0 binary (.glb)
  const newJsonBuf = pad4(Buffer.from(JSON.stringify(gltf), 'utf8'), 0x20);
  const totalLength = 12 + 8 + newJsonBuf.length + 8 + newBin.length;
  const header = Buffer.alloc(12);
  header.write('glTF', 0, 4, 'ascii');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonChunkHdr = Buffer.alloc(8);
  jsonChunkHdr.writeUInt32LE(newJsonBuf.length, 0);
  jsonChunkHdr.write('JSON', 4, 4, 'ascii');

  const binChunkHdr = Buffer.alloc(8);
  binChunkHdr.writeUInt32LE(newBin.length, 0);
  binChunkHdr.write('BIN\0', 4, 4, 'ascii');

  const out = Buffer.concat([header, jsonChunkHdr, newJsonBuf, binChunkHdr, newBin]);
  fs.writeFileSync(filePath, out);

  return {
    changed: true,
    removedNames,
    beforeBytes: raw.length,
    afterBytes: out.length,
    remainingNodes: keptNodes.length,
    remainingMeshes: keptMeshes.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const target = process.argv[2] || 'public/models/visceral.glb';
  const res = pruneGlbFile(path.resolve(process.cwd(), target));
  console.log('🧹 GLB Binary IP Prune Result:', JSON.stringify(res));
}
