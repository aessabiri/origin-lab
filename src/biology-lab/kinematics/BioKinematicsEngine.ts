import * as THREE from 'three';

/**
 * BioKinematicsEngine — Purpose-Built Cryo-EM & Goodsell Molecular Animation Engine
 *
 * Designed specifically for hyper-detailed mechano-chemical biological machines
 * (F0F1 ATP Synthase, DNA Replication Fork, 80S Ribosome, Kinesin walkers):
 *  - Single-draw-call GPU ray-casted sphere impostor domains (4,000–10,000+ atoms @ 60 FPS)
 *  - Fast O(N) spatial-grid cavity Ambient Occlusion (computed once at build time)
 *  - Vertex-shader conformational pose morphing (aOffsetA <-> aOffsetB via uMorph)
 *  - Live Brownian thermal vibration scaled by Temperature (K)
 *  - Undulating lipid bilayer wave deformation (uWaveAmp)
 *  - Zero-sorting X-Ray cutaway clipping (uCutaway + aCutaway)
 *  - Zero-allocation pooled SubstrateStream for H+, ADP, Pi, ATP & dNTP fluxes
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
  styleMode: 0 | 1; // 0 = Cryo-EM SSS, 1 = Goodsell Ink-Outline
  cutaway: boolean;
  manualPhase: number | null; // 0..1 when scrubbing manually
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
  cameraPresets: CameraPreset[];
  build(engine: BioKinematicsEngine): BioMachineInstance;
}

export interface AtomDomainHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  atomCount: number;
  setMorph(value: number): void;
  setWaveAmp(value: number): void;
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
  hideParticle(index: number): void;
  commit(): void;
}

const KINEMATIC_IMPOSTOR_VERTEX = /* glsl */ `
  attribute vec3 aOffsetA;
  attribute vec3 aOffsetB;
  attribute float aRadius;
  attribute vec3 aColor;
  attribute float aOcclusion;
  attribute float aEmissive;
  attribute float aPhase;
  attribute float aCutaway;

  uniform float uTime;
  uniform float uMorph;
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

  void main() {
    vQuadUv = position.xy;
    vColor = aColor;
    vOcclusion = aOcclusion;
    vEmissive = aEmissive;

    // Cleanly cull cutaway-tagged atoms without alpha-sorting artifacts
    if (uCutaway > 0.5 && aCutaway > 0.5) {
      vRadius = 0.0;
      vViewCenter = vec3(0.0);
      vDepthFog = 1.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec3 localPos = mix(aOffsetA, aOffsetB, clamp(uMorph, 0.0, 1.0));

    // Gentle living lipid bilayer wave undulation when uWaveAmp > 0
    if (uWaveAmp > 0.0001) {
      float radial = length(localPos.xz);
      localPos.y += sin(radial * 2.1 - uTime * 2.0 + localPos.x * 0.7) * uWaveAmp;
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

    // Subtle fluid depth fog factor for Cryo-EM macro lens feel
    vDepthFog = smoothstep(5.5, 16.5, -viewCenter.z);

    vec3 billboardPos = viewCenter.xyz + vec3(position.xy * scaledRadius * 1.08, 0.0);
    gl_Position = projectionMatrix * vec4(billboardPos, 1.0);
  }
`;

const KINEMATIC_IMPOSTOR_FRAGMENT = /* glsl */ `
  uniform mat4 projectionMatrix;
  uniform float uStyleMode; // 0.0 = Cryo-EM SSS, 1.0 = Goodsell Ink-Outline
  uniform float uTime;

  varying vec2 vQuadUv;
  varying vec3 vViewCenter;
  varying float vRadius;
  varying vec3 vColor;
  varying float vOcclusion;
  varying float vEmissive;
  varying float vDepthFog;

  void main() {
    if (vRadius <= 0.0001) discard;

    vec2 localXY = vQuadUv * 1.08;
    float r2 = dot(localXY, localXY);
    if (r2 > 1.0) discard;

    float zOffset = sqrt(max(0.0, 1.0 - r2));
    vec3 normal = normalize(vec3(localXY, zOffset));
    vec3 hitViewPos = vViewCenter + normal * vRadius;

    vec4 clipPos = projectionMatrix * vec4(hitViewPos, 1.0);
    float ndcDepth = clipPos.z / clipPos.w;
    gl_FragDepth = ndcDepth * 0.5 + 0.5;

    vec3 viewDir = normalize(-hitViewPos);
    vec3 keyLight = normalize(vec3(0.58, 0.80, 0.55));
    vec3 rimLight = normalize(vec3(-0.68, -0.32, 0.48));

    float ndotl = dot(normal, keyLight);
    float rimNdotl = max(0.0, dot(normal, rimLight));
    float edge = max(0.0, dot(normal, viewDir));
    float fresnel = pow(1.0 - edge, 2.5);

    vec3 finalColor;

    if (uStyleMode > 0.5) {
      // David Goodsell / CellPAINT signature illustrative style
      if (edge < 0.25) {
        finalColor = vec3(0.025, 0.045, 0.085);
      } else {
        float cel = ndotl > 0.36 ? 1.06 : (ndotl > -0.14 ? 0.82 : 0.62);
        finalColor = vColor * cel * (0.48 + 0.52 * vOcclusion);
        finalColor += vColor * vEmissive * 0.7;
      }
    } else {
      // Cryo-EM Macro Lens subsurface scattering + Fresnel rim
      float wrap = 0.46;
      float wrapDiffuse = max(0.0, (ndotl + wrap) / (1.0 + wrap));

      vec3 halfVec = normalize(keyLight + viewDir);
      float spec = pow(max(0.0, dot(normal, halfVec)), 34.0) * 0.34;

      vec3 sssTint = mix(vColor, vec3(0.40, 0.92, 1.0), 0.38);
      vec3 sssGlow = sssTint * fresnel * (0.48 + 0.35 * rimNdotl);

      vec3 ambient = vColor * 0.16 * vOcclusion;
      vec3 diffuse = vColor * wrapDiffuse * (0.34 + 0.66 * vOcclusion);
      vec3 emissiveTerm = vColor * vEmissive * (0.85 + 0.15 * sin(uTime * 3.2));

      finalColor = ambient + diffuse + sssGlow + vec3(spec * vOcclusion) + emissiveTerm;
    }

    // Subtle OLED fluid depth cue
    vec3 fogColor = vec3(0.02, 0.045, 0.085);
    finalColor = mix(finalColor, fogColor, vDepthFog * 0.42);

    // Gentle Filmic tone-mapping
    finalColor = finalColor / (finalColor + vec3(0.18));
    finalColor = pow(max(finalColor, vec3(0.0)), vec3(0.92));

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

/**
 * Fast O(N) spatial-grid cavity ambient occlusion for thousands of atoms.
 * Buried crevice atoms return lower occlusion (~0.24), exposed exterior atoms (~1.0).
 */
export function computeFastSpatialAO(
  atoms: ReadonlyArray<Pick<KinematicAtom, 'x' | 'y' | 'z' | 'r'>>,
  probeRadius = 0.42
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
              skyBlocked += weight * 0.14;
            }
          }
        }
      }
    }

    occ[i] = Math.max(0.24, Math.min(1.0, 1.0 - skyBlocked));
  }

  return occ;
}

export class BioKinematicsEngine {
  public readonly sceneRoot = new THREE.Group();
  private readonly sharedQuadGeo: THREE.PlaneGeometry;
  private readonly materials: THREE.ShaderMaterial[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly _tmpColor = new THREE.Color();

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
    } = {}
  ): AtomDomainHandle {
    const count = atoms.length;
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = this.sharedQuadGeo.index;
    geo.attributes.position = this.sharedQuadGeo.attributes.position;
    geo.instanceCount = count;

    const offsetsA = new Float32Array(count * 3);
    const offsetsB = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const emissives = new Float32Array(count);
    const phases = new Float32Array(count);
    const cutaways = new Float32Array(count);
    const occlusion = computeFastSpatialAO(atoms, opts.aoProbeRadius ?? 0.42);

    for (let i = 0; i < count; i++) {
      const a = atoms[i];
      const i3 = i * 3;
      offsetsA[i3] = a.x;
      offsetsA[i3 + 1] = a.y;
      offsetsA[i3 + 2] = a.z;
      offsetsB[i3] = a.bx !== undefined ? a.bx : a.x;
      offsetsB[i3 + 1] = a.by !== undefined ? a.by : a.y;
      offsetsB[i3 + 2] = a.bz !== undefined ? a.bz : a.z;
      radii[i] = a.r;
      this._tmpColor.set(a.color);
      colors[i3] = this._tmpColor.r;
      colors[i3 + 1] = this._tmpColor.g;
      colors[i3 + 2] = this._tmpColor.b;
      emissives[i] = a.emissive ?? 0.0;
      phases[i] = a.phase !== undefined ? a.phase : ((i * 0.6180339887) % 1);
      cutaways[i] = a.cutaway ? 1.0 : 0.0;
    }

    geo.setAttribute('aOffsetA', new THREE.InstancedBufferAttribute(offsetsA, 3));
    geo.setAttribute('aOffsetB', new THREE.InstancedBufferAttribute(offsetsB, 3));
    geo.setAttribute('aRadius', new THREE.InstancedBufferAttribute(radii, 1));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    geo.setAttribute('aOcclusion', new THREE.InstancedBufferAttribute(occlusion, 1));
    geo.setAttribute('aEmissive', new THREE.InstancedBufferAttribute(emissives, 1));
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aCutaway', new THREE.InstancedBufferAttribute(cutaways, 1));
    geo.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, 0),
      opts.boundingRadius ?? 12
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: KINEMATIC_IMPOSTOR_VERTEX,
      fragmentShader: KINEMATIC_IMPOSTOR_FRAGMENT,
      uniforms: {
        uTime: { value: this.elapsedTime },
        uMorph: { value: 0 },
        uThermalAmp: { value: this.computeThermalAmp() * (opts.thermalScale ?? 1.0) },
        uStyleMode: { value: this.params.styleMode },
        uCutaway: { value: this.params.cutaway ? 1.0 : 0.0 },
        uWaveAmp: { value: opts.waveAmp ?? 0.0 },
      },
      extensions: {
        fragDepth: true,
      } as any,
    });
    material.userData.thermalScale = opts.thermalScale ?? 1.0;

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
    };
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
      vertexShader: KINEMATIC_IMPOSTOR_VERTEX,
      fragmentShader: KINEMATIC_IMPOSTOR_FRAGMENT,
      uniforms: {
        uTime: { value: this.elapsedTime },
        uMorph: { value: 0 },
        uThermalAmp: { value: this.computeThermalAmp() * 0.65 },
        uStyleMode: { value: this.params.styleMode },
        uCutaway: { value: 0.0 },
        uWaveAmp: { value: 0.0 },
      },
      extensions: {
        fragDepth: true,
      } as any,
    });
    material.userData.thermalScale = 0.65;

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = `bio_stream_${id}`;
    mesh.frustumCulled = false;

    this.geometries.push(geo);
    this.materials.push(material);
    this.totalAtoms += maxCount;
    this.totalDomains += 1;

    const tmpColor = this._tmpColor;
    return {
      mesh,
      maxCount,
      setParticle(
        index: number,
        x: number,
        y: number,
        z: number,
        r: number,
        hexColor: number,
        emissive = 0.75
      ) {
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
    // 280 K -> subtle calm vibration; 310 K -> realistic warm buzz; 325 K -> agitated heat
    const normalized = Math.max(0, (this.params.tempK - 270) / 55);
    return 0.004 + normalized * 0.016;
  }

  private syncShaderUniforms() {
    const thermalAmp = this.computeThermalAmp();
    const styleVal = this.params.styleMode;
    const cutawayVal = this.params.cutaway ? 1.0 : 0.0;
    for (let i = 0; i < this.materials.length; i++) {
      const m = this.materials[i];
      const scale = typeof m.userData.thermalScale === 'number' ? m.userData.thermalScale : 1.0;
      m.uniforms.uTime.value = this.elapsedTime;
      m.uniforms.uThermalAmp.value = thermalAmp * scale;
      m.uniforms.uStyleMode.value = styleVal;
      m.uniforms.uCutaway.value = cutawayVal;
    }
  }

  private clearActiveMachine() {
    if (this.activeMachine) {
      this.activeMachine.dispose?.();
      this.sceneRoot.remove(this.activeMachine.root);
      this.activeMachine = null;
    }
    // Keep index 0 (sharedQuadGeo); dispose everything created for the previous machine
    for (let i = 1; i < this.geometries.length; i++) {
      this.geometries[i].dispose();
    }
    this.geometries.length = 1;
    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].dispose();
    }
    this.materials.length = 0;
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
