import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { applyOrganSubPartMaterials } from './zAnatomyOrganLoader';
import {
  createBDNADoubleHelix,
  createHDNucleus,
  createHDMitochondrion,
  createHD80SRibosome,
  createHDPlasmaMembrane,
} from './organelle3DFactory';

/**
 * Recursively disposes uncached geometries and materials under a Three.js object.
 */
export function disposeHierarchy(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && !obj.userData?.isCachedGeometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

/**
 * Configures cinematic PBR tone mapping, studio PMREM environment reflections,
 * and balanced warm-key + cyan-rim clinical lighting for bioreactor chambers.
 */
export function setupChamberStudioLighting(renderer, scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new RoomEnvironment();
    envRT = pmrem.fromScene(env, 0.04);
    scene.environment = envRT.texture;
    env.dispose();
    pmrem.dispose();
  } catch {
    // Fallback cleanly in headless/mocked WebGL contexts
  }

  scene.add(new THREE.HemisphereLight(0xf8fafc, 0x0f172a, 0.95));

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
  keyLight.position.set(3.8, 5.5, 4.8);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight('#22d3ee', 1.85, 11);
  rimLight.position.set(-2.6, 1.4, -1.8);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight('#38bdf8', 0.9, 9);
  fillLight.position.set(2.2, -1.4, 2.4);
  scene.add(fillLight);

  return () => {
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    scene.environment = null;
  };
}

/**
 * Creates a post-processing EffectComposer with subtle UnrealBloomPass for bioluminescent
 * nuclei, laser scan halo, and arterial/venous manifolds. Falls back safely if unsupported.
 */
export function createChamberComposer(renderer, scene, camera, width, height) {
  try {
    scene.background = new THREE.Color('#060b16');
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.34, // subtle glow strength
      0.5,  // radius
      0.68  // threshold so only emissive/bright highlights bloom
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    return {
      render: () => composer.render(),
      setSize: (w, h) => composer.setSize(w, h),
      dispose: () => composer.dispose(),
    };
  } catch {
    return {
      render: () => renderer.render(scene, camera),
      setSize: () => {},
      dispose: () => {},
    };
  }
}

/**
 * Builds a sophisticated, modern bioreactor chassis with:
 * - Machined titanium & chrome caps + 8 hex bolts
 * - 4 tension rods + dual arterial/venous perfusion manifold pipes + optical sensor probes
 * - Graduated borosilicate glass cylinder with volume tick rings
 * - Bottom O2 sparger ring + rising micro-bubbles
 * - Animated laser bioprinting / cryo-scan halo ring
 * - Bioluminescent nutrient particle field
 */
export function buildSophisticatedChamberChassis(scene, initialLiquidColor = '#0ea5e9') {
  const chamberGroup = new THREE.Group();
  chamberGroup.scale.setScalar(0.92);
  scene.add(chamberGroup);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    metalness: 0.88,
    roughness: 0.22,
  });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.82,
    roughness: 0.34,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.94,
    roughness: 0.14,
  });

  // Base & Top Collars
  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.22, 48), titaniumMat);
  baseCap.position.y = -1.44;
  chamberGroup.add(baseCap);

  const baseTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.32, 0.08, 48), darkAnodizedMat);
  baseTrim.position.y = -1.29;
  chamberGroup.add(baseTrim);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.18, 48), titaniumMat);
  topCap.position.y = 1.44;
  chamberGroup.add(topCap);

  const topDome = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 0.12, 36), darkAnodizedMat);
  topDome.position.y = 1.57;
  chamberGroup.add(topDome);

  // 8 Machined Hex Bolts on Top & Bottom Flanges
  const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.06, 6);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const topBolt = new THREE.Mesh(boltGeo, chromeMat);
    topBolt.position.set(Math.cos(a) * 1.24, 1.54, Math.sin(a) * 1.24);
    chamberGroup.add(topBolt);

    const botBolt = new THREE.Mesh(boltGeo, chromeMat);
    botBolt.position.set(Math.cos(a) * 1.32, -1.32, Math.sin(a) * 1.32);
    chamberGroup.add(botBolt);
  }

  // 4 Chrome Structural Tension Rods
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.74, 12), chromeMat);
    rod.position.set(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    chamberGroup.add(rod);
  }

  // Dual Arterial (Red) & Venous (Blue) Perfusion Manifold Pipes
  const arterialMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const venousMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const arterialPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.58, 12), arterialMat);
  arterialPipe.position.set(1.18, 0, 0.16);
  chamberGroup.add(arterialPipe);

  const venousPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.58, 12), venousMat);
  venousPipe.position.set(-1.18, 0, -0.16);
  chamberGroup.add(venousPipe);

  // Bottom O2 Perfusion Sparger Ring
  const spargerMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#06b6d4',
    emissiveIntensity: 0.65,
    metalness: 0.5,
    roughness: 0.2,
  });
  const spargerRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.024, 12, 48), spargerMat);
  spargerRing.rotation.x = Math.PI / 2;
  spargerRing.position.y = -1.16;
  chamberGroup.add(spargerRing);

  // Borosilicate Glass Cylinder
  chamberGroup.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.12, 2.54, 48, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: '#e2e8f0',
        transparent: true,
        opacity: 0.14,
        roughness: 0.05,
        metalness: 0.05,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );

  // Graduated Volume Tick Rings on Glass
  const tickMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.22,
  });
  [-0.85, -0.42, 0, 0.42, 0.85].forEach((ty) => {
    const tick = new THREE.Mesh(new THREE.TorusGeometry(1.125, 0.005, 6, 48), tickMat);
    tick.rotation.x = Math.PI / 2;
    tick.position.y = ty;
    chamberGroup.add(tick);
  });

  // Nutrient Culture Medium Liquid
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: initialLiquidColor,
    emissive: initialLiquidColor,
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const liquidCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 2.18, 48), liquidMat);
  liquidCyl.position.y = -0.13;
  chamberGroup.add(liquidCyl);

  // Laser Bioprinting / Telemetry Scan Halo Ring
  const scanRingMat = new THREE.MeshBasicMaterial({
    color: '#22d3ee',
    transparent: true,
    opacity: 0.0,
  });
  const scanRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.014, 10, 48), scanRingMat);
  scanRing.rotation.x = Math.PI / 2;
  chamberGroup.add(scanRing);

  // Rising O2 Micro-Bubbles
  const bubbleCount = 36;
  const bubbleGeo = new THREE.SphereGeometry(0.018, 8, 8);
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: '#cffafe',
    transparent: true,
    opacity: 0.55,
  });
  const bubbles = [];
  for (let i = 0; i < bubbleCount; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const angle = Math.random() * Math.PI * 2;
    const rad = 0.65 + (Math.random() - 0.5) * 0.28;
    b.userData = {
      angle,
      rad,
      y: -1.15 + Math.random() * 2.1,
      speed: 0.25 + Math.random() * 0.35,
      scale: 0.5 + Math.random() * 0.9,
    };
    b.scale.setScalar(b.userData.scale);
    b.position.set(Math.cos(angle) * rad, b.userData.y, Math.sin(angle) * rad);
    chamberGroup.add(b);
    bubbles.push(b);
  }

  // Bioluminescent Morphogen / Nutrient Particles
  const nutrientCount = 28;
  const nutrientGeo = new THREE.SphereGeometry(0.015, 6, 6);
  const nutrientMat = new THREE.MeshBasicMaterial({
    color: '#fbbf24',
    transparent: true,
    opacity: 0.55,
  });
  const nutrients = [];
  for (let i = 0; i < nutrientCount; i++) {
    const n = new THREE.Mesh(nutrientGeo, nutrientMat);
    n.userData = {
      angle: (i / nutrientCount) * Math.PI * 2,
      rad: 0.3 + Math.random() * 0.62,
      yBase: -0.9 + Math.random() * 1.8,
      speed: 0.4 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    };
    chamberGroup.add(n);
    nutrients.push(n);
  }

  const tissueRoot = new THREE.Group();
  chamberGroup.add(tissueRoot);

  const updateEffects = (timeSec, { isActive = false, o2Level = 21, morphogenLevel = 65, liquidColor } = {}) => {
    if (liquidColor) {
      liquidMat.color.set(liquidColor);
      liquidMat.emissive.set(liquidColor);
    }

    // Scan Ring sweeps vertically when synthesis/ossification is active
    scanRing.position.y = Math.sin(timeSec * 1.6) * 0.98;
    scanRingMat.opacity = isActive ? 0.45 + Math.sin(timeSec * 5) * 0.15 : 0.08;

    // Sparger glow responds to O2 Perfusion
    const o2Ratio = Math.max(0.05, Math.min(1.5, o2Level / 21));
    spargerMat.emissiveIntensity = 0.2 + o2Ratio * 0.65;

    // Animate O2 micro-bubbles
    const bubbleVelScale = o2Level < 8 ? 0.15 : o2Ratio;
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.userData.y += 0.008 * b.userData.speed * bubbleVelScale;
      if (b.userData.y > 0.92) b.userData.y = -1.15;
      const wobble = Math.sin(timeSec * 3 + i) * 0.03;
      b.position.set(
        Math.cos(b.userData.angle + wobble) * b.userData.rad,
        b.userData.y,
        Math.sin(b.userData.angle + wobble) * b.userData.rad
      );
      b.visible = o2Level > 2;
    }

    // Animate bioluminescent morphogen particles
    const morphRatio = Math.max(0.1, morphogenLevel / 100);
    nutrientMat.opacity = 0.2 + morphRatio * 0.55;
    for (let i = 0; i < nutrients.length; i++) {
      const n = nutrients[i];
      const a = n.userData.angle + timeSec * 0.35 * n.userData.speed;
      n.position.set(
        Math.cos(a) * n.userData.rad,
        n.userData.yBase + Math.sin(timeSec * 1.5 + n.userData.phase) * 0.12,
        Math.sin(a) * n.userData.rad
      );
    }
  };

  return { chamberGroup, tissueRoot, liquidMat, updateEffects };
}


export * from "./chamberSpecimenModels.js";
