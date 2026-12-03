import * as THREE from 'three';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';

export class AudioManager {
  private context: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private listener: THREE.AudioListener | null = null;
  private unsubscribeMute: (() => void) | null = null;
  private isStarted = false;
  private narrativeVoices: Record<string, string> = {
    'BIG_BANG': "The singularity ignites. Space and time begin their violent expansion.",
    'PLASMA': "Quark-gluon plasma forms a hot, opaque soup. The universe is a brilliant, blinding furnace.",
    'STELLAR_DAWN': "Darkness breaks. Gravity pulls primordial gases into the first stars, ending the cosmic dark ages.",
    'GALAXY_FORMATION': "Vast structures collapse. Stars cluster into spiraling islands of light across the void.",
    'SOLAR_SYSTEM': "A local nursery collapses. Our Sun ignites, forging a protoplanetary disk into eight planets and icy belts.",
    'EARTH': "A terrestrial spark. Cooling crust and heavy bombardment prepare the stage for the first breath of life."
  };

  public setListener(listener: THREE.AudioListener) {
    this.listener = listener;
  }

  public init() {
    if (this.isStarted) return;

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    this.context = new AudioCtx();
    this.gainNode = this.context.createGain();
    this.filter = this.context.createBiquadFilter();

    this.oscillator = this.context.createOscillator();
    this.oscillator.type = 'sine';
    this.oscillator.frequency.setValueAtTime(40, this.context.currentTime);

    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(200, this.context.currentTime);
    this.filter.Q.setValueAtTime(1, this.context.currentTime);

    this.oscillator.connect(this.filter);
    this.filter.connect(this.gainNode);
    this.gainNode.connect(this.context.destination);

    this.gainNode.gain.setValueAtTime(0, this.context.currentTime);
    if (!cosmicAudio.isMuted) {
      this.gainNode.gain.linearRampToValueAtTime(0.1, this.context.currentTime + 2);
    }

    this.oscillator.start();
    this.isStarted = true;

    // Subtle LFO for movement
    const lfo = this.context.createOscillator();
    const lfoGain = this.context.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.1, this.context.currentTime);
    lfoGain.gain.setValueAtTime(50, this.context.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency);
    lfo.start();
    this.lfo = lfo;

    // Bridge global mute state
    this.unsubscribeMute = cosmicAudio.onMuteChange((muted: boolean) => {
      if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (this.context && this.gainNode) {
        const target = muted ? 0 : 0.1;
        this.gainNode.gain.setTargetAtTime(target, this.context.currentTime, 0.15);
      }
    });
  }

  public setIntensity(val: number) {
    if (!this.context || !this.oscillator || !this.filter) return;
    const freq = 40 + (val * 20);
    this.oscillator.frequency.setTargetAtTime(freq, this.context.currentTime, 0.5);

    const filterFreq = 200 + (val * 1500);
    this.filter.frequency.setTargetAtTime(filterFreq, this.context.currentTime, 1.0);
  }

  public playNarrative(epochKey: string) {
    if (cosmicAudio.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const text = this.narrativeVoices[epochKey];
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 0.7;
    utterance.rate = 0.85;
    utterance.volume = 0.6;

    const voices = window.speechSynthesis.getVoices();
    const techVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Male') || v.name.includes('Google')));
    if (techVoice) utterance.voice = techVoice;

    window.speechSynthesis.speak(utterance);
  }

  public dispose() {
    if (this.unsubscribeMute) {
      this.unsubscribeMute();
      this.unsubscribeMute = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore in headless environments
      }
    }
    try {
      this.oscillator?.stop();
      this.oscillator?.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
    try {
      this.lfo?.stop();
      this.lfo?.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
    try {
      this.filter?.disconnect();
      this.gainNode?.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    try {
      this.context?.close?.().catch?.(() => {});
    } catch {
      // Ignore close errors
    }
    this.oscillator = null;
    this.lfo = null;
    this.filter = null;
    this.gainNode = null;
    this.context = null;
    this.isStarted = false;
  }
}
