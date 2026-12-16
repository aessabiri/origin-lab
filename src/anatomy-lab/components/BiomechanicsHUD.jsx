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
  const setSelectedBoneId = useAnatomyStore(state => state.setSelectedBoneId);
  const vitalSigns = useAnatomyStore(state => state.vitalSigns);
  const testGravityG = useAnatomyStore(state => state.testGravityG) ?? 1.0;

  const heartRate = Math.round(Number(vitalSigns?.heartRate ?? 72));
  const oxygenSat = Math.round(Number(vitalSigns?.oxygenSaturation ?? 98));

  return (
    <div className="absolute top-3 left-3 z-20 pointer-events-none select-none font-mono max-w-[calc(100%-1.5rem)]">
      {/* Slim Single-Row Camera Focus + 3-Vital Telemetry Pill */}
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
  );
};

export default React.memo(BiomechanicsHUD);
