# Origin Lab Community Module Starter Template

Copy this folder (`src/modules/_template/`) to `src/modules/<your-module-id>/` to build a new discipline module for Origin Lab.

## Rules
1. Export a strictly typed `OriginModuleManifest` from `manifest.ts`.
2. Communicate with the Universal Ledger, Cosmic Clock, Simulation Mode, Audio Bus, and Time Capsule **exclusively** through `props.bridge` (`ModuleBridgeProps`).
3. Never import `src/store/*` or sibling lab stores directly.
4. Use **Raw Three.js** + `MemoryUtils.ts` if rendering 3D WebGL (never `@react-three/fiber` or `@react-three/drei`).
5. Register your manifest in `src/core/bridge/moduleRegistry.ts` and run `npm test -- --run` + `npm run build`.
