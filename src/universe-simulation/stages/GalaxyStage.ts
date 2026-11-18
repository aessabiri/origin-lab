import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';
import { GalaxyVertexShader, GalaxyFragmentShader } from '../shaders/GalaxyShaders';

export class GalaxyStage extends Stage {
  private galaxyGroup: THREE.Group = new THREE.Group();
  private stars: THREE.Points | null = null;
  private bulge: THREE.Points | null = null;
  private dust: THREE.Points | null = null;
  private nebulae: THREE.Points | null = null;
  private solWaypointGroup: THREE.Group | null = null;
  private timeUniform = { value: 0 };
  private worker: Worker | null = null;

  private readonly config = {
    radius: 32,
    branches: 4,
    spin: 3.8,
    randomness: 0.08,
    randomnessPower: 4.5,
    coreRadius: 5.5
  };

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    container: HTMLElement,
    sunLight: THREE.DirectionalLight
  ) {
    super(scene, camera, container, sunLight);
  }

  init() {
    this.register(this.galaxyGroup);
    this.scene.add(this.galaxyGroup);

    // Subtle galactic tilt for dramatic depth across the cockpit canopy
    this.galaxyGroup.rotation.x = 0.14;
    this.galaxyGroup.rotation.z = -0.08;

    this.createActiveGalacticNucleus();
    this.createSolSectorWaypoint();

    this.worker = new Worker(new URL('../workers/GalaxyWorker.ts', import.meta.url), {
      type: 'module'
    });

    this.worker.onmessage = (e) => {
      const { starPos, starCol, starSiz, starProx, corePos, coreCol, coreSiz } = e.data;
      this.createStars(starPos, starCol, starSiz, starProx);
      this.createBulge(corePos, coreCol, coreSiz);
      this.createDust(this.config);
      this.createNebulae(this.config);
    };

    this.worker.postMessage({
      config: this.config,
      starCount: 45000,
      coreCount: 8000
    });

    this.register(TextureUtils.addCosmicBackground(this.scene, 60));
    this.camera.position.set(0, 22, 36);
    this.camera.lookAt(0, 0, 0);
  }

  private createActiveGalacticNucleus() {
    // 1. Supermassive Black Hole Event Horizon Shadow
    const smbhShadow = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      )
    );
    this.galaxyGroup.add(smbhShadow);

    // 2. Gravitationally Lensed Einstein Photon Ring
    const photonRing = this.register(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.045, 16, 64),
        new THREE.MeshBasicMaterial({
          color: 0xffedd5,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending
        })
      )
    );
    photonRing.rotation.x = Math.PI * 0.5;
    this.galaxyGroup.add(photonRing);

    // 3. Doppler-Beamed Relativistic Accretion Disk
    const diskMat = new THREE.ShaderMaterial({
      uniforms: { time: this.timeUniform },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vLocalPos;
        void main() {
          vUv = uv;
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        varying vec3 vLocalPos;
        void main() {
          float r = length(vLocalPos.xy);
          float angle = atan(vLocalPos.y, vLocalPos.x);
          float normR = clamp((r - 0.72) / 3.4, 0.0, 1.0);

          // Differential Keplerian shear waves
          float shear = angle + 8.0 / (r + 0.4) - time * 2.4;
          float plasmaBand = 0.5 + 0.5 * sin(shear * 3.0 + sin(r * 6.0 - time * 3.0));

          // Relativistic Doppler beaming brightens approaching side
          float doppler = 0.72 + 0.42 * cos(angle - 0.8);

          vec3 innerBlue = vec3(0.75, 0.92, 1.0);
          vec3 midGold = vec3(1.0, 0.74, 0.28);
          vec3 outerEmber = vec3(0.72, 0.22, 0.14);
          vec3 col = mix(innerBlue, midGold, smoothstep(0.0, 0.42, normR));
          col = mix(col, outerEmber, smoothstep(0.42, 1.0, normR));

          float radialFade = smoothstep(0.0, 0.08, normR) * (1.0 - smoothstep(0.35, 1.0, normR));
          float alpha = radialFade * (0.45 + 0.55 * plasmaBand);
          gl_FragColor = vec4(col * doppler * 1.45, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const accretionDisk = this.register(
      new THREE.Mesh(new THREE.RingGeometry(0.72, 4.1, 72), diskMat)
    );
    accretionDisk.rotation.x = Math.PI * 0.5;
    this.galaxyGroup.add(accretionDisk);

    // 4. Warm Golden Galactic Bulge Volumetric Halo
    const bulgeHalo = this.register(
      new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: TextureUtils.createSunHueTexture(),
          color: 0xffd27d,
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    bulgeHalo.scale.set(8.0, 5.0, 1);
    this.galaxyGroup.add(bulgeHalo);

    // 5. Twin Perpendicular AGN Quasar Ionization Cones / Relativistic Jets
    const jetMat = new THREE.ShaderMaterial({
      uniforms: { time: this.timeUniform },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        void main() {
          float beam = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.18, 1.0, vUv.y));
          float pulse = 0.6 + 0.4 * sin(vUv.y * 16.0 - time * 5.0);
          vec3 col = mix(vec3(0.45, 0.22, 0.96), vec3(0.25, 0.85, 1.0), beam);
          gl_FragColor = vec4(col * 1.35, beam * pulse * 0.34);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const jetNorth = this.register(
      new THREE.Mesh(new THREE.ConeGeometry(1.4, 15, 24, 1, true), jetMat)
    );
    jetNorth.position.y = 8.1;
    jetNorth.rotation.x = Math.PI;
    this.galaxyGroup.add(jetNorth);

    const jetSouth = this.register(
      new THREE.Mesh(new THREE.ConeGeometry(1.4, 15, 24, 1, true), jetMat)
    );
    jetSouth.position.y = -8.1;
    this.galaxyGroup.add(jetSouth);
  }

  private createSolSectorWaypoint() {
    this.solWaypointGroup = this.register(new THREE.Group());
    // Positioned at r ~ 14.2 inside the Orion-Cygnus spiral spur
    this.solWaypointGroup.position.set(10.5, 0.35, 9.5);

    const reticleRing = this.register(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.045, 12, 48),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending
        })
      )
    );
    reticleRing.rotation.x = Math.PI * 0.5;
    this.solWaypointGroup.add(reticleRing);

    const coreBeacon = this.register(
      new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshBasicMaterial({
          color: 0xfde68a,
          wireframe: true,
          transparent: true,
          opacity: 0.9
        })
      )
    );
    this.solWaypointGroup.add(coreBeacon);

    this.galaxyGroup.add(this.solWaypointGroup);
  }

  private createStars(pos: Float32Array, col: Float32Array, siz: Float32Array, prox: Float32Array) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));
    geo.setAttribute('armProximity', new THREE.BufferAttribute(prox, 1));

    this.stars = this.register(
      new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          uniforms: {
            time: this.timeUniform,
            pointTexture: { value: TextureUtils.createCircularParticleTexture() }
          },
          vertexShader: GalaxyVertexShader,
          fragmentShader: GalaxyFragmentShader,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.galaxyGroup.add(this.stars);
  }

  private createBulge(pos: Float32Array, col: Float32Array, siz: Float32Array) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));

    this.bulge = this.register(
      new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          uniforms: {
            time: this.timeUniform,
            pointTexture: { value: TextureUtils.createCircularParticleTexture() }
          },
          vertexShader: GalaxyVertexShader,
          fragmentShader: GalaxyFragmentShader,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.galaxyGroup.add(this.bulge);
  }

  private createDust(config: any) {
    const count = 4000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const warmAmber = new THREE.Color('#7c3f1d');
    const cosmicViolet = new THREE.Color('#3b1c6e');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 2.0 + Math.random() * (config.radius - 2.0);
      const spinAngle = Math.log(1.0 + radius * 0.45) * config.spin * 1.45 + 0.35;
      const branchAngle = ((i % config.branches) / config.branches) * Math.PI * 2;
      const scatter = config.randomness * radius;
      const rX = (Math.random() - 0.5) * scatter * 1.8;
      const rZ = (Math.random() - 0.5) * scatter * 1.8;
      pos[i3] = Math.cos(branchAngle + spinAngle) * radius + rX;
      pos[i3 + 1] = (Math.random() - 0.5) * 0.45;
      pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rZ;

      const c = warmAmber.clone().lerp(cosmicViolet, Math.random());
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.dust = this.register(
      new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 1.35,
          vertexColors: true,
          map: TextureUtils.createNebulaTexture(),
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.galaxyGroup.add(this.dust);
  }

  private createNebulae(config: any) {
    const count = 2200;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const hAlpha = new THREE.Color('#ff2e88');
    const oxyCyan = new THREE.Color('#06b6d4');
    const violetHII = new THREE.Color('#a855f7');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 3.8 + Math.random() * (config.radius - 4.5);
      const spinAngle = Math.log(1.0 + radius * 0.45) * config.spin * 1.45;
      const branchAngle = ((i % config.branches) / config.branches) * Math.PI * 2;
      pos[i3] = Math.cos(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 2.2;
      pos[i3 + 1] = (Math.random() - 0.5) * 0.42;
      pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 2.2;

      const pick = Math.random();
      const c =
        pick < 0.45
          ? hAlpha.clone().lerp(violetHII, Math.random())
          : oxyCyan.clone().lerp(violetHII, Math.random() * 0.65);
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.nebulae = this.register(
      new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: 1.55,
          vertexColors: true,
          map: TextureUtils.createNebulaTexture(),
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.galaxyGroup.add(this.nebulae);
  }

  public getMetrics() {
    return {
      phase: 'Galactic Noon & AGN Core',
      temp: '2.73 K (CMB) • 10^8 K Quasar',
      atmo: '4-Arm Spiral & H-II Nurseries',
      o2: '0%',
      status: 'Sol-Sector Spur Charted'
    };
  }

  update(time: number, _delta: number, _renderer: THREE.WebGLRenderer) {
    const t = time * 0.001;
    this.timeUniform.value = t;
    if (this.galaxyGroup) {
      this.galaxyGroup.rotation.y = t * 0.032;
    }
    if (this.solWaypointGroup) {
      const pulse = 1.0 + Math.sin(t * 3.0) * 0.14;
      this.solWaypointGroup.scale.setScalar(pulse);
      this.solWaypointGroup.rotation.y = t * 1.4;
    }
  }

  destroy() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.solWaypointGroup = null;
    super.destroy();
  }
}
