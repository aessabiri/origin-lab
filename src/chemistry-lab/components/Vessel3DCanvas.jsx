import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function buildGlassProfilePoints(variant) {
  if (variant === 'flask' || variant === 'condenser' || variant === 'column') {
    // Erlenmeyer / boiling flask profile
    return [
      new THREE.Vector2(0.0, -1.05),
      new THREE.Vector2(0.88, -1.02),
      new THREE.Vector2(0.95, -0.82),
      new THREE.Vector2(0.32, 0.35),
      new THREE.Vector2(0.30, 0.98),
      new THREE.Vector2(0.37, 1.05),
    ];
  }
  if (variant === 'spark') {
    // Spherical Miller-Urey discharge bulb
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI / 2 + (i / 14) * (Math.PI * 0.86);
      pts.push(new THREE.Vector2(Math.max(0.01, Math.cos(a) * 0.92), Math.sin(a) * 0.92));
    }
    pts.push(new THREE.Vector2(0.28, 1.08));
    pts.push(new THREE.Vector2(0.34, 1.12));
    return pts;
  }
  if (variant === 'reactor' || variant === 'vial') {
    // Reinforced cylindrical pressure autoclave
    return [
      new THREE.Vector2(0.0, -1.05),
      new THREE.Vector2(0.76, -1.02),
      new THREE.Vector2(0.82, -0.88),
      new THREE.Vector2(0.82, 0.86),
      new THREE.Vector2(0.68, 1.04),
      new THREE.Vector2(0.54, 1.08),
    ];
  }
  if (variant === 'crucible') {
    return [
      new THREE.Vector2(0.0, -0.92),
      new THREE.Vector2(0.55, -0.88),
      new THREE.Vector2(0.86, 0.55),
      new THREE.Vector2(0.92, 0.65),
    ];
  }
  // Default: Standard Borosilicate Beaker / Electrochemical Cell
  return [
    new THREE.Vector2(0.0, -1.04),
    new THREE.Vector2(0.76, -1.02),
    new THREE.Vector2(0.80, -0.90),
    new THREE.Vector2(0.80, 0.94),
    new THREE.Vector2(0.88, 1.04),
  ];
}

/**
 * Raw Three.js 3D Refractive Borosilicate Glassware & Apparatus Renderer.
 * Mounted exclusively on the selected vessel (keeping active WebGL contexts <= 2).
 */
const Vessel3DCanvas = ({
  variant = 'beaker',
  fillPercentage = 0,
  fluidColor = '#38bdf8',
  hasPrecipitate = false,
  temp = 20,
  activeVisual = null,
  multiPhase = null,
  fallback = null,
}) => {
  const mountRef = useRef(null);
  const propsRef = useRef({
    fillPercentage,
    fluidColor,
    hasPrecipitate,
    temp,
    activeVisual,
    multiPhase,
  });
  const [webglError, setWebglError] = useState(false);

  propsRef.current = {
    fillPercentage,
    fluidColor,
    hasPrecipitate,
    temp,
    activeVisual,
    multiPhase,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth || 144, 120);
    const height = Math.max(container.clientHeight || 176, 140);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.45, 4.15);
    camera.lookAt(0, -0.05, 0);

    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.85);
    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.5);
    keyLight.position.set(3, 5, 4);
    const rimLight = new THREE.DirectionalLight(0x10b981, 1.0);
    rimLight.position.set(-4, 2, -2);
    scene.add(ambient, keyLight, rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geometries = [];
    const materials = [];
    const trackGeo = (g) => { geometries.push(g); return g; };
    const trackMat = (m) => { materials.push(m); return m; };

    // 1. Outer Borosilicate / Titanium / Ceramic Vessel Shell
    const isMetal = variant === 'reactor' || variant === 'vial';
    const isCeramic = variant === 'crucible';
    const glassGeo = trackGeo(new THREE.LatheGeometry(buildGlassProfilePoints(variant), 36));
    const glassMat = trackMat(
      isMetal
        ? new THREE.MeshStandardMaterial({
            color: 0x64748b,
            metalness: 0.78,
            roughness: 0.25,
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
          })
        : isCeramic
        ? new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.55,
            metalness: 0.05,
            transparent: true,
            opacity: 0.82,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshStandardMaterial({
            color: 0xdbeafe,
            roughness: 0.08,
            metalness: 0.14,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
    );
    const vesselMesh = new THREE.Mesh(glassGeo, glassMat);
    vesselMesh.renderOrder = 3;
    root.add(vesselMesh);

    // 2. Aqueous Liquid Core
    const liquidGeo = trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 1.65, 28));
    const liquidMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.05,
        transparent: true,
        opacity: 0.80,
      })
    );
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.visible = false;
    root.add(liquidMesh);

    // 3. Immiscible Organic Top Layer
    const orgGeo = trackGeo(new THREE.CylinderGeometry(0.66, 0.68, 0.24, 24));
    const orgMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x78350f,
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.04,
        transparent: true,
        opacity: 0.84,
      })
    );
    const orgMesh = new THREE.Mesh(orgGeo, orgMat);
    orgMesh.visible = false;
    root.add(orgMesh);

    // 4. Crystalline Precipitate Bed
    const precGeo = trackGeo(new THREE.CylinderGeometry(0.62, 0.70, 0.18, 20));
    const precMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.72,
        metalness: 0.1,
      })
    );
    const precMesh = new THREE.Mesh(precGeo, precMat);
    precMesh.position.y = -0.9;
    precMesh.visible = false;
    root.add(precMesh);

    // 5. Thermal Heater Coil Ring at Base
    const coilGeo = trackGeo(new THREE.TorusGeometry(0.72, 0.055, 10, 32));
    const coilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0xf97316,
        emissiveIntensity: 0,
        roughness: 0.4,
      })
    );
    const coilMesh = new THREE.Mesh(coilGeo, coilMat);
    coilMesh.rotation.x = Math.PI / 2;
    coilMesh.position.y = -1.1;
    root.add(coilMesh);

    // 6. Apparatus-Specific Internals: Miller-Urey Spark Electrodes / Electrochemical Rods
    let sparkLine = null;
    if (variant === 'spark') {
      const rodGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 10));
      const rodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 }));
      const leftRod = new THREE.Mesh(rodGeo, rodMat);
      leftRod.rotation.z = Math.PI / 2;
      leftRod.position.set(-0.58, 0.25, 0);
      const rightRod = new THREE.Mesh(rodGeo, rodMat);
      rightRod.rotation.z = Math.PI / 2;
      rightRod.position.set(0.58, 0.25, 0);
      root.add(leftRod, rightRod);

      const arcGeo = trackGeo(new THREE.BufferGeometry());
      arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(7 * 3), 3));
      const arcMat = trackMat(new THREE.LineBasicMaterial({ color: 0x67e8f9 }));
      sparkLine = new THREE.Line(arcGeo, arcMat);
      root.add(sparkLine);
    } else if (variant === 'electrochemical') {
      const rodGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12));
      const anodeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.4 }));
      const cathodeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.3, metalness: 0.88, roughness: 0.2 }));
      const anode = new THREE.Mesh(rodGeo, anodeMat);
      anode.position.set(-0.34, 0.15, 0);
      const cathode = new THREE.Mesh(rodGeo, cathodeMat);
      cathode.position.set(0.34, 0.15, 0);
      root.add(anode, cathode);
    }

    // 7. InstancedMesh Nucleation / Boiling Bubbles
    const bubbleCount = 24;
    const bubbleGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
    const bubbleMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.1,
        transparent: true,
        opacity: 0.72,
      })
    );
    const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
    root.add(bubbles);

    const dummy = new THREE.Object3D();
    const bubbleSeeds = Array.from({ length: bubbleCount }, (_, i) => ({
      angle: (i / bubbleCount) * Math.PI * 2 * 2.3,
      rad: 0.1 + ((i * 37) % 100) / 200,
      phase: (i * 0.17) % 1,
      speed: 0.45 + (i % 5) * 0.15,
    }));

    let rafId = 0;
    const t0 = performance.now();
    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const t = (now - t0) * 0.001;
      const p = propsRef.current;
      const fillNorm = Math.max(0, Math.min(1, (Number(p.fillPercentage) || 0) / 100));

      root.rotation.y = Math.sin(t * 0.55) * 0.22;

      // Liquid fill & color
      if (fillNorm > 0.01) {
        liquidMesh.visible = true;
        const h = Math.max(0.08, fillNorm * 1.65);
        liquidMesh.scale.set(1, h / 1.65, 1);
        liquidMesh.position.y = -0.98 + h * 0.5;
        try {
          if (p.fluidColor && p.fluidColor !== 'transparent') {
            liquidMat.color.set(p.fluidColor);
          }
        } catch {}
      } else {
        liquidMesh.visible = false;
      }

      // Organic layer
      if (p.multiPhase?.hasOrganicPhase && fillNorm > 0.02) {
        orgMesh.visible = true;
        const liqTop = -0.98 + fillNorm * 1.65;
        orgMesh.position.y = Math.min(0.75, liqTop + 0.12);
        try {
          if (p.multiPhase.organicColor) orgMat.color.set(p.multiPhase.organicColor);
        } catch {}
      } else {
        orgMesh.visible = false;
      }

      // Precipitate bed
      precMesh.visible = Boolean(p.hasPrecipitate || p.multiPhase?.hasPrecipitate);

      // Heater coil & high-energy exothermic visuals (Thermite molten iron / Mg white flare)
      const isThermite = p.activeVisual === 'thermite_molten';
      const isWhiteFlare = p.activeVisual === 'white_flare';
      const heatGlow = isThermite ? 2.4 : p.temp > 45 ? Math.min(1.6, (p.temp - 45) / 140) : 0;
      coilMat.emissiveIntensity = heatGlow;
      if (isThermite) {
        precMesh.visible = true;
        precMat.color.setHex(0xff5500);
        precMat.emissive?.setHex?.(0xff3300);
        precMat.emissiveIntensity = 1.4 + Math.sin(t * 16) * 0.3;
      } else if (isWhiteFlare) {
        keyLight.color.setHex(0xffffff);
        keyLight.intensity = 3.6 + Math.sin(t * 28) * 0.8;
      } else {
        keyLight.color.setHex(0x7dd3fc);
        keyLight.intensity = 1.5;
        precMat.color.setHex(0xf8fafc);
        if (precMat.emissive) precMat.emissive.setHex(0x000000);
        precMat.emissiveIntensity = 0;
      }

      // Miller-Urey 3D jagged plasma arc
      if (sparkLine) {
        const sparkPos = sparkLine.geometry.attributes.position;
        for (let i = 0; i < 7; i++) {
          const frac = i / 6;
          const x = -0.3 + frac * 0.6;
          const jitter = i === 0 || i === 6 ? 0 : Math.sin(t * 48 + i * 7.3) * 0.14;
          const jitterZ = i === 0 || i === 6 ? 0 : Math.cos(t * 39 + i * 5.1) * 0.09;
          sparkPos.setXYZ(i, x, 0.25 + jitter, jitterZ);
        }
        sparkPos.needsUpdate = true;
      }

      // Bubbles
      const isBubbling =
        fillNorm > 0.05 &&
        (p.activeVisual === 'bubble' || p.activeVisual === 'steam' || p.temp >= 85);
      const liqHeight = Math.max(0.12, fillNorm * 1.65);
      for (let i = 0; i < bubbleCount; i++) {
        const b = bubbleSeeds[i];
        if (!isBubbling) {
          dummy.scale.setScalar(0.0001);
        } else {
          const prog = (b.phase + t * b.speed) % 1;
          dummy.position.set(
            Math.cos(b.angle + t) * b.rad,
            -0.95 + prog * liqHeight,
            Math.sin(b.angle + t) * b.rad
          );
          dummy.scale.setScalar(0.55 + prog * 0.6);
        }
        dummy.updateMatrix();
        bubbles.setMatrixAt(i, dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;

      renderer?.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer?.dispose();
      if (container) container.innerHTML = '';
    };
  }, [variant]);

  if (webglError) {
    return fallback;
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative"
      aria-label={`3D Borosilicate ${variant} Apparatus`}
    />
  );
};

export default React.memo(Vessel3DCanvas);
