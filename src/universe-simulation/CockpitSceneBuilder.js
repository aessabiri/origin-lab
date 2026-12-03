import * as THREE from "three";
import { MemoryUtils } from "./MemoryUtils";
import {
  fillRoundRect,
  makeTextureSurface,
  createHullMicroTexture,
  drawVectorIcon,
  EPOCH_META,
  EPOCH_BRIDGE_LIGHTING,
  drawLeftMonitorScreen,
  drawCenterMonitorScreen,
  drawRightMonitorScreen,
  resolveCockpitScreenTouchZone
} from "./cockpit/cockpitCanvasHud.js";
import {
  addEmitterBaseAndBeam,
  registerHoloHitProxy,
  buildCockpitHolograms,
  animateCockpitHolograms
} from "./cockpit/cockpitHolograms.js";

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
    return addEmitterBaseAndBeam(this, parentGroup, localPos, hexColor);
  }

  registerHoloHitProxy(parent, radius, userData) {
    registerHoloHitProxy(this, parent, radius, userData);
  }

  build3DHolograms() {
    this.holoRig = buildCockpitHolograms(this);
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
    drawLeftMonitorScreen(this, s);
  }

  drawCenterMonitor(s) {
    drawCenterMonitorScreen(this, s);
  }

  drawRightMonitor(s) {
    drawRightMonitorScreen(this, s);
  }

  resolveScreenTouchZone(screenKey, uv) {
    return resolveCockpitScreenTouchZone(screenKey, uv);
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
    // 7. Animate Pop-Out 3D Console Holograms
    animateCockpitHolograms(this, dt);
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
