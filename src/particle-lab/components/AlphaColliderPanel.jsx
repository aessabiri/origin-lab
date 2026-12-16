import React, { useMemo, useState } from 'react';
import { Zap } from 'lucide-react';
import { useInventory } from '../../store/inventory.js';
import { useStore } from '../../store.js';
import { useParticleStore } from '../store.js';
import { useProgressionStore } from '../../store/progressionStore.js';
import { useCosmicClockStore } from '../../store/cosmicClockStore.js';
import { checkAstrophysicalElementGate } from '../../constants/cosmicEpochGating.js';
import { cosmicAudio } from '../../utils/cosmicAudioBus.js';

export const ALPHA_COLLIDER_CHANNELS = [
  {
    id: 'pp_chain',
    name: 'Proton-Proton Chain → ⁴He',
    equation: '4 ¹H → ⁴He + 2 e⁺ + 2 νₑ',
    energyMeV: '26.73 MeV',
    inputs: [{ category: 'elements', type: 'hydrogen', amount: 4 }],
    outputs: [{ category: 'elements', type: 'helium', amount: 1 }],
  },
  {
    id: 'triple_alpha',
    name: 'Triple-Alpha (Hoyle)',
    equation: '3 ⁴He → ¹²C + γ',
    energyMeV: '7.27 MeV',
    inputs: [{ category: 'elements', type: 'helium', amount: 3 }],
    outputs: [{ category: 'elements', type: 'carbon', amount: 1 }],
  },
  {
    id: 'cno_nitrogen',
    name: 'CNO Cycle → ¹⁴N',
    equation: '¹²C + 2 ¹H → ¹⁴N + γ',
    energyMeV: '9.49 MeV',
    inputs: [
      { category: 'elements', type: 'carbon', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 2 },
    ],
    outputs: [{ category: 'elements', type: 'nitrogen', amount: 1 }],
  },
  {
    id: 'carbon_alpha',
    name: 'Alpha Capture → Oxygen',
    equation: '¹²C + ⁴He → ¹⁶O',
    energyMeV: '7.16 MeV',
    inputs: [
      { category: 'elements', type: 'carbon', amount: 1 },
      { category: 'elements', type: 'helium', amount: 1 },
    ],
    outputs: [{ category: 'elements', type: 'oxygen', amount: 1 }],
  },
  {
    id: 'spallation_boron',
    name: 'Cosmic-Ray Spallation',
    equation: '¹²C → ¹¹B + ¹H',
    energyMeV: 'p-Dopant',
    inputs: [{ category: 'elements', type: 'carbon', amount: 1 }],
    outputs: [
      { category: 'elements', type: 'boron', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 1 },
    ],
  },
  {
    id: 'sodium_carbon_burn',
    name: 'Carbon Burning → ²³Na',
    equation: '2 ¹²C → ²³Na + ¹H',
    energyMeV: '2.24 MeV',
    inputs: [{ category: 'elements', type: 'carbon', amount: 2 }],
    outputs: [
      { category: 'elements', type: 'sodium', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 1 },
    ],
  },
  {
    id: 'oxygen_neon_mg',
    name: 'Neon/Magnesium Ladder',
    equation: '¹⁶O + 2 ⁴He → ²⁴Mg',
    energyMeV: '13.93 MeV',
    inputs: [
      { category: 'elements', type: 'oxygen', amount: 1 },
      { category: 'elements', type: 'helium', amount: 2 },
    ],
    outputs: [{ category: 'elements', type: 'magnesium', amount: 1 }],
  },
  {
    id: 'aluminium_forge',
    name: 'Shell Burning → ²⁷Al',
    equation: '²⁴Mg + 3 ¹H → ²⁷Al',
    energyMeV: '8.27 MeV',
    inputs: [
      { category: 'elements', type: 'magnesium', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 3 },
    ],
    outputs: [{ category: 'elements', type: 'aluminium', amount: 1 }],
  },
  {
    id: 'silicon_forge',
    name: 'Silicon Burning Gate',
    equation: '²⁴Mg + ⁴He → ²⁸Si',
    energyMeV: '9.98 MeV',
    inputs: [
      { category: 'elements', type: 'magnesium', amount: 1 },
      { category: 'elements', type: 'helium', amount: 1 },
    ],
    outputs: [{ category: 'elements', type: 'silicon', amount: 1 }],
  },
  {
    id: 'phosphorus_proton',
    name: 'Alpha-Proton Capture → ³¹P',
    equation: '²⁸Si + ⁴He → ³¹P + ¹H',
    energyMeV: 'n-Dopant (A=32)',
    inputs: [
      { category: 'elements', type: 'silicon', amount: 1 },
      { category: 'elements', type: 'helium', amount: 1 },
    ],
    outputs: [
      { category: 'elements', type: 'phosphorus', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 1 },
    ],
  },
  {
    id: 'calcium_shell',
    name: 'Supernova Calcium Shell',
    equation: '²⁸Si + 3 ⁴He → ⁴⁰Ca',
    energyMeV: '20.6 MeV',
    inputs: [
      { category: 'elements', type: 'silicon', amount: 1 },
      { category: 'elements', type: 'helium', amount: 3 },
    ],
    outputs: [{ category: 'elements', type: 'calcium', amount: 1 }],
  },
  {
    id: 'iron_peak',
    name: 'Silicon Burning → ⁵⁶Ni → ⁵⁶Fe',
    equation: '⁴⁰Ca + 4 ⁴He → ⁵⁶Ni → ⁵⁶Fe (2 β⁺)',
    energyMeV: '32.4 MeV',
    inputs: [
      { category: 'elements', type: 'calcium', amount: 1 },
      { category: 'elements', type: 'helium', amount: 4 },
    ],
    outputs: [{ category: 'elements', type: 'iron', amount: 1 }],
  },
  {
    id: 'copper_sprocess',
    name: 's-Process Neutron Capture → ⁶³Cu',
    equation: '⁵⁶Fe + 7 n → ⁶³Cu + 3 e⁻ + 3 ν̄ₑ',
    energyMeV: 'AGB s-Process',
    inputs: [
      { category: 'elements', type: 'iron', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 7 },
    ],
    outputs: [{ category: 'elements', type: 'copper', amount: 1 }],
  },
  {
    id: 'zinc_sprocess',
    name: 's-Process Capture → ⁶⁴Zn',
    equation: '⁶³Cu + n → ⁶⁴Zn + e⁻ + ν̄ₑ',
    energyMeV: 'AGB s-Process',
    inputs: [
      { category: 'elements', type: 'copper', amount: 1 },
      { category: 'elements', type: 'hydrogen', amount: 1 },
    ],
    outputs: [{ category: 'elements', type: 'zinc', amount: 1 }],
  },
  {
    id: 'silver_rprocess',
    name: 'Kilonova r-Process → ¹⁰⁷Ag',
    equation: '⁵⁶Fe + 12 ⁴He + 3 n → ¹⁰⁷Ag',
    energyMeV: 'NS Merger r-Process',
    inputs: [
      { category: 'elements', type: 'iron', amount: 1 },
      { category: 'elements', type: 'helium', amount: 12 },
    ],
    outputs: [{ category: 'elements', type: 'silver', amount: 1 }],
  },
  {
    id: 'gold_rprocess',
    name: 'Kilonova r-Process → ¹⁹⁷Au',
    equation: '¹⁰⁷Ag + 22 ⁴He + 2 n → ¹⁹⁷Au',
    energyMeV: 'NS Merger r-Process',
    inputs: [
      { category: 'elements', type: 'silver', amount: 1 },
      { category: 'elements', type: 'helium', amount: 22 },
    ],
    outputs: [{ category: 'elements', type: 'gold', amount: 1 }],
  },
];

export function executeColliderChannel(channelId, options = {}) {
  const channel = ALPHA_COLLIDER_CHANNELS.find((c) => c.id === channelId);
  if (!channel) return false;

  const isSandbox = useStore.getState().isSandboxMode;
  const inv = useInventory.getState();

  if (!isSandbox && options.enforceEpochGate) {
    const age = useCosmicClockStore.getState().cosmicAgeYears || 0;
    const primaryOut = channel.outputs?.[0]?.type;
    const gate = primaryOut ? checkAstrophysicalElementGate(primaryOut, age) : { unlocked: true };
    if (!gate.unlocked) {
      useStore.getState().showMessage(`🔒 ${gate.reason}`);
      return false;
    }
  }

  if (isSandbox) {
    channel.outputs.forEach((o) => inv.addResource(o.category, o.type, o.amount));
  } else {
    const ok = inv.executeTransaction(channel.inputs, channel.outputs);
    if (!ok) {
      useStore.getState().showMessage(`⚠️ Insufficient nuclei for ${channel.equation}`);
      return false;
    }
  }

  const primaryOut = channel.outputs[0]?.type;
  if (primaryOut) {
    const pStore = useParticleStore.getState();
    const cx = typeof window !== 'undefined' ? window.innerWidth * 0.42 : 320;
    const cy = typeof window !== 'undefined' ? window.innerHeight * 0.48 : 260;
    pStore.setParticles((prev) => [
      ...prev,
      {
        id: `${primaryOut}-col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: primaryOut,
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 90,
        scale: 1,
      },
    ]);
  }

  try {
    cosmicAudio.playPulse(660);
    useProgressionStore.getState().checkProgress(useInventory.getState().discoveredItems);
  } catch {
    // Headless-safe
  }

  useStore.getState().showMessage(`⚡ Collider Fused: ${channel.equation} (${channel.energyMeV})`);
  return true;
}

const AlphaColliderPanel = () => {
  const elements = useInventory((s) => s.elements);
  const isSandboxMode = useStore((s) => s.isSandboxMode);
  const ledgerMode = useInventory((s) => s.ledgerMode || 'standard');
  const cosmicAgeYears = useCosmicClockStore((s) => s.cosmicAgeYears);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'ready'

  const evaluatedChannels = useMemo(
    () =>
      ALPHA_COLLIDER_CHANNELS.map((ch) => {
        const primaryOut = ch.outputs?.[0]?.type;
        const epochGate =
          isSandboxMode || !primaryOut
            ? { unlocked: true }
            : checkAstrophysicalElementGate(primaryOut, cosmicAgeYears);
        const hasStock =
          isSandboxMode ||
          ch.inputs.every((inp) =>
            ledgerMode === 'blueprint'
              ? (elements?.[inp.type] || 0) > 0
              : (elements?.[inp.type] || 0) >= inp.amount
          );
        const canRun = epochGate.unlocked && hasStock;
        return { ch, epochGate, canRun };
      }),
    [elements, isSandboxMode, ledgerMode, cosmicAgeYears]
  );

  const readyCount = evaluatedChannels.filter((item) => item.canRun).length;
  const visibleChannels =
    filterMode === 'ready'
      ? evaluatedChannels.filter((item) => item.canRun)
      : evaluatedChannels;

  return (
    <div className="argon-panel rounded-2xl p-3 flex flex-col gap-2.5 text-white w-full h-full pointer-events-auto border border-amber-500/35 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-2 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Zap className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white truncate">
              Alpha-Ladder Collider
            </h3>
            <p className="text-[9px] font-mono text-slate-400 truncate">
              Stellar Nucleosynthesis • He → C → Si → Fe → Au
            </p>
          </div>
        </div>
      </div>

      {/* Compact 2-Pill Ready vs All Filter */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setFilterMode('all')}
          className={`flex-1 py-1 px-2 rounded-lg text-[9.5px] font-mono font-bold uppercase cursor-pointer border transition-colors ${
            filterMode === 'all'
              ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
              : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-slate-200'
          }`}
        >
          All ({ALPHA_COLLIDER_CHANNELS.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('ready')}
          className={`flex-1 py-1 px-2 rounded-lg text-[9.5px] font-mono font-bold uppercase cursor-pointer border transition-colors ${
            filterMode === 'ready'
              ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
              : 'bg-[#070c18] border-white/10 text-slate-400 hover:text-amber-200'
          }`}
        >
          ⚡ Ready ({readyCount})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
        {visibleChannels.length === 0 ? (
          <div className="py-8 text-center text-[10.5px] font-mono text-slate-500">
            No collider channels ready yet — gather feedstock or advance cosmic epoch.
          </div>
        ) : (
          visibleChannels.map(({ ch, epochGate, canRun }) => (
            <div
              key={ch.id}
              className="p-2 rounded-xl bg-[#070c18] border border-white/10 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-slate-100 truncate">{ch.name}</div>
                <div className="text-[9px] font-mono text-cyan-300">{ch.equation}</div>
                <div className="text-[8px] font-mono text-slate-500">
                  {epochGate.unlocked ? ch.energyMeV : `🔒 ${epochGate.eraRequired}`}
                </div>
              </div>
              <button
                type="button"
                disabled={!canRun}
                title={epochGate.unlocked ? ch.equation : epochGate.reason}
                onClick={() => executeColliderChannel(ch.id, { enforceEpochGate: true })}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-[9.5px] font-black uppercase shrink-0 transition-all cursor-pointer ${
                  canRun
                    ? 'bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 active:scale-95'
                    : 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                Fuse
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlphaColliderPanel;
