import React from 'react';
import { useAnatomyStore } from '../store.js';

const CAMERA_VIEWS = [
  { id: 'full', label: '🧍 Full', boneId: 'sternum' },
  { id: 'head', label: '🧠 Head', boneId: 'frontal_bone' },
  { id: 'thorax', label: '🫀 Chest', boneId: 'sternum' },
  { id: 'pelvis', label: '🦴 Pelvis', boneId: 'sacrum' },
  { id: 'lower', label: '🦵 Legs', boneId: 'tibia_r' },
];

const BiomechanicsHUD = () => {
  const meshLodRatio = useAnatomyStore(state => state.meshLodRatio) || 1.0;
  const setMeshLodRatio = useAnatomyStore(state => state.setMeshLodRatio);
  const setSelectedBoneId = useAnatomyStore(state => state.setSelectedBoneId);

  return (
    <div className="absolute top-3 left-3 z-20 pointer-events-none select-none font-mono max-w-[calc(100%-1.5rem)]">
      {/* Slim Single-Row Camera Focus + GPU LOD Pill (Unobstructed 3D Human Viewport) */}
      <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto bg-[#070c18]/90 backdrop-blur-xl border border-cyan-500/25 rounded-2xl p-1 shadow-xl">
        <div className="flex items-center gap-0.5">
          {CAMERA_VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedBoneId(v.boneId)}
              className="px-2 py-1 rounded-xl text-[10px] font-bold text-slate-300 hover:text-cyan-200 hover:bg-cyan-500/15 transition-all active:scale-95 cursor-pointer"
              title={`Focus Camera on ${v.label}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <span className="w-px h-4 bg-slate-700/80 mx-0.5" />

        <div className="flex items-center gap-0.5">
          {[
            { label: 'HD', val: 1.0, title: 'Full Clinical CT Resolution (100% Vertices)' },
            { label: 'Med', val: 0.65, title: 'Balanced Mid-Range Hardware (65% Vertices)' },
            { label: 'Eco', val: 0.35, title: 'Low-Spec High-FPS Mode (35% Vertices)' },
          ].map((lod) => (
            <button
              key={lod.val}
              type="button"
              onClick={() => setMeshLodRatio(lod.val)}
              title={lod.title}
              className={`px-2 py-1 rounded-xl text-[9.5px] font-bold transition-all active:scale-95 cursor-pointer ${
                Math.abs(meshLodRatio - lod.val) < 0.05
                  ? 'bg-emerald-500/25 border border-emerald-400/60 text-emerald-200'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {lod.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(BiomechanicsHUD);
