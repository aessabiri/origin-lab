import React, { useState } from 'react';
import AnatomyCanvas from './components/AnatomyCanvas';
import AnatomyWorkbench from './components/AnatomyWorkbench';
import BiomechanicsHUD from './components/BiomechanicsHUD';

const AnatomyLab = () => {
  const [isWorkbenchOpen, setIsWorkbenchOpen] = useState(true);

  return (
    <div className="w-full h-full flex flex-row bg-[#06080e] text-white select-none overflow-hidden relative font-inter">
      {/* 3D High-Definition Human Assembly Viewport */}
      <main className="flex-1 min-w-0 h-full relative overflow-hidden">
        <AnatomyCanvas />
        <BiomechanicsHUD />
      </main>

      {/* Collapsible Assembly Dock & 6-Layer System Workbench */}
      <div className="relative h-full flex items-center shrink-0 z-20">
        <button
          type="button"
          onClick={() => setIsWorkbenchOpen((v) => !v)}
          aria-expanded={isWorkbenchOpen}
          aria-label={isWorkbenchOpen ? 'Collapse Workbench' : 'Expand Workbench'}
          title={isWorkbenchOpen ? 'Collapse Anatomical Workbench' : 'Expand Anatomical Workbench'}
          className="absolute -left-7 top-1/2 -translate-y-1/2 z-30 bg-[#0c1424]/90 hover:bg-[#131f38] border border-cyan-500/40 border-r-0 text-cyan-300 px-1.5 py-2.5 rounded-l-xl shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="text-xs font-mono font-black">{isWorkbenchOpen ? '▶' : '◀'}</span>
        </button>
        {isWorkbenchOpen && <AnatomyWorkbench />}
      </div>
    </div>
  );
};

export default AnatomyLab;
