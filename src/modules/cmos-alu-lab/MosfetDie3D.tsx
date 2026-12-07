import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { evaluateMosfet } from './cmosPhysics';

interface MosfetDie3DProps {
  gateVoltageV: number;
}

/**
 * Raw Three.js 3D n-channel MOSFET Wafer Cross-Section.
 * Displays p-doped silicon substrate, n+ source/drain diffusion wells,
 * translucent SiO2 gate oxide, refined-copper gate/contacts, and an
 * animated electron inversion channel when Vgs > Vth (0.7 V).
 */
export const MosfetDie3D: React.FC<MosfetDie3DProps> = ({ gateVoltageV }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const vgsRef = useRef(gateVoltageV);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    vgsRef.current = gateVoltageV;
  }, [gateVoltageV]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglFallback(true);
      return;
    }

    const width = Math.max(container.clientWidth || 360, 240);
    const height = Math.max(container.clientHeight || 220, 180);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 5.2);
    camera.lookAt(0, 0.2, 0);

    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    keyLight.position.set(4, 6, 5);
    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.65);
    rimLight.position.set(-4, 2, -3);
    scene.add(ambient, keyLight, rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const track = <G extends THREE.BufferGeometry, M extends THREE.Material>(g: G, m: M) => {
      geometries.push(g);
      materials.push(m);
      return new THREE.Mesh(g, m);
    };

    // 1. P-doped Silicon Substrate
    const substrate = track(
      new THREE.BoxGeometry(4.4, 1.1, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 })
    );
    substrate.position.set(0, -0.45, 0);
    root.add(substrate);

    // 2. N+ Source & Drain Diffusion Wells
    const wellGeo = new THREE.BoxGeometry(1.1, 0.45, 1.85);
    const wellMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.4,
    });
    geometries.push(wellGeo);
    materials.push(wellMat);

    const sourceWell = new THREE.Mesh(wellGeo, wellMat);
    sourceWell.position.set(-1.35, -0.1, 0);
    const drainWell = new THREE.Mesh(wellGeo, wellMat);
    drainWell.position.set(1.35, -0.1, 0);
    root.add(sourceWell, drainWell);

    // 3. SiO2 Gate Oxide Layer (translucent dielectric)
    const oxide = track(
      new THREE.BoxGeometry(1.7, 0.16, 1.88),
      new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.45,
        roughness: 0.15,
        metalness: 0.05,
      })
    );
    oxide.position.set(0, 0.18, 0);
    root.add(oxide);

    // 4. Refined-Copper Gate, Source & Drain Contacts
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.85,
      roughness: 0.22,
    });
    materials.push(copperMat);

    const gateGeo = new THREE.BoxGeometry(1.5, 0.28, 1.5);
    const pinGeo = new THREE.BoxGeometry(0.65, 0.24, 1.2);
    geometries.push(gateGeo, pinGeo);

    const gateElectrode = new THREE.Mesh(gateGeo, copperMat);
    gateElectrode.position.set(0, 0.42, 0);
    const sourcePin = new THREE.Mesh(pinGeo, copperMat);
    sourcePin.position.set(-1.35, 0.24, 0);
    const drainPin = new THREE.Mesh(pinGeo, copperMat);
    drainPin.position.set(1.35, 0.24, 0);
    root.add(gateElectrode, sourcePin, drainPin);

    // 5. Electron Inversion Channel (glows when Vgs > Vth)
    const channelMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
    });
    const channel = track(new THREE.BoxGeometry(1.65, 0.12, 1.7), channelMat);
    channel.position.set(0, 0.03, 0);
    root.add(channel);

    // 6. Animated Carrier Electrons (InstancedMesh for 0 draw-call overhead)
    const carrierCount = 24;
    const carrierGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const carrierMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    geometries.push(carrierGeo);
    materials.push(carrierMat);
    const carriers = new THREE.InstancedMesh(carrierGeo, carrierMat, carrierCount);
    root.add(carriers);

    const dummy = new THREE.Object3D();
    const offsets = Array.from({ length: carrierCount }, (_, i) => ({
      phase: (i / carrierCount) * 2.0,
      z: ((i % 6) - 2.5) * 0.25,
      y: 0.02 + ((i % 2) - 0.5) * 0.04,
    }));

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const t = (now - startTime) * 0.001;
      const op = evaluateMosfet(vgsRef.current);

      root.rotation.y = Math.sin(t * 0.45) * 0.26;
      channelMat.opacity = op.channelConducting ? 0.25 + op.inversionDensity * 0.65 : 0.02;
      channelMat.emissiveIntensity = op.channelConducting ? 0.6 + op.inversionDensity * 1.4 : 0;

      const driftSpeed = op.channelConducting ? 0.55 + op.inversionDensity * 1.6 : 0;
      for (let i = 0; i < carrierCount; i += 1) {
        const o = offsets[i];
        const x = -0.85 + (((o.phase + t * driftSpeed) % 1.7) + 1.7) % 1.7;
        dummy.position.set(x, o.y, o.z);
        const s = op.channelConducting ? 0.65 + op.inversionDensity * 0.55 : 0.001;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        carriers.setMatrixAt(i, dummy.matrix);
      }
      carriers.instanceMatrix.needsUpdate = true;

      renderer?.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth || 360, 240);
      const h = Math.max(container.clientHeight || 220, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer?.dispose();
      if (container) container.innerHTML = '';
    };
  }, []);

  if (webglFallback) {
    const op = evaluateMosfet(gateVoltageV);
    return (
      <div className="h-52 rounded-xl bg-slate-950 border border-cyan-500/30 flex flex-col items-center justify-center p-4 text-center">
        <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">
          3D MOSFET Cross-Section (Headless Fallback)
        </div>
        <div className="text-xs text-slate-300 mt-1">
          Channel: {op.channelConducting ? `INVERTED (${op.region})` : 'CUTOFF'} • Id = {op.drainCurrentMa} mA
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-52 w-full rounded-xl bg-gradient-to-b from-[#040914] to-[#0a1326] border border-cyan-500/30 overflow-hidden"
      aria-label="3D n-channel MOSFET Wafer Cross-Section"
    />
  );
};
