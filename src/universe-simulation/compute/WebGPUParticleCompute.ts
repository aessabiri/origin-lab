export type WebGPUComputeMode = 'bigbang_jets' | 'plasma_mhd';
export type ComputeBackendType = 'webgpu-compute' | 'webgl2-glsl';

const WGSL_BIGBANG_JETS = /* wgsl */ `
struct Params {
  time: f32,
  dt: f32,
  count: f32,
  pad: f32,
};

@group(0) @binding(0) var<storage, read_write> positions: array<f32>;
@group(0) @binding(1) var<storage, read> velocities: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (f32(idx) >= params.count) { return; }
  let i3 = idx * 3u;
  let vx = velocities[i3];
  let vy = velocities[i3 + 1u];
  let vz = velocities[i3 + 2u];
  let swirl = sin(params.time * 0.7 + f32(idx) * 0.001) * 0.12;
  positions[i3]     = positions[i3]     + (vx - vz * swirl) * params.dt;
  positions[i3 + 1u] = positions[i3 + 1u] + vy * params.dt;
  positions[i3 + 2u] = positions[i3 + 2u] + (vz + vx * swirl) * params.dt;
}
`;

const WGSL_PLASMA_MHD = /* wgsl */ `
struct Params {
  time: f32,
  dt: f32,
  count: f32,
  pad: f32,
};

@group(0) @binding(0) var<storage, read_write> positions: array<f32>;
@group(0) @binding(1) var<storage, read> seeds: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (f32(idx) >= params.count) { return; }
  let i3 = idx * 3u;
  let x = positions[i3];
  let y = positions[i3 + 1u];
  let z = positions[i3 + 2u];
  let seed = seeds[idx];
  let omega = (0.08 + seed * 0.06) * params.dt;
  let c = cos(omega);
  let s = sin(omega);
  positions[i3]      = x * c - z * s;
  positions[i3 + 1u] = y + sin(params.time * 1.1 + seed * 6.2831) * 0.015;
  positions[i3 + 2u] = x * s + z * c;
}
`;

/**
 * Progressive WebGPU WGSL Compute Shader Particle Advection Pipeline.
 * Automatically falls back to WebGL2 GLSL vertex shaders on browsers or
 * headless CI runners without `navigator.gpu`.
 */
export class WebGPUParticleCompute {
  private device: any = null;
  private pipeline: any = null;
  private bindGroup: any = null;
  private posBuffer: any = null;
  private auxBuffer: any = null;
  private uniformBuffer: any = null;
  private readbackBuffer: any = null;
  private particleCount = 0;
  private byteLength = 0;
  private ready = false;
  private inFlight = false;
  private disposed = false;

  public static isSupported(): boolean {
    return typeof navigator !== 'undefined' && Boolean((navigator as any).gpu);
  }

  public getBackend(): ComputeBackendType {
    return this.ready && !this.disposed ? 'webgpu-compute' : 'webgl2-glsl';
  }

  public async init(
    mode: WebGPUComputeMode,
    initialPositions: Float32Array,
    auxData: Float32Array
  ): Promise<boolean> {
    if (this.disposed || !WebGPUParticleCompute.isSupported()) return false;

    try {
      const gpu = (navigator as any).gpu;
      const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter || this.disposed) return false;

      const device = await adapter.requestDevice();
      if (!device || this.disposed) return false;

      const usage = (globalThis as any).GPUBufferUsage || {
        MAP_READ: 0x0001,
        COPY_SRC: 0x0004,
        COPY_DST: 0x0008,
        UNIFORM: 0x0040,
        STORAGE: 0x0080,
      };

      this.device = device;
      this.particleCount = Math.floor(initialPositions.length / 3);
      this.byteLength = initialPositions.byteLength;

      this.posBuffer = device.createBuffer({
        size: Math.max(16, initialPositions.byteLength),
        usage: usage.STORAGE | usage.COPY_SRC | usage.COPY_DST,
      });
      this.auxBuffer = device.createBuffer({
        size: Math.max(16, auxData.byteLength),
        usage: usage.STORAGE | usage.COPY_DST,
      });
      this.uniformBuffer = device.createBuffer({
        size: 16,
        usage: usage.UNIFORM | usage.COPY_DST,
      });
      this.readbackBuffer = device.createBuffer({
        size: Math.max(16, initialPositions.byteLength),
        usage: usage.MAP_READ | usage.COPY_DST,
      });

      device.queue.writeBuffer(this.posBuffer, 0, initialPositions);
      device.queue.writeBuffer(this.auxBuffer, 0, auxData);

      const shaderModule = device.createShaderModule({
        code: mode === 'bigbang_jets' ? WGSL_BIGBANG_JETS : WGSL_PLASMA_MHD,
      });

      this.pipeline = device.createComputePipeline({
        layout: 'auto',
        compute: { module: shaderModule, entryPoint: 'main' },
      });

      this.bindGroup = device.createBindGroup({
        layout: this.pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: this.posBuffer } },
          { binding: 1, resource: { buffer: this.auxBuffer } },
          { binding: 2, resource: { buffer: this.uniformBuffer } },
        ],
      });

      this.ready = true;
      return true;
    } catch {
      this.dispose();
      return false;
    }
  }

  public dispatchStep(
    time: number,
    dt: number,
    onPositionsReady: (updated: Float32Array) => void
  ): boolean {
    if (!this.ready || this.disposed || this.inFlight || !this.device) return false;
    this.inFlight = true;

    try {
      const uniforms = new Float32Array([time, Math.min(dt, 0.05), this.particleCount, 0]);
      this.device.queue.writeBuffer(this.uniformBuffer, 0, uniforms);

      const encoder = this.device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(this.pipeline);
      pass.setBindGroup(0, this.bindGroup);
      pass.dispatchWorkgroups(Math.ceil(this.particleCount / 64));
      pass.end();

      encoder.copyBufferToBuffer(this.posBuffer, 0, this.readbackBuffer, 0, this.byteLength);
      this.device.queue.submit([encoder.finish()]);

      const mapReadFlag = (globalThis as any).GPUMapMode?.READ ?? 0x0001;
      Promise.resolve(this.readbackBuffer.mapAsync(mapReadFlag))
        .then(() => {
          if (this.disposed) return;
          const mapped = new Float32Array(this.readbackBuffer.getMappedRange().slice(0));
          this.readbackBuffer.unmap();
          onPositionsReady(mapped);
        })
        .catch(() => {
          // Gracefully ignore device-lost readback failures
        })
        .finally(() => {
          this.inFlight = false;
        });
      return true;
    } catch {
      this.inFlight = false;
      return false;
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.ready = false;
    try {
      this.posBuffer?.destroy?.();
      this.auxBuffer?.destroy?.();
      this.uniformBuffer?.destroy?.();
      this.readbackBuffer?.destroy?.();
      this.device?.destroy?.();
    } catch {
      // Ignore cleanup errors on already-lost GPU devices
    }
    this.posBuffer = null;
    this.auxBuffer = null;
    this.uniformBuffer = null;
    this.readbackBuffer = null;
    this.device = null;
  }
}
