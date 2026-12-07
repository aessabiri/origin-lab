# Origin Lab — Community Hub & Modular Architecture Plan

## 1. The Vision: Reclaiming Deep Science Through Play

In an era where AI hands out instant answers, deep, first-principles understanding is quietly eroding. Passive consumption creates **cognitive debt**—learners get polished outputs without ever building the mental models required to recreate or debug them.

**Origin Lab** exists as the antidote: a unified, interactive scientific game where knowledge is earned by **building systems from scratch**.

Currently built on **6 foundational pillars** (Living Universe & 3D Starship Cockpit, Particle Lab, Chemistry Lab, Biology Lab, 206-Bone Anatomy Lab, and Planetary Evolution), Origin Lab is evolving from a solo-built simulation into a **collaborative, open-core scientific platform**. Contributors from any discipline can build self-contained, playable modules that snap directly into the shared universe.

### Example: The Community Electronics & Computing Module

Instead of reading about how computers work, a community-built **Electronics & Computing Lab** plugs directly into the existing progression loop:

1. **Inputs (from Chemistry Lab):** Refined Silicon, Copper, and Dopants.
2. **Playable Progression:** Wire raw semiconductors into **Transistors** $\rightarrow$ **Logic Gates (NAND/NOR)** $\rightarrow$ **ALU & Memory** $\rightarrow$ **Starship CPU**.
3. **Output (to Planetary/Universe Layer):** A compiled, verified **Galaxy Scanner** or **Navigation Computer** (`electronics-lab.starship_cpu`) emitted into the Universal Ledger.

Every discipline—from Quantum Optics and Networking to Thermodynamics and Mechanical Engineering—becomes a playable, verifiable layer in one continuous scientific stack.

---

## 2. Core Architectural Philosophy: Compile-Time Modularity & Payload Bay Routing

To keep the platform maintainable without runtime plugin complexity (duplicate React/Three.js instances, XSS sandboxing, Module Federation drift), Origin Lab uses a **Monorepo Pull-Request Architecture**:

* **Isolated Lab Folders:** Every community module lives in its own self-contained directory under `src/modules/<module-id>/`.
* **Zero Core Interference:** A module **cannot** modify core engine files, other labs' internals, or global CSS. It interacts with the base game *strictly* through the typed **Core Bridge API** (`src/core/bridge/`).
* **Diegetic Payload Expansion Bay Routing:** The 6 Core Starship Hull Decks (`STARSHIP_DECKS` in `src/constants/starshipDecks.js`) and the 10 physical 3D Cockpit buttons (`CockpitSceneBuilder.js`) remain fixed and stable. Community modules register dynamically into the **Payload Expansion Bay** inside `StarshipDeckMapModal.jsx` and launch at `currentView = 'module:<id>'` through `CommunityModuleHost.jsx` with isolated error boundaries and automatic unmount disposal.
* **Lazy-Loaded by Default:** Modules are code-split via Vite dynamic imports (`entryPoint: () => import('./index')`). Users only download a module's code and 3D assets when they enter that workbench.

```text
src/
├── core/
│   └── bridge/
│       ├── types.ts              # OriginModuleManifest & ModuleBridgeProps contracts
│       ├── createModuleBridge.ts # Sandboxed ledger, clock, mode, audio & save wrapper
│       ├── moduleRegistry.ts     # Manifest validator, import boundary audit & registry
│       └── moduleSaveStore.ts    # Namespaced save state integrated with timeCapsule.js
└── modules/
    ├── _template/                # Official starter template (Silicon Logic Bench)
    │   ├── manifest.ts           # Required Module Contract
    │   ├── index.tsx             # Lazy-loaded React Entry Point
    │   └── README.md             # Contributor quickstart
    └── <your-module-id>/         # Community module submitted via PR
```

---

## 3. Unified Tech Stack (Mandatory)

To guarantee 60 FPS performance, a small bundle size, and zero dependency conflicts, all modules **must** adhere to the unified Origin Lab stack:

| Layer | Standard Technology | Rule |
| :--- | :--- | :--- |
| **UI Framework** | React 18 + Tailwind CSS | No external UI component libraries (MUI, Chakra, etc.) to keep the Swiss-OLED aesthetic consistent. |
| **Language** | TypeScript (`.ts` / `.tsx`) | Mandatory for `manifest.ts`, store interfaces, and all Bridge API calls. |
| **3D / Graphics** | **Raw Three.js** + WebGL / GLSL | **Raw Three.js only — NO `@react-three/fiber` or `@react-three/drei`.** Share the root `three` package and dispose all GPU resources via `MemoryUtils.ts` on unmount to protect the `139 kB` gzipped `vendor-three` budget. |
| **State** | Zustand (local) / `bridge.save` | Local module state only; **never** import or mutate `src/store/*` directly. |
| **Audio** | `bridge.audio` (`cosmicAudioBus`) | All sound effects route through the central audio bus so global mute/volume works. |
| **Testing** | Vitest | Every module must pass the automated Core Contract Test Suite (`src/test/community_module_bridge.test.ts`). |

---

## 4. The Must-Have Module Manifest (`manifest.ts`)

Every module exports a strictly typed `OriginModuleManifest` (`src/core/bridge/types.ts`). The registry validates this manifest before exposing the module in the Payload Expansion Bay.

```ts
export interface OriginModuleManifest<TSave = Record<string, unknown>> {
  id: string;                          // Unique kebab-case ID (e.g., "electronics-lab")
  name: string;                        // Display name
  shortLabel: string;                  // Compact badge label
  version: string;                     // SemVer (e.g., "1.0.0")
  author: string;                      // GitHub handle
  discipline: 'physics' | 'chemistry' | 'biology' | 'computing' | 'engineering' | 'astronomy';
  badge: string;                       // Emoji or short icon glyph
  color: string;                       // Accent hex color
  description: string;                 // 1-2 sentence pitch

  prerequisites: {
    resources?: Array<{
      category: 'quarks' | 'elements' | 'compounds' | 'artifacts';
      type: string;
      amount: number;
    }>;
    milestones?: string[];
  };
  outputs: {
    artifacts: string[];               // Must be prefixed with `${id}.`
  };

  usesCosmicClock: boolean;
  usesWebGL: boolean;
  saveSchemaVersion: number;
  migrateSave?: (oldVersion: number, rawData: unknown) => TSave;
  isTemplate?: boolean;

  entryPoint: () => Promise<{ default: React.ComponentType<ModuleBridgeProps<TSave>> }>;
}
```

### The Core Bridge API (`ModuleBridgeProps`)

`CommunityModuleHost.jsx` injects a sandboxed `bridge` object into every module and automatically disposes all subscriptions on unmount:

* **`bridge.mode.getCurrent()` / `bridge.mode.subscribe(cb)`** — Syncs with `modeSyncRegistry.js` (`'campaign' | 'science_sandbox'`).
* **`bridge.ledger.getCount(category, type)`** — Read-only stock count from `useInventory`.
* **`bridge.ledger.hasUnlocked(category, type)`** — Dual-mode unlock check (always `true` in `science_sandbox`, or when stock > 0 / discovered in `campaign`).
* **`bridge.ledger.consumeStock(category, type, amount)`** — Non-depleting in `science_sandbox`; executes atomic stock deduction via `useInventory.executeTransaction` in `campaign` mode.
* **`bridge.ledger.emitArtifact(artifactId, amount, metadata)`** — Enforces strict `<moduleId>.*` namespace prefix and manifest output declaration before writing to `useInventory.artifacts`.
* **`bridge.ledger.getPolicy()` / `bridge.ledger.consumeBatch(inputs)` / `bridge.ledger.subscribe(cb)`** — SDK v1.1 policy inspection (`standard` / `strict` / `blueprint`), atomic multi-input transactions, and auto-disposed reactive ledger subscriptions.
* **`bridge.clock.getCosmicAgeYears()` / `bridge.clock.subscribe(cb)`** — Subscribes to `cosmicClockStore` with automatic leak-free cleanup on unmount.
* **`bridge.audio.playChime(...)` / `bridge.audio.playSynthesisChord()`** — Routes audio safely through `cosmicAudioBus`.
* **`bridge.save.getState()` / `bridge.save.setState(patchOrUpdater)`** — Reads/writes namespaced module state persisted in `timeCapsule.js` (`.origin.json`).

### Phase 2 Worker-Sandboxed Execution (`executionMode: 'worker-sandbox'`)

Untrusted or external plugins can set `executionMode: 'worker-sandbox'` and provide `workerFactory: () => new Worker(...)` (implemented in `src/core/bridge/workerSandbox.ts` and `src/components/SandboxedModuleView.jsx`, demonstrated by `src/modules/orbital-mechanics-worker/`). Worker modules run with zero `window`/`document`/`localStorage` access, emit strictly sanitized declarative JSON UI schemas (zero raw HTML/XSS), and are protected by a 64 KB payload cap, 60 msg/s rate limiter, and 3 s watchdog `terminate()` circuit-breaker.

---

## 5. Guardrails & Hard Limitations

### A. WebGL & GPU Memory Safety
* **Strict Unmount Cleanup:** Every 3D module must dispose geometries, materials, textures, and `requestAnimationFrame` loops on unmount using `MemoryUtils.ts`.
* **No Background Rendering:** Switching away from a module immediately unmounts `CommunityModuleHost` and invokes `bridge.dispose()`.

### B. State & Ledger Isolation
* **Strict Namespacing:** Modules can only emit artifacts prefixed with their own `id` (e.g., `silicon-logic-template.half_adder_ic`) and declared in `manifest.outputs.artifacts`. Cross-namespace writes throw immediately.
* **No Direct Store Imports:** Automated boundary checks (`auditModuleImportBoundaries`) reject direct imports from `src/store/*` or sibling lab stores and ban `eval()`.

### C. Save-File Resilience (`timeCapsule.js`)
* **Namespaced Save Envelope:** `.origin.json` snapshots store module saves under `modules: Record<moduleId, { schemaVersion, data, updatedAt }>` alongside `inventory.artifacts`.
* **Graceful Degradation & Migrations:** Loading a save containing data from an updated module runs `manifest.migrateSave(oldVersion, oldData)`. Loading a save containing an unknown or removed module preserves the entry safely without crashing. Legacy `2.0.0-argon` saves without `modules` restore cleanly.

### D. Performance & Asset Budgets
* **Code Bundle Limit:** Each lazy-loaded module chunk should stay under **250 kB gzipped**.
* **3D Asset Limit:** All `.glb` models must be **Draco-compressed** and kept under **5 MB total per module** (enforced in `.github/workflows/ci.yml`). Uncompressed `.mp4` videos are prohibited.
* **60 FPS Target:** Heavy physics or N-body calculations must run in a Web Worker (following `GalaxyWorker.ts`).

### E. Determinism & Security
* **100% Local & Deterministic:** No external network requests, tracking, or cloud LLM API calls inside simulation logic.
* **Zero `eval()` / Dynamic Script Injection:** Strictly forbidden.

---

## 6. Automated Verification & Contribution Workflow

Before any community Pull Request is merged, `.github/workflows/ci.yml` + Vitest automatically run:

1. **Manifest Validation:** Verifies `manifest.ts` schema, kebab-case `id`, semver `version`, and namespaced `outputs.artifacts`.
2. **Import Boundary Audit:** Confirms zero direct `src/store/*` imports and zero `eval()` usage.
3. **Contract Mount/Unmount Test:** Mounts the module via `ModuleBridgeProps`, exercises ledger/save/clock APIs, and verifies clean disposal on unmount.
4. **Asset Budget Check:** Fails CI if any `src/modules/<id>/assets/` directory exceeds `5 MB`.
5. **Pedagogical Review (Human):** Maintainer verifies the module teaches first-principles building rather than passive clicking.

---

## 7. Phased Implementation Roadmap

### Phase 1: Core Bridge SDK & Template (Completed ✅)
* Built `src/core/bridge/` (`types.ts`, `createModuleBridge.ts`, `moduleRegistry.ts`, `moduleSaveStore.ts`).
* Extended `timeCapsule.js` (`2.0.0-argon`) and `useInventory` (`artifacts` ledger) with backward-compatible snapshots.
* Created `src/modules/_template/` (`Silicon Logic Bench`), `CommunityModuleHost.jsx`, and the **Payload Expansion Bay** inside `StarshipDeckMapModal.jsx`.
* Added automated Vitest contract tests (`src/test/community_module_bridge.test.ts`) and GitHub Actions CI (`.github/workflows/ci.yml`).

### Phase 2: Reference 7th Module (Next)
* Build a full playable 7th discipline module (e.g., **Electronics & Starship CPU Lab**, **Cisco 3D CLI Vault**, or **Quantum Wiretap BB84**) strictly through `ModuleBridgeProps`.
* Gradually migrate `src/store/` (`inventory.js`, `cosmicClockStore.js`, `planetaryStore.js`) to TypeScript.

### Phase 3: Community Hub Launch
* Publish showcase trailer demonstrating the chain from subatomic particles to a player-built starship computer.
* Open community PR submissions and university/didactics module collaborations.
