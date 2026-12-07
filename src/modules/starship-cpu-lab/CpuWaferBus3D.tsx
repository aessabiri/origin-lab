import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { BusPathState } from './cpuEmulator';

interface CpuWaferBus3DProps {
  registers: [number, number, number, number];
  activeBusPath: BusPathState;
  halted: boolean;
}

/**
 * Raw Three.js 3D Multi-Block Silicon Die & Copper Bus Visualizer.
 * Displays Control/ROM Unit, 4x 6T-SRAM Register Cells, 4-Bit ALU Core,
 * I/O Telemetry Pad, and animated copper data-bus packets.
 */
export const CpuWaferBus3D: React.FC<CpuWaferBus3DProps> = ({
  registers,
  activeBusPath,
  halted,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ registers, activeBusPath, halted });
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    stateRef.current = { registers, activeBusPath, halted };
  }, [registers, activeBusPath, halted]);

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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.1, 4.8);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.8);
    const keyLight = new THREE.DirectionalLight(0xa78bfa, 1.4);
    keyLight.position.set(4, 6, 4);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-4, 3, -3);
    scene.add(ambient, keyLight, rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const addBlock = (
      w: number,
      h: number,
      d: number,
      color: number,
      emissive: number,
      x: number,
      y: number,
      z: number
    ) => {
      const g = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.4 });
      geometries.push(g);
      materials.push(m);
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      root.add(mesh);
      return { mesh, mat: m };
    };

    // Silicon wafer substrate
    addBlock(5.2, 0.25, 3.4, 0x0f172a, 0x020617, 0, -0.15, 0);

    // Core architectural dies
    const controlDie = addBlock(1.4, 0.32, 1.1, 0x6d28d9, 0x4c1d95, -1.6, 0.14, -0.75);
    const aluDie = addBlock(1.5, 0.36, 1.2, 0x0284c7, 0x0369a1, 1.45, 0.16, -0.65);
    const ioDie = addBlock(1.3, 0.28, 0.85, 0x059669, 0x065f46, 1.45, 0.12, 0.95);

    // 4x 6T-SRAM Register Cells (R0..R3)
    const sramCells = [0, 1, 2, 3].map((i) =>
      addBlock(0.55, 0.28, 0.55, 0x38bdf8, 0x0284c7, -1.9 + i * 0.72, 0.12, 0.9)
    );

    // Copper Data/Address Bus Rails
    addBlock(3.8, 0.06, 0.14, 0xd97706, 0x78350f, 0, 0.03, 0.08);
    addBlock(0.14, 0.06, 1.8, 0xd97706, 0x78350f, 1.45, 0.03, 0.15);
    addBlock(0.14, 0.06, 1.7, 0xd97706, 0x78350f, -1.5, 0.03, 0.1);

    // Animated signal pulse packet
    const pulseGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    geometries.push(pulseGeo);
    materials.push(pulseMat);
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    pulse.position.set(0, 0.18, 0.08);
    root.add(pulse);

    let rafId = 0;
    const t0 = performance.now();
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const t = (now - t0) * 0.001;
      const { registers: regs, activeBusPath: pathState, halted: isHalted } = stateRef.current;

      root.rotation.y = Math.sin(t * 0.35) * 0.22;

      sramCells.forEach((cell, idx) => {
        const norm = (regs[idx] & 0xf) / 15;
        cell.mat.emissiveIntensity = 0.2 + norm * 1.3;
        cell.mesh.scale.y = 1 + norm * 0.65;
      });

      controlDie.mat.emissiveIntensity = pathState === 'FETCH' ? 1.2 : 0.28;
      aluDie.mat.emissiveIntensity = pathState === 'ALU' ? 1.35 : 0.28;
      ioDie.mat.emissiveIntensity = pathState === 'IO_OUT' ? 1.4 : 0.25;

      const phase = (t * 2.2) % 1;
      if (isHalted || pathState === 'IDLE') {
        pulse.visible = false;
      } else {
        pulse.visible = true;
        if (pathState === 'ALU') {
          pulse.position.set(-1.5 + phase * 2.95, 0.18, 0.08);
        } else if (pathState === 'IO_OUT') {
          pulse.position.set(1.45, 0.18, -0.65 + phase * 1.6);
        } else {
          pulse.position.set(-1.5, 0.18, -0.75 + phase * 1.65);
        }
      }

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
  }, []);

  if (webglFallback) {
    return (
      <div className="h-52 rounded-xl bg-slate-950 border border-violet-500/30 flex flex-col items-center justify-center p-4 text-center">
        <div className="text-[10px] font-bold uppercase tracking-widest text-violet-300">
          3D Starship CPU Silicon Die (Headless Fallback)
        </div>
        <div className="text-xs text-slate-300 mt-1">
          Bus: {activeBusPath} • R0–R3 = [{registers.join(', ')}]
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-52 w-full rounded-xl bg-gradient-to-b from-[#060718] to-[#0f1029] border border-violet-500/30 overflow-hidden"
      aria-label="3D 4-Bit Starship Guidance CPU Silicon Die"
    />
  );
};
