import * as THREE from 'three';

/**
 * OriginCraftEngine — Unified ClockworkBio-Inspired Volumetric Impostor & Animation Engine
 *
 * Game-wide specialized renderer designed for dense, tactile molecular and biological visuals:
 *  - Single-draw-call GPU ray-casted sphere impostor domains (4,000–10,000+ atoms @ 60 FPS)
 *  - Tight O(N) spatial-grid cavity Ambient Occlusion ([0.18, 1.0]) for sculpted crevice depth
 *  - Helical folding / self-assembly attribute (aScatter -> target via uAssembly)
 *  - Vertex-shader conformational pose morphing (aOffsetA <-> aOffsetB via uMorph)
 *  - ClockworkBio Studio SSS + backlit Fresnel rim lighting & Goodsell Ink-Outline dual style
 *  - Dedicated soft depth-of-field crowded cellular backdrop (bokeh macromolecules, 1 draw call)
 *  - Zero-sorting X-Ray cutaway clipping (uCutaway + aCutaway)
 *  - Zero-allocation pooled SubstrateStream with multi-atom setCluster() helper
 */

export interface KinematicAtom {
  x: number;
  y: number;
  z: number;
  r: number;
  color: string | number;
  emissive?: number;
  bx?: number;
  by?: number;
  bz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  cutaway?: boolean;
  phase?: number;
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface BioKinematicsParams {
  deltaPh: number;
  tempK: number;
  timeScale: number;
  paused: boolean;
  styleMode: 0 | 1; // 0 = ClockworkBio Studio SSS, 1 = Goodsell Ink-Outline
  cutaway: boolean;
  manualPhase: number | null; // 0..1 when scrubbing manually
  assemblyProgress?: number; // 0..1 helical self-assembly fold factor
}

export interface BioSubunitState {
  id: string;
  label: string;
  state: string;
  accent: string;
}

export interface BioMachineTelemetry {
  rpm: number;
  fluxPerSec: number;
  fluxLabel: string;
  rotorAngleDeg: number;
  cyclePhase: number; // 0..1
  states: BioSubunitState[];
}

export interface BioMachineInstance {
  root: THREE.Group;
  update(dtSec: number, params: BioKinematicsParams, onCatalyticStep?: () => void): BioMachineTelemetry;
  dispose?(): void;
}

export interface BioMachineDefinition {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  backdropGradient?: string;
  cameraPresets: CameraPreset[];
  build(engine: OriginCraftEngine): BioMachineInstance;
}

export interface DomainHoverInfo {
  id: string;
  name: string;
  role: string;
  category?: string;
  accent?: string;
}

interface CoarseHitSphere {
  cx: number;
  cy: number;
  cz: number;
  r: number;
  allCutaway: boolean;
}

interface DomainHitProxy {
  info: DomainHoverInfo;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  spheres: CoarseHitSphere[];
}

export interface AtomDomainHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  atomCount: number;
  setMorph(value: number): void;
  setWaveAmp(value: number): void;
  setAssembly(value: number): void;
}

export interface SubstrateStreamHandle {
  mesh: THREE.Mesh;
  maxCount: number;
  setParticle(
    index: number,
    x: number,
    y: number,
    z: number,
    r: number,
    hexColor: number,
    emissive?: number
  ): void;
  setCluster(
    baseIndex: number,
    cx: number,
    cy: number,
    cz: number,
    offsets: ReadonlyArray<[number, number, number, number, number, number?]>,
    spinAngle?: number
  ): void;
  hideParticle(index: number): void;
  commit(): void;
}

export interface CrowdedBackdropOptions {
  count?: number;
  minRadius?: number;
  maxRadius?: number;
  minZ?: number;
  maxZ?: number;
  palette?: ReadonlyArray<string | number>;
  atomSizeMin?: number;
  atomSizeMax?: number;
  seed?: number;
  opacity?: number;
}

export const CRAFT_IMPOSTOR_VERTEX = /* glsl */ `
  attribute vec3 aOffsetA;
  attribute vec3 aOffsetB;
  attribute vec3 aScatter;
  attribute float aRadius;
  attribute vec3 aColor;
  attribute float aOcclusion;
  attribute float aEmissive;
  attribute float aPhase;
  attribute float aCutaway;

  uniform float uTime;
  uniform float uMorph;
  uniform float uAssembly;
  uniform float uThermalAmp;
  uniform float uCutaway;
  uniform float uWaveAmp;

  varying vec2 vQuadUv;
  varying vec3 vViewCenter;
  varying float vRadius;
  varying vec3 vColor;
  varying float vOcclusion;
  varying float vEmissive;
  varying float vDepthFog;
  varying float vPhase;

  void main() {
    vQuadUv = position.xy;
    vColor = aColor;
    vOcclusion = aOcclusion;
    vEmissive = aEmissive;
    vPhase = aPhase;

    // Cleanly cull cutaway-tagged atoms without alpha-sorting artifacts
    if (uCutaway > 0.5 && aCutaway > 0.5) {
      vRadius = 0.0;
      vViewCenter = vec3(0.0);
      vDepthFog = 1.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec3 foldedPos = mix(aOffsetA, aOffsetB, clamp(uMorph, 0.0, 1.0));
    float asmT = clamp(uAssembly, 0.0, 1.0);
    vec3 localPos = foldedPos;

    if (asmT < 0.999) {
      // Smooth cubic ease-out helical folding from scattered precursor cloud
      float ease = 1.0 - pow(1.0 - asmT, 3.0);
      float swirl = (1.0 - ease) * 2.2 + aPhase * 6.2831853;
      float cs = cos(swirl);
      float sn = sin(swirl);
      vec3 scattered = vec3(
        aScatter.x * cs - aScatter.z * sn,
        aScatter.y,
        aScatter.x * sn + aScatter.z * cs
      );
      localPos = mix(scattered, foldedPos, ease);
    }

    // Gentle living lipid bilayer wave undulation when uWaveAmp > 0
    if (uWaveAmp > 0.0001) {
      float radial = length(localPos.xz);
      localPos.y += sin(radial * 2.15 - uTime * 2.05 + localPos.x * 0.72) * uWaveAmp;
    }

    // Microscopic Brownian thermal vibration scaled by Temperature (K)
    if (uThermalAmp > 0.0001) {
      float p = aPhase * 6.2831853;
      localPos.x += sin(uTime * 11.3 + p) * uThermalAmp;
      localPos.y += cos(uTime * 9.7 + p * 1.37) * uThermalAmp;
      localPos.z += sin(uTime * 13.1 + p * 0.73) * uThermalAmp;
    }

    vec4 viewCenter = modelViewMatrix * vec4(localPos, 1.0);
    vViewCenter = viewCenter.xyz;

    float scaleX = length(vec3(modelViewMatrix[0][0], modelViewMatrix[0][1], modelViewMatrix[0][2]));
    float scaledRadius = aRadius * scaleX;
    vRadius = scaledRadius;

    // Cytosolic optical depth cue
    vDepthFog = smoothstep(6.2, 18.0, -viewCenter.z);

    vec3 billboardPos = viewCenter.xyz + vec3(position.xy * scaledRadius * 1.08, 0.0);
    gl_Position = projectionMatrix * vec4(billboardPos, 1.0);
  }
`;

export const CRAFT_IMPOSTOR_FRAGMENT = /* glsl */ `
  uniform mat4 projectionMatrix;
  uniform float uStyleMode; // 0.0 = ClockworkBio Studio SSS, 1.0 = Goodsell Ink-Outline
  uniform float uTime;
  uniform float uHoverBoost;

  varying vec2 vQuadUv;
  varying vec3 vViewCenter;
  varying float vRadius;
  varying vec3 vColor;
  varying float vOcclusion;
  varying float vEmissive;
  varying float vDepthFog;
  varying float vPhase;

  void main() {
    if (vRadius <= 0.0001) discard;

    vec2 localXY = vQuadUv * 1.08;
    float r2 = dot(localXY, localXY);
    if (r2 > 1.0) discard;

    float zOffset = sqrt(max(0.0, 1.0 - r2));
    vec3 normal = normalize(vec3(localXY, zOffset));
    vec3 hitViewPos = vViewCenter + normal * vRadius;

    // Zero-cost procedural molecular micro-relief normal perturbation
    if (uStyleMode < 0.5) {
      float p = vPhase * 12.56637;
      vec2 microBump = vec2(
        sin(localXY.x * 11.0 + p) * cos(localXY.y * 9.0 - p * 0.7),
        cos(localXY.x * 8.5 - p * 0.6) * sin(localXY.y * 12.0 + p * 0.9)
      );
      normal = normalize(normal + vec3(microBump * 0.09, 0.0));
    }

    vec4 clipPos = projectionMatrix * vec4(hitViewPos, 1.0);
    float ndcDepth = clipPos.z / clipPos.w;
    gl_FragDepth = ndcDepth * 0.5 + 0.5;

    vec3 viewDir = normalize(-hitViewPos);
    vec3 keyLight = normalize(vec3(0.55, 0.82, 0.56));
    vec3 bounceLight = normalize(vec3(-0.62, -0.45, 0.42));
    vec3 backRimLight = normalize(vec3(-0.28, 0.42, -0.86));

    float ndotl = dot(normal, keyLight);
    float bounceNdotl = max(0.0, dot(normal, bounceLight));
    float backNdotl = max(0.0, dot(normal, backRimLight));
    float edge = max(0.0, dot(normal, viewDir));
    float fresnel = pow(1.0 - edge, 2.2);

    vec3 finalColor;

    if (uStyleMode > 0.5) {
      // David Goodsell / CellPAINT signature illustrative ink-outline style
      if (edge < 0.26) {
        finalColor = mix(vec3(0.02, 0.04, 0.08), vec3(0.35, 0.92, 1.0), uHoverBoost * 0.65);
      } else {
        float cel = ndotl > 0.34 ? 1.08 : (ndotl > -0.15 ? 0.84 : 0.60);
        finalColor = vColor * cel * (0.40 + 0.60 * vOcclusion);
        finalColor += vColor * vEmissive * 0.72;
        finalColor += vColor * uHoverBoost * 0.16;
      }
    } else {
      // ClockworkBio Studio Lighting: deep cavity AO + chromatic SSS + backlit rim halo
      float wrap = 0.50;
      float wrapDiffuse = max(0.0, (ndotl + wrap) / (1.0 + wrap));

      vec3 halfVec = normalize(keyLight + viewDir);
      float spec = pow(max(0.0, dot(normal, halfVec)), 30.0) * 0.34;

      // Chromatic subsurface tint: warm amber-coral bounce on warm pigments, aqua-teal on cool pigments
      float warmth = clamp((vColor.r - vColor.b) * 1.15 + 0.5, 0.0, 1.0);
      vec3 sssTint = mix(vec3(0.28, 0.94, 1.0), vec3(1.0, 0.62, 0.32), warmth);

      vec3 coolAmbient = mix(vec3(0.04, 0.16, 0.22), vColor, 0.68) * 0.20 * vOcclusion;
      vec3 warmBounce = vColor * mix(vec3(0.86, 0.98, 1.06), vec3(1.12, 0.90, 0.78), warmth) * bounceNdotl * 0.20 * (0.35 + 0.65 * vOcclusion);

      // Luminous opposing backlit Fresnel rim (boosted smoothly on mouse hover)
      vec3 rimTint = mix(vColor * 1.15, sssTint, 0.48);
      vec3 backlitRim = rimTint * fresnel * (0.52 + 0.48 * backNdotl) * (0.32 + 0.68 * vOcclusion);
      vec3 hoverGlow = mix(vec3(0.32, 0.95, 1.0), vec3(1.0, 0.88, 0.42), 0.28) * uHoverBoost * (fresnel * 0.95 + 0.12);

      vec3 diffuse = vColor * wrapDiffuse * (0.28 + 0.72 * vOcclusion);
      float shimmer = 0.88 + 0.16 * sin(uTime * 3.1 + vPhase * 6.2831853);
      vec3 emissiveTerm = vColor * vEmissive * shimmer;

      finalColor = coolAmbient + warmBounce + diffuse + backlitRim + hoverGlow + vec3(spec * vOcclusion) + emissiveTerm;
    }

    // Luminous deep cytosolic teal-blue depth fog
    vec3 fogColor = vec3(0.025, 0.085, 0.135);
    finalColor = mix(finalColor, fogColor, vDepthFog * 0.46);

    // Gentle ACES-like filmic rolloff
    vec3 x = max(finalColor, vec3(0.0));
    finalColor = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
    finalColor = pow(max(finalColor, vec3(0.0)), vec3(0.92));

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const CROWDED_BOKEH_VERTEX = /* glsl */ `
  attribute vec3 aOffsetA;
  attribute float aRadius;
  attribute vec3 aColor;
  attribute float aPhase;

  uniform float uTime;

  varying vec2 vQuadUv;
  varying vec3 vColor;
  varying float vSoftness;

  void main() {
    vQuadUv = position.xy;
    vColor = aColor;

    float p = aPhase * 6.2831853;
    vec3 localPos = aOffsetA;
    localPos.x += sin(uTime * 0.35 + p) * 0.22;
    localPos.y += cos(uTime * 0.29 + p * 1.31) * 0.22;
    localPos.z += sin(uTime * 0.23 + p * 0.77) * 0.16;

    vec4 viewCenter = modelViewMatrix * vec4(localPos, 1.0);
    float dist = max(1.0, -viewCenter.z);
    vSoftness = clamp((dist - 5.5) / 10.5, 0.25, 1.0);

    float scaleX = length(vec3(modelViewMatrix[0][0], modelViewMatrix[0][1], modelViewMatrix[0][2]));
    float scaledRadius = aRadius * scaleX;
    vec3 billboardPos = viewCenter.xyz + vec3(position.xy * scaledRadius, 0.0);
    gl_Position = projectionMatrix * vec4(billboardPos, 1.0);
  }
`;

const CROWDED_BOKEH_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uStyleMode;

  varying vec2 vQuadUv;
  varying vec3 vColor;
  varying float vSoftness;

  void main() {
    float r = length(vQuadUv);
    if (r > 1.0) discard;

    // Soft feathered depth-of-field bokeh disc with faint luminous rim ring
    float core = 1.0 - smoothstep(0.15, 1.0, r);
    float ring = smoothstep(0.58, 0.80, r) * (1.0 - smoothstep(0.80, 1.0, r));
    float alpha = (core * 0.62 + ring * 0.22) * uOpacity * (0.65 + 0.35 * (1.0 - vSoftness));

    vec3 envTint = uStyleMode > 0.5
      ? mix(vColor, vec3(0.08, 0.18, 0.26), 0.55)
      : mix(vColor, vec3(0.04, 0.20, 0.28), 0.35);

    vec3 color = envTint * (0.85 + 0.38 * ring);
    gl_FragColor = vec4(color, alpha);
  }
`;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Fast O(N) spatial-grid cavity ambient occlusion for thousands of atoms.
 * Tightened [0.18, 1.0] range delivers ClockworkBio-style sculpted crevice depth.
 */
export function computeFastSpatialAO(
  atoms: ReadonlyArray<Pick<KinematicAtom, 'x' | 'y' | 'z' | 'r'>>,
  probeRadius = 0.44
): Float32Array {
  const n = atoms.length;
  const occ = new Float32Array(n);
  if (n === 0) return occ;

  const invCell = 1 / Math.max(probeRadius, 0.05);
  const cutoffSq = probeRadius * probeRadius;
  const grid = new Map<string, number[]>();

  for (let i = 0; i < n; i++) {
    const a = atoms[i];
    const cx = Math.floor(a.x * invCell);
    const cy = Math.floor(a.y * invCell);
    const cz = Math.floor(a.z * invCell);
    const key = `${cx},${cy},${cz}`;
    let bucket = grid.get(key);
    if (!bucket) {
      bucket = [];
      grid.set(key, bucket);
    }
    bucket.push(i);
  }

  for (let i = 0; i < n; i++) {
    const a = atoms[i];
    const cx = Math.floor(a.x * invCell);
    const cy = Math.floor(a.y * invCell);
    const cz = Math.floor(a.z * invCell);
    let skyBlocked = 0;

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const bucket = grid.get(`${cx + dx},${cy + dy},${cz + dz}`);
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k];
            if (j === i) continue;
            const b = atoms[j];
            const rx = b.x - a.x;
            const ry = b.y - a.y;
            const rz = b.z - a.z;
            const d2 = rx * rx + ry * ry + rz * rz;
            if (d2 > 1e-6 && d2 < cutoffSq) {
              const d = Math.sqrt(d2);
              const weight = (1.0 - d / probeRadius) * (b.r / Math.max(a.r, 0.01));
              skyBlocked += weight * 0.16;
            }
          }
        }
      }
    }

    occ[i] = Math.max(0.18, Math.min(1.0, 1.0 - skyBlocked));
  }

  return occ;
}

export class OriginCraftEngine {
  public readonly sceneRoot = new THREE.Group();
  private readonly sharedQuadGeo: THREE.PlaneGeometry;
  private readonly materials: THREE.ShaderMaterial[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly hitProxies: DomainHitProxy[] = [];
  private readonly _tmpColor = new THREE.Color();
  private readonly _invMatrix = new THREE.Matrix4();
  private readonly _localRay = new THREE.Ray();
  private readonly _hitPoint = new THREE.Vector3();
  private readonly _sphereCenter = new THREE.Vector3();
  private readonly _testSphere = new THREE.Sphere();
  private hoveredDomainId: string | null = null;

  private activeMachine: BioMachineInstance | null = null;
  private activeDef: BioMachineDefinition | null = null;
  private elapsedTime = 0;
  private totalAtoms = 0;
  private totalDomains = 0;
  private onCatalyticStep: (() => void) | null = null;

  private params: BioKinematicsParams = {
    deltaPh: 1.8,
    tempK: 310,
    timeScale: 1.0,
    paused: false,
    styleMode: 0,
    cutaway: false,
    manualPhase: null,
    assemblyProgress: 1.0,
  };

  private lastTelemetry: BioMachineTelemetry = {
    rpm: 0,
    fluxPerSec: 0,
    fluxLabel: 'ATP/s',
    rotorAngleDeg: 0,
    cyclePhase: 0,
    states: [],
  };

  constructor() {
    this.sharedQuadGeo = new THREE.PlaneGeometry(2, 2, 1, 1);
    this.geometries.push(this.sharedQuadGeo);
  }

  public setOnCatalyticStep(cb: (() => void) | null) {
    this.onCatalyticStep = cb;
  }

  public setParams(partial: Partial<BioKinematicsParams>) {
    this.params = { ...this.params, ...partial };
    this.syncShaderUniforms();
  }

  public getParams(): BioKinematicsParams {
    return this.params;
  }

  public getActiveDefinition(): BioMachineDefinition | null {
    return this.activeDef;
  }

  public getTelemetry(): BioMachineTelemetry {
    return this.lastTelemetry;
  }

  public getStats() {
    return {
      atomCount: this.totalAtoms,
      domainCount: this.totalDomains,
      drawCalls: this.totalDomains,
    };
  }

  public loadMachine(def: BioMachineDefinition) {
    this.clearActiveMachine();
    this.activeDef = def;
    const instance = def.build(this);
    this.activeMachine = instance;
    this.sceneRoot.add(instance.root);
    this.syncShaderUniforms();
    this.lastTelemetry = instance.update(0, this.params);
  }

  public createAtomDomain(
    id: string,
    atoms: KinematicAtom[],
    opts: {
      aoProbeRadius?: number;
      waveAmp?: number;
      thermalScale?: number;
      boundingRadius?: number;
      hoverInfo?: Omit<DomainHoverInfo, 'id'>;
      interactive?: boolean;
    } = {}
  ): AtomDomainHandle {
    const count = atoms.length;
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = this.sharedQuadGeo.index;
    geo.attributes.position = this.sharedQuadGeo.attributes.position;
    geo.instanceCount = count;

    const offsetsA = new Float32Array(count * 3);
    const offsetsB = new Float32Array(count * 3);
    const scatters = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const emissives = new Float32Array(count);
    const phases = new Float32Array(count);
    const cutaways = new Float32Array(count);
    const occlusion = computeFastSpatialAO(atoms, opts.aoProbeRadius ?? 0.44);

    for (let i = 0; i < count; i++) {
      const a = atoms[i];
      const i3 = i * 3;
      offsetsA[i3] = a.x;
      offsetsA[i3 + 1] = a.y;
      offsetsA[i3 + 2] = a.z;
      offsetsB[i3] = a.bx !== undefined ? a.bx : a.x;
      offsetsB[i3 + 1] = a.by !== undefined ? a.by : a.y;
      offsetsB[i3 + 2] = a.bz !== undefined ? a.bz : a.z;

      if (a.sx !== undefined && a.sy !== undefined && a.sz !== undefined) {
        scatters[i3] = a.sx;
        scatters[i3 + 1] = a.sy;
        scatters[i3 + 2] = a.sz;
      } else {
        const theta = pseudoRand(i * 17.3 + 1.1) * Math.PI * 2;
        const spread = 2.6 + pseudoRand(i * 7.9 + 3.3) * 2.8;
        scatters[i3] = a.x * 1.4 + Math.cos(theta) * spread;
        scatters[i3 + 1] = a.y * 1.3 + (pseudoRand(i * 23.1) - 0.5) * 4.4;
        scatters[i3 + 2] = a.z * 1.4 + Math.sin(theta) * spread;
      }

      radii[i] = a.r;
      this._tmpColor.set(a.color);
      colors[i3] = this._tmpColor.r;
      colors[i3 + 1] = this._tmpColor.g;
      colors[i3 + 2] = this._tmpColor.b;
      emissives[i] = a.emissive ?? 0.0;
      phases[i] = a.phase !== undefined ? a.phase : (i * 0.6180339887) % 1;
      cutaways[i] = a.cutaway ? 1.0 : 0.0;
    }

    geo.setAttribute('aOffsetA', new THREE.InstancedBufferAttribute(offsetsA, 3));
    geo.setAttribute('aOffsetB', new THREE.InstancedBufferAttribute(offsetsB, 3));
    geo.setAttribute('aScatter', new THREE.InstancedBufferAttribute(scatters, 3));
    geo.setAttribute('aRadius', new THREE.InstancedBufferAttribute(radii, 1));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geo.setAttribute('aOcclusion', new THREE.InstancedBufferAttribute(occlusion, 1));
    geo.setAttribute('aEmissive', new THREE.InstancedBufferAttribute(emissives, 1));
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aCutaway', new THREE.InstancedBufferAttribute(cutaways, 1));
    geo.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, 0),
      opts.boundingRadius ?? 14
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: CRAFT_IMPOSTOR_VERTEX,
      fragmentShader: CRAFT_IMPOSTOR_FRAGMENT,
      uniforms: {
        uTime: { value: this.elapsedTime },
        uMorph: { value: 0 },
        uAssembly: { value: this.params.assemblyProgress ?? 1.0 },
        uThermalAmp: { value: this.computeThermalAmp() * (opts.thermalScale ?? 1.0) },
        uStyleMode: { value: this.params.styleMode },
        uCutaway: { value: this.params.cutaway ? 1.0 : 0.0 },
        uWaveAmp: { value: opts.waveAmp ?? 0.0 },
        uHoverBoost: { value: 0.0 },
      },
      extensions: {
        fragDepth: true,
      } as any,
    });
    material.userData.thermalScale = opts.thermalScale ?? 1.0;
    material.userData.isCraftImpostor = true;

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = `bio_domain_${id}`;
    mesh.frustumCulled = false;

    const group = new THREE.Group();
    group.name = `bio_group_${id}`;
    group.add(mesh);

    this.geometries.push(geo);
    this.materials.push(material);
    this.totalAtoms += count;
    this.totalDomains += 1;

    if (opts.interactive !== false) {
      // Build compact <=14 coarse hit spheres for zero-allocation hover identification
      const readableName = id
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      const info: DomainHoverInfo = {
        id,
        name: opts.hoverInfo?.name || readableName,
        role: opts.hoverInfo?.role || 'Structural biological subunit inside the active assembly.',
        category: opts.hoverInfo?.category,
        accent: opts.hoverInfo?.accent || (typeof atoms[0]?.color === 'string' ? atoms[0].color : '#38bdf8'),
      };
      const spheres: CoarseHitSphere[] =
        count <= 14
          ? atoms.map((a) => ({
              cx: a.x,
              cy: a.y,
              cz: a.z,
              r: Math.max(0.18, a.r + 0.08),
              allCutaway: Boolean(a.cutaway),
            }))
          : (() => {
              const cellSize = 1.65;
              const buckets = new Map<string, { sx: number; sy: number; sz: number; maxR: number; n: number; cutN: number; pts: number[] }>();
              for (let i = 0; i < count; i++) {
                const a = atoms[i];
                const key = `${Math.floor(a.x / cellSize)},${Math.floor(a.y / cellSize)},${Math.floor(a.z / cellSize)}`;
                let b = buckets.get(key);
                if (!b) {
                  b = { sx: 0, sy: 0, sz: 0, maxR: 0, n: 0, cutN: 0, pts: [] };
                  buckets.set(key, b);
                }
                b.sx += a.x;
                b.sy += a.y;
                b.sz += a.z;
                b.n += 1;
                if (a.cutaway) b.cutN += 1;
                if (a.r > b.maxR) b.maxR = a.r;
                if (b.pts.length < 36) b.pts.push(a.x, a.y, a.z);
              }
              const sortedBuckets = Array.from(buckets.values()).sort((a, b) => b.n - a.n).slice(0, 14);
              return sortedBuckets.map((b) => {
                const cx = b.sx / b.n;
                const cy = b.sy / b.n;
                const cz = b.sz / b.n;
                let maxD = 0.25;
                for (let k = 0; k < b.pts.length; k += 3) {
                  const d = Math.hypot(b.pts[k] - cx, b.pts[k + 1] - cy, b.pts[k + 2] - cz);
                  if (d > maxD) maxD = d;
                }
                return {
                  cx,
                  cy,
                  cz,
                  r: Math.min(1.55, maxD + b.maxR + 0.08),
                  allCutaway: b.cutN === b.n,
                };
              });
            })();
      this.hitProxies.push({ info, mesh, material, spheres });
    }

    return {
      group,
      mesh,
      atomCount: count,
      setMorph(value: number) {
        material.uniforms.uMorph.value = Math.max(0, Math.min(1, value));
      },
      setWaveAmp(value: number) {
        material.uniforms.uWaveAmp.value = value;
      },
      setAssembly(value: number) {
        material.uniforms.uAssembly.value = Math.max(0, Math.min(1, value));
      },
    };
  }

  /**
   * Single-draw-call crowded cytosolic bokeh backdrop of softly blurred background macromolecules.
   */
  public createCrowdedBackdrop(id: string, opts: CrowdedBackdropOptions = {}): THREE.Mesh {
    const count = opts.count ?? 360;
    const minR = opts.minRadius ?? 5.2;
    const maxR = opts.maxRadius ?? 11.4;
    const minZ = opts.minZ ?? -10.8;
    const maxZ = opts.maxZ ?? -3.4;
    const sizeMin = opts.atomSizeMin ?? 0.24;
    const sizeMax = opts.atomSizeMax ?? 0.62;
    const seed = opts.seed ?? 42;
    const palette = opts.palette ?? ['#0ea5e9', '#14b8a6', '#6366f1', '#10b981', '#22d3ee', '#f59e0b'];

    const geo = new THREE.InstancedBufferGeometry();
    geo.index = this.sharedQuadGeo.index;
    geo.attributes.position = this.sharedQuadGeo.attributes.position;
    geo.instanceCount = count;

    const offsetsA = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    // Group atoms into ~40 loose macromolecular bokeh clusters for realistic crowding
    const clusterCount = Math.max(12, Math.floor(count / 8));
    for (let i = 0; i < count; i++) {
      const cIdx = i % clusterCount;
      const cAngle = pseudoRand(seed + cIdx * 13.7) * Math.PI * 2;
      const cRad = minR + pseudoRand(seed + cIdx * 29.3) * (maxR - minR);
      const cZ = minZ + pseudoRand(seed + cIdx * 41.9) * (maxZ - minZ);
      const cx = Math.cos(cAngle) * cRad;
      const cy = Math.sin(cAngle) * cRad * 0.72;

      const i3 = i * 3;
      offsetsA[i3] = cx + (pseudoRand(seed + i * 3.1) - 0.5) * 1.6;
      offsetsA[i3 + 1] = cy + (pseudoRand(seed + i * 5.7) - 0.5) * 1.3;
      offsetsA[i3 + 2] = cZ + (pseudoRand(seed + i * 7.3) - 0.5) * 1.2;

      radii[i] = sizeMin + pseudoRand(seed + i * 11.1) * (sizeMax - sizeMin);
      this._tmpColor.set(palette[Math.floor(pseudoRand(seed + cIdx * 19.3) * palette.length) % palette.length]);
      colors[i3] = this._tmpColor.r;
      colors[i3 + 1] = this._tmpColor.g;
      colors[i3 + 2] = this._tmpColor.b;
      phases[i] = pseudoRand(seed + i * 17.9);
    }

    geo.setAttribute('aOffsetA', new THREE.InstancedBufferAttribute(offsetsA, 3));
    geo.setAttribute('aRadius', new THREE.InstancedBufferAttribute(radii, 1));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -6), 22);

    const material = new THREE.ShaderMaterial({
      vertexShader: CROWDED_BOKEH_VERTEX,
      fragmentShader: CROWDED_BOKEH_FRAGMENT,
      uniforms: {
        uTime: { value: this.elapsedTime },
        uOpacity: { value: opts.opacity ?? 0.36 },
        uStyleMode: { value: this.params.styleMode },
      },
      transparent: true,
      depthWrite: false,
    });
    material.userData.isBokeh = true;

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = `bio_backdrop_${id}`;
    mesh.frustumCulled = false;
    mesh.renderOrder = -10;

    this.geometries.push(geo);
    this.materials.push(material);
    this.totalAtoms += count;
    this.totalDomains += 1;

    return mesh;
  }

  public createSubstrateStream(
    id: string,
    maxCount: number,
    opts: { boundingRadius?: number } = {}
  ): SubstrateStreamHandle {
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = this.sharedQuadGeo.index;
    geo.attributes.position = this.sharedQuadGeo.attributes.position;
    geo.instanceCount = maxCount;

    const offsetsA = new Float32Array(maxCount * 3);
    const offsetsB = new Float32Array(maxCount * 3);
    const scatters = new Float32Array(maxCount * 3);
    const radii = new Float32Array(maxCount);
    const colors = new Float32Array(maxCount * 3);
    const occlusion = new Float32Array(maxCount).fill(1.0);
    const emissives = new Float32Array(maxCount);
    const phases = new Float32Array(maxCount);
    const cutaways = new Float32Array(maxCount);

    for (let i = 0; i < maxCount; i++) {
      phases[i] = (i * 0.3712) % 1;
    }

    const offsetAttr = new THREE.InstancedBufferAttribute(offsetsA, 3);
    offsetAttr.setUsage(THREE.DynamicDrawUsage);
    const radiusAttr = new THREE.InstancedBufferAttribute(radii, 1);
    radiusAttr.setUsage(THREE.DynamicDrawUsage);
    const colorAttr = new THREE.InstancedBufferAttribute(colors, 3);
    colorAttr.setUsage(THREE.DynamicDrawUsage);
    const emissiveAttr = new THREE.InstancedBufferAttribute(emissives, 1);
    emissiveAttr.setUsage(THREE.DynamicDrawUsage);

    geo.setAttribute('aOffsetA', offsetAttr);
    geo.setAttribute('aOffsetB', new THREE.InstancedBufferAttribute(offsetsB, 3));
    geo.setAttribute('aScatter', new THREE.InstancedBufferAttribute(scatters, 3));
    geo.setAttribute('aRadius', radiusAttr);
    geo.setAttribute('aColor', colorAttr);
    geo.setAttribute('aOcclusion', new THREE.InstancedBufferAttribute(occlusion, 1));
    geo.setAttribute('aEmissive', emissiveAttr);
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aCutaway', new THREE.InstancedBufferAttribute(cutaways, 1));
    geo.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, 0),
      opts.boundingRadius ?? 14
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: CRAFT_IMPOSTOR_VERTEX,
      fragmentShader: CRAFT_IMPOSTOR_FRAGMENT,
      uniforms: {
        uTime: { value: this.elapsedTime },
        uMorph: { value: 0 },
        uAssembly: { value: 1.0 },
        uThermalAmp: { value: this.computeThermalAmp() * 0.65 },
        uStyleMode: { value: this.params.styleMode },
        uCutaway: { value: 0.0 },
        uWaveAmp: { value: 0.0 },
        uHoverBoost: { value: 0.0 },
      },
      extensions: {
        fragDepth: true,
      } as any,
    });
    material.userData.thermalScale = 0.65;
    material.userData.isSubstrateStream = true;

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = `bio_stream_${id}`;
    mesh.frustumCulled = false;

    this.geometries.push(geo);
    this.materials.push(material);
    this.totalAtoms += maxCount;
    this.totalDomains += 1;

    const tmpColor = this._tmpColor;
    const setParticleFn = (
      index: number,
      x: number,
      y: number,
      z: number,
      r: number,
      hexColor: number,
      emissive = 0.75
    ) => {
      if (index < 0 || index >= maxCount) return;
      const i3 = index * 3;
      offsetsA[i3] = x;
      offsetsA[i3 + 1] = y;
      offsetsA[i3 + 2] = z;
      radii[index] = r;
      tmpColor.setHex(hexColor);
      colors[i3] = tmpColor.r;
      colors[i3 + 1] = tmpColor.g;
      colors[i3 + 2] = tmpColor.b;
      emissives[index] = emissive;
    };

    return {
      mesh,
      maxCount,
      setParticle: setParticleFn,
      setCluster(
        baseIndex: number,
        cx: number,
        cy: number,
        cz: number,
        offsets: ReadonlyArray<[number, number, number, number, number, number?]>,
        spinAngle = 0
      ) {
        const cs = Math.cos(spinAngle);
        const sn = Math.sin(spinAngle);
        for (let k = 0; k < offsets.length; k++) {
          const [ox, oy, oz, r, hexColor, emissive] = offsets[k];
          const rx = ox * cs - oz * sn;
          const rz = ox * sn + oz * cs;
          setParticleFn(baseIndex + k, cx + rx, cy + oy, cz + rz, r, hexColor, emissive ?? 0.78);
        }
      },
      hideParticle(index: number) {
        if (index < 0 || index >= maxCount) return;
        radii[index] = 0;
      },
      commit() {
        offsetAttr.needsUpdate = true;
        radiusAttr.needsUpdate = true;
        colorAttr.needsUpdate = true;
        emissiveAttr.needsUpdate = true;
      },
    };
  }

  public update(dtSec: number): BioMachineTelemetry {
    const dt = Math.min(Math.max(dtSec, 0), 0.1);
    const effectiveDt = this.params.paused ? 0 : dt * this.params.timeScale;
    this.elapsedTime += dt;
    this.syncShaderUniforms();

    if (this.activeMachine) {
      this.lastTelemetry = this.activeMachine.update(
        effectiveDt,
        this.params,
        this.onCatalyticStep || undefined
      );
    }
    return this.lastTelemetry;
  }

  private computeThermalAmp(): number {
    // 280 K -> calm vibration; 310 K -> warm biological buzz; 325 K -> agitated heat
    const normalized = Math.max(0, (this.params.tempK - 270) / 55);
    return 0.004 + normalized * 0.016;
  }

  private syncShaderUniforms() {
    const thermalAmp = this.computeThermalAmp();
    const styleVal = this.params.styleMode;
    const cutawayVal = this.params.cutaway ? 1.0 : 0.0;
    const assemblyVal = this.params.assemblyProgress ?? 1.0;

    for (let i = 0; i < this.materials.length; i++) {
      const m = this.materials[i];
      if (m.userData.isBokeh) {
        m.uniforms.uTime.value = this.elapsedTime;
        m.uniforms.uStyleMode.value = styleVal;
        continue;
      }
      const scale = typeof m.userData.thermalScale === 'number' ? m.userData.thermalScale : 1.0;
      m.uniforms.uTime.value = this.elapsedTime;
      m.uniforms.uThermalAmp.value = thermalAmp * scale;
      m.uniforms.uStyleMode.value = styleVal;
      m.uniforms.uCutaway.value = cutawayVal;
      if (!m.userData.isSubstrateStream) {
        m.uniforms.uAssembly.value = assemblyVal;
      }
    }
  }

  public setHoveredDomain(id: string | null) {
    if (this.hoveredDomainId === id) return;
    this.hoveredDomainId = id;
    for (let i = 0; i < this.hitProxies.length; i++) {
      const p = this.hitProxies[i];
      p.material.uniforms.uHoverBoost.value = p.info.id === id ? 1.0 : 0.0;
    }
  }

  public pickHoverTarget(worldRay: THREE.Ray): DomainHoverInfo | null {
    let bestDistSq = Infinity;
    let bestInfo: DomainHoverInfo | null = null;
    const hideCutaway = this.params.cutaway;

    for (let i = 0; i < this.hitProxies.length; i++) {
      const proxy = this.hitProxies[i];
      proxy.mesh.updateWorldMatrix(true, false);
      this._invMatrix.copy(proxy.mesh.matrixWorld).invert();
      this._localRay.copy(worldRay).applyMatrix4(this._invMatrix);

      const spheres = proxy.spheres;
      for (let s = 0; s < spheres.length; s++) {
        const sp = spheres[s];
        if (hideCutaway && sp.allCutaway) continue;
        this._sphereCenter.set(sp.cx, sp.cy, sp.cz);
        this._testSphere.set(this._sphereCenter, sp.r);
        const hit = this._localRay.intersectSphere(this._testSphere, this._hitPoint);
        if (!hit) continue;
        hit.applyMatrix4(proxy.mesh.matrixWorld);
        const d2 = hit.distanceToSquared(worldRay.origin);
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestInfo = proxy.info;
        }
      }
    }
    return bestInfo;
  }

  private clearActiveMachine() {
    if (this.activeMachine) {
      this.activeMachine.dispose?.();
      this.sceneRoot.remove(this.activeMachine.root);
      this.activeMachine = null;
    }
    for (let i = 1; i < this.geometries.length; i++) {
      this.geometries[i].dispose();
    }
    this.geometries.length = 1;
    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].dispose();
    }
    this.materials.length = 0;
    this.hitProxies.length = 0;
    this.hoveredDomainId = null;
    this.totalAtoms = 0;
    this.totalDomains = 0;
  }

  public dispose() {
    this.clearActiveMachine();
    this.sharedQuadGeo.dispose();
    this.geometries.length = 0;
    this.onCatalyticStep = null;
  }
}

export { OriginCraftEngine as BioKinematicsEngine };
