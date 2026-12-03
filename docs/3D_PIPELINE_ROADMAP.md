# 3D Graphics & Engine Architecture: Origin Lab

This document outlines the 3D rendering pipelines and WebGL architecture powering Origin Lab across its three primary 3D viewports.

---

## 🎨 The 3 Three.js / WebGL Viewports

```mermaid
flowchart TD
    subgraph 🌌 Universe Simulation V2 & 3D Cockpit (GLSL Pro-Graphics)
        U1["Custom GLSL Shaders (BigBang/Mandelbulb, Plasma MHD, JWST Pop III, AGN SMBH)"]
        U2["PostProcessing: UnrealBloomPass + Depth-Cleared CockpitRig Bridge Pass"]
        U3["CockpitSceneBuilder.js: Smoked-Glass MFDs, Canopy HUD & 10 Raycasted 3D Buttons"]
        U4["GalaxyWorker.ts (Multi-threaded N-body Physics) & MemoryUtils.ts"]
    end

    subgraph 🦴 3D Anatomy Lab (LUMC Clinical Rig)
        A1["18 Clinical GLTF/GLB Scans (public/models/)"]
        A2["DRACO Geometry Compression"]
        A3["MedicalMaterials.js (Physical Subsurface PBR Bone, Sheen Muscle)"]
        A4["KineticChainSolver.js (Real-time Closed-Chain Deformation)"]
        A5["Procedural Micro-Bones (Hyoid & Auditory Ossicles)"]
    end

    subgraph 🧬 3D Biophysical Protein Folder & Molecular Impostors
        P1["Raw Three.js WebGLRenderer + OrbitControls (Zero R3F/Drei)"]
        P2["molecularImpostorEngine.js (Cryo-EM SSS & Goodsell Ink InstancedBufferGeometry)"]
        P3["createBDNADoubleHelix (3 InstancedMesh + 2 Tubes, 5 Draw Calls)"]
        P4["ProteinFolder.jsx & Spectroscope3D.jsx (Delta G, Ramachandran Telemetry)"]
    end
```

---

## 🚀 Performance & Memory Safeguards

1. **60 FPS Hardware Guarantee & Fill-Rate Control:**
   - Strict `gl_PointSize` clamping (`1.5..8.5 px`), single-sided sphere culling, and hiding heavy raymarched geometry (`multiverseSphere` & `voidSkybox`) during Big Bang detonation prevent GPU fill-rate stalls.
   - `CockpitRig` renders in a dedicated depth-cleared overlay pass after `UnrealBloomPass` so 3D console UI and HUD ticks stay razor sharp.
2. **Zero VRAM Leak Policy:**
   - Every 3D viewport implements an explicit `dispose()` cleanup cycle unmounting textures, geometries, shaders, and framebuffers when switching tabs.
3. **Bundle Slimming & Route-Level Code-Splitting:**
   - Eliminated R3F/Drei wrappers, reducing `vendor-three` by `51.9%` (`1,136 kB` → `546.23 kB` / `139.38 kB` gzip) with `React.lazy()` loading on all heavy 3D routes.
