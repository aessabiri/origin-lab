import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Stage } from './Stage';
import { BigBangStage } from './stages/BigBangStage';
import { PlasmaStage } from './stages/PlasmaStage';
import { StellarDawnStage } from './stages/StellarDawnStage';
import { GalaxyStage } from './stages/GalaxyStage';
import { SolarSystemStage } from './stages/SolarSystemStage';
import { EarthStage } from './stages/EarthStage';
import { AudioManager } from './AudioManager';
import { WarpVertexShader, WarpFragmentShader } from './shaders/WarpShaders';
import { CockpitRig } from './CockpitSceneBuilder.js';
import { FlightController, FlightTelemetry } from './FlightController';

export enum Epoch {
  BIG_BANG,
  PLASMA,
  STELLAR_DAWN,
  GALAXY_FORMATION,
  SOLAR_SYSTEM,
  EARTH
}

export class SimulationManager {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private warpPass!: ShaderPass;
  private sunLight!: THREE.DirectionalLight;
  private globalSunPosition = new THREE.Vector3(1200, 600, -1800);
  private currentStage: Stage | null = null;
  private epoch: Epoch = Epoch.BIG_BANG;
  private container!: HTMLElement;
  private audio = new AudioManager();
  private audioListener: THREE.AudioListener | null = null;
  private onUpdateCallback: ((time: number) => void) | null = null;
  private onArkReadyCallback: (() => void) | null = null;
  private cockpitRig!: any;
  private flightController!: FlightController;
  private manualCockpitEnabled: boolean = true;

  // Time Controls
  private timeScale: number = 1.0;
  private isPaused: boolean = false;
  private simTime: number = 0;
  private lastTime: number = 0;
  private frameTimesMs: number[] = [];
  private avgFrameMs: number = 16.6;
  private animationFrameId: number | null = null;
  private isDisposed: boolean = false;
  private resizeListener: (() => void) | null = null;
  private transitionToken: number = 0;

  constructor(container: HTMLElement, initialEpoch: Epoch = Epoch.BIG_BANG) {
    try {
      this.container = container;
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x000000);

      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;

      this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 5000);
      this.camera.position.set(0, 5, 10);

      this.sunLight = new THREE.DirectionalLight(0xffffff, 2.0);
      this.sunLight.position.copy(this.globalSunPosition);
      this.scene.add(this.sunLight);
      this.scene.add(new THREE.AmbientLight(0xffffff, 0.1));

      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance'
      });

      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.container.appendChild(this.renderer.domElement);

      const renderScene = new RenderPass(this.scene, this.camera);
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.8,
        0.4,
        0.85
      );

      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(renderScene);
      this.composer.addPass(this.bloomPass);

      this.warpPass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          time: { value: 0 },
          intensity: { value: 0 }
        },
        vertexShader: WarpVertexShader,
        fragmentShader: WarpFragmentShader
      });
      this.composer.addPass(this.warpPass);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;

      // Dedicated depth-cleared 3D Starship Cockpit rig (Cosmos Bridge only)
      this.cockpitRig = new CockpitRig(width / height);
      this.flightController = new FlightController(this.scene);

      this.resizeListener = () => this.onWindowResize();
      window.addEventListener('resize', this.resizeListener);

      this.renderer.toneMapping = THREE.ReinhardToneMapping;
      this.epoch = initialEpoch;
      this.setEpoch(initialEpoch);
      if (typeof window !== 'undefined') {
        (window as any).__ORIGIN_SIM_MANAGER__ = this;
      }
    } catch (e) {
      console.error(e);
    }
  }

  public initAudio() {
    if (!this.audioListener && this.camera) {
      this.audioListener = new THREE.AudioListener();
      this.camera.add(this.audioListener);
      this.audio.setListener(this.audioListener);
    }
    this.audio.init();
  }

  public setEpoch(epoch: Epoch) {
    const token = ++this.transitionToken;
    const prevEpoch = this.epoch;
    const hadStage = Boolean(this.currentStage);

    if (hadStage && prevEpoch === Epoch.SOLAR_SYSTEM && epoch === Epoch.EARTH) {
      this.epoch = epoch;
      this.performSeamlessZoom(epoch, token);
      return;
    }

    // Perform stage & cockpit switch synchronously so UI/tests always reflect the target epoch immediately
    this.performStageSwitch(epoch, prevEpoch);

    if (hadStage && prevEpoch !== epoch) {
      if (this.cockpitRig && this.cockpitRig.isVisible()) {
        this.cockpitRig.triggerWarpKickback();
      }
      if (this.warpPass?.uniforms?.intensity) {
        this.warpPass.uniforms.intensity.value = 0.65;
        const startTime = performance.now();
        const fadeOut = () => {
          if (this.isDisposed || token !== this.transitionToken) return;
          const elapsed = (performance.now() - startTime) * 0.001;
          if (elapsed < 0.35) {
            if (this.warpPass?.uniforms?.intensity) {
              this.warpPass.uniforms.intensity.value = 0.65 * (1.0 - elapsed / 0.35);
            }
            requestAnimationFrame(fadeOut);
          } else if (this.warpPass?.uniforms?.intensity) {
            this.warpPass.uniforms.intensity.value = 0;
          }
        };
        requestAnimationFrame(fadeOut);
      }
    }
  }

  private performSeamlessZoom(epoch: Epoch, token: number) {
    if (!this.warpPass || !this.warpPass.uniforms || !this.warpPass.uniforms.intensity) {
      this.performStageSwitch(epoch, Epoch.SOLAR_SYSTEM);
      return;
    }

    const startTime = performance.now();
    const duration = 2000;
    const startPos = this.camera.position.clone();
    let stageSwitched = false;

    const animateZoom = () => {
      if (this.isDisposed || token !== this.transitionToken) return;
      const now = performance.now();
      const progress = Math.min(1.0, (now - startTime) / duration);
      const eased = progress * (2 - progress);

      if (this.warpPass?.uniforms?.intensity) {
        this.warpPass.uniforms.intensity.value = progress * 0.5;
      }

      if (progress < 0.5) {
        const targetPos = this.currentStage?.getFocusTarget?.() || new THREE.Vector3(35, 0, 0);
        this.camera.position.lerpVectors(
          startPos,
          targetPos.clone().add(new THREE.Vector3(0, 0, 5)),
          eased
        );
      } else if (progress >= 0.5 && !stageSwitched) {
        stageSwitched = true;
        this.performStageSwitch(epoch, Epoch.SOLAR_SYSTEM);
        this.camera.position.set(0, 0, 20);
        this.camera.fov = 100;
      } else {
        this.camera.position.lerp(new THREE.Vector3(0, 0, 8), (progress - 0.5) * 2);
        this.camera.fov = THREE.MathUtils.lerp(100, 75, (progress - 0.5) * 2);
      }

      this.camera.updateProjectionMatrix();
      if (progress < 1.0) requestAnimationFrame(animateZoom);
      else if (this.warpPass?.uniforms?.intensity) this.warpPass.uniforms.intensity.value = 0;
    };
    animateZoom();
  }

  private performStageSwitch(epoch: Epoch, prevEpoch: Epoch = this.epoch) {
    if (this.currentStage) {
      this.currentStage.destroy();
    }

    this.epoch = epoch;
    if (this.controls) {
      if (typeof this.controls.reset === 'function') this.controls.reset();
      if (this.controls.target) this.controls.target.set(0, 0, 0);
    }

    // SUN VISIBILITY LOGIC: Only show in last 2 eras
    const isSunEra = epoch === Epoch.SOLAR_SYSTEM || epoch === Epoch.EARTH;
    this.sunLight.visible = isSunEra;
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.AmbientLight) {
        obj.visible = isSunEra;
      }
    });

    switch (epoch) {
      case Epoch.BIG_BANG:
        if (this.controls) {
          this.controls.minDistance = 2;
          this.controls.maxDistance = 30;
        }
        this.currentStage = new BigBangStage(this.scene, this.camera, this.container, this.sunLight);
        break;
      case Epoch.PLASMA:
        if (this.controls) {
          this.controls.minDistance = 0.1;
          this.controls.maxDistance = 45;
        }
        this.currentStage = new PlasmaStage(this.scene, this.camera, this.container, this.sunLight);
        break;
      case Epoch.STELLAR_DAWN:
        if (this.controls) {
          this.controls.minDistance = 4;
          this.controls.maxDistance = 420;
        }
        this.currentStage = new StellarDawnStage(this.scene, this.camera, this.container, this.sunLight);
        break;
      case Epoch.GALAXY_FORMATION:
        if (this.controls) {
          this.controls.minDistance = 10;
          this.controls.maxDistance = 420;
        }
        this.currentStage = new GalaxyStage(this.scene, this.camera, this.container, this.sunLight);
        break;
      case Epoch.SOLAR_SYSTEM:
        if (this.controls) {
          this.controls.minDistance = 10;
          this.controls.maxDistance = 600;
        }
        this.currentStage = new SolarSystemStage(this.scene, this.camera, this.container, this.sunLight);
        break;
      case Epoch.EARTH:
        if (this.controls) {
          this.controls.minDistance = 3;
          this.controls.maxDistance = 500;
        }
        this.currentStage = new EarthStage(this.scene, this.camera, this.container, this.sunLight);
        break;
    }

    if (this.currentStage) {
      this.currentStage.init();
      if (this.currentStage instanceof BigBangStage) {
        this.currentStage.onArkEmergenceReady = () => {
          if (this.onArkReadyCallback) this.onArkReadyCallback();
        };
      }
      if (this.controls) {
        this.controls.enabled = epoch !== Epoch.BIG_BANG;
        if (this.controls.enabled) this.controls.update();
      }
      this.audio.playNarrative(Epoch[this.epoch]);
    }

    if (this.cockpitRig) {
      const shouldShow = epoch !== Epoch.BIG_BANG && this.manualCockpitEnabled;
      const animateDeploy = prevEpoch === Epoch.BIG_BANG && epoch !== Epoch.BIG_BANG;
      this.cockpitRig.setVisible(shouldShow, animateDeploy);
    }
  }

  public getEpochData() {
    switch (this.epoch) {
      case Epoch.BIG_BANG:
        return {
          title: 'The Big Bang',
          time: '0 - 10^-32 seconds',
          temp: '10^27 K',
          density: 'Planck Singularity',
          info: 'Enter the Black Horizon Sphere to ignite the Mandelbulb Quantum Nexus, then trigger symmetry breaking.'
        };
      case Epoch.PLASMA:
        return {
          title: 'Quark-Gluon Plasma',
          time: '1 microsecond - 380 ka',
          temp: '10^12 K',
          density: '10^18 kg/m³',
          info: 'Inside USV Demiurge Ark: observe color-charged quarks, gluon flux tubes & baryon acoustic waves.'
        };
      case Epoch.STELLAR_DAWN:
        return {
          title: 'Stellar Dawn',
          time: '100 Million Years',
          temp: '20 K',
          density: 'Cosmic Web Filaments',
          info: 'Massive Population III hypergiants ignite along dark-matter filaments, launching bipolar jets and Strömgren UV shells.'
        };
      case Epoch.GALAXY_FORMATION:
        return {
          title: 'Galaxy Formation',
          time: '1 - 3 Billion Years',
          temp: '2.7 K (CMB)',
          density: 'Grand-Design Spiral',
          info: 'Supermassive black hole accretion jets & H-II stellar nurseries enrich 4 spiral arms—Sol-Sector Spur charted.'
        };
      case Epoch.SOLAR_SYSTEM:
        return {
          title: 'Solar System',
          time: '9 Billion Years',
          temp: 'Varies',
          density: 'Protoplanetary Disc',
          info: 'Scan eight orbiting worlds with the Bridge Spectrometer and lock onto habitable targets.'
        };
      case Epoch.EARTH:
        return {
          title: 'Evolution of Earth',
          time: '13.8 Billion Years',
          temp: '288 K (Avg)',
          density: '5,514 kg/m³',
          info: 'Steer planetary eras from Hadean lava to Phanerozoic oceans and deploy your engineered LUCA biosphere wave.'
        };
      default:
        return null;
    }
  }

  public setHighPerformanceMode(enabled: boolean) {
    this.renderer.setPixelRatio(enabled ? 1 : Math.min(window.devicePixelRatio, 2));
  }

  private onWindowResize() {
    if (this.isDisposed || !this.renderer || !this.camera) return;
    const width = this.container ? this.container.clientWidth || window.innerWidth : window.innerWidth;
    const height = this.container ? this.container.clientHeight || window.innerHeight : window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
    if (this.cockpitRig) {
      this.cockpitRig.onResize(width, height);
    }
  }

  private clientToNdc(clientX: number, clientY: number): { x: number; y: number } | null {
    const dom = this.renderer?.domElement;
    if (!dom) return null;
    const rect = dom.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  public handleCockpitPointerMove(clientX: number, clientY: number) {
    if (!this.cockpitRig || !this.cockpitRig.isVisible()) return null;
    const ndc = this.clientToNdc(clientX, clientY);
    if (!ndc) return null;
    return this.cockpitRig.raycast(ndc.x, ndc.y);
  }

  public handleCockpitPointerDown(
    clientX: number,
    clientY: number,
    onTrigger?: (btnData: any) => void
  ): any | null {
    if (!this.cockpitRig || !this.cockpitRig.isVisible()) return null;
    const ndc = this.clientToNdc(clientX, clientY);
    if (!ndc) return null;
    const hit = this.cockpitRig.raycast(ndc.x, ndc.y);
    if (!hit) return null;

    // Prevent OrbitControls from dragging camera during a 3D button click
    if (this.controls && this.epoch !== Epoch.BIG_BANG) {
      const wasEnabled = this.controls.enabled;
      this.controls.enabled = false;
      setTimeout(() => {
        if (!this.isDisposed && this.controls) {
          this.controls.enabled = wasEnabled && this.epoch !== Epoch.BIG_BANG;
        }
      }, 80);
    }

    this.cockpitRig.triggerButtonPress(hit.id, () => {
      if (onTrigger) onTrigger(hit);
    }, hit);
    return hit;
  }

  public getCockpitRig(): CockpitRig {
    return this.cockpitRig;
  }

  public setCockpitVisible(enabled: boolean) {
    this.manualCockpitEnabled = Boolean(enabled);
    if (this.cockpitRig) {
      const shouldShow =
        this.epoch === Epoch.BIG_BANG ? false : this.manualCockpitEnabled;
      this.cockpitRig.setVisible(shouldShow, false);
    }
  }

  public isCockpitVisible(): boolean {
    return Boolean(this.cockpitRig && this.cockpitRig.isVisible());
  }

  public updateCockpitTelemetry(snapshot: any) {
    if (this.cockpitRig) {
      this.cockpitRig.updateTelemetry(snapshot);
    }
  }

  public setFlightMode(enabled: boolean) {
    if (!this.flightController) return;
    const allow = Boolean(enabled) && this.epoch !== Epoch.BIG_BANG;
    this.flightController.setEnabled(allow, this.camera);
    if (this.controls) {
      this.controls.enabled = !allow;
    }
  }

  public isFlightMode(): boolean {
    return Boolean(this.flightController && this.flightController.isEnabled());
  }

  public setWaypointTarget(
    sectorId: string | null,
    direction: [number, number, number] = [0, 0, -1],
    label = '',
    onArrive?: (sectorId: string) => void
  ) {
    if (this.flightController) {
      this.flightController.setWaypoint(sectorId, direction, label, onArrive);
    }
  }

  public setFlightThrustInput(val: number) {
    if (this.flightController) {
      this.flightController.setThrustInput(val);
    }
  }

  public setFlightBoostInput(active: boolean) {
    if (this.flightController) {
      this.flightController.setBoostInput(active);
    }
  }

  public steerShipBy(dYaw: number, dPitch: number) {
    if (this.flightController) {
      this.flightController.steerBy(dYaw, dPitch);
    }
  }

  public triggerAutopilotJump(onArrive?: (sectorId: string) => void) {
    if (!this.flightController || this.epoch === Epoch.BIG_BANG) return false;
    if (this.controls) {
      this.controls.enabled = false;
    }
    return this.flightController.triggerAutopilotJump(onArrive);
  }

  public getFlightTelemetry(): FlightTelemetry | null {
    return this.flightController ? this.flightController.getTelemetry() : null;
  }

  public onArkReady(cb: () => void) {
    this.onArkReadyCallback = cb;
  }

  public approachBlackSphere() {
    if (this.currentStage instanceof BigBangStage) {
      this.currentStage.approachBlackSphere();
    }
  }

  public triggerSymmetryPulse(amount = 0.35) {
    if (this.currentStage instanceof BigBangStage) {
      this.currentStage.triggerSymmetryPulse(amount);
    }
  }

  public getBigBangStatus() {
    if (this.currentStage instanceof BigBangStage) {
      return this.currentStage.getStatusSnapshot();
    }
    return null;
  }

  public getCurrentStage(): Stage | null {
    return this.currentStage;
  }

  public getProjectedPosition(worldVector: THREE.Vector3): { x: number; y: number } {
    const vector = worldVector.clone();
    vector.project(this.camera);
    const width = this.container ? this.container.clientWidth || window.innerWidth : window.innerWidth;
    const height = this.container ? this.container.clientHeight || window.innerHeight : window.innerHeight;
    return { x: (vector.x * 0.5 + 0.5) * width, y: (-(vector.y * 0.5) + 0.5) * height };
  }

  public onUpdate(cb: (time: number) => void) {
    this.onUpdateCallback = cb;
  }

  public animate = (time: number) => {
    if (this.isDisposed) return;
    if (this.lastTime === 0) this.lastTime = time;
    const realDeltaMs = Math.max(0, time - this.lastTime);
    const realDelta = realDeltaMs * 0.001;
    this.lastTime = time;
    if (realDeltaMs > 0 && realDeltaMs < 2000) {
      this.frameTimesMs.push(realDeltaMs);
      if (this.frameTimesMs.length > 30) this.frameTimesMs.shift();
      this.avgFrameMs = Number(
        (this.frameTimesMs.reduce((a, b) => a + b, 0) / this.frameTimesMs.length).toFixed(2)
      );
    }
    const simDelta = this.isPaused ? 0 : realDelta * this.timeScale;
    this.simTime += simDelta;

    if (this.currentStage) {
      this.currentStage.update(this.simTime * 1000, simDelta, this.renderer);
      const target = this.currentStage.getFocusTarget();
      if (target && this.controls && (!this.flightController || !this.flightController.isEnabled())) {
        this.controls.target.lerp(target, 0.1);
      }
    }
    const flightActive = Boolean(
      this.flightController && this.flightController.isEnabled() && this.epoch !== Epoch.BIG_BANG
    );
    if (flightActive) {
      if (this.controls && this.controls.enabled) this.controls.enabled = false;
      this.flightController.update(realDelta, this.camera, this.warpPass);
    } else {
      if (this.flightController) {
        this.flightController.update(realDelta, this.camera, this.warpPass);
      }
      if (this.controls && this.controls.enabled) this.controls.update();
    }
    if (this.warpPass) this.warpPass.uniforms.time.value = time * 0.001;
    if (this.composer) this.composer.render();

    // Render 3D Cockpit pass over the exterior cosmos without depth-clipping or bloom blur
    if (this.cockpitRig) {
      this.cockpitRig.update(this.simTime, realDelta, this.camera);
      if (this.cockpitRig.isVisible()) {
        const prevAutoClear = this.renderer.autoClear;
        this.renderer.autoClear = false;
        this.renderer.clearDepth();
        this.cockpitRig.render(this.renderer);
        this.renderer.autoClear = prevAutoClear;
      }
    }

    if (this.audio) this.audio.setIntensity(this.epoch / 6.0);
    if (this.onUpdateCallback) this.onUpdateCallback(this.simTime * 1000);
    this.animationFrameId = requestAnimationFrame((t) => this.animate(t));
  };

  public start() {
    this.animate(0);
  }

  public setTimeScale(scale: number) {
    this.timeScale = scale;
  }

  public togglePause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  public getSimulationState() {
    const metrics = this.getGranularMetrics();
    return {
      paused: this.isPaused,
      speed: this.timeScale,
      time: this.simTime,
      avgFrameMs: this.avgFrameMs,
      computeBackend: metrics?.computeBackend || 'webgl2-glsl',
    };
  }

  public getGranularMetrics() {
    if (this.currentStage && 'getMetrics' in this.currentStage) {
      return (this.currentStage as any).getMetrics();
    }
    return null;
  }

  public focusOnIndex(index: number | null) {
    if (this.currentStage && 'setFocusIndex' in this.currentStage) {
      (this.currentStage as any).setFocusIndex(index);
    }
  }

  public setEarthStage(val: number) {
    if (this.currentStage && this.currentStage instanceof EarthStage) {
      this.currentStage.setEvolution(val);
    }
  }

  public deploySeed() {
    if (this.currentStage && this.currentStage instanceof EarthStage) {
      this.currentStage.deploySeed();
    }
  }

  public dispose() {
    if (typeof window !== 'undefined' && (window as any).__ORIGIN_SIM_MANAGER__ === this) {
      delete (window as any).__ORIGIN_SIM_MANAGER__;
    }
    this.audio?.dispose();
    this.isDisposed = true;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
    if (this.currentStage) {
      this.currentStage.destroy();
      this.currentStage = null;
    }
    if (this.flightController) {
      this.flightController.dispose();
    }
    if (this.cockpitRig) {
      this.cockpitRig.dispose();
    }
    if (this.controls) {
      this.controls.dispose();
    }
    if (this.renderer) {
      if (this.renderer.domElement && this.renderer.domElement.parentElement) {
        this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
      }
      this.renderer.dispose();
    }
  }
}
