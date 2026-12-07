import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';
import { MemoryUtils } from '../MemoryUtils';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';
import { cloneCachedGLTFScene } from '../../utils/glbAssetCache.js';
import { EarthVertexShader, EarthFragmentShader, AtmosphereVertexShader, AtmosphereFragmentShader } from '../shaders/EarthShaders';
import { CloudVertexShader, CloudFragmentShader } from '../shaders/CloudShaders';
import { usePlanetaryStore } from '../../store/planetaryStore.js';
import { computePhysicalPlanetUniforms } from '../planetUniformBridge.js';

export class EarthStage extends Stage {
  private earth: THREE.Mesh | null = null;
  private clouds: THREE.Mesh | null = null;
  private atmosphere: THREE.Mesh | null = null;
  private moon: THREE.Mesh | null = null;
  private sun: THREE.Mesh | null = null;
  private stars: THREE.Points | null = null;
  private lensflare: Lensflare | null = null;
  private flareTexMain: THREE.Texture | null = null;
  private flareTexGhost: THREE.Texture | null = null;
  private bennuPrototype: THREE.Object3D | null = null;
  private isAlive = false;
  
  private meteors: THREE.Object3D[] = [];

  private uniforms = {
    time: { value: 0 },
    seedTime: { value: -1.0 }, 
    evolution: { value: 1.0 },
    uIceFraction: { value: 0.0 },
    uCivLights: { value: 0.0 },
    uO2Atm: { value: 1.0 },
    uCO2Atm: { value: 0.01 },
    sunPosition: { value: new THREE.Vector3() },
    impacts: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }
  };

  private targetEvolution = 1.0;
  private manualEvolutionOverride: number | null = null;

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, container: HTMLElement, sunLight: THREE.DirectionalLight) {
    super(scene, camera, container, sunLight);
  }

  init() {
    this.uniforms.evolution.value = 1.0;
    this.uniforms.seedTime.value = -1.0;
    this.targetEvolution = 1.0;
    
    // Set global sun position for Earth relative lighting
    this.sunLight.position.set(1200, 600, -1800);
    this.uniforms.sunPosition.value.copy(this.sunLight.position);

    // 1. Stars and Background
    const starCount = 8000;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const starSiz = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const radius = 1000 + Math.random() * 500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      starPos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPos[i3 + 2] = radius * Math.cos(phi);
      const color = new THREE.Color().setHSL(Math.random() < 0.5 ? 0.6 : 0.1, 0.4, 0.9);
      starCol[i3] = color.r; starCol[i3+1] = color.g; starCol[i3+2] = color.b;
      starSiz[i] = 1.0 + Math.random();
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    starGeo.setAttribute('size', new THREE.BufferAttribute(starSiz, 1));
    this.stars = this.register(new THREE.Points(starGeo, TextureUtils.createStarShaderMaterial(this.uniforms.time)));
    this.scene.add(this.stars);
    this.register(TextureUtils.addCosmicBackground(this.scene, 20));

    // 2. Earth
    this.earth = this.register(new THREE.Mesh(
      new THREE.SphereGeometry(2, 128, 128),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: EarthVertexShader,
        fragmentShader: EarthFragmentShader,
        transparent: false,
        depthWrite: true,
        depthTest: true
      })
    ));
    this.earth.rotation.y = Math.PI;
    this.scene.add(this.earth);

    // 3. Clouds
    this.clouds = this.register(new THREE.Mesh(
      new THREE.SphereGeometry(2.03, 128, 128),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: CloudVertexShader,
        fragmentShader: CloudFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending
      })
    ));
    this.scene.add(this.clouds);

    // 4. Atmosphere
    this.atmosphere = this.register(new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 64, 64),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: AtmosphereVertexShader,
        fragmentShader: AtmosphereFragmentShader,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false
      })
    ));
    this.scene.add(this.atmosphere);

    // 5. Moon (Luna)
    this.moon = this.register(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 })));
    this.moon.position.set(8, 0, 0);
    this.scene.add(this.moon);

    // 6. Sun & Lensflare
    this.sun = this.register(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    this.sun.position.copy(this.sunLight.position);
    this.scene.add(this.sun);
    
    const lensflare = new Lensflare();
    const textureMain = TextureUtils.createSunHueTexture();
    const textureGhost = TextureUtils.createFlareGhostTexture();
    this.lensflare = lensflare;
    this.flareTexMain = textureMain;
    this.flareTexGhost = textureGhost;
    
    lensflare.addElement(new LensflareElement(textureMain, 800, 0, new THREE.Color(0xffffff)));
    lensflare.addElement(new LensflareElement(textureGhost, 60, 0.6, new THREE.Color(0xffffff)));
    lensflare.addElement(new LensflareElement(textureGhost, 70, 0.7, new THREE.Color(0xffffff)));
    lensflare.addElement(new LensflareElement(textureGhost, 120, 0.9, new THREE.Color(0xffffff)));
    
    this.sunLight.add(lensflare);

    this.camera.position.set(0, 0, 8);
    this.isAlive = true;

    // Preload NASA OSIRIS-REx Asteroid 101955 Bennu (Public Domain GLB) for Hadean bolides
    cloneCachedGLTFScene('/models/nasa_bennu.glb', { safe: true })
      .then((gltf: any) => {
        if (!this.isAlive || !gltf?.scene) return;
        this.bennuPrototype = gltf.scene;
      })
      .catch(() => {});
  }

  public setEvolution(val: number) {
    this.manualEvolutionOverride = val;
    this.targetEvolution = val;
    if (val < 0.9) this.uniforms.seedTime.value = -1.0;
  }

  public deploySeed() {
    this.uniforms.seedTime.value = this.uniforms.time.value;
  }

  public getMetrics() {
    const pState = usePlanetaryStore.getState?.();
    if (pState?.seededOrganism && this.manualEvolutionOverride === null) {
      return {
        phase: `${pState.era} Eon`,
        temp: `${Math.round(pState.temperature)} K`,
        atmo: `O2 ${pState.atmosphere?.oxygen?.toFixed(1) ?? '0.0'}%, CO2 ${pState.atmosphere?.co2?.toFixed(2) ?? '0.00'}%`,
        o2: `${pState.atmosphere?.oxygen?.toFixed(1) ?? '0.0'}%`,
        status: pState.activeCatastrophe?.type || (pState.temperature < 263 ? 'Snowball Earth' : 'Live Biosphere Sync'),
      };
    }
    const e = this.uniforms.evolution.value;
    if (e < 0.4) {
      return { phase: "Hadean Eon", temp: Math.round(1500 - e * 1000) + " K", atmo: "CO2, N2, H2O", o2: "0%", status: "Magma Ocean" };
    } else if (e < 0.7) {
      return { phase: "Archean Eon", temp: Math.round(350 - (e - 0.4) * 200) + " K", atmo: "N2, CH4, CO2", o2: "< 1%", status: "First Oceans" };
    } else if (e < 0.9) {
      return { phase: "Proterozoic Eon", temp: Math.round(260 + (e - 0.7) * 40) + " K", atmo: "N2, O2 (Rising)", o2: "5 - 15%", status: "Snowball Earth" };
    } else {
      return { phase: "Phanerozoic Eon", temp: "288 K", atmo: "N2, O2, Ar", o2: "21%", status: "Modern Life" };
    }
  }

  private spawnImpact(t: number) {
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.random() * Math.PI;
    const targetPos = new THREE.Vector3().setFromSphericalCoords(2, theta, phi);
    let meteor: THREE.Object3D;
    if (this.bennuPrototype) {
      meteor = this.bennuPrototype.clone(true);
      meteor.traverse((c: any) => {
        if (c.isMesh) {
          c.userData.isCachedGeometry = true;
          c.material = new THREE.MeshStandardMaterial({
            color: 0x9a7b5a,
            emissive: 0xff6600,
            emissiveIntensity: 0.65,
            roughness: 0.9,
          });
        }
      });
      meteor.scale.setScalar(0.06);
    } else {
      meteor = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.035, 1),
        new THREE.MeshBasicMaterial({ color: 0xffcc44 })
      );
    }
    const startPos = targetPos.clone().multiplyScalar(5).applyAxisAngle(new THREE.Vector3(0,1,0), (Math.random()-0.5)*2);
    meteor.position.copy(startPos);
    this.scene.add(meteor);
    (meteor as any).targetPos = targetPos;
    (meteor as any).startPos = startPos;
    (meteor as any).birthTime = t;
    this.meteors.push(meteor);
  }

  private disposeMeteor(m: THREE.Object3D) {
    this.scene.remove(m);
    m.traverse((child: any) => {
      if (child.geometry && !child.userData?.isCachedGeometry) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((mat: THREE.Material) => mat.dispose());
        else child.material.dispose();
      }
    });
  }

  private updateMeteors(time: number, delta: number) {
    for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        const age = time - (m as any).birthTime;
        const progress = age / 0.8;
        if (progress >= 1.0) {
            const pos = (m as any).targetPos;
            const slot = this.uniforms.impacts.value.findIndex((v: THREE.Vector4) => v.w <= 0.01);
            if (slot !== -1) this.uniforms.impacts.value[slot].set(pos.x, pos.y, pos.z, 1.0);
            this.disposeMeteor(m);
            this.meteors.splice(i, 1);
        } else {
            m.position.lerpVectors((m as any).startPos, (m as any).targetPos, progress);
            m.scale.setScalar(1.0 + progress * 2.0);
        }
    }
  }

  update(time: number, delta: number, renderer: THREE.WebGLRenderer) {
    const t = time * 0.001;
    this.uniforms.time.value = t;
    this.uniforms.sunPosition.value.copy(this.sunLight.position);
    const pState = usePlanetaryStore.getState?.();
    if (pState?.seededOrganism && this.manualEvolutionOverride === null) {
      const phys = computePhysicalPlanetUniforms(pState);
      this.targetEvolution = phys.evolution;
      this.uniforms.uIceFraction.value += (phys.uIceFraction - this.uniforms.uIceFraction.value) * 0.06;
      this.uniforms.uCivLights.value += (phys.uCivLights - this.uniforms.uCivLights.value) * 0.06;
      this.uniforms.uO2Atm.value += (phys.uO2Atm - this.uniforms.uO2Atm.value) * 0.06;
      this.uniforms.uCO2Atm.value += (phys.uCO2Atm - this.uniforms.uCO2Atm.value) * 0.06;
    } else {
      const e = this.uniforms.evolution.value;
      const fallbackIce = Math.max(0, Math.min(1, 1.0 - Math.abs(e - 0.7) * 5.0));
      const fallbackCiv = e > 0.92 ? 0.85 : 0.0;
      this.uniforms.uIceFraction.value += (fallbackIce - this.uniforms.uIceFraction.value) * 0.06;
      this.uniforms.uCivLights.value += (fallbackCiv - this.uniforms.uCivLights.value) * 0.06;
    }
    this.uniforms.evolution.value += (this.targetEvolution - this.uniforms.evolution.value) * 0.05;
    if (this.uniforms.evolution.value < 0.4) {
        if (Math.random() > 0.997) this.spawnImpact(t);
        this.updateMeteors(t, delta);
        this.uniforms.impacts.value.forEach((v: THREE.Vector4) => { if (v.w > 0) v.w -= delta * 0.4; });
    } else {
        this.uniforms.impacts.value.forEach((v: THREE.Vector4) => v.w = 0);
        this.meteors.forEach(m => this.disposeMeteor(m));
        this.meteors = [];
    }
    if (this.earth) this.earth.rotation.y += 0.03 * delta;
    if (this.clouds) this.clouds.rotation.y += 0.05 * delta;
    if (this.moon) { this.moon.position.x = Math.cos(t * 0.08) * 8; this.moon.position.z = Math.sin(t * 0.08) * 8; }
  }

  destroy() {
    this.isAlive = false;
    this.bennuPrototype = null;
    this.meteors.forEach(m => this.disposeMeteor(m));
    if (this.lensflare) {
      this.sunLight.remove(this.lensflare);
      this.lensflare.dispose();
      this.lensflare = null;
    }
    if (this.flareTexMain) { this.flareTexMain.dispose(); this.flareTexMain = null; }
    if (this.flareTexGhost) { this.flareTexGhost.dispose(); this.flareTexGhost = null; }
    super.destroy();
    this.earth = null; this.clouds = null; this.atmosphere = null; this.moon = null; this.sun = null; this.stars = null; this.meteors = [];
  }
}
