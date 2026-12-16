// Procedural WebAudio Synthesizer & Acoustic Telemetry Bus for Origin Lab // Carbon

class CosmicAudioBus {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterVolume = 0.5;
    this.muteListeners = new Set();
    this.lastBubbleMs = 0;
  }

  getMasterVolume() {
    return this.masterVolume;
  }

  setMasterVolume(vol) {
    const parsed = Number(vol);
    this.masterVolume = Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.5;
    return this.masterVolume;
  }

  get isMuted() {
    return this.muted;
  }

  onMuteChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this.muteListeners.add(listener);
    return () => this.muteListeners.delete(listener);
  }

  setMuted(value) {
    this.muted = Boolean(value);
    this.muteListeners.forEach((fn) => {
      try {
        fn(this.muted);
      } catch {
        // Ignore listener errors
      }
    });
    return this.muted;
  }

  initContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  playChime(freq = 528, duration = 0.22, type = 'sine') {
    if (this.masterVolume <= 0.001) return;
    const ctx = this.initContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + duration);

      const peakGain = Math.max(0.002, Math.min(0.25, 0.08 * (this.masterVolume * 2)));
      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore in headless environments
    }
  }

  playPulse(freq = 528) {
    this.playChime(freq, 0.14, 'sine');
  }

  playBoneSnap(assembledCount = 1) {
    if (this.masterVolume <= 0.001) return;
    const ctx = this.initContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440 + Math.min(206, assembledCount) * 3.5, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      const peakGain = Math.max(0.002, Math.min(0.3, 0.12 * (this.masterVolume * 2)));
      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Ignore in headless environments
    }
  }

  playSynthesisChord() {
    this.playChime(440, 0.28, 'triangle');
    setTimeout(() => this.playChime(659.25, 0.32, 'sine'), 70);
    setTimeout(() => this.playChime(880, 0.4, 'sine'), 140);
  }

  /**
   * Short Geiger-Müller transient click for radioactive isotope decay & collider bursts.
   */
  playGeigerClick(intensity = 1) {
    if (this.muted || this.masterVolume <= 0.001) return false;
    const ctx = this.initContext();
    if (!ctx) return false;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const clamped = Math.max(0.4, Math.min(2.0, Number(intensity) || 1));
      osc.type = 'square';
      osc.frequency.setValueAtTime(1800 * clamped, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);

      const peak = Math.max(0.002, Math.min(0.22, 0.09 * clamped * (this.masterVolume * 2)));
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Arrhenius thermal bubble / boiling resonance scaled to vessel temperature.
   * Rate-limited (>= 280 ms) so rapid simulation ticks never spam oscillator nodes.
   */
  playThermalBubble(tempC = 100) {
    if (this.muted || this.masterVolume <= 0.001) return false;
    const nowMs = Date.now();
    if (nowMs - this.lastBubbleMs < 280) return false;
    const ctx = this.initContext();
    if (!ctx) return false;
    this.lastBubbleMs = nowMs;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const safeTemp = Math.max(0, Math.min(500, Number(tempC) || 100));
      const baseFreq = 260 + Math.min(300, safeTemp) * 1.6;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.85, now + 0.068);

      const peak = Math.max(0.002, Math.min(0.18, 0.065 * (this.masterVolume * 2)));
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Low-frequency physiological cardiac lub-dub pulse for Med-Bay Physiology mode.
   */
  playCardiacPulse(bpm = 72) {
    if (this.muted || this.masterVolume <= 0.001) return false;
    const ctx = this.initContext();
    if (!ctx) return false;
    try {
      const now = ctx.currentTime;
      const peak = Math.max(0.002, Math.min(0.24, 0.11 * (this.masterVolume * 2)));
      const rateScale = Math.max(0.85, Math.min(1.4, (Number(bpm) || 72) / 72));

      // S1 ("lub") and S2 ("dub") ~95ms apart
      [
        { offset: 0, freq: 64 * rateScale, dur: 0.075, amp: peak },
        { offset: 0.095, freq: 48 * rateScale, dur: 0.065, amp: peak * 0.72 },
      ].forEach(({ offset, freq, dur, amp }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + dur);
        gain.gain.setValueAtTime(amp, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.01);
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Dual-oscillator doppler hyperspace sweep for Astrogation jumps & autopilot warp.
   */
  playHyperspaceWarp() {
    if (this.muted || this.masterVolume <= 0.001) return false;
    const ctx = this.initContext();
    if (!ctx) return false;
    try {
      const now = ctx.currentTime;
      const peak = Math.max(0.002, Math.min(0.22, 0.09 * (this.masterVolume * 2)));

      [
        { type: 'sawtooth', start: 140, mid: 620, end: 220, amp: peak * 0.65 },
        { type: 'sine', start: 280, mid: 880, end: 440, amp: peak * 0.85 },
      ].forEach(({ type, start, mid, end, amp }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(start, now);
        osc.frequency.exponentialRampToValueAtTime(mid, now + 0.24);
        osc.frequency.exponentialRampToValueAtTime(end, now + 0.52);

        gain.gain.setValueAtTime(0.002, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.56);
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const cosmicAudio = new CosmicAudioBus();
