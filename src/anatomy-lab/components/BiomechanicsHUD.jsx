import React, { useState } from 'react';
import { useAnatomyStore } from '../store.js';
import { ALL_206_BONES } from '../data/humanSkeletalDatabase.js';

const CAMERA_VIEWS = [
  { id: 'full', label: '🧍 Full', boneId: 'sternum' },
  { id: 'head', label: '🧠 Head', boneId: 'frontal_bone' },
  { id: 'thorax', label: '🫀 Chest', boneId: 'sternum' },
  { id: 'pelvis', label: '🦴 Pelvis', boneId: 'sacrum' },
  { id: 'lower', label: '🦵 Legs', boneId: 'tibia_r' },
];

const BiomechanicsHUD = () => {
  const setSelectedBoneId = useAnatomyStore(state => state.setSelectedBoneId);
  const selectedBoneId = useAnatomyStore(state => state.selectedBoneId);
  const selectedStructure = useAnatomyStore(state => state.selectedStructure);
  const setSelectedStructure = useAnatomyStore(state => state.setSelectedStructure);
  const xrayMeshKeys = useAnatomyStore(state => state.xrayMeshKeys) || [];
  const peeledMeshKeys = useAnatomyStore(state => state.peeledMeshKeys) || [];
  const toggleXRayStructure = useAnatomyStore(state => state.toggleXRayStructure);
  const peelStructure = useAnatomyStore(state => state.peelStructure);
  const restoreAllPeeled = useAnatomyStore(state => state.restoreAllPeeled);
  const vitalSigns = useAnatomyStore(state => state.vitalSigns);
  const testGravityG = useAnatomyStore(state => state.testGravityG) ?? 1.0;

  const [showInspector, setShowInspector] = useState(true);

  const heartRate = Math.round(Number(vitalSigns?.heartRate ?? 72));
  const oxygenSat = Math.round(Number(vitalSigns?.oxygenSaturation ?? 98));
  const selectedBone = selectedBoneId
    ? ALL_206_BONES.find((b) => b.id === selectedBoneId) || null
    : null;
  const activeKey = selectedStructure?.key || selectedStructure?.name || '';
  const isXrayActive = Boolean(activeKey && xrayMeshKeys.includes(activeKey));

  return (
    <>
      <div className="absolute top-3 left-3 z-20 pointer-events-none select-none font-mono max-w-[calc(100%-1.5rem)]">
        {/* Slim Single-Row Camera Focus + 3-Vital Telemetry Pill */}
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto bg-[#070c18]/90 backdrop-blur-xl border border-cyan-500/25 rounded-2xl p-1 shadow-xl">
          <div className="flex items-center gap-0.5">
            {CAMERA_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedBoneId(v.boneId);
                  setShowInspector(true);
                }}
                className="px-2 py-1 rounded-xl text-[10px] font-bold text-slate-300 hover:text-cyan-200 hover:bg-cyan-500/15 transition-all active:scale-95 cursor-pointer"
                title={`Focus Camera on ${v.label}`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <span className="w-px h-4 bg-slate-700/80 mx-0.5" />

          <div
            aria-label="Live Biomechanics Vitals"
            className="flex items-center gap-2 px-2 py-0.5 text-[10px] font-mono tabular-telemetry"
          >
            <span className="text-rose-300 font-bold" title="Heart Rate">
              ♥ {heartRate} BPM
            </span>
            <span className="text-sky-300 font-bold" title="Arterial Oxygen Saturation">
              SpO₂ {oxygenSat}%
            </span>
            <span className="text-amber-300 font-bold" title="Gravitational Load">
              {Number(testGravityG).toFixed(2)}G
            </span>
          </div>
        </div>
      </div>

      {/* Bottom-Left Floating Clinical Bone / Organ Inspector Pill */}
      {showInspector && (selectedStructure || selectedBone) && (
        <div
          aria-label="Selected Anatomy Inspector"
          className="absolute bottom-3 left-3 z-20 max-w-sm pointer-events-auto bg-[#060c18]/92 backdrop-blur-xl border border-cyan-500/30 rounded-2xl px-3 py-2 shadow-2xl font-mono space-y-1.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {selectedStructure ? (
                <>
                  <div className="text-[9px] text-teal-300 font-bold uppercase tracking-wider">
                    3D Structure • {selectedStructure.system || 'HuBMAP Atlas'}
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {selectedStructure.name || activeKey}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
                    {selectedBone.subgroup?.replace(/_/g, ' ')} • {selectedBone.ossification}
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {selectedBone.name}{' '}
                    <span className="text-[10px] text-slate-400 italic font-serif font-normal">
                      ({selectedBone.latinName})
                    </span>
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              aria-label="Hide Anatomy Inspector"
              onClick={() => setShowInspector(false)}
              className="text-slate-500 hover:text-white text-[10px] font-bold px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[9.5px]">
            <span className="px-1.5 py-0.5 rounded bg-amber-500/12 border border-amber-400/30 text-amber-200 tabular-telemetry">
              Load: {Number(testGravityG).toFixed(2)}G
            </span>
            {selectedStructure && activeKey && (
              <>
                <button
                  type="button"
                  onClick={() => toggleXRayStructure?.(activeKey)}
                  className={`px-2 py-0.5 rounded border font-bold cursor-pointer ${
                    isXrayActive
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                      : 'bg-[#091224] border-white/15 text-slate-300 hover:text-cyan-200'
                  }`}
                >
                  👁️ X-Ray
                </button>
                <button
                  type="button"
                  onClick={() => peelStructure?.(activeKey)}
                  className="px-2 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 font-bold cursor-pointer"
                >
                  🔪 Peel
                </button>
              </>
            )}
            {peeledMeshKeys.length > 0 && (
              <button
                type="button"
                onClick={() => restoreAllPeeled?.()}
                className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold cursor-pointer"
              >
                ↺ Restore ({peeledMeshKeys.length})
              </button>
            )}
            {selectedStructure && (
              <button
                type="button"
                onClick={() => setSelectedStructure?.(null)}
                className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                Bone View
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(BiomechanicsHUD);
