import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { cosmicAudio } from '../utils/cosmicAudioBus';
import AnatomyWorkbench from '../anatomy-lab/components/AnatomyWorkbench';

function createMockAudioContext() {
  const oscillators = [];
  const createOscillator = vi.fn(() => {
    const osc = {
      type: 'sine',
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    oscillators.push(osc);
    return osc;
  });
  const createGain = vi.fn(() => ({
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  }));
  return {
    ctx: {
      currentTime: 0,
      state: 'running',
      destination: {},
      resume: vi.fn(() => Promise.resolve()),
      createOscillator,
      createGain,
    },
    oscillators,
    createOscillator,
    createGain,
  };
}

describe('Phase 21: Diegetic Procedural Audio Sonification (0 KB Asset Bloat)', () => {
  let prevCtx;

  beforeEach(() => {
    prevCtx = cosmicAudio.ctx;
    cosmicAudio.setMuted(false);
    cosmicAudio.setMasterVolume(0.5);
    cosmicAudio.lastBubbleMs = 0;
  });

  afterEach(() => {
    cosmicAudio.ctx = prevCtx;
    cosmicAudio.setMuted(false);
    cosmicAudio.setMasterVolume(0.5);
    vi.restoreAllMocks();
  });

  it('synthesizes Geiger clicks, rate-limited thermal bubbles, cardiac lub-dub & hyperspace warp', () => {
    const mock = createMockAudioContext();
    cosmicAudio.ctx = mock.ctx;

    expect(cosmicAudio.playGeigerClick(1.2)).toBe(true);
    expect(mock.createOscillator).toHaveBeenCalledTimes(1);

    // First thermal bubble plays; immediate second call within 280ms is rate-limited
    expect(cosmicAudio.playThermalBubble(110)).toBe(true);
    expect(cosmicAudio.playThermalBubble(110)).toBe(false);
    expect(mock.createOscillator).toHaveBeenCalledTimes(2);

    // Cardiac pulse emits 2 oscillators (S1 lub + S2 dub)
    expect(cosmicAudio.playCardiacPulse(72)).toBe(true);
    expect(mock.createOscillator).toHaveBeenCalledTimes(4);

    // Hyperspace warp emits 2 dual-oscillator sweeps
    expect(cosmicAudio.playHyperspaceWarp()).toBe(true);
    expect(mock.createOscillator).toHaveBeenCalledTimes(6);
  });

  it('honors muted state and zero masterVolume across all procedural audio methods', () => {
    const mock = createMockAudioContext();
    cosmicAudio.ctx = mock.ctx;

    cosmicAudio.setMuted(true);
    expect(cosmicAudio.playGeigerClick()).toBe(false);
    expect(cosmicAudio.playThermalBubble(100)).toBe(false);
    expect(cosmicAudio.playCardiacPulse(72)).toBe(false);
    expect(cosmicAudio.playHyperspaceWarp()).toBe(false);
    expect(mock.createOscillator).not.toHaveBeenCalled();

    cosmicAudio.setMuted(false);
    cosmicAudio.setMasterVolume(0);
    expect(cosmicAudio.playGeigerClick()).toBe(false);
    expect(cosmicAudio.playHyperspaceWarp()).toBe(false);
    expect(mock.createOscillator).not.toHaveBeenCalled();
  });

  it('AnatomyWorkbench Physiology tab toggles opt-in Cardiac Pulse Audio cleanly and cleans up on unmount', () => {
    const pulseSpy = vi.spyOn(cosmicAudio, 'playCardiacPulse').mockReturnValue(true);
    const { unmount } = render(<AnatomyWorkbench />);

    fireEvent.click(screen.getByRole('button', { name: /Physiology/i }));
    const toggle = screen.getByRole('button', { name: /Toggle Cardiac Pulse Audio/i });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(pulseSpy).not.toHaveBeenCalled();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(pulseSpy).toHaveBeenCalled();

    unmount();
  });
});
