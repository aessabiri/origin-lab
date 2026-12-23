import React from 'react';
import { CLINICAL_PATHOLOGIES } from '../store.js';
import { GRAVITY_PRESETS } from '../data/skeletalSubAssemblies.js';

const LAYERS = [
  { id: 'skeleton', label: 'Skeleton', icon: '🦴', count: '206 Bones' },
  { id: 'ligaments', label: 'Ligaments', icon: '🧬', count: '349 Joints & Discs' },
  { id: 'muscles', label: 'Muscles', icon: '💪', count: 'Myofascial Slings' },
  { id: 'organs', label: 'Organs', icon: '🫁', count: '276 Visceral & Lymph' },
  { id: 'circulation', label: 'Vascular', icon: '🫀', count: '676 Heart & Vessels' },
  { id: 'nerves', label: 'Neural', icon: '🧠', count: '580 Brain & Nerves' },
];

const ACTIVITY_PRESETS = [
  { id: 'rest', icon: '🧘', label: 'Rest', sub: '72 BPM' },
  { id: 'sprint', icon: '🏃', label: 'Sprint', sub: '168 BPM' },
  { id: 'hypoxia', icon: '🏔️', label: 'Hypoxia', sub: '82% SpO₂' },
  { id: 'hypergravity', icon: '🪐', label: '2.2G Load', sub: '132 BPM' },
];

export const DissectWorkbenchTab = ({
  layerVisibility,
  toggleLayer,
  focusedClinicalOrgan,
  setFocusedClinicalOrgan,
  selectedStructure,
  selectedBone,
  xrayMeshKeys,
  peeledMeshKeys,
  toggleXRayStructure,
  peelStructure,
  restoreAllPeeled,
}) => (
  <div className="p-3 space-y-3">
    <div className="space-y-1.5">
      <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-400">
        Anatomical System Layers (On-Demand Streaming)
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {LAYERS.map((layer) => {
          const isVisible = layerVisibility[layer.id];
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => toggleLayer(layer.id)}
              className={`py-2 px-1.5 rounded-xl text-center transition-all flex flex-col items-center gap-0.5 border cursor-pointer ${
                isVisible
                  ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800/80 bg-slate-900/40 text-slate-500 hover:text-slate-300'
              }`}
              title={`Toggle ${layer.label} Layer (${layer.count})`}
            >
              <span className="text-sm">{layer.icon}</span>
              <span className="text-[9px] font-bold uppercase">{layer.label}</span>
            </button>
          );
        })}
      </div>
    </div>

    <div className="space-y-1.5 pt-2 border-t border-slate-800">
      <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
        <span>🔬 HuBMAP Organ Focus</span>
        <span className="text-slate-500">CC-BY 4.0</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: null, label: 'Full Body', icon: '🧍' },
          { id: 'heart', label: 'Heart', icon: '🫀' },
          { id: 'lungs', label: 'Lungs', icon: '🫁' },
          { id: 'liver', label: 'Liver', icon: '🟤' },
          { id: 'kidneys', label: 'Kidneys', icon: '🫘' },
          { id: 'brain', label: 'Brain', icon: '🧠' },
        ].map((opt) => {
          const active = focusedClinicalOrgan === opt.id;
          return (
            <button
              key={opt.id || 'body'}
              type="button"
              onClick={() => setFocusedClinicalOrgan(opt.id)}
              className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 border cursor-pointer transition-all text-[9.5px] font-mono font-bold ${
                active
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
              }`}
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>

    {(selectedStructure || selectedBone) && (
      <div className="p-3 rounded-2xl border border-cyan-500/20 bg-[#080e1e]/90 space-y-2">
        <div className="min-w-0">
          <span className="text-[8px] font-bold uppercase tracking-widest text-cyan-400 block truncate">
            {selectedStructure && !selectedStructure.boneId
              ? `${selectedStructure.system} • ${selectedStructure.layer}`
              : `${selectedBone.region} • ${selectedBone.subgroup}`}
          </span>
          <h3 className="text-xs font-black text-white truncate">
            {selectedStructure && !selectedStructure.boneId ? selectedStructure.name : selectedBone.name}
          </h3>
          <span className="text-[10px] italic text-cyan-200/80 font-serif block truncate">
            {selectedStructure && !selectedStructure.boneId ? selectedStructure.latinName : selectedBone.latinName}
          </span>
        </div>

        {(!selectedStructure || selectedStructure.boneId) && (
          <div className="text-[9px] space-y-1 text-slate-300 font-mono">
            <div><strong className="text-slate-400">Landmarks:</strong> {selectedBone.landmarks}</div>
            <div><strong className="text-slate-400">Ossification:</strong> <span className="capitalize text-amber-300">{selectedBone.ossification}</span></div>
          </div>
        )}

        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
          {(() => {
            const activeKey = selectedStructure?.meshKey || selectedBone?.id;
            const isXRay = xrayMeshKeys.includes(activeKey);
            const totalModified = xrayMeshKeys.length + peeledMeshKeys.length;
            return (
              <>
                <button
                  type="button"
                  onClick={() => activeKey && toggleXRayStructure(activeKey)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border cursor-pointer ${
                    isXRay
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  🔍 {isXRay ? 'X-Ray On' : 'X-Ray 20%'}
                </button>
                <button
                  type="button"
                  onClick={() => activeKey && peelStructure(activeKey)}
                  className="flex-1 py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  🔪 Peel / Hide
                </button>
                {totalModified > 0 && (
                  <button
                    type="button"
                    onClick={restoreAllPeeled}
                    className="py-1.5 px-2 rounded-lg text-[9px] font-mono font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-pointer"
                  >
                    ↺ ({totalModified})
                  </button>
                )}
              </>
            );
          })()}
        </div>
      </div>
    )}
  </div>
);

export const PhysiologyWorkbenchTab = ({
  ecgAudioEnabled,
  onToggleEcgAudio,
  physiologyPreset,
  setPhysiologyActivityPreset,
  showAdvancedPhysiology,
  onToggleAdvancedPhysiology,
  activePathology,
  applyRegenerativeRepair,
  testGravityG,
  setTestGravityG,
  gravityStress,
  triggerPathology,
  onCompileGenome,
}) => (
  <div className="p-3 space-y-3 font-mono">
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
          ⚡ Live Activity Stress Presets
        </div>
        <button
          type="button"
          aria-pressed={ecgAudioEnabled}
          aria-label="Toggle Cardiac Pulse Audio"
          onClick={onToggleEcgAudio}
          className={`px-2 py-0.5 rounded-md border text-[8.5px] font-bold uppercase cursor-pointer transition-colors ${
            ecgAudioEnabled
              ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
              : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
          }`}
        >
          {ecgAudioEnabled ? '🔊 Pulse ON' : '🔇 Pulse Audio'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {ACTIVITY_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPhysiologyActivityPreset(p.id)}
            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
              physiologyPreset === p.id
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-[#090f1e] border-slate-800 text-slate-300 hover:border-cyan-500/40'
            }`}
          >
            <div className="text-[10px] font-bold">{p.icon} {p.label}</div>
            <div className="text-[8.5px] text-slate-400">{p.sub}</div>
          </button>
        ))}
      </div>
    </div>

    <div className="pt-2 border-t border-white/[0.08] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={showAdvancedPhysiology}
          onClick={onToggleAdvancedPhysiology}
          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#080f1d] hover:bg-[#0d1629] border border-white/[0.08] hover:border-cyan-400/40 text-left text-[9.5px] font-bold uppercase tracking-wider text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
        >
          <span>⚙️ Advanced Biomechanics &amp; Pathology</span>
          <span className="text-cyan-300">{showAdvancedPhysiology ? '▴' : '▾'}</span>
        </button>
        {activePathology && (
          <button
            type="button"
            onClick={applyRegenerativeRepair}
            className="px-2 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[9px] uppercase cursor-pointer shrink-0"
          >
            🧬 Repair
          </button>
        )}
      </div>

      {showAdvancedPhysiology && (
        <div className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[9px] font-bold uppercase text-amber-300">
              <span>🪐 Gravity Skeletal Load</span>
              <span>{testGravityG.toFixed(2)}G / {gravityStress.skeletalLoadCapacityG.toFixed(2)}G</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {GRAVITY_PRESETS.map((preset) => {
                const active = Math.abs(testGravityG - preset.gravityG) < 0.05;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTestGravityG(preset.gravityG)}
                    title={preset.note}
                    className={`py-1.5 px-1 rounded-lg text-[8.5px] font-bold border cursor-pointer ${
                      active
                        ? preset.gravityG > gravityStress.skeletalLoadCapacityG
                          ? 'bg-rose-500/30 border-rose-400 text-rose-200'
                          : 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[9px] text-slate-400">
              <span>🏥 Clinical Pathophysiology:</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(CLINICAL_PATHOLOGIES).map((p) => {
                const isSelected = activePathology === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => triggerPathology(p.id)}
                    title={`${p.label}: ${p.description}`}
                    className={`py-1.5 px-2 rounded-lg text-[9px] font-bold truncate border cursor-pointer text-left ${
                      isSelected
                        ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-[#080f1d] border-white/[0.08] text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.icon} {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>

    <button
      type="button"
      onClick={onCompileGenome}
      className="w-full py-2 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider border bg-gradient-to-r from-emerald-500/25 to-teal-500/25 border-emerald-400/50 text-emerald-200 hover:from-emerald-500/40 hover:to-teal-500/40 cursor-pointer flex items-center justify-center gap-1.5"
    >
      <span>🧬</span>
      <span>Compile DNA Seed</span>
    </button>
  </div>
);
