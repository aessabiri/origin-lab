import React from 'react';
import { CODON_TABLE_RNA, cycleMutationCodon } from '../../utils/codonFoldingPhysics';

const RAMACHANDRAN_REGIMES = {
  collagen_i: { phi: -75, psi: 145, basin: 'Polyproline-II Triple Helix', scatter: 7 },
  hemoglobin: { phi: -60, psi: -45, basin: 'α-Helix Globin Bundle', scatter: 6 },
  actin_myosin: { phi: -62, psi: -42, basin: 'Coiled-Coil α / ATPase β', scatter: 8 },
  ion_channel: { phi: -64, psi: -40, basin: 'Transmembrane α-Helix Pore', scatter: 7 },
  atp_synthase: { phi: -120, psi: 130, basin: 'β-Barrel F₁Stator / α-Rotor', scatter: 8 },
};

export const RamachandranPlot = ({ molId, purityPct, foldPct }) => {
  const regime = RAMACHANDRAN_REGIMES[molId];
  if (!regime) return null;

  const toX = (phi) => ((phi + 180) / 360) * 140;
  const toY = (psi) => ((180 - psi) / 360) * 86;
  const spread = Math.max(2, (1 - Math.max(0.15, foldPct / 100)) * 42 + (100 - purityPct) * 0.45);
  const points = [0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
    const a = idx * 1.15;
    const dPhi = Math.cos(a * 2.1) * spread;
    const dPsi = Math.sin(a * 1.7) * spread;
    return {
      x: Math.max(6, Math.min(134, toX(regime.phi + dPhi))),
      y: Math.max(6, Math.min(80, toY(regime.psi + dPsi))),
    };
  });

  return (
    <div className="p-2 rounded-xl bg-[#070d1a] border border-cyan-500/20 flex items-center justify-between gap-2 shrink-0">
      <div className="min-w-0">
        <div className="text-[8px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
          Ramachandran (φ, ψ) Plot
        </div>
        <div className="text-[9.5px] font-bold text-white truncate">{regime.basin}</div>
        <div className="text-[8.5px] font-mono text-slate-400 mt-0.5">
          φ:{regime.phi}° • ψ:{regime.psi}° • Fold Purity:{' '}
          <strong className={purityPct >= 88 ? 'text-emerald-300' : 'text-amber-300'}>
            {purityPct}%
          </strong>
        </div>
      </div>

      <svg viewBox="0 0 140 86" className="w-32 h-16 bg-[#030711] rounded-lg border border-slate-800 shrink-0">
        <line x1="70" y1="0" x2="70" y2="86" stroke="rgba(148,163,184,0.22)" strokeDasharray="2 2" />
        <line x1="0" y1="43" x2="140" y2="43" stroke="rgba(148,163,184,0.22)" strokeDasharray="2 2" />
        <ellipse cx={toX(-105)} cy={toY(135)} rx="24" ry="14" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="0.8" />
        <ellipse cx={toX(-60)} cy={toY(-45)} rx="18" ry="11" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeOpacity="0.55" strokeWidth="0.8" />
        <ellipse cx={toX(55)} cy={toY(45)} rx="10" ry="7" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeOpacity="0.4" strokeWidth="0.8" />
        {points.map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="2.2"
            fill={purityPct >= 88 ? '#34d399' : '#fbbf24'}
            opacity="0.9"
          />
        ))}
      </svg>
    </div>
  );
};

export const CodonMutatorPanel = ({
  codonTemplate,
  activeCodons,
  mutationEval,
  mutationPresets,
  showMutator,
  onToggle,
  onApplyCodons,
}) => {
  if (!codonTemplate) return null;
  return (
    <div className="p-2 rounded-xl bg-[#070d1a] border border-purple-500/25 space-y-1.5 shrink-0">
      <button
        type="button"
        aria-expanded={showMutator}
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-1.5 cursor-pointer text-left"
      >
        <span className="text-[8.5px] font-mono font-black text-purple-300 uppercase tracking-wider truncate">
          🧬 {codonTemplate.geneSymbol} Codon Mutator
        </span>
        <span className="flex items-center gap-1 shrink-0">
          <span
            className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${
              mutationEval.severity === 'pathogenic'
                ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                : mutationEval.severity === 'mild'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
            }`}
          >
            {mutationEval.deltaGShift > 0 ? `+${mutationEval.deltaGShift} kcal/mol` : 'Native ΔG'}
          </span>
          <span className="text-[9px] font-mono text-purple-300">{showMutator ? '▴' : '▾'}</span>
        </span>
      </button>

      {showMutator && (
        <div className="space-y-1.5 pt-1 border-t border-purple-500/15">
          <div className="grid grid-cols-4 gap-1">
            {activeCodons.map((codon, idx) => {
              const isChanged = codon !== codonTemplate.codons[idx];
              const aa = CODON_TABLE_RNA[codon]?.abbr || '?';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const updated = [...activeCodons];
                    updated[idx] = cycleMutationCodon(codon);
                    onApplyCodons(updated);
                  }}
                  title={`Click to point-mutate codon #${idx + 1} (WT: ${codonTemplate.codons[idx]})`}
                  className={`px-1 py-0.5 rounded border font-mono text-[8.5px] flex items-center justify-between cursor-pointer transition-colors ${
                    isChanged
                      ? 'bg-rose-500/25 border-rose-400/60 text-rose-200'
                      : 'bg-[#0b1325] border-slate-700/80 text-slate-300 hover:border-purple-400/50'
                  }`}
                >
                  <span className="font-bold">{codon}</span>
                  <span className="text-[7.5px] opacity-80">{aa}</span>
                </button>
              );
            })}
          </div>

          {mutationPresets.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {mutationPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyCodons([...preset.codons])}
                  title={preset.note}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold border cursor-pointer ${
                    preset.id === 'wt'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300 hover:bg-rose-500/25'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <div className="text-[8.5px] font-mono text-slate-300 truncate" title={mutationEval.clinicalLabel}>
            {mutationEval.clinicalLabel}
          </div>
        </div>
      )}
    </div>
  );
};
