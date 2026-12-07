import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';
import { MemoryUtils } from '../MemoryUtils';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';
import { cloneCachedGLTFScene } from '../../utils/glbAssetCache.js';
import { PlanetVertexShader, PlanetFragmentShader } from '../shaders/PlanetShaders';

interface MoonData {
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: number;
}

interface PlanetData {
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: number;
  tilt: number;
  hasRings?: boolean;
  moons?: MoonData[];
  info: string;
  composition: string;
  temperature: string;
  atmosphere: string;
  scanData: { o2: number, h2o: number, carbon: number };
}

export class SolarSystemStage extends Stage {
  private static planetTextureCache = new Map<string, THREE.CanvasTexture>();
  private static ringTextureCache: THREE.CanvasTexture | null = null;
  private sun: THREE.Mesh | null = null;
  private planetMeshes: THREE.Group[] = [];
  private planetPivots: THREE.Group[] = [];
  private moonMeshes: { mesh: THREE.Mesh, pivot: THREE.Group, speed: number, distance: number }[] = [];
  private asteroidBelt: THREE.InstancedMesh | null = null;
  private kuiperBelt: THREE.InstancedMesh | null = null;
  private bennuPivot: THREE.Group | null = null;
  private isAlive = false;
  private sunPointLight: THREE.PointLight | null = null;
  private dummy = new THREE.Object3D();
  private focusIndex: number | null = null;
  private targetVector = new THREE.Vector3();
  private sunPosition = new THREE.Vector3(0, 0, 0);
  private timeUniform = { value: 0 };

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, container: HTMLElement, sunLight: THREE.DirectionalLight) {
    super(scene, camera, container, sunLight);
  }

  public planets: PlanetData[] = [
    { 
      name: 'Mercury', radius: 0.5, distance: 15, speed: 1.6, color: 0xffaa88, tilt: 0, 
      info: "Smallest planet, closest to the Sun.",
      composition: "70% metallic, 30% silicate.",
      temperature: "430°C / -180°C",
      atmosphere: "Exosphere.",
      scanData: { o2: 0.1, h2o: 0, carbon: 0 }
    },
    { 
      name: 'Venus', radius: 0.8, distance: 25, speed: 1.1, color: 0xffdd44, tilt: 3.096, 
      info: "Toxic runaway greenhouse; retrograde 177.4° axial tilt.",
      composition: "Iron core, rocky mantle.",
      temperature: "462°C",
      atmosphere: "96.5% CO₂, 3.5% N₂ (Retrograde 177.4°)",
      // scanData.carbon tracks atmospheric % CO₂ volume fraction
      scanData: { o2: 0, h2o: 0.002, carbon: 96.5 }
    },
    { 
      name: 'Earth', radius: 0.9, distance: 35, speed: 1.0, color: 0x0088ff, tilt: 0.4, 
      moons: [{ name: 'Moon', radius: 0.15, distance: 1.8, speed: 2, color: 0xaaaaaa }], 
      info: "Liquid water and life.",
      composition: "Iron core, silicate mantle.",
      temperature: "15°C",
      atmosphere: "78% N₂, 21% O₂, 0.04% CO₂",
      scanData: { o2: 21, h2o: 85, carbon: 0.04 }
    },
    { 
      name: 'Mars', radius: 0.6, distance: 45, speed: 0.8, color: 0xff4400, tilt: 0.44, 
      moons: [{ name: 'Phobos', radius: 0.08, distance: 1.2, speed: 3, color: 0x888888 }, { name: 'Deimos', radius: 0.06, distance: 1.5, speed: 2.5, color: 0x999999 }], 
      info: "The Red Planet.",
      composition: "Silicon, iron, magnesium.",
      temperature: "-65°C",
      atmosphere: "95.3% CO₂, 2.7% N₂, 1.6% Ar",
      scanData: { o2: 0.13, h2o: 0.03, carbon: 95.3 }
    },
    { 
      name: 'Jupiter', radius: 2.5, distance: 75, speed: 0.4, color: 0xffaa33, tilt: 0.05, 
      moons: [{ name: 'Io', radius: 0.15, distance: 3.5, speed: 2.0, color: 0xffcc00 }, { name: 'Europa', radius: 0.14, distance: 4.2, speed: 1.6, color: 0xdddddd }, { name: 'Ganymede', radius: 0.22, distance: 5.2, speed: 1.2, color: 0x998877 }, { name: 'Callisto', radius: 0.2, distance: 6.2, speed: 0.8, color: 0x777777 }], 
      info: "Largest planet.",
      composition: "Hydrogen, Helium.",
      temperature: "-110°C",
      atmosphere: "Hydrogen, Helium.",
      scanData: { o2: 0, h2o: 0.1, carbon: 0.1 }
    },
    { 
      name: 'Saturn', radius: 2.2, distance: 105, speed: 0.3, color: 0xffcc88, tilt: 0.4, hasRings: true, 
      moons: [{ name: 'Titan', radius: 0.25, distance: 4.5, speed: 1.2, color: 0xffaa00 }], 
      info: "Spectacular ring system.",
      composition: "Hydrogen, Helium.",
      temperature: "-140°C",
      atmosphere: "Hydrogen, Helium.",
      scanData: { o2: 0, h2o: 0.1, carbon: 0.1 }
    },
    { 
      name: 'Uranus', radius: 1.4, distance: 140, speed: 0.2, color: 0x00ffff, tilt: 1.7, 
      info: "Ice giant.",
      composition: "Ices, Hydrogen.",
      temperature: "-195°C",
      atmosphere: "Hydrogen, Helium.",
      scanData: { o2: 0, h2o: 0.5, carbon: 0.1 }
    },
    { 
      name: 'Neptune', radius: 1.4, distance: 175, speed: 0.15, color: 0x3366ff, tilt: 0.5, 
      moons: [{ name: 'Triton', radius: 0.2, distance: 3.2, speed: 1.5, color: 0xccbb99 }], 
      info: "Distant ice giant.",
      composition: "Hydrogen, Helium.",
      temperature: "-201°C",
      atmosphere: "Hydrogen, Helium.",
      scanData: { o2: 0, h2o: 0.5, carbon: 0.1 }
    }
  ];

  public static getTextureCacheSize(): number {
    return SolarSystemStage.planetTextureCache.size + (SolarSystemStage.ringTextureCache ? 1 : 0);
  }

  private createPlanetTexture(color: number, type: 'rocky' | 'gas', name: string): THREE.CanvasTexture {
    const cacheKey = `${name}_${type}_${color}`;
    const cached = SolarSystemStage.planetTextureCache.get(cacheKey);
    if (cached) return cached;

    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallback = new THREE.CanvasTexture(canvas);
      SolarSystemStage.planetTextureCache.set(cacheKey, fallback);
      return fallback;
    }
    const baseColor = new THREE.Color(color);
    ctx.fillStyle = '#' + baseColor.getHexString();
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (type === 'gas') {
      for (let i = 0; i < 40; i++) {
        const y = Math.random() * canvas.height;
        const h = 5 + Math.random() * 30;
        const factor = Math.random() > 0.5 ? 0.5 : 1.5;
        const shade = baseColor.clone().multiplyScalar(factor);
        ctx.fillStyle = '#' + shade.getHexString();
        ctx.globalAlpha = 0.4 + Math.random() * 0.4;
        ctx.fillRect(0, y, canvas.width, h);
      }
      if (name === 'Jupiter') {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#802000';
        ctx.beginPath(); ctx.ellipse(700, 380, 80, 45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#401000'; ctx.lineWidth = 10; ctx.stroke();
      }
    } else {
      for (let i = 0; i < 500; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const r = 1 + Math.random() * 10;
        const factor = Math.random() > 0.5 ? 0.4 : 1.3;
        const shade = baseColor.clone().multiplyScalar(factor);
        ctx.fillStyle = '#' + shade.getHexString();
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 16;
    tex.userData = { persistent: true };
    SolarSystemStage.planetTextureCache.set(cacheKey, tex);
    return tex;
  }

  private createRingTexture(): THREE.CanvasTexture {
    if (SolarSystemStage.ringTextureCache) return SolarSystemStage.ringTextureCache;
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const fallback = new THREE.CanvasTexture(canvas);
      fallback.userData = { persistent: true };
      SolarSystemStage.ringTextureCache = fallback;
      return fallback;
    }
    const grd = ctx.createLinearGradient(0, 0, 512, 0);
    grd.addColorStop(0, 'rgba(136, 119, 102, 0)');
    grd.addColorStop(0.2, 'rgba(136, 119, 102, 0.8)');
    grd.addColorStop(0.4, 'rgba(80, 70, 60, 0.5)');
    grd.addColorStop(0.5, 'rgba(136, 119, 102, 0.9)');
    grd.addColorStop(0.7, 'rgba(80, 70, 60, 0.4)');
    grd.addColorStop(1, 'rgba(136, 119, 102, 0)');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 512, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.userData = { persistent: true };
    SolarSystemStage.ringTextureCache = tex;
    return tex;
  }

  init() {
    this.sun = this.register(new THREE.Mesh(new THREE.SphereGeometry(6, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    this.scene.add(this.sun);
    
    // Position global light at origin for central sun lighting
    this.sunLight.position.set(0, 0, 0);

    this.sunPointLight = this.register(new THREE.PointLight(0xffffff, 5, 0, 0)); 
    this.scene.add(this.sunPointLight);
    const hueSprite = this.register(new THREE.Sprite(new THREE.SpriteMaterial({ map: TextureUtils.createSunHueTexture(), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending })));
    hueSprite.scale.set(60, 60, 1);
    this.scene.add(hueSprite);
    const lensflare = new Lensflare();
    lensflare.addElement(new LensflareElement(TextureUtils.createFlareGhostTexture(), 40, 0.6, new THREE.Color(0xffccaa)));
    this.sunPointLight.add(lensflare);

    this.planets.forEach((p, i) => {
      const pivot = this.register(new THREE.Group());
      this.scene.add(pivot);
      this.planetPivots.push(pivot);
      const type = (p.name === 'Jupiter' || p.name === 'Saturn' || p.name === 'Uranus' || p.name === 'Neptune') ? 'gas' : 'rocky';
      
      const planetMat = new THREE.ShaderMaterial({
          uniforms: {
              map: { value: this.createPlanetTexture(p.color, type, p.name) },
              sunPosition: { value: this.sunPosition },
              planetId: { value: i },
              hasAtmosphere: { value: (p.name === 'Earth' || p.name === 'Venus' || p.name === 'Mars') ? 1.0 : 0.0 },
              atmoColor: { value: new THREE.Color(p.color).lerp(new THREE.Color(0xffffff), 0.5) }
          },
          vertexShader: PlanetVertexShader,
          fragmentShader: PlanetFragmentShader
      });

      const planetGroup = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.radius, 32, 32), planetMat);
      planetGroup.add(mesh);
      planetGroup.position.set(p.distance, 0, 0);
      planetGroup.rotation.z = p.tilt;
      pivot.add(planetGroup);
      this.planetMeshes.push(planetGroup);
      if (p.hasRings) {
        const rings = new THREE.Mesh(new THREE.RingGeometry(p.radius * 1.4, p.radius * 2.5, 64), new THREE.MeshStandardMaterial({ map: this.createRingTexture(), side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
        rings.rotation.x = Math.PI / 2;
        planetGroup.add(rings);
      }
      if (p.moons) {
        p.moons.forEach(m => {
          const moonPivot = new THREE.Group();
          planetGroup.add(moonPivot);
          const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(m.radius, 16, 16), new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.9, emissive: new THREE.Color(m.color), emissiveIntensity: 0.05 }));
          moonMesh.position.set(m.distance, 0, 0);
          moonPivot.add(moonMesh);
          this.moonMeshes.push({ mesh: moonMesh, pivot: moonPivot, speed: m.speed, distance: m.distance });
        });
      }
      const path = this.register(new THREE.Mesh(new THREE.RingGeometry(p.distance - 0.05, p.distance + 0.05, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, side: THREE.DoubleSide })));
      path.rotation.x = Math.PI / 2;
      this.scene.add(path);
    });
    this.asteroidBelt = this.register(this.createBelt(55, 62, 4000, 0.08, 0x888888));
    this.scene.add(this.asteroidBelt);
    this.kuiperBelt = this.register(this.createBelt(210, 260, 8000, 0.15, 0xaaaaaa));
    this.scene.add(this.kuiperBelt);
    this.register(TextureUtils.addCosmicBackground(this.scene, 30));
    this.createStars();
    this.camera.position.set(0, 100, 250);
  }

  private createBelt(minR: number, maxR: number, count: number, size: number, color: number): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(size, 0), new THREE.MeshStandardMaterial({ color: color, roughness: 0.9, metalness: 0.1, emissive: color, emissiveIntensity: 0.05 }), count);
    for (let i = 0; i < count; i++) {
      const r = minR + Math.random() * (maxR - minR);
      const theta = Math.random() * Math.PI * 2;
      this.dummy.position.set(Math.cos(theta) * r, (Math.random() - 0.5) * (size * 10), Math.sin(theta) * r);
      this.dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const scale = 0.5 + Math.random() * 1.5;
      this.dummy.scale.set(scale, scale, scale);
      this.dummy.updateMatrix();
      mesh.setMatrixAt(i, this.dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  private createStars() {
    const count = 7000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 400 + Math.random() * 400;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
      sizes[i] = 1.0 + Math.random();
      const col = new THREE.Color(0xffffff);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.scene.add(this.pointsWithStarShader(geo));
  }

  private pointsWithStarShader(geo: THREE.BufferGeometry): THREE.Points {
      return this.register(new THREE.Points(geo, new THREE.ShaderMaterial({
          uniforms: { time: this.timeUniform },
          vertexShader: `varying vec3 vColor; uniform float time; attribute float size; void main() { vColor = color; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * (300.0 / -mvPosition.z) * (sin(time + position.x) * 0.5 + 0.5); gl_Position = projectionMatrix * mvPosition; }`,
          fragmentShader: `varying vec3 vColor; void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(vColor, 1.0); }`,
          vertexColors: true, transparent: true, blending: THREE.AdditiveBlending
      })));

      // Mount NASA OSIRIS-REx Asteroid 101955 Bennu (Public Domain GLB) in the Main Asteroid Belt
      this.isAlive = true;
      const bPivot = this.register(new THREE.Group());
      this.bennuPivot = bPivot;
      this.scene.add(bPivot);
      cloneCachedGLTFScene('/models/nasa_bennu.glb', { safe: true })
        .then((gltf: any) => {
          if (!this.isAlive || !gltf?.scene || !this.bennuPivot) return;
          const bennu = gltf.scene;
          bennu.traverse((c: any) => {
            if (c.isMesh) {
              c.userData.isCachedGeometry = true;
              c.material = new THREE.MeshStandardMaterial({ color: 0x6b645c, roughness: 0.95, metalness: 0.08 });
            }
          });
          bennu.scale.setScalar(0.65);
          bennu.position.set(56, 0.8, 0);
          this.bennuPivot.add(bennu);
        })
        .catch(() => {});
  }

  public getMetrics() {
    if (this.focusIndex !== null && this.planets[this.focusIndex]) {
      const p = this.planets[this.focusIndex];
      return {
        phase: p.name,
        temp: p.temperature,
        atmo: p.atmosphere,
        o2: p.scanData.o2 + "%",
        status: p.info
      };
    }
    return {
      phase: "Solar System",
      temp: "Varies",
      atmo: "Interplanetary Space",
      o2: "0%",
      status: "Analyzing Local Worlds"
    };
  }

  update(time: number, delta: number, renderer: THREE.WebGLRenderer) {
    const t = time * 0.0004;
    this.timeUniform.value = time * 0.001;
    this.sunPosition.copy(this.sunLight.position);
    if (this.sun) this.sun.position.copy(this.sunLight.position);
    this.planetPivots.forEach((pivot, i) => pivot.rotation.y = t * this.planets[i].speed);
    this.planetMeshes.forEach(pGroup => pGroup.children[0].rotation.y += 0.002);
    this.moonMeshes.forEach(m => m.pivot.rotation.y += m.speed * 0.01);
    if (this.asteroidBelt) this.asteroidBelt.rotation.y += 0.00008;
    if (this.kuiperBelt) this.kuiperBelt.rotation.y += 0.00003;
    if (this.bennuPivot) {
      this.bennuPivot.rotation.y += 0.00045;
      if (this.bennuPivot.children[0]) this.bennuPivot.children[0].rotation.y += 0.008;
    }
  }

  public setFocusIndex(index: number | null) {
    this.focusIndex = index;
    if (index === null) this.targetVector.set(0, 0, 0);
  }

  public getFocusTarget(): THREE.Vector3 | null {
    if (this.focusIndex !== null && this.planetMeshes[this.focusIndex]) {
      const planet = this.planetMeshes[this.focusIndex].children[0];
      planet.updateMatrixWorld(true);
      planet.getWorldPosition(this.targetVector);
      return this.targetVector;
    }
    this.targetVector.set(0, 0, 0);
    return this.targetVector;
  }

  destroy() {
    this.isAlive = false;
    super.destroy();
    
    this.planetPivots = [];
    this.planetMeshes = [];
    this.moonMeshes = [];
    this.asteroidBelt = null;
    this.kuiperBelt = null;
    this.bennuPivot = null;
    this.sun = null;
  }
}
