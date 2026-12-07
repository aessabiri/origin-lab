import React, { useMemo, useState } from 'react';
import { getCandidateReactions } from '../logic/reactionRegistry';
import { computeReactionThermodynamics } from '../logic/chemistry';
import { simulateTitrationCurve } from '../logic/titrationEngine';
import { getIrBandsForMolecule, evaluateFtirTransmittance } from '../data/nistIrSpectra';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { REACTIONS } from '../data/reactions';

const ReactionSpectraPanel = ({
  vessel,
  dominantChemId = 'water',
  currentPH = 7.0,
  buretteTitrant = 'sodium-hydroxide',
}) => {
  const [tab, setTab] = useState('kinetics'); // 'kinetics' | 'ftir' | 'titration'

  // 1. Active or nearest candidate reaction kinetics
  const reactionInfo = useMemo(() => {
    const contents = vessel?.contents || {};
    const temp = vessel?.temp ?? 20;
    const pressure = vessel?.pressure ?? 1;
    const candidates = getCandidateReactions(contents);
    const rxn =
      candidates[0] ||
      REACTIONS.find((r) => r.outputs?.ammonia && r.reversible) ||
      REACTIONS[0];
    const hasCatalyst = Boolean(rxn?.catalyst && (contents[rxn.catalyst] || 0) > 0);
    const uncatalyzed = computeReactionThermodynamics(rxn, temp, pressure, false);
    const activeThermo = computeReactionThermodynamics(rxn, temp, pressure, hasCatalyst);
    const eqLabel = rxn
      ? `${Object.keys(rxn.inputs || {}).join(' + ')} ${rxn.reversible ? '⇌' : '→'} ${Object.keys(
          rxn.outputs || {}
        ).join(' + ')}`
      : 'No active reaction';
    return { rxn, hasCatalyst, uncatalyzed, activeThermo, eqLabel, isLive: candidates.length > 0 };
  }, [vessel?.contents, vessel?.temp, vessel?.pressure]);

  // 2. NIST FTIR Transmittance polyline (4000 -> 500 cm⁻¹)
  const ftirData = useMemo(() => {
    const bands = getIrBandsForMolecule(dominantChemId);
    const pts = [];
    for (let cm1 = 4000; cm1 >= 500; cm1 -= 35) {
      const x = ((4000 - cm1) / 3500) * 260 + 10;
      const tPct = evaluateFtirTransmittance(bands, cm1);
      const y = 96 - (tPct / 100) * 82;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return { bands, polyline: pts.join(' ') };
  }, [dominantChemId]);

  // 3. Henderson-Hasselbalch Titration S-Curve
  const titrationData = useMemo(() => {
    const curve = simulateTitrationCurve(vessel?.contents || {}, buretteTitrant, 40, 24);
    const polyline = curve
      .map((pt) => {
        const x = (pt.ml / 40) * 250 + 15;
        const y = 96 - (pt.ph / 14) * 84;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    return { curve, polyline };
  }, [vessel?.contents, buretteTitrant]);

  const eaBase = reactionInfo.uncatalyzed?.eaKjMol || 45;
  const eaCat = Number((eaBase * 0.65).toFixed(1));
  const peakY = Math.max(14, 72 - Math.min(54, eaBase * 0.55));
  const catPeakY = Math.max(22, 72 - Math.min(54, eaCat * 0.55));
  const prodY = (reactionInfo.activeThermo?.deltaHKjMol ?? -20) < 0 ? 84 : 52;

  return (
    <div className="w-full rounded-2xl bg-[#070c18]/95 border border-emerald-500/25 p-3 font-mono space-y-2.5 shadow-xl">
      {/* Instrument Mode Tabs */}
      <div className="flex gap-1 bg-[#040812] p-1 rounded-xl border border-slate-800 text-[9.5px] font-bold">
        {[
          { id: 'kinetics', label: '⚡ Ea / ΔG' },
          { id: 'ftir', label: '🌈 NIST FTIR' },
          { id: 'titration', label: '📈 Titration' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 py-1 rounded-lg transition-all cursor-pointer ${
              tab === t.id
                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Activation Energy & Gibbs Reaction Coordinate */}
      {tab === 'kinetics' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[9px] text-slate-400">
            <span className="truncate max-w-[180px] text-cyan-300 font-bold" title={reactionInfo.eqLabel}>
              {reactionInfo.eqLabel}
            </span>
            <span className={reactionInfo.hasCatalyst ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
              {reactionInfo.hasCatalyst ? 'CATALYST -35% Ea' : 'UNCATALYZED'}
            </span>
          </div>

          <svg viewBox="0 0 280 108" className="w-full h-24 rounded-xl bg-[#040812] border border-slate-800/80">
            {/* Baseline grid */}
            <line x1="12" y1="70" x2="268" y2="70" stroke="#1e293b" strokeDasharray="3 3" />
            {/* Uncatalyzed Ea Curve */}
            <path
              d={`M 16 70 C 75 70, 95 ${peakY}, 140 ${peakY} C 185 ${peakY}, 205 ${prodY}, 264 ${prodY}`}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={reactionInfo.hasCatalyst ? '1.5' : '2.4'}
              opacity={reactionInfo.hasCatalyst ? '0.45' : '0.95'}
            />
            {/* Catalyzed -35% Ea Curve */}
            <path
              d={`M 16 70 C 75 70, 95 ${catPeakY}, 140 ${catPeakY} C 185 ${catPeakY}, 205 ${prodY}, 264 ${prodY}`}
              fill="none"
              stroke="#34d399"
              strokeWidth={reactionInfo.hasCatalyst ? '2.6' : '1.4'}
              strokeDasharray={reactionInfo.hasCatalyst ? undefined : '4 3'}
            />
            <text x="18" y="64" fill="#94a3b8" fontSize="8">Reactants</text>
            <text x="116" y={Math.max(11, peakY - 4)} fill="#fbbf24" fontSize="8">
              Ea {eaBase} kJ
            </text>
            <text x="218" y={Math.min(102, prodY - 5)} fill="#38bdf8" fontSize="8">
              Products
            </text>
          </svg>

          <div className="grid grid-cols-3 gap-1.5 text-[9.5px] text-center">
            <div className="p-1.5 rounded-lg bg-[#040812] border border-slate-800">
              <div className="text-[8px] text-slate-500">RATE k(T)</div>
              <div className="font-bold text-cyan-300">
                {reactionInfo.activeThermo.rateConstantK.toFixed(3)}
              </div>
            </div>
            <div className="p-1.5 rounded-lg bg-[#040812] border border-slate-800">
              <div className="text-[8px] text-slate-500">ΔG (kJ/mol)</div>
              <div className={`font-bold ${reactionInfo.activeThermo.deltaGKjMol < 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {reactionInfo.activeThermo.deltaGKjMol.toFixed(1)}
              </div>
            </div>
            <div className="p-1.5 rounded-lg bg-[#040812] border border-slate-800">
              <div className="text-[8px] text-slate-500">Keq</div>
              <div className="font-bold text-violet-300">
                {reactionInfo.activeThermo.equilibriumKeq >= 100
                  ? reactionInfo.activeThermo.equilibriumKeq.toExponential(1)
                  : reactionInfo.activeThermo.equilibriumKeq.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Authentic NIST Chemistry WebBook FTIR Spectrum */}
      {tab === 'ftir' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[9px]">
            <span className="text-teal-300 font-bold truncate">
              {MATTER_DEFINITIONS[dominantChemId]?.name || dominantChemId} — %T vs cm⁻¹
            </span>
            <span className="text-slate-500">NIST SRD 69</span>
          </div>

          <svg viewBox="0 0 280 108" className="w-full h-24 rounded-xl bg-[#040812] border border-slate-800/80">
            <line x1="10" y1="14" x2="270" y2="14" stroke="#1e293b" />
            <polyline fill="none" stroke="#2dd4bf" strokeWidth="1.8" points={ftirData.polyline} />
            <text x="10" y="105" fill="#64748b" fontSize="7.5">4000 cm⁻¹</text>
            <text x="122" y="105" fill="#64748b" fontSize="7.5">2250</text>
            <text x="236" y="105" fill="#64748b" fontSize="7.5">500 cm⁻¹</text>
          </svg>

          <div className="flex flex-wrap gap-1">
            {ftirData.bands.slice(0, 3).map((b) => (
              <span
                key={`${b.cm1}-${b.bond}`}
                className="text-[8.5px] px-1.5 py-0.5 rounded bg-teal-500/10 border border-teal-500/30 text-teal-200"
              >
                {b.bond} @ {b.cm1} cm⁻¹
              </span>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Live Henderson-Hasselbalch Titration S-Curve */}
      {tab === 'titration' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[9px]">
            <span className="text-sky-300 font-bold">pH vs {buretteTitrant} (0–40 mL)</span>
            <span className="text-emerald-300 font-bold">Now: pH {currentPH.toFixed(2)}</span>
          </div>

          <svg viewBox="0 0 280 108" className="w-full h-24 rounded-xl bg-[#040812] border border-slate-800/80">
            {/* Neutral pH 7 reference line */}
            <line x1="15" y1="54" x2="265" y2="54" stroke="#334155" strokeDasharray="3 3" />
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.2" points={titrationData.polyline} />
            <circle cx="15" cy={96 - (currentPH / 14) * 84} r="3.5" fill="#34d399" />
            <text x="18" y="12" fill="#64748b" fontSize="7.5">pH 14</text>
            <text x="18" y="51" fill="#64748b" fontSize="7.5">pH 7.0</text>
            <text x="235" y="105" fill="#64748b" fontSize="7.5">40 mL</text>
          </svg>
        </div>
      )}
    </div>
  );
};

export default React.memo(ReactionSpectraPanel);
