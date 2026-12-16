/**
 * Gray-Scott Reaction-Diffusion (Turing Pattern) Morphogenesis Solver (Phase 22)
 *
 * Models biological activator-inhibitor morphogenesis (u, v morphogen fields):
 *   du/dt = Du * laplacian(u) - u * v^2 + F * (1 - u)
 *   dv/dt = Dv * laplacian(v) + u * v^2 - (F + k) * v
 *
 * Includes WGSL @compute @workgroup_size(8, 8) shader for WebGPU devices alongside
 * a sub-millisecond deterministic 64x64 Float32Array CPU solver + RGBA DataTexture output.
 */

export interface TuringPreset {
  id: 'spots' | 'stripes' | 'labyrinth' | 'somites';
  label: string;
  bioAnalog: string;
  feedRate: number;
  killRate: number;
  du: number;
  dv: number;
}

export const TURING_GRID_SIZE = 64;

export const TURING_MORPHOGEN_PRESETS: Record<TuringPreset['id'], TuringPreset> = {
  spots: {
    id: 'spots',
    label: 'Spots',
    bioAnalog: 'Cnidarian / Leopard Pigment Spots',
    feedRate: 0.035,
    killRate: 0.065,
    du: 0.16,
    dv: 0.08,
  },
  stripes: {
    id: 'stripes',
    label: 'Stripes',
    bioAnalog: 'Zebra / Chordate Myomere Bands',
    feedRate: 0.029,
    killRate: 0.057,
    du: 0.16,
    dv: 0.08,
  },
  labyrinth: {
    id: 'labyrinth',
    label: 'Labyrinth',
    bioAnalog: 'Brain Coral / Cortical Gyri',
    feedRate: 0.042,
    killRate: 0.061,
    du: 0.16,
    dv: 0.08,
  },
  somites: {
    id: 'somites',
    label: 'Somites',
    bioAnalog: 'Hox Axial Somite Segmentation',
    feedRate: 0.022,
    killRate: 0.051,
    du: 0.16,
    dv: 0.08,
  },
};

export const GRAY_SCOTT_WGSL_SHADER = /* wgsl */ `
struct Params {
  width: u32,
  height: u32,
  feed: f32,
  kill: f32,
  du: f32,
  dv: f32,
  dt: f32,
  pad: f32,
};

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> uIn: array<f32>;
@group(0) @binding(2) var<storage, read> vIn: array<f32>;
@group(0) @binding(3) var<storage, read_write> uOut: array<f32>;
@group(0) @binding(4) var<storage, read_write> vOut: array<f32>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= params.width || gid.y >= params.height) { return; }
  let w = params.width;
  let h = params.height;
  let xm = (gid.x + w - 1u) % w;
  let xp = (gid.x + 1u) % w;
  let ym = (gid.y + h - 1u) % h;
  let yp = (gid.y + 1u) % h;
  let idx = gid.y * w + gid.x;

  let u = uIn[idx];
  let v = vIn[idx];

  let lapU =
    uIn[gid.y * w + xm] + uIn[gid.y * w + xp] +
    uIn[ym * w + gid.x] + uIn[yp * w + gid.x] - 4.0 * u;
  let lapV =
    vIn[gid.y * w + xm] + vIn[gid.y * w + xp] +
    vIn[ym * w + gid.x] + vIn[yp * w + gid.x] - 4.0 * v;

  let uvv = u * v * v;
  uOut[idx] = clamp(u + (params.du * lapU - uvv + params.feed * (1.0 - u)) * params.dt, 0.0, 1.0);
  vOut[idx] = clamp(v + (params.dv * lapV + uvv - (params.feed + params.kill) * v) * params.dt, 0.0, 1.0);
}
`;

export interface TuringGrid {
  size: number;
  u: Float32Array;
  v: Float32Array;
  uNext: Float32Array;
  vNext: Float32Array;
  stepsCompleted: number;
}

/**
 * Creates a deterministically seeded Gray-Scott morphogen grid.
 */
export function createTuringGrid(size = TURING_GRID_SIZE, seedOffset = 0): TuringGrid {
  const count = size * size;
  const u = new Float32Array(count);
  const v = new Float32Array(count);
  const uNext = new Float32Array(count);
  const vNext = new Float32Array(count);

  u.fill(1.0);
  v.fill(0.0);

  // Deterministic multi-loci morphogen seeds (embryonic organizers)
  const seedCenters = [
    [Math.floor(size * 0.25), Math.floor(size * 0.28)],
    [Math.floor(size * 0.52), Math.floor(size * 0.50)],
    [Math.floor(size * 0.74), Math.floor(size * 0.32)],
    [Math.floor(size * 0.34), Math.floor(size * 0.72)],
    [Math.floor(size * 0.70), Math.floor(size * 0.74)],
  ];

  seedCenters.forEach(([cx, cy], sIdx) => {
    const ox = (cx + seedOffset * (sIdx + 3)) % size;
    const oy = (cy + seedOffset * (sIdx + 5)) % size;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = (ox + dx + size) % size;
        const y = (oy + dy + size) % size;
        const idx = y * size + x;
        u[idx] = 0.5;
        v[idx] = 0.25 + ((x * 7 + y * 13 + seedOffset) % 10) * 0.01;
      }
    }
  });

  return { size, u, v, uNext, vNext, stepsCompleted: 0 };
}

/**
 * Advances the Gray-Scott reaction-diffusion PDE in-place (zero per-step allocations).
 */
export function stepGrayScottGrid(
  grid: TuringGrid,
  presetId: TuringPreset['id'] = 'stripes',
  steps = 40,
  dt = 1.0
): TuringGrid {
  const preset = TURING_MORPHOGEN_PRESETS[presetId] || TURING_MORPHOGEN_PRESETS.stripes;
  const { size } = grid;
  const { du, dv, feedRate: F, killRate: k } = preset;

  for (let s = 0; s < steps; s++) {
    const u = grid.u;
    const v = grid.v;
    const uNext = grid.uNext;
    const vNext = grid.vNext;

    for (let y = 0; y < size; y++) {
      const ym = ((y - 1 + size) % size) * size;
      const y0 = y * size;
      const yp = ((y + 1) % size) * size;

      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;
        const idx = y0 + x;

        const uVal = u[idx];
        const vVal = v[idx];

        const lapU = u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x] - 4.0 * uVal;
        const lapV = v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x] - 4.0 * vVal;

        const uvv = uVal * vVal * vVal;
        const nu = uVal + (du * lapU - uvv + F * (1.0 - uVal)) * dt;
        const nv = vVal + (dv * lapV + uvv - (F + k) * vVal) * dt;

        uNext[idx] = nu < 0 ? 0 : nu > 1 ? 1 : nu;
        vNext[idx] = nv < 0 ? 0 : nv > 1 ? 1 : nv;
      }
    }

    // Swap double-buffers without reallocating
    grid.u = uNext;
    grid.v = vNext;
    grid.uNext = u;
    grid.vNext = v;
    grid.stepsCompleted += 1;
  }

  return grid;
}

/**
 * Converts morphogen field (v concentration) into a Three.js RGBA DataTexture byte buffer.
 */
export function renderTuringRgbaBuffer(
  grid: TuringGrid,
  primaryHex = 0x14b8a6,
  secondaryHex = 0x082f49,
  target?: Uint8Array
): Uint8Array {
  const count = grid.size * grid.size;
  const rgba = target && target.length === count * 4 ? target : new Uint8Array(count * 4);

  const r1 = (primaryHex >> 16) & 0xff;
  const g1 = (primaryHex >> 8) & 0xff;
  const b1 = primaryHex & 0xff;
  const r0 = (secondaryHex >> 16) & 0xff;
  const g0 = (secondaryHex >> 8) & 0xff;
  const b0 = secondaryHex & 0xff;

  for (let i = 0; i < count; i++) {
    const t = Math.min(1, Math.max(0, grid.v[i] * 2.8));
    const o = i * 4;
    rgba[o] = Math.round(r0 + (r1 - r0) * t);
    rgba[o + 1] = Math.round(g0 + (g1 - g0) * t);
    rgba[o + 2] = Math.round(b0 + (b1 - b0) * t);
    rgba[o + 3] = 255;
  }

  return rgba;
}

/**
 * Reports whether the runtime exposes WebGPU for optional compute acceleration.
 */
export function detectTuringComputeBackend(): 'webgpu-wgsl' | 'cpu-pde-fallback' {
  if (typeof navigator !== 'undefined' && Boolean((navigator as any).gpu)) {
    return 'webgpu-wgsl';
  }
  return 'cpu-pde-fallback';
}
