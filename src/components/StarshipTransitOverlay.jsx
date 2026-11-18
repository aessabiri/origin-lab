import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store.js';
import { getStarshipDeckById } from '../constants/starshipDecks.js';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';

/**
 * 0.55s Non-Blocking Airlock & Bulkhead Camera Transit Overlay.
 * Replaces slow 3D hallway walking while reinforcing spatial starship immersion
 * and keeping only 1 heavy 3D deck mounted in VRAM at a time.
 */
const StarshipTransitOverlay = () => {
  const currentView = useStore((s) => s.currentView);
  const reducedMotion = useStore((s) => s.globalSettings?.reducedMotion);
  const prevViewRef = useRef(currentView);
  const timerRef = useRef(null);
  const [transitDeck, setTransitDeck] = useState(null);

  useEffect(() => {
    if (prevViewRef.current === currentView) return;
    prevViewRef.current = currentView;

    if (reducedMotion) return;

    const deck = getStarshipDeckById(currentView);
    if (!deck) return;

    setTransitDeck(deck);
    try {
      cosmicAudio.playChime(587.33, 0.14, 'sine');
    } catch (_) {}

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setTransitDeck(null);
    }, 550);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentView, reducedMotion]);

  if (!transitDeck) return null;

  return (
    <div
      aria-live="polite"
      className="fixed inset-0 z-[90] pointer-events-none flex items-center justify-center overflow-hidden"
    >
      {/* Subtle radial bulkhead sweep */}
      <div
        className="absolute inset-0 bg-[#030508]/70 backdrop-blur-[2px] animate-pulse"
        style={{
          boxShadow: `inset 0 0 120px ${transitDeck.color}28`,
        }}
      />

      {/* Airlock telemetry reticle card */}
      <div
        className="relative px-6 py-4 rounded-2xl bg-[#060c18]/95 border shadow-2xl flex items-center gap-4 font-mono"
        style={{
          borderColor: `${transitDeck.color}70`,
          boxShadow: `0 0 40px ${transitDeck.color}30`,
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border shrink-0"
          style={{
            borderColor: `${transitDeck.color}60`,
            backgroundColor: `${transitDeck.color}18`,
          }}
        >
          {transitDeck.badge}
        </div>
        <div>
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.22em]">
            <span style={{ color: transitDeck.color }}>{transitDeck.deckCode}</span>
            <span className="text-slate-500">//</span>
            <span className="text-slate-400">{transitDeck.section}</span>
          </div>
          <div className="text-sm font-black text-white tracking-wide mt-0.5">
            {transitDeck.name}
          </div>
          <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden mt-2">
            <div
              className="h-full rounded-full animate-[pulse_0.5s_ease-in-out_infinite]"
              style={{ width: '100%', backgroundColor: transitDeck.color }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StarshipTransitOverlay;
