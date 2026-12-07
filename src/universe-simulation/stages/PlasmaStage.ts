import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';
import { WebGPUParticleCompute, type ComputeBackendType } from '../compute/WebGPUParticleCompute';
import {
  PlasmaSkyVertexShader,
  PlasmaSkyFragmentShader,
  PlasmaVertexShader,
  PlasmaFragmentShader,
  ConfinementBubbleVertexShader,
  ConfinementBubbleFragmentShader
} from '../shaders/PlasmaShaders';

interface HadronTriad {
  group: THREE.Group;
  quarks: THREE.Mesh[];
  flare: THREE.Sprite;
  bubbleUniforms: {
    time: { value: number };
    pulse: { value: number };
    rimColor: { value: THREE.Color };
  };
  orbitSpeed: number;
  phaseOffset: number;
  basePos: THREE.Vector3;
}

export class PlasmaStage extends Stage {
  private skyVolume: THREE.Mesh | null = null;
  private particles: THREE.Points | null = null;
  private coreGroup: THREE.Group | null = null;
  private acousticDomeUniforms = {
    time: { value: 0 },
    pulse: { value: 0.4 },
    rimColor: { value: new THREE.Color(0x38bdf8) }
  };
  private hadronNodes: HadronTriad[] = [];
  private particleCount = 32000;
  private timeUniform = { value: 0 };
  private webgpuCompute: WebGPUParticleCompute | null = null;
  private computeBackend: ComputeBackendType = 'webgl2-glsl';

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    container: HTMLElement,
    sunLight: THREE.DirectionalLight
  ) {
    super(scene, camera, container, sunLight);
  }

  init() {
    this.hadronNodes = [];

    // 1. Volumetric QGP Superfluid & Baryon Acoustic Oscillation (BAO) Sky-Volume
    this.skyVolume = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(220, 48, 48),
        new THREE.ShaderMaterial({
          uniforms: { time: this.timeUniform },
          vertexShader: PlasmaSkyVertexShader,
          fragmentShader: PlasmaSkyFragmentShader,
          side: THREE.BackSide,
          depthWrite: false
        })
      )
    );
    this.scene.add(this.skyVolume);

    // 2. Central Baryogenesis Annihilation Core & Smooth Acoustic Wave Sphere
    this.coreGroup = this.register(new THREE.Group());
    this.coreGroup.position.set(0, 0, -14);

    const coronaTex = TextureUtils.createSunHueTexture();
    const outerCore = this.register(
      new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: coronaTex,
          color: 0xff6b35,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    outerCore.scale.setScalar(26);
    this.coreGroup.add(outerCore);

    const innerCore = this.register(
      new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: coronaTex,
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    innerCore.scale.setScalar(13);
    this.coreGroup.add(innerCore);

    const acousticDome = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(11, 36, 24),
        new THREE.ShaderMaterial({
          uniforms: this.acousticDomeUniforms,
          vertexShader: ConfinementBubbleVertexShader,
          fragmentShader: ConfinementBubbleFragmentShader,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.coreGroup.add(acousticDome);
    this.scene.add(this.coreGroup);

    // 3. 32,000 Toroidal Magnetohydrodynamic (MHD) Swirling QCD Quarks & Gluons
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const colors = new Float32Array(this.particleCount * 3);
    const sizes = new Float32Array(this.particleCount);
    const seeds = new Float32Array(this.particleCount);

    const qcdPalette = [
      new THREE.Color(0xff2a6d), // QCD Red
      new THREE.Color(0x05d5aa), // QCD Green
      new THREE.Color(0x00b4ff), // QCD Blue
      new THREE.Color(0xc084fc), // Gluon Violet
      new THREE.Color(0xfbbf24)  // Recombination Photon Gold
    ];

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      // Distribute in thick MHD torus flow rings around center
      const majorR = 26.0;
      const minorR = 4.0 + Math.pow(Math.random(), 0.75) * 20.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 2;

      const rXZ = majorR + Math.cos(phi) * minorR;
      positions[i3] = Math.cos(theta) * rXZ;
      positions[i3 + 1] = Math.sin(phi) * minorR;
      positions[i3 + 2] = Math.sin(theta) * rXZ - 10.0;

      const c = qcdPalette[i % qcdPalette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      sizes[i] = 0.8 + Math.random() * 1.8;
      seeds[i] = Math.random();
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));

    this.particles = this.register(
      new THREE.Points(
        geometry,
        new THREE.ShaderMaterial({
          uniforms: {
            time: this.timeUniform,
            pointTexture: { value: TextureUtils.createCircularParticleTexture() }
          },
          vertexShader: PlasmaVertexShader,
          fragmentShader: PlasmaFragmentShader,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.scene.add(this.particles);

    if (WebGPUParticleCompute.isSupported()) {
      const compute = new WebGPUParticleCompute();
      this.webgpuCompute = compute;
      compute.init('plasma_mhd', positions, seeds).then((ok) => {
        if (ok && this.webgpuCompute === compute) {
          this.computeBackend = 'webgpu-compute';
        }
      });
    }

    // 4. 12 Volumetric QCD Hadronization & Confinement Nodes (RGB Triads binding into Hadrons)
    const quarkColors = [0xff2a6d, 0x05d5aa, 0x00b4ff];
    const quarkGeo = new THREE.SphereGeometry(0.28, 12, 12);
    const bubbleGeo = new THREE.SphereGeometry(1.55, 24, 18);
    const flareTex = TextureUtils.createCircularParticleTexture();

    for (let n = 0; n < 12; n++) {
      const ang = (n / 12) * Math.PI * 2;
      const dist = 14 + (n % 3) * 8;
      const basePos = new THREE.Vector3(
        Math.cos(ang) * dist * 1.15,
        Math.sin(n * 1.9) * 8.5,
        -12 + Math.sin(ang) * dist * 0.75
      );

      const group = this.register(new THREE.Group());
      group.position.copy(basePos);

      const quarks: THREE.Mesh[] = [];
      for (let q = 0; q < 3; q++) {
        const qMesh = this.register(
          new THREE.Mesh(
            quarkGeo,
            new THREE.MeshBasicMaterial({ color: quarkColors[q] })
          )
        );
        group.add(qMesh);
        quarks.push(qMesh);
      }

      const bubbleUniforms = {
        time: this.timeUniform,
        pulse: { value: 0 },
        rimColor: { value: new THREE.Color(n % 2 === 0 ? 0xc084fc : 0x38bdf8) }
      };
      const bubble = this.register(
        new THREE.Mesh(
          bubbleGeo,
          new THREE.ShaderMaterial({
            uniforms: bubbleUniforms,
            vertexShader: ConfinementBubbleVertexShader,
            fragmentShader: ConfinementBubbleFragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        )
      );
      group.add(bubble);

      const flare = this.register(
        new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: flareTex,
            color: 0xfde68a,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        )
      );
      flare.scale.setScalar(2.4);
      group.add(flare);

      this.scene.add(group);
      this.hadronNodes.push({
        group,
        quarks,
        flare,
        bubbleUniforms,
        orbitSpeed: 3.2 + (n % 4) * 0.8,
        phaseOffset: n * 0.7,
        basePos
      });
    }

    this.camera.position.set(0, 3, 36);
    this.camera.lookAt(0, 0, -10);
  }

  public getMetrics() {
    return {
      phase: 'Quark-Gluon Plasma & BAO',
      temp: '10^12 K -> 3,000 K',
      atmo: 'QCD Superfluid & Hadronization',
      o2: '0%',
      status: 'RGB Quarks Binding into Hadrons',
      computeBackend: this.computeBackend,
    };
  }

  update(time: number, delta: number, _renderer: THREE.WebGLRenderer) {
    const t = time * 0.001;
    this.timeUniform.value = t;
    this.acousticDomeUniforms.time.value = t;
    this.acousticDomeUniforms.pulse.value = 0.35 + 0.3 * Math.sin(t * 1.8);

    if (this.webgpuCompute && this.computeBackend === 'webgpu-compute' && this.particles) {
      const posAttr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
      this.webgpuCompute.dispatchStep(t, delta, (updated) => {
        if (posAttr && posAttr.array.length === updated.length) {
          (posAttr.array as Float32Array).set(updated);
          posAttr.needsUpdate = true;
        }
      });
    }

    if (this.coreGroup) {
      const s = 1.0 + Math.sin(t * 1.8) * 0.08;
      this.coreGroup.scale.setScalar(s);
    }

    // Animate 12 Hadronization confinement triads
    this.hadronNodes.forEach((node) => {
      node.group.position.x = node.basePos.x + Math.sin(t * 0.45 + node.phaseOffset) * 1.8;
      node.group.position.y = node.basePos.y + Math.cos(t * 0.55 + node.phaseOffset) * 1.4;

      const flash = Math.pow(Math.max(0, Math.sin(t * 1.4 + node.phaseOffset)), 6);
      node.bubbleUniforms.pulse.value = flash;
      node.flare.scale.setScalar(1.8 + flash * 2.6);
      (node.flare.material as THREE.SpriteMaterial).opacity = 0.25 + flash * 0.55;

      const radius = 0.72 - flash * 0.42;
      node.quarks.forEach((q, qIdx) => {
        const qa = t * node.orbitSpeed + (qIdx * Math.PI * 2) / 3 + node.phaseOffset;
        q.position.set(
          Math.cos(qa) * radius,
          Math.sin(qa * 0.7) * radius * 0.55,
          Math.sin(qa) * radius
        );
      });
    });
  }

  destroy() {
    this.webgpuCompute?.dispose();
    this.webgpuCompute = null;
    this.computeBackend = 'webgl2-glsl';
    this.hadronNodes = [];
    this.coreGroup = null;
    super.destroy();
  }
}
