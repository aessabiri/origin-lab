import React, { useCallback, useState } from 'react';
import { Orbit, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import ParticleCanvas from './components/ParticleCanvas.jsx';
import LabSidebar from './components/LabSidebar.jsx';
import InfoPanel from './components/InfoPanel.jsx';
import QuantumAtom3D, { ATOMIC_ORBITAL_DATA } from './components/QuantumAtom3D.jsx';
import AlphaColliderPanel from './components/AlphaColliderPanel.jsx';
import { PARTICLE_NAMES } from '../constants/particles.js';
import { useParticleStore } from './store.js';

const ParticleLab = () => {
  const { showMessage, infoPanelType, setInfoPanelType } = useParticleStore();
  const [showQuantum3D, setShowQuantum3D] = useState(false);
  const [showAlphaCollider, setShowAlphaCollider] = useState(false);

  const handleDragStart = useCallback(
    (e, particle) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: particle.type }));
      showMessage(`Dragging ${PARTICLE_NAMES[particle.type]}`);
    },
    [showMessage]
  );

  const handleCloseInfo = useCallback(() => setInfoPanelType(null), [setInfoPanelType]);

  const activeAtomKey =
    infoPanelType && ATOMIC_ORBITAL_DATA[infoPanelType] ? infoPanelType : 'carbon';

  return (
    <div className="flex flex-row h-full w-full p-2.5 lg:p-4 gap-2.5 lg:gap-4 overflow-hidden relative bg-[#030508]">
      <ParticleCanvas onDragStart={handleDragStart} />

      {/* Bottom-Left Scientific Instruments Dock (Never overlaps top ActionToolbar) */}
      <div className="absolute bottom-4 left-4 z-40 flex flex-col-reverse items-start gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              setShowQuantum3D((v) => !v);
              setShowAlphaCollider(false);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#070b14]/90 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg hover:bg-[#0c1424] transition-all cursor-pointer"
          >
            <Orbit className="w-3.5 h-3.5 text-cyan-400" />
            <span>3D Quantum Orbitals</span>
            {showQuantum3D ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>

          <button
            onClick={() => {
              setShowAlphaCollider((v) => !v);
              setShowQuantum3D(false);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#070b14]/90 border border-amber-500/40 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg hover:bg-[#14110a] transition-all cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Alpha-Ladder Collider</span>
            {showAlphaCollider ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronUp className="w-3 h-3" />
            )}
          </button>
        </div>

        {showQuantum3D && <QuantumAtom3D selectedAtomKey={activeAtomKey} />}
        {showAlphaCollider && <AlphaColliderPanel />}
      </div>

      <LabSidebar onDragStart={handleDragStart} />
      <div className="relative z-60">
        <InfoPanel particleType={infoPanelType} onClose={handleCloseInfo} />
      </div>
    </div>
  );
};

export default ParticleLab;
