import * as THREE from 'three';
import { Stage } from '../Stage';
import { TextureUtils } from '../TextureUtils';

function createJWSTDiffractionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 128;
    const cy = 128;
    const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, 118);
    radial.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    radial.addColorStop(0.14, 'rgba(186, 230, 253, 0.85)');
    radial.addColorStop(0.42, 'rgba(56, 189, 248, 0.24)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 256, 256);

    // Primary 4-point crisp diffraction spikes
    const drawSpike = (angle: number, length: number, width: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(-length, 0, length, 0);
      grad.addColorStop(0, 'rgba(56,189,248,0)');
      grad.addColorStop(0.42, `rgba(186,230,253,${alpha * 0.65})`);
      grad.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(0.58, `rgba(186,230,253,${alpha * 0.65})`);
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-length, -width * 0.5, length * 2, width);
      ctx.restore();
    };

    drawSpike(0, 124, 3.2, 0.92);
    drawSpike(Math.PI * 0.5, 124, 3.2, 0.92);
    // Faint secondary hexagonal/diagonal spikes
    drawSpike(Math.PI * 0.25, 76, 1.8, 0.35);
    drawSpike(-Math.PI * 0.25, 76, 1.8, 0.35);
  }
  return new THREE.CanvasTexture(canvas);
}

interface HeroHypergiant {
  group: THREE.Group;
  stromgrenBubble: THREE.Mesh;
  baseBubbleScale: number;
  phaseOffset: number;
  spinAxis: THREE.Vector3;
}

export class StellarDawnStage extends Stage {
  private nebulaVolume: THREE.Mesh | null = null;
  private clusterGroup: THREE.Group | null = null;
  private firstStars: THREE.Points | null = null;
  private staticStars: THREE.Points | null = null;
  private heroHypergiants: HeroHypergiant[] = [];
  private timeUniform = { value: 0 };

  private particleCount = 3000;
  private staticParticleCount = 1600;
  private starStates: { birthTime: number; pos: THREE.Vector3; color: THREE.Color; baseSize: number }[] = [];

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    container: HTMLElement,
    sunLight: THREE.DirectionalLight
  ) {
    super(scene, camera, container, sunLight);
  }

  init() {
    this.starStates = [];
    this.heroHypergiants = [];
    this.clusterGroup = this.register(new THREE.Group());
    this.scene.add(this.clusterGroup);

    // 1. HASH-JITTERED VOLUMETRIC PRIMORDIAL GAS & DARK-MATTER FILAMENT NEBULA (36 adaptive steps)
    const volumeSize = 560;
    const geometry = new THREE.BoxGeometry(volumeSize, volumeSize, volumeSize);
    const nebulaMaterial = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        time: this.timeUniform,
        cameraPos: { value: new THREE.Vector3() }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPosition;
        uniform float time;
        uniform vec3 cameraPos;

        float hash(float n) { return fract(sin(n) * 43758.5453123); }
        float hash3(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        }

        float noise(vec3 x) {
          vec3 p = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          float n = p.x + p.y * 57.0 + 113.0 * p.z;
          return mix(
            mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
            mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y),
            f.z
          );
        }

        void main() {
          vec3 rayDir = normalize(vWorldPosition - cameraPos);
          float jitter = hash3(vWorldPosition * 0.13 + time * 0.01) * 10.0;
          float t = 6.0 + jitter;
          float accum = 0.0;
          vec3 colorAccum = vec3(0.0);

          for (int i = 0; i < 36; i++) {
            vec3 p = cameraPos + rayDir * t;
            float n1 = noise(p * 0.017 + vec3(time * 0.025, -time * 0.02, 0.0));
            float n2 = noise(p * 0.038 - vec3(0.0, time * 0.03, n1));
            float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
            float filamentDensity = pow(max(0.0001, ridge), 2.5) * (0.45 + n2 * 0.65);

            float density = smoothstep(0.32, 0.86, filamentDensity) * 0.085;
            vec3 hAlphaAmber = vec3(0.72, 0.22, 0.14);
            vec3 lymanUV = vec3(0.1, 0.5, 0.95);
            vec3 heII = vec3(0.45, 0.22, 0.88);

            vec3 pCol = mix(hAlphaAmber, lymanUV, smoothstep(0.3, 0.8, n2));
            pCol = mix(pCol, heII, 0.35 + 0.22 * sin(time * 0.15 + n1 * 4.0));

            colorAccum += pCol * density * (1.0 - accum);
            accum += density * (1.0 - accum * 0.45);
            if (accum >= 0.92) break;
            t += 11.0;
          }

          gl_FragColor = vec4(colorAccum, clamp(accum * 0.85, 0.0, 0.9));
        }
      `
    });
    this.nebulaVolume = this.register(new THREE.Mesh(geometry, nebulaMaterial));
    this.scene.add(this.nebulaVolume);

    // 2. COSMIC-WEB ANCHOR NODES & 7 HERO POPULATION III HYPERGIANT PROTO-SUNS
    const anchorPositions: THREE.Vector3[] = [
      new THREE.Vector3(-28, 12, -32),
      new THREE.Vector3(30, -8, -26),
      new THREE.Vector3(-12, -20, -48),
      new THREE.Vector3(16, 18, -62),
      new THREE.Vector3(-46, -6, -24),
      new THREE.Vector3(44, 15, -52),
      new THREE.Vector3(0, 3, -34)
    ];

    this.createPopIIIHypergiants(anchorPositions);

    // 3. 3,000 STELLAR IGNITION STARS ACROSS WIDE COSMIC WEB FILAMENT ARCS (4-point JWST spike shader)
    const starGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(this.particleCount * 3);
    const colArr = new Float32Array(this.particleCount * 3);
    const sizeArr = new Float32Array(this.particleCount);

    const colors = [
      new THREE.Color(0x88ccff), // Pop III UV-Blue Giant
      new THREE.Color(0xdbeafe), // Ionized Cyan-White
      new THREE.Color(0xfff4bb), // Luminous White-Gold
      new THREE.Color(0xffb477)  // Protostellar Amber
    ];

    for (let i = 0; i < this.particleCount; i++) {
      let pos: THREE.Vector3;
      if (i % 10 < 6) {
        const aIdx = i % anchorPositions.length;
        const bIdx = (i * 3 + 2) % anchorPositions.length;
        const mixT = Math.random();
        const curveOffset = Math.sin(mixT * Math.PI) * 18.0;
        const scatter = 7.0 + Math.pow(Math.random(), 1.8) * 38.0;
        pos = new THREE.Vector3()
          .lerpVectors(anchorPositions[aIdx], anchorPositions[bIdx], mixT)
          .add(
            new THREE.Vector3(
              (Math.random() - 0.5) * scatter,
              (Math.random() - 0.5) * scatter + curveOffset * (i % 2 === 0 ? 0.4 : -0.4),
              (Math.random() - 0.5) * scatter
            )
          );
      } else {
        const r = 35 + Math.random() * 145;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        pos = new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        );
      }

      this.starStates.push({
        birthTime: Math.random() * 16 - 4,
        pos,
        color: colors[Math.floor(Math.random() * colors.length)].clone(),
        baseSize: 1.2 + Math.random() * 2.1
      });
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    starGeo.setAttribute('size', new THREE.BufferAttribute(sizeArr, 1));

    this.firstStars = this.register(
      new THREE.Points(
        starGeo,
        new THREE.ShaderMaterial({
          vertexShader: `
            attribute float size;
            varying vec3 vColor;
            void main() {
              vColor = color;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = clamp(size * (320.0 / max(-mvPosition.z, 8.0)), 1.5, 14.0);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            varying vec3 vColor;
            void main() {
              vec2 uv = gl_PointCoord - vec2(0.5);
              float d = length(uv);
              if (d > 0.5) discard;
              float core = exp(-d * 9.0);
              float halo = 1.0 - smoothstep(0.0, 0.5, d);
              // Crisp 4-point JWST diffraction spikes on bright Pop III stars
              float spikes = exp(-abs(uv.x) * 22.0) * exp(-abs(uv.y) * 4.5)
                           + exp(-abs(uv.y) * 22.0) * exp(-abs(uv.x) * 4.5);
              float alpha = clamp(core * 0.75 + halo * 0.35 + spikes * 0.55, 0.0, 0.96);
              gl_FragColor = vec4(vColor * (0.75 + core * 0.85 + spikes * 0.65), alpha);
            }
          `,
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
    );
    this.clusterGroup.add(this.firstStars);

    // 4. DEEP PRIMORDIAL BACKGROUND FIELD
    const staticGeo = new THREE.BufferGeometry();
    const staticPos = new Float32Array(this.staticParticleCount * 3);
    for (let i = 0; i < this.staticParticleCount; i++) {
      const i3 = i * 3;
      const r = 150 + Math.random() * 290;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      staticPos[i3] = r * Math.sin(phi) * Math.cos(theta);
      staticPos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      staticPos[i3 + 2] = r * Math.cos(phi);
    }
    staticGeo.setAttribute('position', new THREE.BufferAttribute(staticPos, 3));
    this.staticStars = this.register(
      new THREE.Points(
        staticGeo,
        new THREE.PointsMaterial({
          size: 0.65,
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.45,
          depthWrite: false
        })
      )
    );
    this.scene.add(this.staticStars);

    this.camera.position.set(0, 4, 34);
    this.camera.lookAt(0, 0, -30);
  }

  private createPopIIIHypergiants(anchorPositions: THREE.Vector3[]) {
    const spikeTex = createJWSTDiffractionTexture();

    const photosphereVert = `
      varying vec3 vNormal;
      varying vec3 vLocalPos;
      varying vec3 vViewDir;
      void main() {
        vLocalPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `;
    const photosphereFrag = `
      uniform float time;
      uniform float phase;
      varying vec3 vNormal;
      varying vec3 vLocalPos;
      varying vec3 vViewDir;
      void main() {
        vec3 p = normalize(vLocalPos);
        float boil = sin(p.x * 11.0 + time * 2.4 + phase) * cos(p.y * 13.0 - time * 1.9) * sin(p.z * 9.0 + time * 2.1);
        float fresnel = pow(max(0.0001, 1.0 - max(dot(vNormal, vViewDir), 0.0)), 2.5);
        vec3 coreWhite = vec3(0.88, 0.96, 1.0);
        vec3 popBlue = vec3(0.18, 0.58, 0.96);
        vec3 col = mix(popBlue, coreWhite, 0.5 + boil * 0.3) + vec3(0.35, 0.72, 0.95) * fresnel * 0.85;
        gl_FragColor = vec4(min(col, vec3(1.05)), 1.0);
      }
    `;

    // Collimated Gaussian Herbig-Haro polar plasma jet shader (no flat cone edges!)
    const jetVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const jetFrag = `
      uniform float time;
      uniform float phase;
      varying vec2 vUv;
      void main() {
        // vUv.y = 0 at core, 1 at jet tip; vUv.x = 0.5 along centerline
        float distFromCenter = abs(vUv.y - 0.5) * 2.0; // [-1..1] across billboard height, 0 is center
        float radialX = abs(vUv.x - 0.5) * 2.0;
        float coreDist = abs(vUv.y - 0.5) * 2.0;
        float axialFade = smoothstep(0.04, 0.14, coreDist) * (1.0 - smoothstep(0.32, 1.0, coreDist));
        float gaussWidth = exp(-pow(radialX * 3.8, 2.0));
        float knots = 0.55 + 0.45 * sin(coreDist * 22.0 - time * 4.5 + phase);
        vec3 col = mix(vec3(0.18, 0.75, 1.0), vec3(0.85, 0.95, 1.0), gaussWidth);
        float alpha = clamp(axialFade * gaussWidth * knots * 0.65, 0.0, 0.85);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col * 1.1, alpha);
      }
    `;

    // Swirling Protostellar H/He Accretion Disk shader
    const diskVert = `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const diskFrag = `
      uniform float time;
      uniform float innerR;
      uniform float outerR;
      uniform float phase;
      varying vec3 vLocalPos;
      void main() {
        float r = length(vLocalPos.xy);
        float normR = clamp((r - innerR) / max(outerR - innerR, 0.001), 0.0, 1.0);
        float angle = atan(vLocalPos.y, vLocalPos.x);
        float spiral = 0.5 + 0.5 * sin(angle * 2.0 + 7.5 / (normR + 0.25) - time * 2.2 + phase);
        vec3 innerUV = vec3(0.35, 0.85, 1.0);
        vec3 outerGas = vec3(0.95, 0.36, 0.12);
        vec3 col = mix(innerUV, outerGas, pow(max(normR, 0.0001), 0.8));
        float edge = smoothstep(0.0, 0.18, normR) * (1.0 - smoothstep(0.45, 1.0, normR));
        float alpha = clamp(edge * (0.35 + 0.65 * spiral) * 0.62, 0.0, 0.8);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `;

    // Smooth Volumetric Fresnel Stromgren Ionization Bubble (ZERO wireframe soccer balls!)
    const stromgrenVert = `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `;
    const stromgrenFrag = `
      uniform float time;
      uniform float phase;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        float fresnel = pow(max(0.0001, 1.0 - abs(dot(vNormal, vViewDir))), 3.8);
        float pulse = 0.72 + 0.28 * sin(vLocalPos.y * 8.0 - time * 1.6 + phase);
        vec3 col = mix(vec3(0.18, 0.68, 1.0), vec3(0.55, 0.35, 0.98), fresnel);
        float alpha = clamp(fresnel * pulse * 0.38, 0.0, 0.55);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `;

    anchorPositions.forEach((pos, idx) => {
      const starGroup = this.register(new THREE.Group());
      starGroup.position.copy(pos);
      starGroup.rotation.set(idx * 0.55, idx * 1.15, idx * 0.42);

      const radius = idx === 6 ? 1.85 : 1.05 + (idx % 3) * 0.3;
      const photosphereMat = new THREE.ShaderMaterial({
        uniforms: { time: this.timeUniform, phase: { value: idx * 1.7 } },
        vertexShader: photosphereVert,
        fragmentShader: photosphereFrag
      });
      starGroup.add(this.register(new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), photosphereMat)));

      // 4-Point JWST Diffraction Spike & Corona Sprite
      const spikeSprite = this.register(
        new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: spikeTex,
            color: idx % 2 === 0 ? 0xbae6fd : 0xe0f2fe,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        )
      );
      spikeSprite.scale.setScalar(radius * 7.5);
      starGroup.add(spikeSprite);

      // Tilted Swirling Protostellar H/He Accretion Disk
      const innerR = radius * 1.45;
      const outerR = radius * 4.2;
      const diskMat = new THREE.ShaderMaterial({
        uniforms: {
          time: this.timeUniform,
          innerR: { value: innerR },
          outerR: { value: outerR },
          phase: { value: idx * 2.1 }
        },
        vertexShader: diskVert,
        fragmentShader: diskFrag,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const accretionDisk = this.register(new THREE.Mesh(new THREE.RingGeometry(innerR, outerR, 48), diskMat));
      accretionDisk.rotation.x = Math.PI * 0.5;
      starGroup.add(accretionDisk);

      // Crossed Collimated Gaussian Herbig-Haro Bipolar Jets (smooth from every 3D angle)
      const jetMat = new THREE.ShaderMaterial({
        uniforms: { time: this.timeUniform, phase: { value: idx * 2.3 } },
        vertexShader: jetVert,
        fragmentShader: jetFrag,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const jetGeo = new THREE.PlaneGeometry(radius * 2.1, radius * 22.0);
      const jetPlaneA = this.register(new THREE.Mesh(jetGeo, jetMat));
      starGroup.add(jetPlaneA);

      const jetPlaneB = this.register(new THREE.Mesh(jetGeo, jetMat));
      jetPlaneB.rotation.y = Math.PI * 0.5;
      starGroup.add(jetPlaneB);

      // Smooth Volumetric Fresnel Stromgren Reionization Shell (Zero wireframe triangles!)
      const baseBubbleScale = radius * 5.2;
      const stromgrenBubble = this.register(
        new THREE.Mesh(
          new THREE.SphereGeometry(1, 32, 24),
          new THREE.ShaderMaterial({
            uniforms: { time: this.timeUniform, phase: { value: idx * 1.3 } },
            vertexShader: stromgrenVert,
            fragmentShader: stromgrenFrag,
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        )
      );
      stromgrenBubble.scale.setScalar(baseBubbleScale);
      starGroup.add(stromgrenBubble);

      if (this.clusterGroup) {
        this.clusterGroup.add(starGroup);
      }

      this.heroHypergiants.push({
        group: starGroup,
        stromgrenBubble,
        baseBubbleScale,
        phaseOffset: idx * 0.14,
        spinAxis: new THREE.Vector3(
          Math.sin(idx + 1),
          Math.cos(idx * 2),
          Math.sin(idx * 3)
        ).normalize()
      });
    });
  }

  public getMetrics() {
    return {
      phase: 'Cosmic Dawn (Pop III)',
      temp: '100 K -> 10^5 K UV Halos',
      atmo: 'Primordial H/He & Accretion Disks',
      o2: '0%',
      status: 'Hypergiants & Stromgren Shells'
    };
  }

  update(time: number, delta: number, _renderer: THREE.WebGLRenderer) {
    const t = time * 0.001;
    const dt = delta > 0 ? Math.min(delta, 0.1) : 0;
    this.timeUniform.value = t;

    if (this.nebulaVolume) {
      const mat = this.nebulaVolume.material as THREE.ShaderMaterial;
      mat.uniforms.cameraPos.value.copy(this.camera.position);
    }

    if (this.clusterGroup) {
      this.clusterGroup.rotation.y += dt * 0.016;
    }

    this.heroHypergiants.forEach((hero) => {
      hero.group.rotateOnAxis(hero.spinAxis, dt * 0.07);
      const cycle = (t * 0.16 + hero.phaseOffset) % 1.0;
      const bubbleScale = hero.baseBubbleScale * (0.85 + cycle * 0.55);
      hero.stromgrenBubble.scale.setScalar(bubbleScale);
    });

    if (!this.firstStars) return;
    const positions = this.firstStars.geometry.attributes.position.array as Float32Array;
    const colors = this.firstStars.geometry.attributes.color.array as Float32Array;
    const sizes = (this.firstStars.geometry.attributes as any).size.array as Float32Array;

    for (let i = 0; i < this.particleCount; i++) {
      const state = this.starStates[i];
      const i3 = i * 3;
      const age = t - state.birthTime;
      let intensity = 0;
      let starSize = 0;

      if (age > 0) {
        if (age < 3.2) {
          intensity = (age / 3.2) * 1.5;
          starSize = state.baseSize * (0.9 + (age / 3.2) * 2.2);
        } else {
          intensity = 0.95 + Math.sin(t * (2.5 + (i % 5)) + i) * 0.18;
          starSize = state.baseSize * (1.1 + Math.cos(t * 2.0 + i) * 0.25);
        }
      }

      positions[i3] = state.pos.x;
      positions[i3 + 1] = state.pos.y;
      positions[i3 + 2] = state.pos.z;
      colors[i3] = state.color.r * intensity;
      colors[i3 + 1] = state.color.g * intensity;
      colors[i3 + 2] = state.color.b * intensity;
      sizes[i] = starSize;
    }

    this.firstStars.geometry.attributes.position.needsUpdate = true;
    this.firstStars.geometry.attributes.color.needsUpdate = true;
    (this.firstStars.geometry.attributes as any).size.needsUpdate = true;
  }

  destroy() {
    this.heroHypergiants = [];
    this.starStates = [];
    this.clusterGroup = null;
    super.destroy();
  }
}
