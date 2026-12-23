import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, CornerDownLeft } from 'lucide-react';
import { useStore } from '../store';
import { useAstrogationStore } from '../store/astrogationStore';
import { useChemistryStore } from '../chemistry-lab/store';
import { GALAXY_SECTORS } from '../constants/galaxySectors';
import { REACTIONS } from '../chemistry-lab/data/reactions';
import { MATTER_DEFINITIONS } from '../constants/matterRegistry';
import { getRegisteredModules } from '../core/bridge/moduleRegistry';

const CATEGORY_META = {
  deck: { label: 'Deck', badge: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200' },
  module: { label: 'Module', badge: 'bg-violet-500/15 border-violet-400/35 text-violet-200' },
  sector: { label: 'Sector', badge: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200' },
  reaction: { label: 'Reaction', badge: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200' },
  codex: { label: 'Codex', badge: 'bg-amber-500/15 border-amber-400/35 text-amber-200' },
};

const MAX_RESULTS = 16;

const StarshipCommandPalette = () => {
  const isOpen = useStore((s) => s.isCommandPaletteOpen);
  const setIsOpen = useStore((s) => s.setIsCommandPaletteOpen);
  const setCurrentView = useStore((s) => s.setCurrentView);
  const setIsCodexVisible = useStore((s) => s.setIsCodexVisible);
  const setIsSettingsModalOpen = useStore((s) => s.setIsSettingsModalOpen);
  const showMessage = useStore((s) => s.showMessage);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const catalog = useMemo(() => {
    const items = [
      { id: 'deck:universe', category: 'deck', icon: '🌌', title: '01 Bridge & Cosmos', subtitle: '3D Starship Cockpit & 6 Cosmic Epochs', shortcut: '1', keywords: 'cosmos universe bridge cockpit big bang' },
      { id: 'deck:particle', category: 'deck', icon: '⚛️', title: '02 Particle Lab', subtitle: 'Quarks, Atoms, Orbitals & 16-Ch Collider', shortcut: '2', keywords: 'physics collider quarks decay periodic table' },
      { id: 'deck:chemistry', category: 'deck', icon: '⚗️', title: '03 Chemistry Lab', subtitle: '125 Balanced Reactions, 3D Glassware & FTIR', shortcut: '3', keywords: 'wet chem reaction glassware titration ftir' },
      { id: 'deck:biology', category: 'deck', icon: '🧬', title: '04 Biology Lab', subtitle: '5-Stop Ribosome, Organelles, Cells & Organs', shortcut: '4', keywords: 'protein organelle cell tissue organ luca' },
      { id: 'deck:anatomy', category: 'deck', icon: '🦴', title: '05 Anatomy Med-Bay', subtitle: '206 CT Bones, HuBMAP Organs & Physiology', shortcut: '5', keywords: 'bones skeleton heart brain physiology' },
      { id: 'deck:planetary', category: 'deck', icon: '🌍', title: '06 Planetary Bay', subtitle: 'Terraforming, Cladogram & Turing Evo-Devo', shortcut: '6', keywords: 'planet earth biosphere exoplanet evolution' },
      { id: 'deck:tutorials', category: 'deck', icon: '🎓', title: 'Universal Academy', subtitle: '6-Deck Field Manual & Synthesis Guides', keywords: 'help academy guide manual' },
      { id: 'deck:goals', category: 'deck', icon: '🧭', title: 'Starship Log & Quests', subtitle: '10-Step Voyage & 32 Cross-Deck Quests', keywords: 'log quests milestones goals progress' },
      { id: 'tool:galaxy', category: 'deck', icon: '🗺️', title: 'Galaxy Astrogation Map', subtitle: '12 Progressive Sectors & Exoplanet Terminus', shortcut: 'M', keywords: 'map warp jump astrogation' },
      { id: 'tool:codex', category: 'deck', icon: '📖', title: 'Universal Codex', subtitle: '306-Item Cross-Lab Encyclopedia & 3D Spectroscope', shortcut: 'C', keywords: 'codex notebook spectroscope lineage' },
      { id: 'tool:settings', category: 'deck', icon: '⚙️', title: 'Game Settings', subtitle: 'Simulation Mode, Conservation Law, Audio & Quality', keywords: 'settings preferences audio sandbox campaign' },
    ];

    try {
      const modules = getRegisteredModules() || [];
      modules.forEach((mod) => {
        if (!mod?.id) return;
        items.push({
          id: `module:${mod.id}`,
          category: 'module',
          icon: mod.icon || '🧩',
          title: mod.name || mod.id,
          subtitle: mod.description || `Deck 07 Module (${mod.discipline || 'payload'})`,
          moduleId: mod.id,
          keywords: `${mod.id} ${mod.discipline || ''} module payload`,
        });
      });
    } catch {
      // Ignore if registry unavailable
    }

    GALAXY_SECTORS.forEach((sec) => {
      items.push({
        id: `sector:${sec.id}`,
        category: 'sector',
        icon: '✨',
        title: `${sec.code} — ${sec.name}`,
        subtitle: `${sec.distanceRemainingKly?.toFixed?.(1) ?? '0.0'} kly remaining • ${sec.recommendedDeck || 'universe'}`,
        sectorId: sec.id,
        keywords: `${sec.code} ${sec.name} ${sec.lore || ''} sector galaxy`,
      });
    });

    REACTIONS.forEach((rxn) => {
      const outputs = Object.keys(rxn.outputs || {});
      items.push({
        id: `rxn:${rxn.id}`,
        category: 'reaction',
        icon: '🧪',
        title: rxn.name || rxn.id,
        subtitle: rxn.equation || '',
        reaction: rxn,
        keywords: `${rxn.equation || ''} ${rxn.category || ''} ${rxn.discoveryHint || ''} ${outputs.join(' ')} ${Object.keys(rxn.inputs || {}).join(' ')}`,
      });
    });

    Object.entries(MATTER_DEFINITIONS).forEach(([matterId, def]) => {
      items.push({
        id: `codex:${matterId}`,
        category: 'codex',
        icon: '🔬',
        title: def?.name || matterId,
        subtitle: def?.formula || def?.symbol || def?.category || matterId,
        matterId,
        keywords: `${matterId} ${def?.formula || ''} ${def?.symbol || ''} ${def?.category || ''}`,
      });
    });

    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return catalog.slice(0, 12);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (let i = 0; i < catalog.length; i++) {
      const item = catalog[i];
      const hay = `${item.title} ${item.subtitle} ${item.keywords || ''}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) continue;
      let score = 10;
      const lowerTitle = item.title.toLowerCase();
      if (lowerTitle.startsWith(q)) score = 100;
      else if (lowerTitle.includes(q)) score = 60;
      if (item.category === 'deck') score += 15;
      else if (item.category === 'sector') score += 6;
      else if (item.category === 'reaction') score += 4;
      scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, MAX_RESULTS).map((s) => s.item);
  }, [catalog, query]);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setQuery('');
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 0);
      wasOpenRef.current = true;
      return () => clearTimeout(timer);
    }
    if (!isOpen) {
      wasOpenRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = (item) => {
    if (!item) return;
    setIsOpen(false);
    if (item.id.startsWith('deck:')) {
      setCurrentView(item.id.slice(5));
      return;
    }
    if (item.id === 'tool:galaxy') {
      useAstrogationStore.getState().setIsGalaxyMapOpen(true);
      return;
    }
    if (item.id === 'tool:codex') {
      setIsCodexVisible(true);
      return;
    }
    if (item.id === 'tool:settings') {
      setIsSettingsModalOpen(true);
      return;
    }
    if (item.category === 'module' && item.moduleId) {
      setCurrentView(`module:${item.moduleId}`);
      return;
    }
    if (item.category === 'sector' && item.sectorId) {
      const astro = useAstrogationStore.getState();
      if (astro.unlockedSectorIds?.includes(item.sectorId)) {
        astro.selectWaypoint(item.sectorId);
      }
      astro.setIsGalaxyMapOpen(true);
      return;
    }
    if (item.category === 'reaction' && item.reaction) {
      const rxn = item.reaction;
      const primaryOut = Object.keys(rxn.outputs || {})[0];
      if (primaryOut) {
        useChemistryStore.getState().setActiveBioOrder({
          compoundId: primaryOut,
          title: rxn.name || `Synthesize ${primaryOut}`,
          equation: rxn.equation || '',
          tempC: rxn.conditions?.tempMin || 25,
          pressureAtm: rxn.conditions?.pressureMin || 1,
          vesselType: rxn.conditions?.requiresSpark ? 'spark_chamber' : 'beaker_std',
        });
      }
      setCurrentView('chemistry');
      showMessage(`⚗️ Pinned ${rxn.name || rxn.id} in Wet-Chem Lab`);
      return;
    }
    if (item.category === 'codex' && item.matterId) {
      setIsCodexVisible(true);
      showMessage(`📖 Codex opened — search "${item.title}" to inspect 3D Spectroscope & Lineage`);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        executeItem(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Starship Command Palette"
      className="fixed inset-0 z-[110] bg-[#02050b]/85 backdrop-blur-md flex items-start justify-center pt-[10vh] px-3 select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#060c18]/98 border border-cyan-500/35 shadow-[0_25px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[76vh]">
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08] bg-[#040811]">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Command Palette Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to decks [1–6], 125 reactions, 306 codex items, 12 sectors..."
            className="flex-1 bg-transparent text-sm font-mono text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close Command Palette"
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg bg-[#091224] hover:bg-slate-800 border border-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center font-mono text-xs text-slate-500">
              No matching decks, reactions, sectors, or Codex entries for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const meta = CATEGORY_META[item.category] || CATEGORY_META.deck;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                      : 'bg-transparent border-transparent hover:bg-white/[0.04] text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base leading-none shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold truncate">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[10px] font-mono text-slate-400 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.shortcut && (
                      <kbd className="argon-kbd text-cyan-300">{item.shortcut}</kbd>
                    )}
                    <span
                      className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                    {isActive && <CornerDownLeft className="w-3 h-3 text-cyan-300" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 border-t border-white/[0.06] bg-[#040811] flex items-center justify-between text-[9.5px] font-mono text-slate-500">
          <span>↑↓ Navigate · Enter Launch · Esc Close</span>
          <span>Ctrl+K / ⌘K Anytime · Digits 1–6 Switch Decks</span>
        </div>
      </div>
    </div>
  );
};

export default StarshipCommandPalette;
