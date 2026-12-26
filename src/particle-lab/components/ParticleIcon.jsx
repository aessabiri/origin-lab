import React from 'react';
import { PARTICLE_COLOR_MAP, PARTICLE_INFO, PARTICLE_TYPES } from '../../constants/particles.js';
import MoleculeStructure from '../../chemistry-lab/components/MoleculeStructure.jsx';
import { MOLECULAR_STRUCTURES } from '../../chemistry-lab/data/structures.js';
import { PARTICLE_ICON_MAP } from './icons/index.js';
import { NeoAtomIcon } from './icons/atoms/index.jsx';
import { GenericMoleculeIcon } from './icons/Base.jsx';
import { buildQuantumAtomDescriptor } from '../utils/atomicOrbitalGenerator.js';
import OriginCraftIcon from '../../components/ui/OriginCraftIcon.jsx';

const RADIOACTIVE_PARTICLES = new Set([
  PARTICLE_TYPES.URANIUM_235, PARTICLE_TYPES.URANIUM_238, PARTICLE_TYPES.URANIUM_234,
  PARTICLE_TYPES.THORIUM, PARTICLE_TYPES.THORIUM_231, PARTICLE_TYPES.THORIUM_234, PARTICLE_TYPES.THORIUM_230,
  PARTICLE_TYPES.PROTACTINIUM, PARTICLE_TYPES.PROTACTINIUM_231, PARTICLE_TYPES.PROTACTINIUM_234,
  PARTICLE_TYPES.ACTINIUM_227,
  PARTICLE_TYPES.RADIUM, PARTICLE_TYPES.RADIUM_226,
  PARTICLE_TYPES.RADON, PARTICLE_TYPES.RADON_222,
  PARTICLE_TYPES.POLONIUM, PARTICLE_TYPES.POLONIUM_210,
  PARTICLE_TYPES.TRITIUM,
  PARTICLE_TYPES.CARBON_14,
  PARTICLE_TYPES.DECAYING_NEUTRON
]);

const ParticleIcon = ({ type, color = 'bg-gray-400', isCompound = false, compact = false }) => {
  const safeColor = typeof color === 'string' ? color : 'bg-gray-400';
  let hexColor = '#9ca3af';

  if (safeColor.startsWith('#')) {
    hexColor = safeColor;
  } else {
    const token = safeColor.replace('bg-', '');
    hexColor = PARTICLE_COLOR_MAP[token] || '#9ca3af';
  }

  const isRadioactive = RADIOACTIVE_PARTICLES.has(type);
  const wrapperClass = isRadioactive ? "w-full h-full animate-pulse-slow" : "w-full h-full";
  const wrapperStyle = isRadioactive ? { filter: 'drop-shadow(0 0 10px #a855f7)' } : {};

  // 1. Check for specific Physics/Particle Lab Icon (upgrades smoothly to OriginCraft 3D when supported)
  const IconComponent = PARTICLE_ICON_MAP[type];
  if (IconComponent) {
    return (
      <div className={wrapperClass} style={wrapperStyle}>
        <OriginCraftIcon id={type} color={hexColor} alt={type} className="w-full h-full">
          <IconComponent hexColor={hexColor} isCompound={isCompound} compact={compact} />
        </OriginCraftIcon>
      </div>
    );
  }

  // 1b. Procedural Madelung/Bohr Atom Icon for any Element or Isotope (Z = 1..118)
  const info = PARTICLE_INFO[type];
  if (info?.atomicNumber >= 1 && info.atomicNumber <= 118) {
    const desc = buildQuantumAtomDescriptor(info.atomicNumber);
    return (
      <div className={wrapperClass} style={wrapperStyle}>
        <NeoAtomIcon
          hexColor={hexColor}
          symbol={info.symbol || desc.symbol}
          p={info.atomicNumber}
          n={desc.N}
          e={info.atomicNumber}
          shells={desc.shells}
          compact={compact}
        />
      </div>
    );
  }

  // 2. Check for Molecular Structure (OriginCraft 3D icon with SVG fallback)
  if (MOLECULAR_STRUCTURES[type]) {
    return (
      <OriginCraftIcon id={type} color={hexColor} alt={type} className="w-full h-full">
        <MoleculeStructure 
          chemicalId={type} 
          className="w-full h-full" 
        />
      </OriginCraftIcon>
    );
  }

  // 3. Fallback
  return <GenericMoleculeIcon hexColor={hexColor} />;
};

export default ParticleIcon;