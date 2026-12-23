import React, { useMemo, useState } from 'react';
import { REACTIONS, REACTION_CATEGORIES } from '../../chemistry-lab/data/reactions.js';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry.js';
import { PARTICLE_COLORS } from '../../constants/particles.js';
import ParticleIcon from '../../particle-lab/components/ParticleIcon.jsx';

const SectionHeaderLocal = ({ title, subtitle }) => (
  <div className="border-l-4 border-cyan-400 pl-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-lg sm:text-xl font-black text-white">{title}</h2>
      <p className="text-xs font-mono text-slate-400 mt-0.5">{subtitle}</p>
    </div>
  </div>
);

export const ChemistryAcademy = ({ onSelectInfo, onSelectReaction, onPinAndOpen }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REACTIONS.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.equation || '').toLowerCase().includes(q) ||
        Object.keys(r.inputs || {}).some((k) => k.includes(q)) ||
        Object.keys(r.outputs || {}).some((k) => k.includes(q))
      );
    });
  }, [search, category]);

  return (
    <div className="space-y-6">
      <SectionHeaderLocal
        title={`Deck 03 — Cantera-Lite ${REACTIONS.length}-Reaction Atlas`}
        subtitle="100% Lavoisier atom-balanced reactions (Δ = 0) with NIST ΔH° / Ea kinetics, 3D PBR borosilicate glassware & FTIR"
      />

      {/* Apparatus Quick Reference */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px] font-mono">
        <ApparatusCard icon="⚡" name="Miller-Urey Spark Chamber" desc="Required for lightning arc reactions (HCN, Glycine, Ozone)." />
        <ApparatusCard icon="🔋" name="Electrochemical Cell" desc="Required for voltage-driven electrolysis (H₂O → H₂ + O₂, NaCl)." />
        <ApparatusCard icon="☢️" name="Autoclave / Reactor" desc="High-T / high-P synthesis (Haber NH₃, Bosch-Meiser Urea, Methanol)." />
        <ApparatusCard icon="💧" name="Burette & NIST FTIR Dock" desc="Live pH Henderson-Hasselbalch titration curves & 4000–500 cm⁻¹ IR." />
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${REACTIONS.length} balanced reactions (e.g. urea, glycine, glucose, thermite)...`}
          className="flex-1 bg-[#091224] border border-cyan-500/30 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-100 placeholder-slate-500 focus:outline-none"
        />
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar">
          {REACTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer ${
                category === cat.id
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-[#081020] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((reaction) => {
          const inputs = Object.entries(reaction.inputs || {}).map(([key, count]) => ({ id: key, count }));
          const outputs = Object.entries(reaction.outputs || {}).map(([key, count]) => ({ id: key, count }));

          return (
            <div
              key={reaction.id}
              className="bg-[#081020] border border-white/[0.08] hover:border-emerald-400/40 rounded-2xl p-4 flex flex-col gap-3 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{reaction.name}</div>
                  <div className="text-[10.5px] font-mono text-cyan-300 truncate mt-0.5">{reaction.equation}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <EnthalpyBadge deltaH={reaction.deltaHKjMol} />
                  <button
                    type="button"
                    onClick={() => onSelectReaction(reaction)}
                    className="w-6 h-6 rounded-lg bg-slate-900 hover:bg-cyan-500/25 border border-white/10 text-slate-300 text-xs font-mono font-bold cursor-pointer"
                    title="Inspect Thermodynamics"
                  >
                    ?
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-1">
                <div className="flex flex-wrap gap-2 justify-center flex-1">
                  {inputs.map((item, idx) => (
                    <ChemItem key={idx} id={item.id} count={item.count} onClick={() => onSelectInfo(item.id)} />
                  ))}
                </div>
                <div className="text-emerald-400 text-lg font-mono shrink-0">→</div>
                <div className="flex flex-wrap gap-2 justify-center flex-1">
                  {outputs.map((item, idx) => (
                    <ChemItem key={idx} id={item.id} count={item.count} onClick={() => onSelectInfo(item.id)} />
                  ))}
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                <div className="flex flex-wrap gap-2">
                  <span>Ea {reaction.eaKjMol} kJ/mol</span>
                  {reaction.conditions?.tempMin > 0 && <span>• ≥{reaction.conditions.tempMin}°C</span>}
                  {reaction.conditions?.pressureMin > 1 && <span>• ≥{reaction.conditions.pressureMin} atm</span>}
                  {reaction.catalyst && <span className="text-amber-300">• Cat: {reaction.catalyst}</span>}
                </div>
                <button
                  type="button"
                  onClick={() => onPinAndOpen(reaction)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200 font-bold uppercase cursor-pointer"
                >
                  ⚗️ Pin &amp; Open →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


export const ApparatusCard = ({ icon, name, desc }) => (
  <div className="p-3 rounded-xl bg-[#081020] border border-white/[0.07] space-y-1">
    <div className="text-xs font-bold text-cyan-200 flex items-center gap-1.5">
      <span>{icon}</span>
      <span className="truncate">{name}</span>
    </div>
    <p className="text-[10px] text-slate-400 leading-snug">{desc}</p>
  </div>
);

export const ChemItem = ({ id, count, onClick }) => {
  const chem = MATTER_DEFINITIONS[id] || { name: id };
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-105 transition-transform"
      title={chem.name}
    >
      <div className="relative w-10 h-10">
        <ParticleIcon type={id} color={PARTICLE_COLORS[id] || '#38bdf8'} />
        {count > 1 && (
          <span className="absolute -top-1 -right-1 bg-cyan-400 text-slate-950 text-[9px] font-mono font-black w-4 h-4 rounded-full flex items-center justify-center">
            {count}
          </span>
        )}
      </div>
      <span className="text-[9px] font-mono text-slate-400 max-w-[64px] truncate">{chem.name}</span>
    </button>
  );
};

export const EnthalpyBadge = ({ deltaH }) => {
  if (deltaH < 0) {
    return (
      <span className="text-[9.5px] font-mono font-bold text-rose-300 bg-rose-950/60 border border-rose-500/30 px-2 py-0.5 rounded-md">
        ΔH° {deltaH} kJ
      </span>
    );
  }
  if (deltaH > 0) {
    return (
      <span className="text-[9.5px] font-mono font-bold text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2 py-0.5 rounded-md">
        ΔH° +{deltaH} kJ
      </span>
    );
  }
  return (
    <span className="text-[9.5px] font-mono font-bold text-slate-400 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-md">
      ΔH° 0 kJ
    </span>
  );
};

export const ReactionInfoModal = ({ reaction, onClose, onPinAndOpen }) => {
  if (!reaction) return null;
  const inputs = Array.isArray(reaction.inputs)
    ? reaction.inputs.map((i) => ({ name: i, count: 1 }))
    : Object.entries(reaction.inputs || {}).map(([k, v]) => ({ name: k, count: v }));
  const outputs = reaction.output
    ? [{ name: reaction.output, count: 1 }]
    : Object.entries(reaction.outputs || {}).map(([k, v]) => ({ name: k, count: v }));

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#070e1c] border border-cyan-500/35 rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-white">{reaction.name || reaction.desc}</h3>
            {reaction.equation && (
              <p className="text-xs font-mono text-cyan-300 mt-1">{reaction.equation}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#040812] border border-white/[0.06]">
          <div className="flex flex-wrap gap-2 justify-center flex-1">
            {inputs.map((item, i) => (
              <ChemItem key={i} id={item.name} count={item.count} onClick={() => {}} />
            ))}
          </div>
          <span className="text-cyan-400 font-mono text-xl">→</span>
          <div className="flex flex-wrap gap-2 justify-center flex-1">
            {outputs.map((item, i) => (
              <ChemItem key={i} id={item.name} count={item.count} onClick={() => {}} />
            ))}
          </div>
        </div>

        <div className="text-xs font-mono text-slate-300 space-y-1">
          {reaction.discoveryHint && <p>{reaction.discoveryHint}</p>}
          {typeof reaction.eaKjMol === 'number' && (
            <p className="text-slate-400">
              Activation Energy Ea: {reaction.eaKjMol} kJ/mol • ΔH°: {reaction.deltaHKjMol} kJ/mol • ΔS°: {reaction.deltaSJmolK} J/(mol·K)
            </p>
          )}
        </div>

        {onPinAndOpen && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onPinAndOpen}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 font-mono text-xs font-bold uppercase cursor-pointer"
            >
              ⚗️ Pin &amp; Open in Wet-Chem →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

