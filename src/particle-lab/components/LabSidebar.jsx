import React, { useState, useMemo, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useParticleStore } from '../store.js';
import ParticleIcon from './ParticleIcon.jsx';
import AlphaColliderPanel from './AlphaColliderPanel.jsx';
import QuantumAtom3D, { ATOMIC_ORBITAL_DATA } from './QuantumAtom3D.jsx';
import { elementaryParticleGroups, PARTICLE_COLORS, PARTICLE_NAMES, PARTICLE_INFO } from '../../constants/particles.js';
import { useDiscoveredMatter } from '../../hooks/useDiscoveredMatter.js';

const CATEGORY_ICONS = {
  'All': '•',
  'Quarks': '⚛️',
  'Leptons & Bosons': '⚡',
  'Atoms': '🌐',
  'Molecules': '🧬'
};

const FAMILY_CATEGORIES = ['All', 'Quarks', 'Leptons & Bosons', 'Atoms', 'Molecules'];

const LabSidebar = ({ onDragStart }) => {
  const { isPaletteVisible, uiScale, infoPanelType, setInfoPanelType } = useParticleStore(
    useShallow((s) => ({
      isPaletteVisible: s.isPaletteVisible,
      uiScale: s.uiScale,
      infoPanelType: s.infoPanelType,
      setInfoPanelType: s.setInfoPanelType,
    }))
  );
  const { discoveredAtoms, discoveredMolecules } = useDiscoveredMatter();
  const [workbenchTab, setWorkbenchTab] = useState('palette'); // 'palette' | 'collider' | 'inspector'
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAntimatter, setShowAntimatter] = useState(false);

  useEffect(() => {
    if (infoPanelType) {
      setWorkbenchTab('inspector');
    }
  }, [infoPanelType]);

  const activeAtomKey =
    infoPanelType && ATOMIC_ORBITAL_DATA[infoPanelType] ? infoPanelType : 'carbon';
  const inspectedInfo = infoPanelType ? PARTICLE_INFO[infoPanelType] : null;

  const filteredGroups = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const includeAnti = showAntimatter || Boolean(term);
    const result = {};

    Object.entries(elementaryParticleGroups).forEach(([groupName, particles]) => {
      const isAntiGroup = groupName.toLowerCase().includes('anti');
      if (isAntiGroup && !includeAnti) return;

      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Quarks' && (groupName === 'Quarks' || groupName === 'Anti-Quarks')) ||
        (activeCategory === 'Leptons & Bosons' &&
          (groupName === 'Leptons' || groupName === 'Anti-Leptons' || groupName === 'Bosons'));
      if (!matchesCategory) return;

      const matched = particles.filter(p =>
        !term || PARTICLE_NAMES[p.type]?.toLowerCase().includes(term) || p.type.toLowerCase().includes(term)
      );
      if (matched.length > 0) {
        result[groupName] = matched;
      }
    });

    if (activeCategory === 'All' || activeCategory === 'Atoms') {
      const matchedAtoms = (discoveredAtoms || []).filter(p =>
        !term || PARTICLE_NAMES[p.type]?.toLowerCase().includes(term) || p.type.toLowerCase().includes(term)
      );
      if (matchedAtoms.length > 0 || (!term && activeCategory === 'Atoms')) {
        result['Atoms'] = matchedAtoms;
      }
    }

    if (activeCategory === 'All' || activeCategory === 'Molecules') {
      const matchedMolecules = (discoveredMolecules || []).filter(p =>
        !term || PARTICLE_NAMES[p.type]?.toLowerCase().includes(term) || p.type.toLowerCase().includes(term)
      );
      if (matchedMolecules.length > 0 || (!term && activeCategory === 'Molecules')) {
        result['Molecules'] = matchedMolecules;
      }
    }

    return result;
  }, [searchTerm, activeCategory, showAntimatter, discoveredAtoms, discoveredMolecules]);

  return (
    <aside 
      className={`flex flex-col bg-[#0b0f17]/95 backdrop-blur-2xl rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] overflow-hidden transition-all duration-300 ease-out border border-cyan-500/20 z-20 shrink-0 ${
        isPaletteVisible ? 'w-64 lg:w-72 xl:w-80 p-3 lg:p-3.5 opacity-100' : 'w-0 p-0 opacity-0 pointer-events-none border-0'
      }`}
      aria-label="Particle Palette"
    >
      <div className={`w-full min-w-0 flex flex-col h-full ${!isPaletteVisible ? 'hidden' : ''}`}>
        
        {/* Unified 3-Tab Right Workbench Header */}
        <div className="flex items-center gap-1 pb-2.5 border-b border-cyan-500/20 mb-2.5">
          {[
            { id: 'palette', label: '⚛️ Palette' },
            { id: 'collider', label: '⚡ Collider' },
            { id: 'inspector', label: '🔍 3D Atom' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkbenchTab(tab.id)}
              className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                workbenchTab === tab.id
                  ? 'bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 shadow-sm'
                  : 'bg-[#070b14] border border-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: MATTER RESERVOIR PALETTE */}
        {workbenchTab === 'palette' && (
          <>
            {/* Search Input */}
            <div className="relative mb-2.5">
              <input
                type="text"
                placeholder="Filter particles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#131b29] border border-cyan-500/20 focus:border-cyan-400/60 rounded-xl px-8 py-2 text-xs text-cyan-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 transition-all font-sans"
              />
              <svg className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Consolidated Family Pills + ± Anti Toggle */}
            <div className="flex flex-wrap items-center gap-1 pb-2 mb-2 border-b border-white/[0.06]">
              {FAMILY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-bold uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-1 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.35)]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{CATEGORY_ICONS[cat] || '•'}</span>
                  <span>{cat === 'Leptons & Bosons' ? 'Leptons' : cat}</span>
                </button>
              ))}
              <button
                type="button"
                aria-pressed={showAntimatter}
                onClick={() => setShowAntimatter((v) => !v)}
                title="Toggle Antimatter Particles (Anti-Quarks & Anti-Leptons)"
                className={`px-2 py-1 rounded-lg text-[9.5px] font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border ${
                  showAntimatter
                    ? 'bg-fuchsia-500/20 border-fuchsia-400/60 text-fuchsia-200'
                    : 'bg-[#070b14] border-white/10 text-slate-500 hover:text-slate-300'
                }`}
              >
                ± Anti
              </button>
            </div>

            {/* Particle Grid */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4 custom-scrollbar">
              {Object.keys(filteredGroups).length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center text-slate-500 text-xs">
                  <span>🔍 No particles match "{searchTerm}"</span>
                </div>
              ) : (
                Object.entries(filteredGroups).map(([groupName, particles]) => (
                  <div key={groupName} className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
                      <span>{groupName}</span>
                      <span className="text-[9px] font-mono text-slate-500">{particles.length} units</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {particles.map((p) => (
                        <div
                          key={p.id}
                          draggable
                          onDragStart={(e) => onDragStart(e, p)}
                          onDoubleClick={() => setInfoPanelType(p.type)}
                          className="group relative flex flex-col items-center justify-center p-2 rounded-xl bg-gradient-to-b from-[#141d2e] to-[#0e1624] border border-slate-800/80 hover:border-cyan-400/50 hover:shadow-[0_0_16px_rgba(6,182,212,0.25)] hover:scale-105 active:scale-95 cursor-grab active:cursor-grabbing transition-all duration-200"
                        >
                          <div
                            className="relative flex items-center justify-center transition-transform group-hover:scale-110"
                            style={{ width: `${52 * uiScale}px`, height: `${52 * uiScale}px` }}
                          >
                            <ParticleIcon 
                              type={p.type} 
                              color={PARTICLE_COLORS[p.type]} 
                              isCompound={groupName === 'Molecules'} 
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-300 group-hover:text-cyan-200 truncate w-full text-center mt-1.5 transition-colors">
                            {PARTICLE_NAMES[p.type]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* TAB 2: 16-CHANNEL ALPHA-LADDER & R-PROCESS COLLIDER */}
        {workbenchTab === 'collider' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <AlphaColliderPanel />
          </div>
        )}

        {/* TAB 3: 3D QUANTUM ORBITALS & PARTICLE INSPECTOR */}
        {workbenchTab === 'inspector' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
            {infoPanelType && (
              <div className="p-3 rounded-xl bg-[#070c18] border border-cyan-500/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-black text-cyan-200 uppercase">
                    {PARTICLE_NAMES[infoPanelType] || infoPanelType}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInfoPanelType(null)}
                    className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                {inspectedInfo && (
                  <div className="text-[10px] font-mono text-slate-400 space-y-1">
                    <div>Category: <span className="text-slate-200">{inspectedInfo.category || 'Particle'}</span></div>
                    {inspectedInfo.formula && (
                      <div>Formula: <span className="text-emerald-300">{inspectedInfo.formula}</span></div>
                    )}
                    {inspectedInfo.description && (
                      <p className="text-[10.5px] font-sans text-slate-300 leading-snug pt-1">
                        {inspectedInfo.description}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            <QuantumAtom3D selectedAtomKey={activeAtomKey} />
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2.5 mt-2 border-t border-cyan-500/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>DRAG TO SPAWN</span>
          <span>⚡ QUANTUM MATRIX</span>
        </div>

      </div>
    </aside>
  );
};

export default React.memo(LabSidebar);
