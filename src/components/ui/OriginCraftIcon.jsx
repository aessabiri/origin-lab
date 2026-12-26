import React, { useEffect, useState } from 'react';
import {
  getCachedOriginCraftIcon,
  hasOriginCraftIcon,
  scheduleOriginCraftIcon,
} from '../../core/OriginIconRenderer';

/**
 * Non-blocking wrapper that renders `children` instantaneously on frame 1
 * (and in JSDOM/headless environments without WebGL), then upgrades smoothly
 * to the unified 96x96 ClockworkBio 3D PNG icon on idle frame.
 */
const OriginCraftIcon = ({
  id,
  color = '#38bdf8',
  alt = '',
  className = 'w-full h-full',
  children = null,
}) => {
  const supported = Boolean(id && hasOriginCraftIcon(id));
  const [url, setUrl] = useState(() =>
    supported ? getCachedOriginCraftIcon(id, color) : null
  );

  useEffect(() => {
    if (!supported) {
      setUrl(null);
      return;
    }
    const cached = getCachedOriginCraftIcon(id, color);
    if (cached) {
      setUrl(cached);
      return;
    }
    setUrl(null);
    return scheduleOriginCraftIcon(id, color, (nextUrl) => setUrl(nextUrl));
  }, [supported, id, color]);

  if (!url) {
    return <>{children}</>;
  }

  return (
    <img
      src={url}
      alt={alt || id}
      className={`${className} object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(34,211,238,0.34)]`}
      draggable={false}
    />
  );
};

export default OriginCraftIcon;
