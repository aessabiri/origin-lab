import React, { useCallback } from 'react';
import ParticleCanvas from './components/ParticleCanvas.jsx';
import LabSidebar from './components/LabSidebar.jsx';
import { PARTICLE_NAMES } from '../constants/particles.js';
import { useParticleStore } from './store.js';

const ParticleLab = () => {
  const showMessage = useParticleStore((s) => s.showMessage);

  const handleDragStart = useCallback(
    (e, particle) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: particle.type }));
      showMessage(`Dragging ${PARTICLE_NAMES[particle.type]}`);
    },
    [showMessage]
  );

  return (
    <div className="flex flex-row h-full w-full p-2.5 lg:p-4 gap-2.5 lg:gap-4 overflow-hidden relative bg-[#030508]">
      <ParticleCanvas onDragStart={handleDragStart} />
      <LabSidebar onDragStart={handleDragStart} />
    </div>
  );
};

export default ParticleLab;
