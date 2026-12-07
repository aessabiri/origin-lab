import React from 'react';
import SvgGlasswareShapes from './visuals/svgGlasswareShapes';
import Vessel3DCanvas from './Vessel3DCanvas';

/**
 * Modular Vessel Glassware Renderer (decompressed from 704-line monolith).
 * Renders raw Three.js 3D PBR borosilicate glassware on the selected vessel
 * (keeping active WebGL contexts <= 2) and crisp vector glassware on secondary slots.
 */
const VesselVisuals = ({
  variant = 'flask',
  fillPercentage = 0,
  fluidColor = '#3b82f6',
  hasPrecipitate = false,
  temp = 20,
  activeVisual = null,
  multiPhase = null,
  isSelected = false,
  use3DGlassware = true,
  children,
}) => {
  const svgFallback = (
    <SvgGlasswareShapes
      variant={variant}
      fillPercentage={fillPercentage}
      fluidColor={fluidColor}
      hasPrecipitate={hasPrecipitate}
      temp={temp}
      activeVisual={activeVisual}
      multiPhase={multiPhase}
    >
      {children}
    </SvgGlasswareShapes>
  );

  if (isSelected && use3DGlassware) {
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <Vessel3DCanvas
          variant={variant}
          fillPercentage={fillPercentage}
          fluidColor={fluidColor}
          hasPrecipitate={hasPrecipitate}
          temp={temp}
          activeVisual={activeVisual}
          multiPhase={multiPhase}
          fallback={svgFallback}
        />
        {children}
      </div>
    );
  }

  return svgFallback;
};

export default React.memo(VesselVisuals);
