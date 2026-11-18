import * as THREE from 'three';
import { MemoryUtils } from './MemoryUtils';

function fillRoundRect(ctx, x, y, w, h, r, fillStyle, strokeStyle = null, lineWidth = 1.5) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function makeTextureSurface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  if ('colorSpace' in texture && THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  return { canvas, ctx, texture };
}

function createHullMicroTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Brushed titanium micro-grain + subtle carbon diagonal weave
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + ((y * 17) % 32);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = -256; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 256, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function drawVectorIcon(ctx, iconType, cx, cy, size, color, t = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.6, size * 0.1);

  if (iconType === 'particle' || iconType === 'physics') {
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3 + t * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.48, size * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'chemistry') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.14, cy - size * 0.44);
    ctx.lineTo(cx + size * 0.14, cy - size * 0.44);
    ctx.moveTo(cx - size * 0.1, cy - size * 0.44);
    ctx.lineTo(cx - size * 0.1, cy - size * 0.15);
    ctx.lineTo(cx - size * 0.42, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.42, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.1, cy - size * 0.15);
    ctx.lineTo(cx + size * 0.1, cy - size * 0.44);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(cx - size * 0.08, cy + size * 0.18, size * 0.06, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.1, cy + size * 0.1, size * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'biology') {
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const py = cy - size * 0.42 + (i / 10) * size * 0.84;
        const px = cx + Math.sin(i * 0.65 + t * 2.2) * size * 0.26 * s;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(1.2, size * 0.07);
    for (let i = 2; i <= 8; i += 2) {
      const py = cy - size * 0.42 + (i / 10) * size * 0.84;
      const offset = Math.sin(i * 0.65 + t * 2.2) * size * 0.24;
      ctx.beginPath();
      ctx.moveTo(cx - offset, py);
      ctx.lineTo(cx + offset, py);
      ctx.stroke();
    }
  } else if (iconType === 'anatomy') {
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.3, size * 0.13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.15);
    ctx.lineTo(cx, cy + size * 0.22);
    ctx.moveTo(cx - size * 0.32, cy - size * 0.06);
    ctx.lineTo(cx + size * 0.32, cy - size * 0.06);
    ctx.moveTo(cx, cy + size * 0.22);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.45);
    ctx.moveTo(cx, cy + size * 0.22);
    ctx.lineTo(cx + size * 0.2, cy + size * 0.45);
    ctx.stroke();
  } else if (iconType === 'planetary' || iconType === 'planet') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.15, size * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.52, size * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (iconType === 'prev') {
    for (let k = -1; k <= 0; k++) {
      const ox = cx + k * size * 0.26 + size * 0.1;
      ctx.beginPath();
      ctx.moveTo(ox + size * 0.16, cy - size * 0.26);
      ctx.lineTo(ox - size * 0.12, cy);
      ctx.lineTo(ox + size * 0.16, cy + size * 0.26);
      ctx.stroke();
    }
  } else if (iconType === 'next') {
    for (let k = 0; k <= 1; k++) {
      const ox = cx + k * size * 0.26 - size * 0.14;
      ctx.beginPath();
      ctx.moveTo(ox - size * 0.14, cy - size * 0.26);
      ctx.lineTo(ox + size * 0.14, cy);
      ctx.lineTo(ox - size * 0.14, cy + size * 0.26);
      ctx.stroke();
    }
  } else if (iconType === 'warp') {
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.08, cy - size * 0.4);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.02);
    ctx.lineTo(cx + size * 0.02, cy + size * 0.02);
    ctx.lineTo(cx - size * 0.1, cy + size * 0.4);
    ctx.lineTo(cx + size * 0.24, cy - size * 0.04);
    ctx.lineTo(cx + size * 0.02, cy - size * 0.04);
    ctx.closePath();
    ctx.fill();
  } else if (iconType === 'mission' || iconType === 'universe') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.44);
    ctx.lineTo(cx, cy + size * 0.44);
    ctx.moveTo(cx - size * 0.44, cy);
    ctx.lineTo(cx + size * 0.44, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'mode') {
    ctx.beginPath();
    ctx.arc(cx - size * 0.14, cy, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + size * 0.14, cy, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

const EPOCH_META = [
  { id: 0, label: 'BANG', color: '#f43f5e' },
  { id: 1, label: 'PLASMA', color: '#fb923c' },
  { id: 2, label: 'STARS', color: '#38bdf8' },
  { id: 3, label: 'GALAXY', color: '#c084fc' },
  { id: 4, label: 'SOLAR', color: '#fbbf24' },
  { id: 5, label: 'EARTH', color: '#34d399' }
];

const EPOCH_BRIDGE_LIGHTING = {
  0: { key: 0xa855f7, rim: 0x38bdf8, canopy: 0x818cf8 },
  1: { key: 0xfb923c, rim: 0x38bdf8, canopy: 0xf97316 },
  2: { key: 0x60a5fa, rim: 0xa855f7, canopy: 0x38bdf8 },
  3: { key: 0xfbbf24, rim: 0xec4899, canopy: 0xc084fc },
  4: { key: 0xfde047, rim: 0x22d3ee, canopy: 0x38bdf8 },
  5: { key: 0x34d399, rim: 0x38bdf8, canopy: 0x10b981 }
};

const SHORT_OBJECTIVE_CUES = [
  'IGNITE STARS',
  'FORGE ATOMS',
  'MIX MONOMERS',
  'FOLD LIFE',
  'GROW CELLS',
  'SCAN & SEED',
  'OXIDIZE SEA',
  'EVOLVE MIND',
  'BUILD VESSEL',
  'AWAKEN'
];

export class CockpitRig {
  constructor(aspect = 16 / 9) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, aspect || 16 / 9, 0.05, 50);
    this.baseCameraPos = new THREE.Vector3(0, 0.06, 0.28);
    this.baseCameraLookAt = new THREE.Vector3(0, -0.14, -2.5);
    this.camera.position.copy(this.baseCameraPos);
    this.camera.lookAt(this.baseCameraLookAt);

    this.cockpitGroup = new THREE.Group();
    this.cockpitGroup.visible = false;
    this.scene.add(this.cockpitGroup);

    this.visible = false;
    this.deploymentProgress = 0;
    this.targetDeployment = 0;

    this.interactiveButtons = [];
    this.interactiveScreens = [];
    this.interactiveHolograms = [];
    this.hoveredButtonId = null;
    this.hoveredScreenZone = null;
    this.raycaster = new THREE.Raycaster();
    this.dollyState = null;

    this.texturesToDispose = [];
    this.screens = {};
    this.buttonPressStates = new Map();
    this.screenAnimTime = 0;
    this.lastAnimDraw = -1;

    // Head-tracking parallax + Warp G-force kickback state
    this.pointerNdc = { x: 0, y: 0 };
    this.smoothParallax = { x: 0, y: 0 };
    this.warpKick = 0;

    // 3D Animated Holo & Mechanical references
    this.holoRig = {};
    this.throttleArmPivot = null;
    this.safetyCoverPivot = null;
    this.epochShipToken = null;
    this.throttleNotches = [];

    this.pendingTelemetry = {
      currentEpoch: 1,
      cosmicAgeYears: 100,
      simulationMode: 'campaign',
      elements: {},
      compounds: {},
      foldedProteins: [],
      assembledOrganelles: [],
      differentiatedCells: [],
      engineeredTissues: [],
      assembledBonesCount: 0,
      bioprintedTissues: {},
      systemicO2DeliveryMlMin: 0,
      targetPlanet: { name: 'Earth', habitabilityScore: 88, gravityG: 1.0 },
      era: 'HADEAN',
      atmosphere: { oxygen: 0.1 },
      nextObjective: { stepIndex: 1, totalSteps: 10, deckId: 'universe' },
      speed: 1,
      isPaused: false
    };

    this.hullMicroTex = createHullMicroTexture();
    this.texturesToDispose.push(this.hullMicroTex);

    this.hullMat = new THREE.MeshStandardMaterial({
      color: 0x0c1322,
      metalness: 0.82,
      roughness: 0.34,
      bumpMap: this.hullMicroTex,
      bumpScale: 0.004,
      roughnessMap: this.hullMicroTex
    });
    this.trimMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.24,
      bumpMap: this.hullMicroTex,
      bumpScale: 0.003
    });

    this.setupLighting();
    this.buildCanopyStructure();
    this.buildCanopyQuartzGlass();
    this.buildLeftWing();
    this.buildCenterPedestal();
    this.buildRightWing();
    this.buildThrottleQuadrant();
    this.build3DHolograms();

    this.updateTelemetry(this.pendingTelemetry, true);
  }

  setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfb923c, 1.45);
    this.keyLight.position.set(-1.5, 2.2, 1.8);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    this.rimLight.position.set(1.8, 1.6, 1.4);
    this.scene.add(this.rimLight);

    this.consoleGlow = new THREE.PointLight(0x22d3ee, 1.35, 5.5);
    this.consoleGlow.position.set(0, -0.32, -1.2);
    this.scene.add(this.consoleGlow);
  }

  buildCanopyStructure() {
    const cyanLedMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.72
    });
    const amberLedMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.8
    });

    // Continuous curved wrap-around lower dashboard cowling behind all 3 consoles
    const curvedCowling = new THREE.Mesh(
      new THREE.CylinderGeometry(1.92, 2.04, 0.28, 40, 1, true, Math.PI * 0.68, Math.PI * 0.64),
      this.hullMat
    );
    curvedCowling.position.set(0, -0.96, 0.04);
    this.cockpitGroup.add(curvedCowling);

    // Sleek Low-Profile Inter-Console Structural Links & Wide Bubble-Canopy Side Framing
    [-1, 1].forEach((side) => {
      const bridgeFairing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.1), this.trimMat);
      bridgeFairing.position.set(side * 0.52, -0.82, -1.78);
      bridgeFairing.rotation.y = side * -0.22;
      bridgeFairing.rotation.x = -0.25;
      this.cockpitGroup.add(bridgeFairing);

      const bridgeLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.016), cyanLedMat);
      bridgeLed.position.set(side * 0.52, -0.75, -1.73);
      bridgeLed.rotation.y = side * -0.22;
      this.cockpitGroup.add(bridgeLed);

      // Cockpit Side Gunwales (widened outside sightlines for 85%+ panoramic sky)
      const sideBolster = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 1.05), this.hullMat);
      sideBolster.position.set(side * 1.48, -0.78, -1.06);
      sideBolster.rotation.y = side * -0.14;
      this.cockpitGroup.add(sideBolster);
    });

    // Slimmer, Wider Armored Canopy A-Pillars for Panoramic Bubble Visibility
    const pillarGeo = new THREE.BoxGeometry(0.072, 2.15, 0.11);
    [-1, 1].forEach((side) => {
      const pillar = new THREE.Mesh(pillarGeo, this.hullMat);
      pillar.position.set(side * 1.44, 0.06, -1.56);
      pillar.rotation.z = side * 0.18;
      pillar.rotation.y = side * -0.24;
      this.cockpitGroup.add(pillar);

      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.36, 0.14), this.trimMat);
      gusset.position.set(side * 1.44, -0.68, -1.52);
      gusset.rotation.z = side * -0.42;
      this.cockpitGroup.add(gusset);

      const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.014, 2.05, 0.03), cyanLedMat);
      innerRib.position.set(side * 1.39, 0.06, -1.53);
      innerRib.rotation.z = side * 0.18;
      innerRib.rotation.y = side * -0.24;
      this.cockpitGroup.add(innerRib);
    });

    // High, Slim Overhead Canopy Truss & Overhead Command Switch Bank
    const arch = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.085, 0.22), this.trimMat);
    arch.position.set(0, 0.9, -1.5);
    arch.rotation.x = 0.22;
    this.cockpitGroup.add(arch);

    for (let k = -3; k <= 3; k++) {
      const microLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.01, 0.018),
        Math.abs(k) % 2 === 0 ? cyanLedMat : amberLedMat
      );
      microLed.position.set(k * 0.11, 0.86, -1.43);
      microLed.rotation.x = 0.22;
      this.cockpitGroup.add(microLed);
    }
  }

  buildCanopyQuartzGlass() {
    this.canopyUniforms = {
      time: { value: 0 },
      tintColor: { value: new THREE.Color(0x38bdf8) },
      plasmaIntensity: { value: 0.4 }
    };

    const canopyMat = new THREE.ShaderMaterial({
      uniforms: this.canopyUniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 tintColor;
        uniform float plasmaIntensity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;

        float hexGrid(vec2 p) {
          p *= vec2(1.0, 1.732);
          vec2 a = mod(p, vec2(1.0, 1.0)) - 0.5;
          vec2 b = mod(p - vec2(0.5, 0.5), vec2(1.0, 1.0)) - 0.5;
          float d = min(dot(a, a), dot(b, b));
          return smoothstep(0.21, 0.24, d);
        }

        void main() {
          vec2 centered = (vUv - 0.5) * vec2(1.6, 1.0);
          float dist = length(centered);

          // Diegetic peripheral Flight Horizon & Attitude Pitch Ticks (clear center aperture)
          float sideBand = smoothstep(0.38, 0.44, abs(centered.x)) * (1.0 - smoothstep(0.62, 0.7, abs(centered.x)));
          float vBand = 1.0 - smoothstep(0.2, 0.3, abs(centered.y));
          float tickLine = smoothstep(0.006, 0.001, abs(fract(centered.y * 14.0) - 0.5))
                         * smoothstep(0.04, 0.01, abs(abs(centered.x) - 0.48));
          float horizonTick = sideBand * vBand * tickLine;

          float edgeMask = smoothstep(0.48, 0.88, dist);
          float hex = hexGrid(vUv * vec2(44.0, 26.0));
          float fresnel = pow(max(0.0001, 1.0 - abs(dot(vNormal, vViewDir))), 2.2);
          float ripple = 0.5 + 0.5 * sin(vUv.y * 18.0 - time * 2.5 + vUv.x * 8.0);

          vec3 col = tintColor * (edgeMask * (fresnel * 0.52 + hex * 0.32 + ripple * plasmaIntensity * 0.26) + horizonTick * 0.85);
          float alpha = clamp(edgeMask * (0.04 + hex * 0.05 + fresnel * 0.12) + horizonTick * 0.16, 0.0, 0.24);
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false
    });

    const canopyGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 1.85, 36, 1, true, Math.PI * 0.68, Math.PI * 0.64),
      canopyMat
    );
    canopyGlass.position.set(0, 0.05, 0.06);
    // Keep canopy glass completely non-blocking for raycaster
    canopyGlass.raycast = () => {};
    this.cockpitGroup.add(canopyGlass);
  }

  createPhysicalButton({
    id,
    title,
    iconType,
    iconEmoji = '✨',
    accentHex = '#22d3ee',
    action,
    targetView = null,
    consoleSide = 'center',
    delta = 0,
    label,
    position,
    width = 0.29,
    height = 0.095,
    parent
  }) {
    const group = new THREE.Group();
    group.position.copy(position);

    const bezelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.02, height + 0.02, 0.024),
      this.hullMat
    );
    group.add(bezelMesh);

    const { canvas, ctx, texture } = makeTextureSurface(256, 92);
    this.texturesToDispose.push(texture);

    const drawFace = (isHovered = false) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fillRoundRect(
        ctx,
        3,
        3,
        canvas.width - 6,
        canvas.height - 6,
        14,
        isHovered ? '#0f2744' : '#071122',
        accentHex,
        isHovered ? 4 : 2.5
      );

      ctx.save();
      ctx.globalAlpha = isHovered ? 0.28 : 0.16;
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(48, 46, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawVectorIcon(ctx, iconType, 48, 46, 36, isHovered ? '#ffffff' : accentHex, 0);

      ctx.fillStyle = isHovered ? '#ffffff' : '#e2e8f0';
      ctx.font = 'bold 21px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 88, 47);

      texture.needsUpdate = true;
    };

    drawFace(false);

    const capMat = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: new THREE.Color(accentHex),
      emissiveMap: texture,
      emissiveIntensity: 0.48,
      metalness: 0.25,
      roughness: 0.4
    });

    const capMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.032), capMat);
    const baseZ = 0.012;
    capMesh.position.z = baseZ;

    capMesh.userData = {
      isCockpitButton: true,
      id,
      action,
      targetView,
      consoleSide,
      delta,
      icon: iconEmoji,
      shortTitle: title,
      label: label || title,
      accentHex,
      baseZ,
      drawFace
    };

    group.add(capMesh);
    parent.add(group);
    this.interactiveButtons.push(capMesh);
    this.buttonPressStates.set(id, 0);
    return capMesh;
  }

  buildConsolePanelFrame(wingGroup, screenW, screenH, accentColor, screenKey, texW, texH) {
    // Slim machined lower button deck (leaves holographic glass screen floating frameless above)
    const lowerTray = new THREE.Mesh(
      new THREE.BoxGeometry(screenW + 0.08, 0.14, 0.065),
      this.hullMat
    );
    lowerTray.position.set(0, -0.175, -0.032);
    wingGroup.add(lowerTray);

    // Subtle smoked-glass holographic MFD backing plane so space lightly bleeds through
    const smokedGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW + 0.02, screenH + 0.02),
      new THREE.MeshBasicMaterial({
        color: 0x030814,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    smokedGlass.position.set(0, 0.08, 0.002);
    smokedGlass.raycast = () => {};
    wingGroup.add(smokedGlass);

    // Razor-thin laser-etched neon perimeter rim bars
    const rimMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.72
    });
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.024, 0.007, 0.01), rimMat);
    topRail.position.set(0, 0.08 + screenH * 0.5 + 0.006, 0.005);
    wingGroup.add(topRail);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.024, 0.007, 0.01), rimMat);
    botRail.position.set(0, 0.08 - screenH * 0.5 - 0.006, 0.005);
    wingGroup.add(botRail);
    [-1, 1].forEach((side) => {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.007, screenH + 0.018, 0.01), rimMat);
      sideRail.position.set(side * (screenW * 0.5 + 0.008), 0.08, 0.005);
      wingGroup.add(sideRail);
    });

    const surface = makeTextureSurface(texW, texH);
    this.texturesToDispose.push(surface.texture);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      new THREE.MeshBasicMaterial({
        map: surface.texture,
        transparent: true,
        opacity: 0.94
      })
    );
    screenMesh.position.set(0, 0.08, 0.008);
    screenMesh.userData = {
      isCockpitScreen: true,
      screenKey
    };
    wingGroup.add(screenMesh);
    this.interactiveScreens.push(screenMesh);

    this.screens[screenKey] = {
      ...surface,
      mesh: screenMesh
    };
  }

  buildLeftWing() {
    this.leftWing = new THREE.Group();
    this.leftWing.position.set(-0.98, -0.63, -1.68);
    this.leftWing.rotation.set(-0.26, 0.42, 0.04);

    this.buildConsolePanelFrame(this.leftWing, 0.66, 0.38, 0x38bdf8, 'left', 512, 300);

    this.createPhysicalButton({
      id: 'btn_particle',
      title: 'PHYSICS',
      iconType: 'physics',
      iconEmoji: '⚛️',
      accentHex: '#38bdf8',
      action: 'launch_lab',
      targetView: 'particle',
      consoleSide: 'left',
      label: 'Physics Lab',
      position: new THREE.Vector3(-0.165, -0.18, 0.015),
      width: 0.31,
      height: 0.1,
      parent: this.leftWing
    });

    this.createPhysicalButton({
      id: 'btn_chemistry',
      title: 'CHEMISTRY',
      iconType: 'chemistry',
      iconEmoji: '⚗️',
      accentHex: '#34d399',
      action: 'launch_lab',
      targetView: 'chemistry',
      consoleSide: 'left',
      label: 'Chemistry Lab',
      position: new THREE.Vector3(0.165, -0.18, 0.015),
      width: 0.31,
      height: 0.1,
      parent: this.leftWing
    });

    this.cockpitGroup.add(this.leftWing);
  }

  buildCenterPedestal() {
    this.centerPedestal = new THREE.Group();
    this.centerPedestal.position.set(0, -0.69, -1.66);
    this.centerPedestal.rotation.set(-0.32, 0, 0);

    this.buildConsolePanelFrame(this.centerPedestal, 0.84, 0.32, 0xc084fc, 'center', 640, 260);

    // 3D Curved Epoch Track Arc + Sliding Miniature Starship Token along upper bezel
    const railArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.0045, 8, 36, Math.PI * 0.24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
    );
    railArc.position.set(0, -0.37, 0.022);
    railArc.rotation.z = Math.PI * 0.38;
    this.centerPedestal.add(railArc);

    this.epochShipToken = new THREE.Mesh(
      new THREE.ConeGeometry(0.014, 0.036, 4),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.85,
        metalness: 0.7,
        roughness: 0.2
      })
    );
    this.epochShipToken.position.set(-0.2, 0.25, 0.028);
    this.epochShipToken.rotation.z = -Math.PI / 2;
    this.centerPedestal.add(this.epochShipToken);

    this.createPhysicalButton({
      id: 'btn_prev_epoch',
      title: 'PREV',
      iconType: 'prev',
      iconEmoji: '⏮️',
      accentHex: '#94a3b8',
      action: 'step_epoch',
      delta: -1,
      consoleSide: 'center',
      label: 'Previous Epoch',
      position: new THREE.Vector3(-0.34, -0.155, 0.015),
      width: 0.145,
      height: 0.088,
      parent: this.centerPedestal
    });

    this.createPhysicalButton({
      id: 'btn_time_throttle',
      title: 'WARP',
      iconType: 'warp',
      iconEmoji: '⚡',
      accentHex: '#38bdf8',
      action: 'cycle_speed',
      consoleSide: 'center',
      label: 'Time Warp Speed',
      position: new THREE.Vector3(-0.175, -0.155, 0.015),
      width: 0.155,
      height: 0.088,
      parent: this.centerPedestal
    });

    this.createPhysicalButton({
      id: 'btn_primary_mission',
      title: 'GOAL',
      iconType: 'mission',
      iconEmoji: '🎯',
      accentHex: '#f59e0b',
      action: 'primary_mission',
      consoleSide: 'center',
      label: 'Launch Next Goal',
      position: new THREE.Vector3(0.0, -0.155, 0.015),
      width: 0.17,
      height: 0.088,
      parent: this.centerPedestal
    });

    // Hinged Translucent Protective Safety Flip-Cover over the GOAL keycap
    this.safetyCoverPivot = new THREE.Group();
    this.safetyCoverPivot.position.set(0.0, -0.105, 0.03);
    const coverLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.165, 0.085, 0.008),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.16,
        depthWrite: false
      })
    );
    coverLid.position.set(0, -0.045, 0.004);
    coverLid.raycast = () => {}; // Never block clicking the physical button underneath
    this.safetyCoverPivot.add(coverLid);
    this.safetyCoverPivot.rotation.x = -1.35; // Hinged open for clear visibility
    this.centerPedestal.add(this.safetyCoverPivot);

    this.createPhysicalButton({
      id: 'btn_next_epoch',
      title: 'NEXT',
      iconType: 'next',
      iconEmoji: '⏭️',
      accentHex: '#22d3ee',
      action: 'step_epoch',
      delta: 1,
      consoleSide: 'center',
      label: 'Next Epoch',
      position: new THREE.Vector3(0.175, -0.155, 0.015),
      width: 0.155,
      height: 0.088,
      parent: this.centerPedestal
    });

    this.createPhysicalButton({
      id: 'btn_mode_switch',
      title: 'MODE',
      iconType: 'mode',
      iconEmoji: '🔄',
      accentHex: '#c084fc',
      action: 'toggle_mode',
      consoleSide: 'center',
      label: 'Campaign / Science Mode',
      position: new THREE.Vector3(0.34, -0.155, 0.015),
      width: 0.145,
      height: 0.088,
      parent: this.centerPedestal
    });

    this.cockpitGroup.add(this.centerPedestal);
  }

  buildRightWing() {
    this.rightWing = new THREE.Group();
    this.rightWing.position.set(0.98, -0.63, -1.68);
    this.rightWing.rotation.set(-0.26, -0.42, -0.04);

    this.buildConsolePanelFrame(this.rightWing, 0.66, 0.38, 0x2dd4bf, 'right', 512, 300);

    this.createPhysicalButton({
      id: 'btn_biology',
      title: 'BIOLOGY',
      iconType: 'biology',
      iconEmoji: '🧬',
      accentHex: '#2dd4bf',
      action: 'launch_lab',
      targetView: 'biology',
      consoleSide: 'right',
      label: 'Biology Lab',
      position: new THREE.Vector3(-0.225, -0.18, 0.015),
      width: 0.21,
      height: 0.1,
      parent: this.rightWing
    });

    this.createPhysicalButton({
      id: 'btn_anatomy',
      title: 'ANATOMY',
      iconType: 'anatomy',
      iconEmoji: '🫀',
      accentHex: '#f43f5e',
      action: 'launch_lab',
      targetView: 'anatomy',
      consoleSide: 'right',
      label: 'Human Anatomy Lab',
      position: new THREE.Vector3(0.0, -0.18, 0.015),
      width: 0.21,
      height: 0.1,
      parent: this.rightWing
    });

    this.createPhysicalButton({
      id: 'btn_planetary',
      title: 'PLANET',
      iconType: 'planet',
      iconEmoji: '🌍',
      accentHex: '#60a5fa',
      action: 'launch_lab',
      targetView: 'planetary',
      consoleSide: 'right',
      label: 'Planetary Biosphere',
      position: new THREE.Vector3(0.225, -0.18, 0.015),
      width: 0.21,
      height: 0.1,
      parent: this.rightWing
    });

    this.cockpitGroup.add(this.rightWing);
  }

  buildThrottleQuadrant() {
    const quadrantGroup = new THREE.Group();
    quadrantGroup.position.set(-0.54, -0.8, -1.62);
    quadrantGroup.rotation.set(-0.22, 0.22, 0);
    quadrantGroup.scale.setScalar(0.84);

    // Quadrant base housing
    const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.17), this.hullMat);
    quadrantGroup.add(baseBlock);

    // 4 Illuminated Warp Detent LEDs (Pause, 1x, 5x, 25x)
    this.throttleNotches = [];
    for (let i = 0; i < 4; i++) {
      const notch = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.008, 0.012),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xf59e0b : 0x22d3ee })
      );
      notch.position.set(-0.044, 0.048, 0.05 - i * 0.035);
      quadrantGroup.add(notch);
      this.throttleNotches.push(notch);
    }

    // Rotating Chrono-Drive Lever Arms + Glowing T-Handle
    this.throttleArmPivot = new THREE.Group();
    this.throttleArmPivot.position.set(0, 0.035, 0);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.13, 12), this.trimMat);
    arm.position.y = 0.065;
    this.throttleArmPivot.add(arm);

    const tGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 14), this.trimMat);
    tGrip.rotation.z = Math.PI / 2;
    tGrip.position.y = 0.13;
    this.throttleArmPivot.add(tGrip);

    const gripGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.025, 14),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    gripGlow.rotation.z = Math.PI / 2;
    gripGlow.position.y = 0.13;
    this.throttleArmPivot.add(gripGlow);

    quadrantGroup.add(this.throttleArmPivot);

    // Invisible raycast proxy for clicking the 3D Throttle Lever
    const throttleHit = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    throttleHit.position.set(0, 0.1, 0);
    throttleHit.userData = {
      isCockpitHologram: true,
      id: 'holo_throttle',
      action: 'cycle_speed',
      consoleSide: 'center',
      icon: '⚡',
      shortTitle: 'WARP LEVER',
      label: 'Chrono-Drive Throttle'
    };
    quadrantGroup.add(throttleHit);
    this.interactiveHolograms.push(throttleHit);

    this.cockpitGroup.add(quadrantGroup);
  }

  addEmitterBaseAndBeam(parentGroup, localPos, hexColor) {
    const emitterGroup = new THREE.Group();
    emitterGroup.position.copy(localPos);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.056, 0.014, 24),
      this.trimMat
    );
    emitterGroup.add(pad);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0035, 8, 28),
      new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.009;
    emitterGroup.add(ring);

    const coneBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.16, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.075,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    coneBeam.rotation.x = Math.PI;
    coneBeam.position.y = 0.08;
    coneBeam.raycast = () => {};
    emitterGroup.add(coneBeam);

    parentGroup.add(emitterGroup);
    return emitterGroup;
  }

  registerHoloHitProxy(parent, radius, userData) {
    const proxy = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 10, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    proxy.userData = { isCockpitHologram: true, ...userData };
    parent.add(proxy);
    this.interactiveHolograms.push(proxy);
  }

  build3DHolograms() {
    // 1. LEFT CONSOLE: 3D Bohr Quantum Atom + 3D Molecular Crystal Lattice
    const atomEmitter = this.addEmitterBaseAndBeam(
      this.leftWing,
      new THREE.Vector3(-0.165, 0.295, -0.005),
      0x38bdf8
    );
    const atomGroup = new THREE.Group();
    atomGroup.position.y = 0.105;
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    atomGroup.add(nucleus);

    const electronPivots = [];
    for (let i = 0; i < 3; i++) {
      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.set(0.75 + i * 0.65, i * 1.05, i * 0.45);
      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.0022, 6, 36),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending
        })
      );
      orbitPivot.add(orbitRing);

      const electron = new THREE.Mesh(
        new THREE.SphereGeometry(0.0075, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      orbitPivot.add(electron);
      electronPivots.push({ pivot: orbitPivot, electron, radius: 0.068, speed: 2.2 + i * 0.8 });
      atomGroup.add(orbitPivot);
    }
    this.registerHoloHitProxy(atomGroup, 0.085, {
      id: 'holo_particle',
      action: 'launch_lab',
      targetView: 'particle',
      consoleSide: 'left',
      icon: '⚛️',
      shortTitle: 'PHYSICS',
      label: 'Physics Lab'
    });
    atomEmitter.add(atomGroup);

    const chemEmitter = this.addEmitterBaseAndBeam(
      this.leftWing,
      new THREE.Vector3(0.165, 0.295, -0.005),
      0x34d399
    );
    const latticeGroup = new THREE.Group();
    latticeGroup.position.y = 0.105;
    const latticeCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.056, 0),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending
      })
    );
    latticeGroup.add(latticeCore);
    const innerAtom = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.85 })
    );
    latticeGroup.add(innerAtom);
    this.registerHoloHitProxy(latticeGroup, 0.085, {
      id: 'holo_chemistry',
      action: 'launch_lab',
      targetView: 'chemistry',
      consoleSide: 'left',
      icon: '⚗️',
      shortTitle: 'CHEMISTRY',
      label: 'Chemistry Lab'
    });
    chemEmitter.add(latticeGroup);

    // 2. CENTER PEDESTAL: 3D Holographic Planet Orrery Projector
    const orreryEmitter = this.addEmitterBaseAndBeam(
      this.centerPedestal,
      new THREE.Vector3(0, 0.255, -0.005),
      0xc084fc
    );
    const orreryGroup = new THREE.Group();
    orreryGroup.position.y = 0.1;
    const holoPlanetWire = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending
      })
    );
    orreryGroup.add(holoPlanetWire);

    const holoPlanetRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.0025, 6, 36),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending
      })
    );
    holoPlanetRing.rotation.x = Math.PI * 0.42;
    orreryGroup.add(holoPlanetRing);

    const holoProbe = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    orreryGroup.add(holoProbe);
    this.registerHoloHitProxy(orreryGroup, 0.09, {
      id: 'holo_planet_orrery',
      action: 'cycle_planet_or_era',
      consoleSide: 'center',
      icon: '🪐',
      shortTitle: 'SCAN WORLD',
      label: 'Cycle World / Era'
    });
    orreryEmitter.add(orreryGroup);

    // 3. RIGHT CONSOLE: 3D DNA Double Helix + Beating Cardiac Core + Biosphere Shell
    const bioEmitter = this.addEmitterBaseAndBeam(
      this.rightWing,
      new THREE.Vector3(-0.21, 0.295, -0.005),
      0x2dd4bf
    );
    const dnaGroup = new THREE.Group();
    dnaGroup.position.y = 0.105;
    const rungGeo = new THREE.CylinderGeometry(0.002, 0.002, 0.052, 6);
    const nucGeo = new THREE.SphereGeometry(0.006, 8, 8);
    const strandMatA = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });
    const strandMatB = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 8; i++) {
      const y = (i - 3.5) * 0.017;
      const angle = i * 0.75;
      const dx = Math.cos(angle) * 0.026;
      const dz = Math.sin(angle) * 0.026;
      const n1 = new THREE.Mesh(nucGeo, strandMatA);
      n1.position.set(dx, y, dz);
      dnaGroup.add(n1);
      const n2 = new THREE.Mesh(nucGeo, strandMatB);
      n2.position.set(-dx, y, -dz);
      dnaGroup.add(n2);
      const rung = new THREE.Mesh(rungGeo, strandMatA);
      rung.position.set(0, y, 0);
      rung.rotation.z = Math.PI / 2;
      rung.rotation.y = -angle;
      dnaGroup.add(rung);
    }
    this.registerHoloHitProxy(dnaGroup, 0.08, {
      id: 'holo_biology',
      action: 'launch_lab',
      targetView: 'biology',
      consoleSide: 'right',
      icon: '🧬',
      shortTitle: 'BIOLOGY',
      label: 'Biology Lab'
    });
    bioEmitter.add(dnaGroup);

    const anatEmitter = this.addEmitterBaseAndBeam(
      this.rightWing,
      new THREE.Vector3(0.0, 0.295, -0.005),
      0xf43f5e
    );
    const heartGroup = new THREE.Group();
    heartGroup.position.y = 0.105;
    const heartCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.036, 1),
      new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        wireframe: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending
      })
    );
    heartGroup.add(heartCore);
    this.registerHoloHitProxy(heartGroup, 0.08, {
      id: 'holo_anatomy',
      action: 'launch_lab',
      targetView: 'anatomy',
      consoleSide: 'right',
      icon: '🫀',
      shortTitle: 'ANATOMY',
      label: 'Anatomy Lab'
    });
    anatEmitter.add(heartGroup);

    const planetEmitter = this.addEmitterBaseAndBeam(
      this.rightWing,
      new THREE.Vector3(0.21, 0.295, -0.005),
      0x60a5fa
    );
    const domeGroup = new THREE.Group();
    domeGroup.position.y = 0.095;
    const bioDome = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.05, 1),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending
      })
    );
    domeGroup.add(bioDome);
    this.registerHoloHitProxy(domeGroup, 0.08, {
      id: 'holo_planetary',
      action: 'launch_lab',
      targetView: 'planetary',
      consoleSide: 'right',
      icon: '🌍',
      shortTitle: 'PLANET',
      label: 'Planetary Biosphere'
    });
    planetEmitter.add(domeGroup);

    this.holoRig = {
      atomGroup,
      electronPivots,
      latticeGroup,
      orreryGroup,
      holoPlanetWire,
      holoProbe,
      dnaGroup,
      heartGroup,
      domeGroup
    };
  }

  setPointerNdc(ndcX, ndcY) {
    this.pointerNdc.x = Math.max(-1, Math.min(1, ndcX || 0));
    this.pointerNdc.y = Math.max(-1, Math.min(1, ndcY || 0));
  }

  triggerWarpKickback() {
    this.warpKick = 1.0;
  }

  setVisible(visible, animateDeploy = false) {
    this.visible = Boolean(visible);
    if (!this.visible) {
      this.targetDeployment = 0;
      this.deploymentProgress = 0;
      this.cockpitGroup.visible = false;
      this.dollyState = null;
      this.camera.position.copy(this.baseCameraPos);
      this.camera.lookAt(this.baseCameraLookAt);
      return;
    }

    this.cockpitGroup.visible = true;
    this.targetDeployment = 1;
    this.deploymentProgress = animateDeploy ? 0.02 : 1;
  }

  isVisible() {
    return this.visible;
  }

  updateTelemetry(snapshot = {}, force = false) {
    this.pendingTelemetry = { ...this.pendingTelemetry, ...snapshot };
    if (force) {
      this.redrawAllMonitors();
    }
  }

  redrawAllMonitors() {
    const s = this.pendingTelemetry || {};
    this.drawLeftMonitor(s);
    this.drawCenterMonitor(s);
    this.drawRightMonitor(s);
  }

  drawLeftMonitor(s) {
    const scr = this.screens.left;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = this.screenAnimTime;
    const elements = s.elements || {};
    const compounds = s.compounds || {};
    const hoveredId = this.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 10, 22, 0.72)', '#0ea5e9', 2.5);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(256, 18);
    ctx.lineTo(256, 282);
    ctx.stroke();

    if (hoveredId === 'scr_particle' || hoveredId === 'holo_particle') {
      fillRoundRect(ctx, 12, 12, 236, 276, 12, 'rgba(56,189,248,0.12)', '#38bdf8', 2);
    } else if (hoveredId === 'scr_chemistry' || hoveredId === 'holo_chemistry') {
      fillRoundRect(ctx, 264, 12, 236, 276, 12, 'rgba(52,211,153,0.12)', '#34d399', 2);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHYSICS', 130, 32);

    const ax = 130;
    const ay = 132;
    const pulseR = 11 + Math.sin(t * 3.5) * 2.2;
    const nucGlow = ctx.createRadialGradient(ax, ay, 2, ax, ay, 36);
    nucGlow.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
    nucGlow.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = nucGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(ax, ay, pulseR, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const rot = (i * Math.PI) / 3 + t * 0.25;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 25, 0, 0, Math.PI * 2);
      ctx.stroke();

      const eAngle = t * (2.0 + i * 0.65) + i * 2.1;
      const ex = Math.cos(eAngle) * 68;
      const ey = Math.sin(eAngle) * 25;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const elList = [
      ['H', elements.hydrogen || 0, '#38bdf8'],
      ['He', elements.helium || 0, '#fbbf24'],
      ['C', elements.carbon || 0, '#34d399'],
      ['N', elements.nitrogen || 0, '#818cf8'],
      ['O', elements.oxygen || 0, '#fb7185'],
      ['Fe', elements.iron || 0, '#f97316']
    ];
    elList.forEach(([sym, count, col], idx) => {
      const ox = 36 + idx * 37;
      const oy = 250;
      const active = count > 0;
      ctx.fillStyle = active ? col : '#1e293b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 13, 0, Math.PI * 2);
      ctx.fill();
      if (!active) ctx.stroke();

      ctx.fillStyle = active ? '#040a16' : '#64748b';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, ox, oy + 1);
    });

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHEMISTRY', 382, 32);

    const fx = 382;
    const fy = 136;
    const molScore = [
      compounds.water,
      compounds.glycine,
      compounds.phospholipid || compounds.lipid,
      compounds.heme,
      compounds.dna,
      compounds.glucose
    ].filter((v) => (v || 0) > 0).length;

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.2)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(fx, fy, 70, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(fx, fy, 70, -Math.PI / 2, -Math.PI / 2 + Math.max(0.12, molScore / 6) * Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
    ctx.beginPath();
    ctx.moveTo(fx - 26, fy + 10);
    ctx.lineTo(fx - 42, fy + 44);
    ctx.lineTo(fx + 42, fy + 44);
    ctx.lineTo(fx + 26, fy + 10);
    ctx.closePath();
    ctx.fill();

    for (let b = 0; b < 5; b++) {
      const prog = (t * 0.75 + b * 0.2) % 1.0;
      const bx = fx + Math.sin(b * 2.4 + t * 2) * 14 * (1 - prog);
      const by = fy + 40 - prog * 68;
      ctx.fillStyle = b % 2 === 0 ? '#6ee7b7' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 + (1 - prog) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(fx - 14, fy - 42);
    ctx.lineTo(fx + 14, fy - 42);
    ctx.moveTo(fx - 10, fy - 42);
    ctx.lineTo(fx - 10, fy - 14);
    ctx.lineTo(fx - 44, fy + 45);
    ctx.lineTo(fx + 44, fy + 45);
    ctx.lineTo(fx + 10, fy - 14);
    ctx.lineTo(fx + 10, fy - 42);
    ctx.stroke();
    ctx.restore();

    for (let m = 0; m < 6; m++) {
      const active = m < molScore;
      ctx.fillStyle = active ? '#34d399' : '#1e293b';
      ctx.beginPath();
      ctx.arc(312 + m * 28, 250, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    texture.needsUpdate = true;
  }

  drawCenterMonitor(s) {
    const scr = this.screens.center;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = this.screenAnimTime;
    const currentEpoch = s.currentEpoch ?? 1;
    const hoveredId = this.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 8, 20, 0.72)', '#a855f7', 2.5);

    const nodes = EPOCH_META.map((ep, idx) => {
      const nx = 68 + idx * 100;
      const ny = 68 - Math.sin((idx / 5) * Math.PI) * 22;
      return { ...ep, x: nx, y: ny };
    });

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    nodes.forEach((n, idx) => {
      if (idx === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.stroke();

    if (currentEpoch > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      nodes.slice(0, currentEpoch + 1).forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.stroke();
    }

    nodes.forEach((n, idx) => {
      const isActive = idx === currentEpoch;
      const isHovered = hoveredId === `scr_epoch_${idx}`;
      const r = isActive ? 20 : isHovered ? 18 : 14;

      if (isActive) {
        const pulse = 22 + Math.sin(t * 4) * 5;
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isActive || isHovered ? '#0f2744' : '#091224';
      ctx.strokeStyle = isActive ? '#ffffff' : isHovered ? '#22d3ee' : n.color;
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const iconKind =
        idx === 0 ? 'mission' : idx === 1 ? 'warp' : idx === 2 ? 'physics' : idx === 3 ? 'universe' : idx === 4 ? 'mode' : 'planet';
      drawVectorIcon(ctx, iconKind, n.x, n.y, r * 1.15, isActive ? '#ffffff' : n.color, t);

      ctx.fillStyle = isActive ? '#ffffff' : '#94a3b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 34);
    });

    ctx.strokeStyle = 'rgba(168, 85, 247, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, 122);
    ctx.lineTo(620, 122);
    ctx.stroke();

    if (hoveredId === 'scr_planet_cycle' || hoveredId === 'holo_planet_orrery') {
      fillRoundRect(ctx, 18, 130, 290, 114, 12, 'rgba(52,211,153,0.12)', '#34d399', 2);
    }

    const planet = s.targetPlanet || { name: 'Earth', habitabilityScore: 88 };
    const habit = Math.max(0, Math.min(100, planet.habitabilityScore ?? 0));
    const gx = 92;
    const gy = 188;
    const gr = 38;
    const pColor = habit > 50 ? '#34d399' : '#fb923c';

    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(gx, gy, gr + 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(gx, gy, gr + 9, -Math.PI / 2, -Math.PI / 2 + (habit / 100) * Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();

    for (let l = -1; l <= 1; l++) {
      ctx.beginPath();
      const tilt = Math.abs(Math.sin(t * 0.7 + l * 0.8)) * gr;
      ctx.ellipse(gx, gy, Math.max(4, tilt), gr, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(gx, gy, gr, gr * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();

    const px = gx + Math.cos(t * 1.9) * (gr + 15);
    const py = gy + Math.sin(t * 1.9) * 14;
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText((planet.name || 'Earth').split(' ')[0].toUpperCase(), 156, 178);
    ctx.fillStyle = pColor;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(currentEpoch === 5 ? s.era || 'EARTH' : 'TAP TO SCAN', 156, 202);

    if (hoveredId === 'scr_primary_mission') {
      fillRoundRect(ctx, 326, 130, 296, 114, 12, 'rgba(245,158,11,0.14)', '#f59e0b', 2);
    }

    const obj = s.nextObjective || { stepIndex: 1, totalSteps: 10, deckId: 'universe' };
    const stepIdx = Math.max(1, Math.min(10, obj.stepIndex || 1));
    const mx = 388;
    const my = 188;

    for (let seg = 0; seg < 10; seg++) {
      const a0 = -Math.PI / 2 + (seg / 10) * Math.PI * 2 + 0.05;
      const a1 = -Math.PI / 2 + ((seg + 1) / 10) * Math.PI * 2 - 0.05;
      ctx.strokeStyle = seg < stepIdx ? '#fbbf24' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(mx, my, 42, a0, a1);
      ctx.stroke();
    }

    drawVectorIcon(ctx, obj.deckId || 'mission', mx, my, 42, '#fde68a', t);

    const cue = obj.isCampaignComplete
      ? 'SANDBOX'
      : obj.isReadyForBirth
      ? 'AWAKEN'
      : SHORT_OBJECTIVE_CUES[stepIdx - 1] || 'NEXT GOAL';

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('OBJECTIVE', 448, 172);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(cue, 448, 200);

    texture.needsUpdate = true;
  }

  drawRightMonitor(s) {
    const scr = this.screens.right;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = this.screenAnimTime;
    const hoveredId = this.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 10, 22, 0.72)', '#2dd4bf', 2.5);

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.2)';
    ctx.lineWidth = 1.5;
    [172, 340].forEach((vx) => {
      ctx.beginPath();
      ctx.moveTo(vx, 18);
      ctx.lineTo(vx, 282);
      ctx.stroke();
    });

    if (hoveredId === 'scr_biology' || hoveredId === 'holo_biology') {
      fillRoundRect(ctx, 10, 12, 156, 276, 12, 'rgba(45,212,191,0.12)', '#2dd4bf', 2);
    } else if (hoveredId === 'scr_anatomy' || hoveredId === 'holo_anatomy') {
      fillRoundRect(ctx, 178, 12, 156, 276, 12, 'rgba(244,63,94,0.12)', '#f43f5e', 2);
    } else if (hoveredId === 'scr_planetary' || hoveredId === 'holo_planetary') {
      fillRoundRect(ctx, 346, 12, 156, 276, 12, 'rgba(96,165,250,0.12)', '#60a5fa', 2);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BIOLOGY', 88, 32);

    const dx = 88;
    const dyTop = 58;
    const dyH = 128;
    for (let i = 0; i <= 12; i++) {
      const py = dyTop + (i / 12) * dyH;
      const phase = i * 0.55 + t * 2.6;
      const x1 = dx + Math.sin(phase) * 26;
      const x2 = dx - Math.sin(phase) * 26;

      ctx.strokeStyle = i % 2 === 0 ? '#5eead4' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, py);
      ctx.lineTo(x2, py);
      ctx.stroke();

      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.arc(x1, py, 3.5, 0, Math.PI * 2);
      ctx.arc(x2, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const bioProgress =
      (s.foldedProteins?.length > 0 ? 1 : 0) +
      (s.assembledOrganelles?.length > 0 ? 1 : 0) +
      (s.differentiatedCells?.length > 0 ? 1 : 0) +
      (s.engineeredTissues?.length > 0 ? 1 : 0);

    const cxCell = 88;
    const cyCell = 238;
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 26, -Math.PI / 2, -Math.PI / 2 + (bioProgress / 4) * Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = s.seededOrganism ? '#34d399' : '#0f272a';
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('ANATOMY', 256, 32);

    const hx = 256;
    const hy = 112;
    const bones = s.assembledBonesCount || 0;
    const boneFrac = Math.min(1, bones / 206);

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.22)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(hx, hy, 54, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx, hy, 54, -Math.PI / 2, -Math.PI / 2 + boneFrac * Math.PI * 2);
    ctx.stroke();

    drawVectorIcon(ctx, 'anatomy', hx, hy, 64, '#fda4af', t);

    const beatScale = 4.5 + Math.pow(Math.max(0, Math.sin(t * 4.5)), 8) * 4.5;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx - 4, hy - 2, beatScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= 130; x += 2) {
      const px = 191 + x;
      const cycle = ((x * 0.045 - t * 2.8) % 1 + 1) % 1;
      let spike = 0;
      if (cycle > 0.35 && cycle < 0.42) spike = -14;
      else if (cycle >= 0.42 && cycle < 0.48) spike = 24;
      else if (cycle >= 0.48 && cycle < 0.54) spike = -8;
      const py = 236 - spike;
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BIOSPHERE', 424, 32);

    const bx = 424;
    const by = 138;
    const o2 = Math.min(30, s.atmosphere?.oxygen ?? 0);

    for (let w = 0; w < 2; w++) {
      const wp = (t * 0.45 + w * 0.5) % 1.0;
      ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - wp) * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 44 + wp * 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - 26);
    ctx.moveTo(bx, by - 14);
    ctx.lineTo(bx - 16, by - 28);
    ctx.moveTo(bx, by - 18);
    ctx.lineTo(bx + 16, by - 30);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(96, 165, 250, 0.2)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx, 236, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(bx, 236, 26, -Math.PI / 2, -Math.PI / 2 + Math.max(0.08, o2 / 25) * Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 12px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('O₂', bx, 237);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    texture.needsUpdate = true;
  }

  resolveScreenTouchZone(screenKey, uv) {
    if (!uv) return null;
    if (screenKey === 'left') {
      if (uv.x < 0.5) {
        return {
          id: 'scr_particle',
          action: 'launch_lab',
          targetView: 'particle',
          consoleSide: 'left',
          icon: '⚛️',
          shortTitle: 'PHYSICS',
          label: 'Physics Lab'
        };
      }
      return {
        id: 'scr_chemistry',
        action: 'launch_lab',
        targetView: 'chemistry',
        consoleSide: 'left',
        icon: '⚗️',
        shortTitle: 'CHEMISTRY',
        label: 'Chemistry Lab'
      };
    }

    if (screenKey === 'right') {
      if (uv.x < 0.34) {
        return {
          id: 'scr_biology',
          action: 'launch_lab',
          targetView: 'biology',
          consoleSide: 'right',
          icon: '🧬',
          shortTitle: 'BIOLOGY',
          label: 'Biology Lab'
        };
      }
      if (uv.x < 0.67) {
        return {
          id: 'scr_anatomy',
          action: 'launch_lab',
          targetView: 'anatomy',
          consoleSide: 'right',
          icon: '🫀',
          shortTitle: 'ANATOMY',
          label: 'Anatomy Lab'
        };
      }
      return {
        id: 'scr_planetary',
        action: 'launch_lab',
        targetView: 'planetary',
        consoleSide: 'right',
        icon: '🌍',
        shortTitle: 'PLANET',
        label: 'Planetary Biosphere'
      };
    }

    if (screenKey === 'center') {
      if (uv.y > 0.52) {
        const idx = Math.max(0, Math.min(5, Math.floor(uv.x * 6)));
        return {
          id: `scr_epoch_${idx}`,
          action: 'select_epoch',
          epochIndex: idx,
          consoleSide: 'center',
          icon: '🌌',
          shortTitle: EPOCH_META[idx].label,
          label: EPOCH_META[idx].label
        };
      }
      if (uv.x < 0.5) {
        return {
          id: 'scr_planet_cycle',
          action: 'cycle_planet_or_era',
          consoleSide: 'center',
          icon: '🪐',
          shortTitle: 'SCAN WORLD',
          label: 'Cycle World / Era'
        };
      }
      return {
        id: 'scr_primary_mission',
        action: 'primary_mission',
        consoleSide: 'center',
        icon: '🎯',
        shortTitle: 'GOAL',
        label: 'Launch Next Goal'
      };
    }

    return null;
  }

  raycast(ndcX, ndcY) {
    this.setPointerNdc(ndcX, ndcY);

    if (!this.visible) {
      this.hoveredButtonId = null;
      this.hoveredScreenZone = null;
      return null;
    }

    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    // 1. Check 10 Physical 3D Buttons first
    const hits = this.raycaster.intersectObjects(this.interactiveButtons, false);
    const nextHover = hits.length > 0 ? hits[0].object : null;
    const nextId = nextHover?.userData?.id || null;

    if (nextId !== this.hoveredButtonId) {
      if (this.hoveredButtonId) {
        const prevBtn = this.interactiveButtons.find((b) => b.userData.id === this.hoveredButtonId);
        if (prevBtn) {
          prevBtn.userData.drawFace?.(false);
          prevBtn.material.emissiveIntensity = 0.48;
        }
      }
      this.hoveredButtonId = nextId;
      if (nextHover) {
        nextHover.userData.drawFace?.(true);
        nextHover.material.emissiveIntensity = 1.25;
      }
    }

    if (nextHover) {
      this.hoveredScreenZone = null;
      return nextHover.userData;
    }

    // 2. Check Floating 3D Hologram Projectors & Physical Throttle Lever
    const holoHits = this.raycaster.intersectObjects(this.interactiveHolograms, false);
    if (holoHits.length > 0) {
      const hData = holoHits[0].object.userData;
      this.hoveredScreenZone = hData;
      return hData;
    }

    // 3. Check Interactive Touchscreens on Left / Center / Right 3D Monitors
    const screenHits = this.raycaster.intersectObjects(this.interactiveScreens, false);
    if (screenHits.length > 0) {
      const hit = screenHits[0];
      const zone = this.resolveScreenTouchZone(hit.object.userData?.screenKey, hit.uv);
      this.hoveredScreenZone = zone;
      return zone;
    }

    this.hoveredScreenZone = null;
    return null;
  }

  triggerButtonPress(buttonId, onComplete = null, directHitData = null) {
    const btn = this.interactiveButtons.find((b) => b.userData.id === buttonId);
    const hitData = btn ? btn.userData : directHitData;
    if (!hitData) {
      if (onComplete) onComplete();
      return;
    }

    if (btn) {
      this.buttonPressStates.set(buttonId, 1.0);
    }

    const { action, consoleSide } = hitData;

    if (action === 'launch_lab') {
      const targetPos =
        consoleSide === 'left'
          ? new THREE.Vector3(-0.76, -0.49, -1.06)
          : consoleSide === 'right'
          ? new THREE.Vector3(0.76, -0.49, -1.06)
          : new THREE.Vector3(0, -0.51, -1.04);

      const targetLook =
        consoleSide === 'left'
          ? new THREE.Vector3(-0.98, -0.57, -1.68)
          : consoleSide === 'right'
          ? new THREE.Vector3(0.98, -0.57, -1.68)
          : new THREE.Vector3(0, -0.61, -1.66);

      this.dollyState = {
        elapsed: 0,
        duration: 0.36,
        startPos: this.camera.position.clone(),
        targetPos,
        targetLook,
        onComplete,
        completed: false
      };
    } else if (onComplete) {
      onComplete();
    }
  }

  update(time, delta, exteriorCamera = null) {
    if (!this.visible) return;
    const dt = delta > 0 ? Math.min(delta, 0.1) : 0.016;
    this.screenAnimTime += dt;

    // 1. Animated ~20 FPS 3D CanvasTexture monitors
    if (this.screenAnimTime - this.lastAnimDraw >= 0.05) {
      this.lastAnimDraw = this.screenAnimTime;
      this.redrawAllMonitors();
    }

    // 2. Smooth cockpit slide-in deployment after Big Bang
    if (this.deploymentProgress < this.targetDeployment) {
      this.deploymentProgress = Math.min(1, this.deploymentProgress + dt * 1.8);
    }
    const easedDeploy = 1 - Math.pow(1 - this.deploymentProgress, 3);
    this.cockpitGroup.position.y = (1 - easedDeploy) * -0.85;

    // 3. Damped Warp-Jump G-force Longitudinal Kickback
    if (this.warpKick > 0) {
      this.warpKick = Math.max(0, this.warpKick - dt * 2.8);
    }
    const kickOffsetZ = Math.sin(this.warpKick * Math.PI) * 0.08;
    this.cockpitGroup.position.z = (1 - easedDeploy) * 0.65 + kickOffsetZ;

    // 4. Exterior-to-Interior Ambient & Canopy Lighting Coupling per Epoch
    const epochId = Math.max(0, Math.min(5, this.pendingTelemetry?.currentEpoch ?? 1));
    const theme = EPOCH_BRIDGE_LIGHTING[epochId] || EPOCH_BRIDGE_LIGHTING[1];
    if (this.keyLight) this.keyLight.color.lerp(new THREE.Color(theme.key), 0.06);
    if (this.rimLight) this.rimLight.color.lerp(new THREE.Color(theme.rim), 0.06);
    if (this.canopyUniforms) {
      this.canopyUniforms.time.value = this.screenAnimTime;
      this.canopyUniforms.tintColor.value.lerp(new THREE.Color(theme.canopy), 0.06);
      this.canopyUniforms.plasmaIntensity.value = epochId === 1 ? 0.9 : 0.28;
    }

    // 5. Physical 3D Chrono-Throttle Lever Angle & Safety Flip-Cover Animation
    if (this.throttleArmPivot) {
      const sp = this.pendingTelemetry?.isPaused ? 0 : this.pendingTelemetry?.speed || 1;
      const targetAngle =
        sp === 0 ? 0.52 : sp === 1 ? 0.12 : sp === 5 ? -0.26 : -0.62;
      this.throttleArmPivot.rotation.x = THREE.MathUtils.lerp(
        this.throttleArmPivot.rotation.x,
        targetAngle,
        0.15
      );
      const notchIdx = sp === 0 ? 0 : sp === 1 ? 1 : sp === 5 ? 2 : 3;
      this.throttleNotches.forEach((n, idx) => {
        n.scale.setScalar(idx === notchIdx ? 1.35 : 0.85);
      });
    }

    if (this.safetyCoverPivot) {
      const obj = this.pendingTelemetry?.nextObjective;
      const coverOpen =
        this.hoveredButtonId === 'btn_primary_mission' ||
        this.hoveredScreenZone?.id === 'scr_primary_mission' ||
        obj?.isReadyForBirth;
      const targetRotX = coverOpen ? -1.85 : -1.25;
      this.safetyCoverPivot.rotation.x = THREE.MathUtils.lerp(
        this.safetyCoverPivot.rotation.x,
        targetRotX,
        0.14
      );
    }

    // 6. Physical 3D Curved Epoch Ship Token gliding smoothly along track
    if (this.epochShipToken) {
      const frac = Math.max(0, Math.min(1, epochId / 5));
      const arcAngle = (0.5 - frac) * (Math.PI * 0.24);
      this.epochShipToken.position.x = THREE.MathUtils.lerp(
        this.epochShipToken.position.x,
        -Math.sin(arcAngle) * 0.65,
        0.14
      );
      this.epochShipToken.position.y = THREE.MathUtils.lerp(
        this.epochShipToken.position.y,
        -0.37 + Math.cos(arcAngle) * 0.65,
        0.14
      );
    }

    // 7. Animate Pop-Out 3D Console Holograms
    if (this.holoRig.atomGroup) {
      this.holoRig.atomGroup.rotation.y += dt * 0.55;
      this.holoRig.electronPivots?.forEach((ep, i) => {
        const ang = this.screenAnimTime * ep.speed + i * 2.1;
        ep.electron.position.set(Math.cos(ang) * ep.radius, Math.sin(ang) * ep.radius, 0);
      });
    }
    if (this.holoRig.latticeGroup) {
      this.holoRig.latticeGroup.rotation.y -= dt * 0.85;
      this.holoRig.latticeGroup.rotation.x = Math.sin(this.screenAnimTime * 0.9) * 0.35;
    }
    if (this.holoRig.orreryGroup) {
      this.holoRig.holoPlanetWire.rotation.y += dt * 0.65;
      const habit = this.pendingTelemetry?.targetPlanet?.habitabilityScore ?? 88;
      this.holoRig.holoPlanetWire.material.color.setHex(habit > 50 ? 0x34d399 : 0xfb923c);
      const pAng = this.screenAnimTime * 1.8;
      this.holoRig.holoProbe.position.set(Math.cos(pAng) * 0.082, 0.01 * Math.sin(pAng), Math.sin(pAng) * 0.082);
    }
    if (this.holoRig.dnaGroup) {
      this.holoRig.dnaGroup.rotation.y += dt * 1.45;
    }
    if (this.holoRig.heartGroup) {
      const pulse = 1.0 + Math.pow(Math.max(0, Math.sin(this.screenAnimTime * 4.5)), 8) * 0.24;
      this.holoRig.heartGroup.scale.setScalar(pulse);
      this.holoRig.heartGroup.rotation.y += dt * 0.5;
    }
    if (this.holoRig.domeGroup) {
      this.holoRig.domeGroup.rotation.y -= dt * 0.45;
    }

    // 8. Pilot Head-Look Mouse Parallax & Exterior Camera Inertial Micro-Vibration
    if (!this.dollyState) {
      this.smoothParallax.x = THREE.MathUtils.lerp(this.smoothParallax.x, this.pointerNdc.x * 0.032, 0.08);
      this.smoothParallax.y = THREE.MathUtils.lerp(this.smoothParallax.y, this.pointerNdc.y * 0.022, 0.08);
      const extX = exteriorCamera?.rotation?.y ? Math.max(-0.02, Math.min(0.02, exteriorCamera.rotation.y * 0.008)) : 0;
      const vibY = Math.sin(time * 2.1) * 0.0018;

      this.camera.position.set(
        this.baseCameraPos.x + this.smoothParallax.x + extX,
        this.baseCameraPos.y + this.smoothParallax.y + vibY,
        this.baseCameraPos.z
      );
      this.camera.lookAt(
        this.baseCameraLookAt.x + this.smoothParallax.x * 0.6,
        this.baseCameraLookAt.y + this.smoothParallax.y * 0.5,
        this.baseCameraLookAt.z
      );
    }

    // 9. Physical 3D Button Hover Lift & Mechanical Spring Depression
    this.interactiveButtons.forEach((btn) => {
      const { id, baseZ } = btn.userData;
      const isHovered = id === this.hoveredButtonId;
      let press = this.buttonPressStates.get(id) || 0;
      if (press > 0) {
        press = Math.max(0, press - dt * 5.0);
        this.buttonPressStates.set(id, press);
      }
      const targetZ = baseZ + (isHovered ? 0.009 : 0) - press * 0.018;
      btn.position.z = THREE.MathUtils.lerp(btn.position.z, targetZ, 0.28);
    });

    // 10. Console Camera Dolly-In Transition into Specialist Lab
    if (this.dollyState) {
      this.dollyState.elapsed += dt;
      const p = Math.min(1, this.dollyState.elapsed / this.dollyState.duration);
      const ease = p * p * (3 - 2 * p);
      this.camera.position.lerpVectors(this.dollyState.startPos, this.dollyState.targetPos, ease);
      const curLook = new THREE.Vector3().lerpVectors(
        this.baseCameraLookAt,
        this.dollyState.targetLook,
        ease
      );
      this.camera.lookAt(curLook);

      if (p >= 1 && !this.dollyState.completed) {
        this.dollyState.completed = true;
        const cb = this.dollyState.onComplete;
        this.dollyState = null;
        if (cb) cb();
      }
    }
  }

  render(renderer) {
    if (!this.visible || !renderer) return;
    renderer.render(this.scene, this.camera);
  }

  onResize(width, height) {
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.texturesToDispose.forEach((tex) => MemoryUtils.disposeTexture(tex));
    this.texturesToDispose = [];
    this.interactiveButtons = [];
    this.interactiveScreens = [];
    this.interactiveHolograms = [];
    this.throttleNotches = [];
    this.holoRig = {};
    this.buttonPressStates.clear();
    MemoryUtils.disposeObject(this.cockpitGroup);
    this.scene.clear();
  }
}
