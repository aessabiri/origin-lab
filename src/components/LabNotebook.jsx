import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import Codex from './Codex';
const Spectroscope3D = lazy(() => import('./Spectroscope3D'));
import { useStore } from '../store';
import { useInventory } from '../store/inventory';
import { useParticleStore } from '../particle-lab/store';
import { useChemistryStore } from '../chemistry-lab/store';
import { getMatterInfo } from '../constants/matterRegistry';
import { getUniversalCodexData } from '../utils/codexData';
import {
  buildLineageTree,
  aggregateFundamentalConstituents,
  getDownstreamPathways,
} from '../utils/lineageTree.js';
import ParticleIcon from '../particle-lab/components/ParticleIcon.jsx';

export const TABS = {
  CODEX: 'Codex',
  SPECTROSCOPE: 'Spectroscope',
  LINEAGE: 'Lineage',
};

const LabNotebook = ({
  isOpen,
  onClose,
  initialTab = TABS.CODEX,
  onDragStart,
  onParticleClick,
}) => {
  const safeInitialTab = Object.values(TABS).includes(initialTab) ? initialTab : TABS.CODEX;
  const [activeTab, setActiveTab] = useState(safeInitialTab);
  const [inspectedItem, setInspectedItem] = useState(null);
  const [isHiddenForDrag, setIsHiddenForDrag] = useState(false);

  const isSandboxMode = useStore((s) => s.isSandboxMode);
  const currentView = useStore((s) => s.currentView);
  const discoveredItems = useInventory((s) => s.discoveredItems) || [];

  const codexGroups = useMemo(() => getUniversalCodexData(), []);
  const allCodexIds = useMemo(() => {
    const list = [];
    codexGroups.forEach((g) =>
      g.subcategories.forEach((s) => s.particles.forEach((p) => list.push(p)))
    );
    return list;
  }, [codexGroups]);

  const discoveredSet = useMemo(() => new Set(discoveredItems), [discoveredItems]);
  const totalUnlockedCount = useMemo(
    () => (isSandboxMode ? allCodexIds.length : allCodexIds.filter((id) => discoveredSet.has(id)).length),
    [allCodexIds, discoveredSet, isSandboxMode]
  );

  // Never open Spectroscope or Lineage blank: default to most recently discovered item or 'water'
  const activeItemId = useMemo(() => {
    if (inspectedItem) return inspectedItem;
    for (let i = discoveredItems.length - 1; i >= 0; i--) {
      const candidate = discoveredItems[i];
      if (allCodexIds.includes(candidate)) return candidate;
    }
    return 'water';
  }, [inspectedItem, discoveredItems, allCodexIds]);

  const activeInfo = useMemo(() => getMatterInfo(activeItemId) || { name: activeItemId }, [activeItemId]);
  const isSpecimenUnlocked = isSandboxMode || discoveredSet.has(activeItemId);

  const selectableGroups = useMemo(() => {
    return codexGroups
      .map((g) => {
        const items = [];
        g.subcategories.forEach((s) => {
          s.particles.forEach((p) => {
            if (isSandboxMode || discoveredSet.has(p) || p === activeItemId) {
              items.push(p);
            }
          });
        });
        return { name: g.name, items };
      })
      .filter((g) => g.items.length > 0);
  }, [codexGroups, isSandboxMode, discoveredSet, activeItemId]);

  useEffect(() => {
    if (isOpen && Object.values(TABS).includes(initialTab)) {
      setActiveTab(initialTab);
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialTab, onClose]);

  if (!isOpen) return null;

  const handleSelectForLineage = (particleId) => {
    setInspectedItem(particleId);
    setActiveTab(TABS.LINEAGE);
    if (onParticleClick) onParticleClick(particleId);
  };

  const handleSelectForSpectroscope = (particleId) => {
    setInspectedItem(particleId);
    setActiveTab(TABS.SPECTROSCOPE);
  };

  const handleSendToActiveLab = () => {
    if (!activeItemId || !isSpecimenUnlocked) return;
    if (currentView === 'particle' || currentView === 'physics') {
      const pStore = useParticleStore.getState();
      const spawned = {
        id: `${activeItemId}-codex-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: activeItemId,
        x: 380 + (Math.random() - 0.5) * 80,
        y: 260 + (Math.random() - 0.5) * 60,
        scale: 1,
      };
      pStore.setParticles([...(pStore.particles || []), spawned]);
      useStore.getState().showMessage(`⚛️ Spawned ${activeInfo.name} onto Particle Lab canvas!`);
      onClose();
      return;
    }

    if (currentView === 'chemistry') {
      const cStore = useChemistryStore.getState();
      const vessels = cStore.vessels || {};
      const target =
        (cStore.selectedVesselId && vessels[cStore.selectedVesselId]) ||
        Object.values(vessels).find((v) => v && v.status !== 'broken' && v.isOpen) ||
        Object.values(vessels)[0];
      if (target && target.status !== 'broken') {
        cStore.addToVessel(target.id, activeItemId, 25);
        useStore.getState().showMessage(`⚗️ Poured 25 mL ${activeInfo.name} into ${target.name || target.id}!`);
        onClose();
        return;
      }
    }

    useStore
      .getState()
      .showMessage(`✅ ${activeInfo.name} is unlocked across all compatible laboratories via the Universal Ledger.`);
  };

  const renderSpecimenBar = () => (
    <div className="shrink-0 px-5 py-3 bg-[#080f1e]/95 border-b border-cyan-500/20 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg bg-[#0e1729] border border-cyan-500/30 p-1">
          <ParticleIcon type={activeItemId} color={activeInfo.color} isCompound={activeInfo.isChemical} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-white truncate">{activeInfo.name}</span>
            <span className="px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-500/30 text-[9px] font-mono font-bold uppercase text-cyan-300">
              {activeInfo.category || 'Specimen'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <select
          aria-label="Select Codex Specimen"
          value={activeItemId}
          onChange={(e) => setInspectedItem(e.target.value)}
          className="bg-[#0b1324] border border-cyan-500/30 rounded-xl px-3 py-1.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-400 max-w-[210px] cursor-pointer"
        >
          {selectableGroups.map((group) => (
            <optgroup key={group.name} label={group.name}>
              {group.items.map((id) => {
                const itemMeta = getMatterInfo(id);
                return (
                  <option key={id} value={id}>
                    {itemMeta.name || id}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>

        {isSpecimenUnlocked && (
          <button
            type="button"
            onClick={handleSendToActiveLab}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-amber-500/20 hover:from-cyan-500/35 hover:to-amber-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer active:scale-95"
          >
            ⚡ Send to Active Lab
          </button>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case TABS.CODEX:
        return (
          <Codex
            isVisible={true}
            isEmbedded={true}
            onParticleClick={handleSelectForLineage}
            onOpenSpectroscope={handleSelectForSpectroscope}
            onDragStart={onDragStart}
            onDragStateChange={setIsHiddenForDrag}
          />
        );
      case TABS.SPECTROSCOPE:
        return (
          <div className="h-full flex flex-col">
            {renderSpecimenBar()}
            <div className="flex-1 min-h-0 p-4">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs text-cyan-400">
                    Initializing 3D Spectroscope...
                  </div>
                }
              >
                <Spectroscope3D itemId={activeItemId} />
              </Suspense>
            </div>
          </div>
        );
      case TABS.LINEAGE:
        return (
          <div className="h-full flex flex-col">
            {renderSpecimenBar()}
            <div className="flex-1 overflow-auto">
              <LineageView
                itemId={activeItemId}
                onSelect={(nextId) => setInspectedItem(nextId)}
                onOpenSpectroscope={() => setActiveTab(TABS.SPECTROSCOPE)}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 transition-opacity duration-150 ${
        isHiddenForDrag ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Universal Codex"
        className="bg-[#060a14]/95 border border-cyan-500/30 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] w-full max-w-6xl h-[86vh] flex overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Navigation Rail (Strictly 3 Scientific Codex Tabs) */}
        <div className="w-56 shrink-0 bg-[#04070f] border-r border-cyan-500/20 flex flex-col">
          <div className="p-5 border-b border-cyan-500/20">
            <h1 className="text-base font-black text-white tracking-wider flex items-center gap-2 uppercase font-mono">
              <span className="text-xl">📖</span> UNIVERSAL CODEX
            </h1>
            <p className="text-[10px] font-mono text-cyan-400 mt-1.5 font-bold">
              {totalUnlockedCount} / {allCodexIds.length} Unlocked
            </p>
          </div>

          <nav aria-label="Codex Sections" className="flex-1 p-3 space-y-1.5">
            <TabButton
              active={activeTab === TABS.CODEX}
              onClick={() => setActiveTab(TABS.CODEX)}
              icon="📖"
            >
              Encyclopedia
            </TabButton>
            <TabButton
              active={activeTab === TABS.SPECTROSCOPE}
              onClick={() => setActiveTab(TABS.SPECTROSCOPE)}
              icon="🔬"
            >
              3D Spectroscope
            </TabButton>
            <TabButton
              active={activeTab === TABS.LINEAGE}
              onClick={() => setActiveTab(TABS.LINEAGE)}
              icon="🌳"
            >
              Lineage Map
            </TabButton>
          </nav>

          <div className="p-3 border-t border-cyan-500/20">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 px-4 bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white rounded-xl transition-colors font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Close Codex
            </button>
          </div>
        </div>

        {/* Main Panel */}
        <div className="flex-1 min-w-0 overflow-hidden relative flex flex-col">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

const TreeNode = ({ node, onSelect, isRoot = false, level = 0, maxDepth = 2 }) => {
  if (!node) return null;
  const hasChildren = node.children && node.children.length > 0;
  const shouldExpandChildren = hasChildren && level < maxDepth;

  return (
    <div className="flex flex-col items-center select-none">
      <button
        type="button"
        onClick={() => onSelect(node.type)}
        className={`group relative flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl cursor-pointer ${
          isRoot
            ? 'bg-gradient-to-r from-[#172338] to-[#101929] border-cyan-400 ring-2 ring-cyan-400/50 shadow-[0_0_25px_rgba(6,182,212,0.3)] z-20'
            : 'bg-[#0f1728]/90 hover:bg-[#152038] border-cyan-500/30 hover:border-amber-400/60'
        }`}
      >
        {node.count > 1 && (
          <span className="px-1.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-[11px] font-black">
            {node.count}×
          </span>
        )}

        <div className="w-7 h-7 relative flex items-center justify-center shrink-0">
          <ParticleIcon type={node.type} color={node.color} />
        </div>

        <div className="flex flex-col items-start text-left">
          <span className="text-xs font-bold text-white group-hover:text-cyan-200 transition-colors whitespace-nowrap">
            {node.name}
          </span>
          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest whitespace-nowrap">
            {node.category}
          </span>
        </div>

        {hasChildren && !shouldExpandChildren && (
          <span className="ml-1 px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-[9px] font-mono text-cyan-300">
            +{node.children.length}
          </span>
        )}
      </button>

      {shouldExpandChildren && (
        <div className="flex flex-col items-center w-full mt-2.5">
          <div className="w-0.5 h-5 bg-gradient-to-b from-cyan-400/80 to-cyan-500/30"></div>
          <div className="relative flex flex-wrap justify-center gap-4 pt-3">
            {node.children.map((child, idx) => (
              <div key={`${child.type}-${idx}-${level}`} className="relative flex flex-col items-center">
                <TreeNode
                  node={child}
                  onSelect={onSelect}
                  level={level + 1}
                  maxDepth={maxDepth}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

function hasDeeperLevels(node, depth = 0, limit = 2) {
  if (!node || !node.children || node.children.length === 0) return false;
  if (depth >= limit) return true;
  return node.children.some((c) => hasDeeperLevels(c, depth + 1, limit));
}

const LineageView = ({ itemId, onSelect, onOpenSpectroscope }) => {
  const [expandSubatomic, setExpandSubatomic] = useState(false);

  useEffect(() => {
    setExpandSubatomic(false);
  }, [itemId]);

  const info = useMemo(() => getMatterInfo(itemId), [itemId]);
  const treeData = useMemo(() => buildLineageTree(itemId), [itemId]);
  const fundamentalStats = useMemo(() => aggregateFundamentalConstituents(itemId), [itemId]);
  const downstream = useMemo(() => getDownstreamPathways(itemId, 12), [itemId]);
  const canExpandMore = useMemo(() => hasDeeperLevels(treeData, 0, 2), [treeData]);

  if (!itemId) return null;

  return (
    <div className="p-5 min-h-full flex flex-col items-center max-w-5xl mx-auto custom-scrollbar space-y-6">
      {/* Header */}
      <div className="w-full flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-cyan-500/20">
        <div>
          <h2 className="text-xl font-black font-sans uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300">
            🌳 Ancestry &amp; Synthesis: {info.name}
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
            Click any ancestor or downstream pathway to trace reality across scales
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canExpandMore && (
            <button
              type="button"
              onClick={() => setExpandSubatomic((v) => !v)}
              className={`px-3 py-1.5 rounded-xl border text-[10px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                expandSubatomic
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {expandSubatomic ? 'Compact Atomic View' : 'Expand Subatomic Nucleons'}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSpectroscope}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[10px] font-mono font-bold uppercase cursor-pointer"
          >
            🔬 Inspect in 3D
          </button>
        </div>
      </div>

      {/* Upstream Ancestry Tree */}
      <div className="w-full flex justify-center items-start py-4 px-3 overflow-x-auto custom-scrollbar rounded-2xl bg-[#040812]/80 border border-white/[0.06]">
        {treeData ? (
          <TreeNode
            node={treeData}
            onSelect={onSelect}
            isRoot={true}
            maxDepth={expandSubatomic ? 5 : 2}
          />
        ) : (
          <p className="text-slate-500 font-mono text-sm">Elementary constituent of universal matter.</p>
        )}
      </div>

      {/* Exact Fundamental Constituents Ledger */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#0b1324] border border-amber-500/30 flex flex-col gap-0.5">
          <span className="text-[10px] font-mono text-amber-400 uppercase font-black">Up Quarks (u)</span>
          <span className="text-2xl font-mono font-black text-amber-300">{fundamentalStats.upQuarks}</span>
          <span className="text-[9px] font-mono text-slate-500">+2/3 e charge each</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#0b1324] border border-indigo-500/30 flex flex-col gap-0.5">
          <span className="text-[10px] font-mono text-indigo-400 uppercase font-black">Down Quarks (d)</span>
          <span className="text-2xl font-mono font-black text-indigo-300">{fundamentalStats.downQuarks}</span>
          <span className="text-[9px] font-mono text-slate-500">-1/3 e charge each</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#0b1324] border border-cyan-500/30 flex flex-col gap-0.5">
          <span className="text-[10px] font-mono text-cyan-400 uppercase font-black">Electrons (e⁻)</span>
          <span className="text-2xl font-mono font-black text-cyan-300">{fundamentalStats.electrons}</span>
          <span className="text-[9px] font-mono text-slate-500">-1 e charge each</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#0b1324] border border-emerald-500/30 flex flex-col gap-0.5">
          <span className="text-[10px] font-mono text-emerald-400 uppercase font-black">Net Charge (Q)</span>
          <span className="text-2xl font-mono font-black text-emerald-300">
            {fundamentalStats.netCharge >= 0 ? `+${fundamentalStats.netCharge}` : fundamentalStats.netCharge} e
          </span>
          <span className="text-[9px] font-mono text-slate-500">Total electrostatic balance</span>
        </div>
      </div>

      {/* Bidirectional Downstream Synthesis Pathways ("Used To Forge ->") */}
      <div className="w-full space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-black uppercase tracking-widest text-emerald-300">
            🚀 Used To Forge → ({downstream.length} Downstream Pathways)
          </h3>
        </div>
        {downstream.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {downstream.map((p, idx) => (
              <button
                key={`${p.kind}-${p.reactionId || p.targetType}-${idx}`}
                type="button"
                onClick={() => p.targetType && onSelect(p.targetType)}
                className="p-3 rounded-xl bg-[#0b1324] hover:bg-[#111e38] border border-emerald-500/25 hover:border-emerald-400/60 text-left transition-all cursor-pointer flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white truncate">{p.name}</span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 shrink-0">
                    {p.kind === 'reaction' ? '⚗️ Rxn' : '⚛️ Forge'}
                  </span>
                </div>
                {p.equation ? (
                  <span className="text-[10px] font-mono text-cyan-300 truncate">{p.equation}</span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400 truncate">{p.category}</span>
                )}
                {typeof p.deltaHKjMol === 'number' && (
                  <span className="text-[9px] font-mono text-amber-300">
                    ΔH° = {p.deltaHKjMol > 0 ? `+${p.deltaHKjMol}` : p.deltaHKjMol} kJ/mol
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[#0a101d] border border-white/[0.06] text-xs font-mono text-slate-500">
            Terminal apex structure in the current synthesis catalog.
          </div>
        )}
      </div>

      {/* Description */}
      <div className="w-full p-3.5 rounded-2xl bg-[#0a0e17]/80 border border-cyan-500/15 text-center text-xs text-slate-400 font-sans">
        "{info.description || 'Fundamental constituent of universal matter.'}"
      </div>
    </div>
  );
};

const TabButton = ({ children, active, onClick, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 cursor-pointer border ${
      active
        ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.15)]'
        : 'border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
    }`}
  >
    <span className="text-lg">{icon}</span>
    <span className="font-mono font-bold text-xs uppercase tracking-wider">{children}</span>
  </button>
);

export default LabNotebook;
