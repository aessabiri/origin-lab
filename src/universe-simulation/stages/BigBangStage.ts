import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';
import { MemoryUtils } from '../MemoryUtils';
import { WebGPUParticleCompute, type ComputeBackendType } from '../compute/WebGPUParticleCompute';
import {
  AbstractVoidVertexShader,
  AbstractVoidFragmentShader,
  MultiverseVertexShader,
  MultiverseFragmentShader,
  InflationCoreVertexShader,
  InflationCoreFragmentShader,
  GravitationalWaveVertexShader,
  GravitationalWaveFragmentShader,
  BeaconVertexShader,
  BeaconFragmentShader
} from '../shaders/BigBangShaders';

enum BBState {
  SEARCHING,
  VORTEX,
  ACTIVATION,
  ZOOM,
  SINGULARITY,
  EXPLOSION
}

const BB_STATE_NAMES: Record<BBState, string> = {
  [BBState.SEARCHING]: 'META_VOID',
  [BBState.VORTEX]: 'HORIZON_BREACH',
  [BBState.ACTIVATION]: 'MANDELBULB_NEXUS',
  [BBState.ZOOM]: 'COLLAPSE',
  [BBState.SINGULARITY]: 'SINGULARITY',
  [BBState.EXPLOSION]: 'INFLATION_BANG'
};

function createStarFlareTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 58);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.18, 'rgba(180,235,255,0.85)');
    grad.addColorStop(0.5, 'rgba(120,160,255,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // 4-point JWST diffraction spikes
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 4);
    ctx.lineTo(64, 124);
    ctx.moveTo(4, 64);
    ctx.lineTo(124, 64);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

export class BigBangStage extends Stage {
  // Objects
  private voidSkybox: THREE.Mesh | null = null;
  private multiverseSphere: THREE.Mesh | null = null;
  private hyperShards: THREE.Group | null = null;
  private beacon: THREE.Mesh | null = null;
  private singularityDot: THREE.Mesh | null = null;
  private singularityFlare: THREE.Sprite | null = null;
  private whiteFlash: THREE.Mesh | null = null;
  private fireballCore: THREE.Mesh | null = null;
  private fireballUniforms = {
    time: { value: 0 },
    cooling: { value: 0 },
    opacity: { value: 0 }
  };
  private metricWaves: { mesh: THREE.Mesh; uniforms: any }[] = [];
  private particles: THREE.Points | null = null;

  // State
  private state = BBState.SEARCHING;
  private stateElapsed = 0;
  private symmetryCharge = 0;
  private autoApproachActive = false;
  private isPointerHolding = false;
  private arkNotified = false;
  private particleCount = 36000;
  private webgpuCompute: WebGPUParticleCompute | null = null;
  private computeBackend: ComputeBackendType = 'webgl2-glsl';

  public onArkEmergenceReady: (() => void) | null = null;

  // Controls
  private mouse = new THREE.Vector2();
  private keys: Record<string, boolean> = {};
  private velocity = new THREE.Vector3();
  private readonly _accel = new THREE.Vector3();
  private readonly _toCenter = new THREE.Vector3();
  private readonly _dirToSphere = new THREE.Vector3();
  private readonly _viewDir = new THREE.Vector3();
  private readonly _targetCamPos = new THREE.Vector3();
  private moveSpeed = 160.0;
  private friction = 0.94;

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    container: HTMLElement,
    sunLight: THREE.DirectionalLight
  ) {
    super(scene, camera, container, sunLight);
  }

  private uniforms = {
    time: { value: 0 },
    resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    collapseFocus: { value: 0.0 },
    vortexStrength: { value: 0.0 },
    discoveryFactor: { value: 0.0 },
    energyIntensity: { value: 0.0 },
    beaconIntensity: { value: 0.0 },
    symmetryCharge: { value: 0.0 },
    expansion: { value: 0 },
    plasmaMix: { value: 0 },
    pointTexture: { value: TextureUtils.createCircularParticleTexture() }
  };

  init() {
    this.state = BBState.SEARCHING;
    this.stateElapsed = 0;
    this.symmetryCharge = 0;
    this.autoApproachActive = false;
    this.arkNotified = false;

    // 1. Pre-Spacetime Meta-Void Skybox (zero stars before the Big Bang)
    this.voidSkybox = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(900, 32, 32),
        new THREE.ShaderMaterial({
          uniforms: this.uniforms,
          vertexShader: AbstractVoidVertexShader,
          fragmentShader: AbstractVoidFragmentShader,
          side: THREE.BackSide
        })
      )
    );
    this.scene.add(this.voidSkybox);

    // 2. The Black Horizon Sphere -> Raymarched 40-Step Mandelbulb Quantum Nexus (48x48 FrontSide outside, BackSide inside)
    this.multiverseSphere = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(40, 48, 48),
        new THREE.ShaderMaterial({
          uniforms: this.uniforms,
          vertexShader: MultiverseVertexShader,
          fragmentShader: MultiverseFragmentShader,
          transparent: true,
          depthWrite: false,
          side: THREE.FrontSide
        })
      )
    );
    this.multiverseSphere.position.set(0, 0, 0);
    this.scene.add(this.multiverseSphere);

    // 3. Floating Non-Euclidean Hyper-Lattice Shards orbiting the Black Horizon Sphere
    this.hyperShards = this.register(new THREE.Group());
    const shardColors = [0x6366f1, 0x06b6d4, 0xc084fc, 0x10b981];
    for (let i = 0; i < 18; i++) {
      const isKnot = i % 3 === 0;
      const geo = isKnot
        ? new THREE.TorusKnotGeometry(3.2 + (i % 4), 0.35, 48, 8, 2 + (i % 3), 3)
        : new THREE.IcosahedronGeometry(3.5 + (i % 5) * 1.4, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: shardColors[i % shardColors.length],
        wireframe: true,
        transparent: true,
        opacity: isKnot ? 0.28 : 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      const phi = (i / 18) * Math.PI * 2;
      const elevation = ((i % 5) - 2) * 0.45;
      const dist = 68 + (i % 6) * 28;
      mesh.position.set(
        Math.cos(phi) * Math.cos(elevation) * dist,
        Math.sin(elevation) * dist,
        Math.sin(phi) * Math.cos(elevation) * dist
      );
      mesh.userData = {
        orbitRadius: dist,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 4) * 0.03),
        basePhi: phi,
        elevation
      };
      this.hyperShards.add(mesh);
    }
    this.scene.add(this.hyperShards);

    // 4. Guidance Beacon
    const beaconGeo = new THREE.CylinderGeometry(0.45, 0.45, 4, 8);
    beaconGeo.rotateX(Math.PI * 0.5);
    beaconGeo.translate(0, 0, -2);
    this.beacon = this.register(
      new THREE.Mesh(
        beaconGeo,
        new THREE.ShaderMaterial({
          uniforms: {
            time: this.uniforms.time,
            intensity: this.uniforms.beaconIntensity
          },
          vertexShader: BeaconVertexShader,
          fragmentShader: BeaconFragmentShader,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthTest: false
        })
      )
    );
    this.camera.add(this.beacon);

    // 5. Singularity Point + 4-Ray Diffraction Star Flare
    this.singularityDot = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      )
    );
    this.singularityDot.visible = false;
    this.scene.add(this.singularityDot);

    this.singularityFlare = this.register(
      new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createStarFlareTexture(),
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.singularityFlare.scale.setScalar(6.5);
    this.singularityFlare.visible = false;
    this.scene.add(this.singularityFlare);

    // 6. Brief Non-Blocking Detonation Flash
    this.whiteFlash = this.register(
      new THREE.Mesh(
        new THREE.PlaneGeometry(4, 4),
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0,
          depthTest: false
        })
      )
    );
    this.whiteFlash.visible = false;
    this.whiteFlash.position.z = -0.5;
    this.camera.add(this.whiteFlash);

    // 7. Volumetric Inflation Plasma Fireball Core (Replaces ugly wireframe rings)
    this.fireballCore = this.register(
      new THREE.Mesh(
        new THREE.SphereGeometry(1, 40, 28),
        new THREE.ShaderMaterial({
          uniforms: this.fireballUniforms,
          vertexShader: InflationCoreVertexShader,
          fragmentShader: InflationCoreFragmentShader,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.fireballCore.visible = false;
    this.scene.add(this.fireballCore);

    // 8. Smooth Fresnel Spacetime Metric Shockwave Shells
    this.metricWaves = [];
    const waveColors = [new THREE.Color(0x93c5fd), new THREE.Color(0xc084fc)];
    for (let i = 0; i < 2; i++) {
      const waveUniforms = {
        time: this.uniforms.time,
        color: { value: waveColors[i] },
        opacity: { value: 0.0 }
      };
      const mesh = this.register(
        new THREE.Mesh(
          new THREE.SphereGeometry(1, 40, 28),
          new THREE.ShaderMaterial({
            uniforms: waveUniforms,
            vertexShader: GravitationalWaveVertexShader,
            fragmentShader: GravitationalWaveFragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        )
      );
      mesh.visible = false;
      this.scene.add(mesh);
      this.metricWaves.push({ mesh, uniforms: waveUniforms });
    }

    // 9. 36,000 Relativistic Filament Jets & Spiral Expansion Particles (Clamped gl_PointSize -> Zero GPU Spike!)
    const geometry = new THREE.BufferGeometry();
    const posArr = new Float32Array(this.particleCount * 3);
    const sizeArr = new Float32Array(this.particleCount);
    const velArr = new Float32Array(this.particleCount * 3);
    const colorSeedArr = new Float32Array(this.particleCount);

    // Build 8 relativistic bipolar/multipolar filament directions + spiral swirl components
    const jetDirs: THREE.Vector3[] = [];
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2;
      const elev = j % 2 === 0 ? 0.35 : -0.35;
      jetDirs.push(new THREE.Vector3(Math.cos(a), elev, Math.sin(a)).normalize());
    }

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      if (i % 10 < 7) {
        // Relativistic filament jet stream particle
        const jet = jetDirs[i % jetDirs.length];
        const spread = 0.28 + Math.random() * 0.45;
        const speed = 5.5 + Math.pow(Math.random(), 0.7) * 26.0;
        const dir = new THREE.Vector3(
          jet.x + (Math.random() - 0.5) * spread,
          jet.y + (Math.random() - 0.5) * spread,
          jet.z + (Math.random() - 0.5) * spread
        ).normalize();
        velArr[i3] = dir.x * speed;
        velArr[i3 + 1] = dir.y * speed;
        velArr[i3 + 2] = dir.z * speed;
      } else {
        // Isotropic spherical acoustic expansion wave
        const phiP = Math.random() * Math.PI * 2;
        const thetaP = Math.acos(2 * Math.random() - 1);
        const speed = 4.0 + Math.random() * 19.0;
        velArr[i3] = Math.sin(thetaP) * Math.cos(phiP) * speed;
        velArr[i3 + 1] = Math.sin(thetaP) * Math.sin(phiP) * speed;
        velArr[i3 + 2] = Math.cos(thetaP) * speed;
      }
      sizeArr[i] = 0.9 + Math.random() * 2.2;
      colorSeedArr[i] = Math.random();
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizeArr, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velArr, 3));
    geometry.setAttribute('colorSeed', new THREE.BufferAttribute(colorSeedArr, 1));

    if (WebGPUParticleCompute.isSupported()) {
      const compute = new WebGPUParticleCompute();
      this.webgpuCompute = compute;
      compute.init('bigbang_jets', posArr, velArr).then((ok) => {
        if (ok && this.webgpuCompute === compute) {
          this.computeBackend = 'webgpu-compute';
        }
      });
    }

    this.particles = this.register(
      new THREE.Points(
        geometry,
        new THREE.ShaderMaterial({
          uniforms: this.uniforms,
          vertexShader: `
            attribute float size;
            attribute vec3 velocity;
            attribute float colorSeed;
            varying vec3 vColor;
            varying float vAlpha;
            uniform float expansion;
            uniform float time;

            void main() {
              // Logarithmic deceleration + tangential curl swirl around expansion axis
              vec3 pos = velocity * pow(max(expansion, 0.001), 0.85) * 0.32;
              float swirlAngle = expansion * (0.012 + colorSeed * 0.01);
              float cs = cos(swirlAngle);
              float sn = sin(swirlAngle);
              pos.xz = vec2(pos.x * cs - pos.z * sn, pos.x * sn + pos.z * cs);

              // Blackbody cooling timeline: Planck White-Cyan -> Electroweak Violet -> QGP Amber
              vec3 cPlanck = vec3(0.86, 0.96, 1.0);
              vec3 cViolet = vec3(0.62, 0.28, 1.0);
              vec3 cAmber = vec3(1.0, 0.42, 0.14);
              vec3 cPlasmaCyan = vec3(0.14, 0.82, 0.98);

              float coolStage = clamp(expansion / 32.0, 0.0, 1.0);
              vec3 midHue = mix(cViolet, cPlasmaCyan, colorSeed);
              vec3 hotCol = mix(cPlanck, midHue, smoothstep(0.0, 0.45, coolStage));
              vColor = mix(hotCol, mix(cAmber, midHue, colorSeed * 0.65), smoothstep(0.42, 1.0, coolStage));

              vAlpha = clamp(0.88 / (1.0 + expansion * 0.018), 0.24, 0.88);
              vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
              // Strict upper & lower gl_PointSize clamps prevent GPU fill-rate overload at t = 0
              gl_PointSize = clamp(size * (160.0 / max(-mvPosition.z, 6.0)), 1.5, 8.5);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;
            uniform sampler2D pointTexture;
            void main() {
              vec4 tex = texture2D(pointTexture, gl_PointCoord);
              if (tex.a * vAlpha < 0.01) discard;
              gl_FragColor = vec4(vColor, tex.a * vAlpha * 0.65);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.particles.visible = false;
    this.scene.add(this.particles);

    this.camera.position.set(0, 0, 260);
    this.camera.lookAt(0, 0, 0);

    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    this.container?.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private onMouseMove = (e: MouseEvent) => {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button === 0) this.isPointerHolding = true;
  };

  private onPointerUp = () => {
    this.isPointerHolding = false;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onResize = () => {
    this.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
  };

  private changeState(newState: BBState) {
    this.state = newState;
    this.stateElapsed = 0;

    if (this.beacon) this.beacon.visible = newState === BBState.SEARCHING;

    // Disable Mandelbulb sphere completely on Singularity & Explosion to eliminate GPU raymarching cost!
    if (this.multiverseSphere) {
      const mat = this.multiverseSphere.material as THREE.ShaderMaterial;
      if (newState === BBState.SEARCHING) {
        this.multiverseSphere.visible = true;
        mat.side = THREE.FrontSide;
      } else if (
        newState === BBState.VORTEX ||
        newState === BBState.ACTIVATION ||
        newState === BBState.ZOOM
      ) {
        this.multiverseSphere.visible = true;
        mat.side = THREE.BackSide;
      } else {
        this.multiverseSphere.visible = false;
      }
    }

    if (this.voidSkybox) {
      this.voidSkybox.visible = newState !== BBState.EXPLOSION;
    }

    const showSingularity = newState === BBState.SINGULARITY;
    if (this.singularityDot) this.singularityDot.visible = showSingularity;
    if (this.singularityFlare) this.singularityFlare.visible = showSingularity;

    if (this.particles) {
      this.particles.visible = newState === BBState.EXPLOSION;
    }
    if (this.fireballCore) {
      this.fireballCore.visible = newState === BBState.EXPLOSION;
    }
    this.metricWaves.forEach((w) => {
      w.mesh.visible = newState === BBState.EXPLOSION;
    });
    if (this.hyperShards) {
      this.hyperShards.visible = newState === BBState.SEARCHING || newState === BBState.VORTEX;
    }
  }

  public approachBlackSphere() {
    if (this.state === BBState.SEARCHING) {
      this.autoApproachActive = false;
      this.camera.position.set(0, 0, 39.5);
      this.camera.lookAt(0, 0, 0);
      this.velocity.set(0, 0, 0);
      this.uniforms.discoveryFactor.value = 1.0;
      this.changeState(BBState.VORTEX);
    }
  }

  public triggerSymmetryPulse(amount = 0.35) {
    if (this.state === BBState.SEARCHING) {
      this.autoApproachActive = true;
      return;
    }
    if (this.state === BBState.VORTEX || this.state === BBState.ACTIVATION) {
      this.symmetryCharge = Math.min(1.0, this.symmetryCharge + amount);
      this.uniforms.symmetryCharge.value = this.symmetryCharge;
      this.uniforms.energyIntensity.value = Math.min(1.15, 0.3 + this.symmetryCharge * 0.85);
      if (this.symmetryCharge >= 1.0) {
        this.changeState(BBState.ZOOM);
      }
      return;
    }
    if (this.state === BBState.SINGULARITY) {
      this.changeState(BBState.EXPLOSION);
    }
  }

  public getBBStateName(): string {
    return BB_STATE_NAMES[this.state] || 'META_VOID';
  }

  public getSymmetryCharge(): number {
    return this.symmetryCharge;
  }

  public getCooldownProgress(): number {
    if (this.state !== BBState.EXPLOSION) return 0;
    return Math.min(1.0, this.stateElapsed / 4.2);
  }

  public getStatusSnapshot() {
    return {
      stateName: this.getBBStateName(),
      symmetryCharge: this.symmetryCharge,
      cooldownProgress: this.getCooldownProgress(),
      arkReady: this.state === BBState.EXPLOSION && this.stateElapsed >= 4.2,
      distToHorizon: Math.round(this.camera.position.length())
    };
  }

  public getMetrics() {
    switch (this.state) {
      case BBState.SEARCHING:
        return {
          phase: 'Pre-Spacetime Meta-Void',
          temp: 'Undefined',
          atmo: 'Non-Euclidean Foam',
          o2: '0%',
          status: 'Approach Black Horizon'
        };
      case BBState.VORTEX:
        return {
          phase: 'Event-Zero Horizon Breach',
          temp: 'Planck Threshold',
          atmo: 'Calabi-Yau Manifold',
          o2: '0%',
          status: 'Entering Mandelbulb Nexus'
        };
      case BBState.ACTIVATION:
        return {
          phase: 'Mandelbulb Quantum Nexus',
          temp: '10^32 K (Planck)',
          atmo: 'Zero-Point Potential',
          o2: '0%',
          status: `Symmetry Charge ${Math.round(this.symmetryCharge * 100)}%`
        };
      case BBState.ZOOM:
      case BBState.SINGULARITY:
        return {
          phase: 'Singularity Collapse',
          temp: 'Infinite',
          atmo: 'Unified Force Field',
          o2: '0%',
          status: 'Detonation Imminent'
        };
      case BBState.EXPLOSION:
        return {
          phase: 'Inflationary Epoch',
          temp: this.stateElapsed > 3.5 ? '10^12 K (Cooling)' : '10^27 K',
          atmo: 'Relativistic Plasma Jets',
          o2: '0%',
          status: this.stateElapsed >= 4.2 ? 'Ark Phase-Lock Ready' : 'Exponential Expansion'
        };
      default:
        return { phase: 'Meta-Void', temp: 'Undefined', atmo: 'None', o2: '0%', status: 'Active' };
    }
  }

  update(time: number, delta: number, _renderer: THREE.WebGLRenderer) {
    const dt = delta > 0 ? Math.min(delta, 0.1) : 0;
    this.uniforms.time.value = time * 0.001;
    this.fireballUniforms.time.value = time * 0.001;
    this.stateElapsed += dt;

    if (this.hyperShards && this.hyperShards.visible) {
      const t = this.uniforms.time.value;
      this.hyperShards.children.forEach((child, idx) => {
        const { orbitRadius, orbitSpeed, basePhi, elevation } = child.userData;
        const angle = basePhi + t * orbitSpeed;
        child.position.set(
          Math.cos(angle) * Math.cos(elevation) * orbitRadius,
          Math.sin(elevation + Math.sin(t * 0.3 + idx) * 0.15) * orbitRadius,
          Math.sin(angle) * Math.cos(elevation) * orbitRadius
        );
        child.rotation.x += dt * (0.25 + (idx % 3) * 0.1);
        child.rotation.y += dt * (0.35 - (idx % 2) * 0.2);
      });
    }

    switch (this.state) {
      case BBState.SEARCHING:
        this.updateSearching(dt);
        break;
      case BBState.VORTEX:
        this.updateVortex(dt);
        break;
      case BBState.ACTIVATION:
        this.updateActivation(dt);
        break;
      case BBState.ZOOM:
        this.updateZoom();
        break;
      case BBState.SINGULARITY:
        this.updateSingularity(time);
        break;
      case BBState.EXPLOSION:
        this.updateExplosion();
        break;
    }
  }

  private updateSearching(dt: number) {
    const targetPitch = this.mouse.y * 0.45;
    const targetYaw = -this.mouse.x * 0.45;
    this.camera.rotation.x += (targetPitch - this.camera.rotation.x) * 0.1;
    this.camera.rotation.y += (targetYaw - this.camera.rotation.y) * 0.1;

    const accel = this._accel.set(0, 0, 0);
    if (this.keys['KeyW'] || this.keys['ArrowUp']) accel.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) accel.z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) accel.x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) accel.x += 1;

    if (accel.length() > 0 && dt > 0) {
      accel.normalize().multiplyScalar(this.moveSpeed * dt);
      accel.applyQuaternion(this.camera.quaternion);
      this.velocity.add(accel);
    }

    if (this.autoApproachActive && dt > 0) {
      this._toCenter.set(0, 0, 0).sub(this.camera.position).normalize();
      this.velocity.add(this._toCenter.multiplyScalar(220.0 * dt));
      this.camera.lookAt(0, 0, 0);
    }

    this.velocity.multiplyScalar(this.friction);
    this.camera.position.add(this.velocity);

    const dist = this.camera.position.length();
    this._dirToSphere.set(0, 0, 0).sub(this.camera.position).normalize();
    this._viewDir.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const alignment = Math.max(0, this._viewDir.dot(this._dirToSphere));
    this.uniforms.beaconIntensity.value = alignment * (1.0 - Math.min(1.0, dist / 450));
    this.uniforms.discoveryFactor.value = Math.max(0, 1.0 - Math.min(1.0, (dist - 40) / 210));

    if (dist < 41.0) {
      this.autoApproachActive = false;
      this.velocity.set(0, 0, 0);
      this.changeState(BBState.VORTEX);
    }
  }

  private updateVortex(dt: number) {
    const progress = Math.min(1.0, this.stateElapsed / 1.8);
    this.uniforms.vortexStrength.value = progress;
    this.uniforms.collapseFocus.value = progress * 0.25;
    this.uniforms.discoveryFactor.value = 1.0;

    if (this.isPointerHolding || this.keys['Space']) {
      this.symmetryCharge = Math.min(0.6, this.symmetryCharge + dt * 0.25);
      this.uniforms.symmetryCharge.value = this.symmetryCharge;
    }

    this._targetCamPos.set(0, 0, 26);
    this.camera.position.lerp(this._targetCamPos, 0.08);
    this.camera.lookAt(0, 0, 0);

    if (this.symmetryCharge >= 1.0) {
      this.changeState(BBState.ZOOM);
    } else if (progress >= 1.0) {
      this.changeState(BBState.ACTIVATION);
    }
  }

  private updateActivation(dt: number) {
    const t = this.uniforms.time.value;
    const userHolding = this.isPointerHolding || Boolean(this.keys['Space']);
    const chargeRate = userHolding ? 0.55 : 0.08;
    this.symmetryCharge = Math.min(1.0, this.symmetryCharge + dt * chargeRate);

    this.uniforms.symmetryCharge.value = this.symmetryCharge;
    this.uniforms.energyIntensity.value = Math.min(
      1.15,
      0.25 + this.symmetryCharge * 0.8 + (userHolding ? 0.15 : 0)
    );
    this.uniforms.discoveryFactor.value = 1.0;
    this.uniforms.collapseFocus.value = 0.25 + this.symmetryCharge * 0.3;

    const orbitX = Math.sin(t * 0.45) * 2.2 + this.mouse.x * 1.6;
    const orbitY = Math.cos(t * 0.38) * 1.6 + this.mouse.y * 1.6;
    const orbitZ = 18.0 - this.symmetryCharge * 10.0;
    this._targetCamPos.set(orbitX, orbitY, orbitZ);
    this.camera.position.lerp(this._targetCamPos, 0.06);
    this.camera.lookAt(0, 0, 0);

    if (this.symmetryCharge >= 1.0) {
      this.changeState(BBState.ZOOM);
    }
  }

  private updateZoom() {
    const progress = Math.min(1.0, this.stateElapsed / 1.1);
    this._targetCamPos.set(0, 0, 12.0);
    this.camera.position.lerp(this._targetCamPos, 0.08);
    this.camera.lookAt(0, 0, 0);
    this.uniforms.collapseFocus.value = 0.55 + progress * 0.45;
    if (progress >= 1.0) {
      this.changeState(BBState.SINGULARITY);
    }
  }

  private updateSingularity(time: number) {
    // Frame the imploding singularity flare cleanly at origin while pulling camera out for detonation view
    this._targetCamPos.set(0, 2, 26);
    this.camera.position.lerp(this._targetCamPos, 0.1);
    this.camera.lookAt(0, 0, 0);

    const pulse = 1.0 + Math.sin(time * 0.03) * 0.35;
    if (this.singularityDot) {
      this.singularityDot.position.set(0, 0, 0);
      this.singularityDot.scale.setScalar(pulse);
    }
    if (this.singularityFlare) {
      this.singularityFlare.position.set(0, 0, 0);
      this.singularityFlare.scale.setScalar(5.5 + pulse * 3.5);
    }

    if (this.stateElapsed > 0.85) {
      this.changeState(BBState.EXPLOSION);
    }
  }

  private updateExplosion() {
    const elapsed = this.stateElapsed;

    // 1. Short crisp flash (< 0.28s, zero full-screen opacity wash)
    if (elapsed < 0.08) {
      if (this.whiteFlash) {
        this.whiteFlash.visible = true;
        (this.whiteFlash.material as THREE.MeshBasicMaterial).opacity = (elapsed / 0.08) * 0.78;
      }
    } else if (elapsed < 0.3) {
      if (this.whiteFlash) {
        (this.whiteFlash.material as THREE.MeshBasicMaterial).opacity =
          0.78 * (1.0 - (elapsed - 0.08) / 0.22);
      }
    } else if (this.whiteFlash) {
      this.whiteFlash.visible = false;
    }

    // 2. Exponential expansion parameter driving the 36k GPU spiral filament jets
    const expansion = elapsed * 24.0;
    this.uniforms.expansion.value = expansion;

    // 3. Expanding volumetric FBM fireball core
    if (this.fireballCore) {
      const fbScale = 1.0 + Math.pow(elapsed, 0.72) * 18.0;
      this.fireballCore.scale.setScalar(fbScale);
      this.fireballUniforms.cooling.value = Math.min(1.0, elapsed / 4.0);
      this.fireballUniforms.opacity.value = Math.max(0.0, 0.9 * Math.exp(-elapsed * 0.32));
    }

    // 4. Expanding smooth Fresnel gravitational metric wave domes
    this.metricWaves.forEach((wave, idx) => {
      const wElapsed = Math.max(0, elapsed - idx * 0.28);
      const scale = 1.2 + Math.pow(wElapsed, 0.8) * 32.0;
      wave.mesh.scale.setScalar(scale);
      wave.uniforms.opacity.value = Math.max(0.0, 0.72 * Math.exp(-wElapsed * 0.45));
    });

    // Smoothly pull back to frame the newborn expanding universe jets
    this._targetCamPos.set(0, 6, 56);
    this.camera.position.lerp(this._targetCamPos, 0.035);
    this.camera.lookAt(0, 0, 0);

    if (elapsed >= 4.2 && !this.arkNotified) {
      this.arkNotified = true;
      if (this.onArkEmergenceReady) {
        this.onArkEmergenceReady();
      }
    }
  }

  destroy() {
    this.webgpuCompute?.dispose();
    this.webgpuCompute = null;
    this.computeBackend = 'webgl2-glsl';
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    this.container?.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    MemoryUtils.disposeTexture(this.uniforms.pointTexture.value);
    if (this.whiteFlash) this.camera.remove(this.whiteFlash);
    if (this.beacon) this.camera.remove(this.beacon);
    this.metricWaves = [];
    this.hyperShards = null;
    this.fireballCore = null;
    this.singularityFlare = null;
    super.destroy();
  }
}
