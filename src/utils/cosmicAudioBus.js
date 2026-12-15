// Procedural WebAudio Synthesizer & Acoustic Telemetry Bus for Origin Lab // Argon

class CosmicAudioBus {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterVolume = 0.5;
    this.muteListeners = new Set();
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
}

export const cosmicAudio = new CosmicAudioBus();
