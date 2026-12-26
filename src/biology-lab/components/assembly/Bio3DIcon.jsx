import React, { useEffect, useState } from 'react';
import {
  getCachedElement3DIcon,
  scheduleElement3DIcon,
} from '../../utils/elementIconRenderer';
import { ORGANELLE_IMAGE_ICONS } from '../../utils/organelleIconAssets';

/**
 * Renders a high-definition organelle cutaway illustration (when available) or an
 * asynchronously queued 96x96 WebGL 3D snapshot icon for any biology element,
 * showing an instant fallback glyph on frame 1 so Biology Lab mounts in <120ms.
 */
const Bio3DIcon = ({ id, color = '#38bdf8', fallback = '🧬', alt = '', className = 'w-5 h-5' }) => {
  const staticOrganelleImg = ORGANELLE_IMAGE_ICONS[id];
  const [iconUrl, setIconUrl] = useState(
    () => staticOrganelleImg || getCachedElement3DIcon(id, color)
  );

  useEffect(() => {
    const cached = getCachedElement3DIcon(id, color);
    if (cached) {
      setIconUrl(cached);
      return;
    }
    // Keep static organelle illustration as an instant frame-1 placeholder while
    // OriginCraftEngine asynchronously renders the unified 3D ClockworkBio icon.
    setIconUrl(staticOrganelleImg || null);
    return scheduleElement3DIcon(id, color, (url) => setIconUrl(url));
  }, [staticOrganelleImg, id, color]);

  if (!iconUrl) {
    return <span className="leading-none">{fallback}</span>;
  }

  return (
    <img
      src={iconUrl}
      alt={alt || id}
      className={`${className} object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(34,211,238,0.32)]`}
      draggable={false}
    />
  );
};

export default Bio3DIcon;
