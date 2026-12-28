// Procedural Web Audio API ambient white-noise mixer (zero external audio files needed).
// Supports simultaneous mixing of Rain, Fireplace, Forest Wind, Cafe Room Tone, and Soft Pink Noise.

export type AmbientTrackId = 'rain' | 'cafe' | 'fire' | 'wind' | 'white';

interface TrackNodes {
  stop: () => void;
  gain: GainNode;
}

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeTracks = new Map<AmbientTrackId, TrackNodes>();
  private volume = 0.55;

  private ensureContext(): { ctx: AudioContext; master: GainNode } | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.masterGain) return null;
      return { ctx: this.ctx, master: this.masterGain };
    } catch {
      return null;
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      out[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = out[i];
      out[i] *= 2.4;
    }
    return buffer;
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public startTrack(id: AmbientTrackId) {
    if (this.activeTracks.has(id)) return;
    const env = this.ensureContext();
    if (!env) return;
    const { ctx, master } = env;

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    trackGain.connect(master);

    const cleanups: (() => void)[] = [];

    if (id === 'rain') {
      // Soft window rain: filtered pink noise + gentle random raindrop plinks
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 5);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 380;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(trackGain);
      src.start();
      cleanups.push(() => {
        try { src.stop(); } catch { /* noop */ }
      });

      // Subtle sporadic raindrop taps
      const dropTimer = window.setInterval(() => {
        if (!this.ctx || !this.activeTracks.has('rain')) return;
        if (Math.random() > 0.55) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const freq = 900 + Math.random() * 1400;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.04);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(0.018 * Math.random(), now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g);
        g.connect(trackGain);
        osc.start(now);
        osc.stop(now + 0.05);
      }, 140);
      cleanups.push(() => window.clearInterval(dropTimer));

      trackGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.25);
    } else if (id === 'fire') {
      // Cozy fireplace: deep warm brown rumble + gentle ember crackles
      const src = ctx.createBufferSource();
      src.buffer = this.createBrownNoiseBuffer(ctx, 4);
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;

      src.connect(lp);
      lp.connect(trackGain);
      src.start();
      cleanups.push(() => {
        try { src.stop(); } catch { /* noop */ }
      });

      const crackleTimer = window.setInterval(() => {
        if (!this.ctx || !this.activeTracks.has('fire')) return;
        if (Math.random() > 0.42) return;
        const now = this.ctx.currentTime;
        const len = Math.floor(this.ctx.sampleRate * 0.025);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
        }
        const pop = this.ctx.createBufferSource();
        pop.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2200;
        bp.Q.value = 1.5;
        const g = this.ctx.createGain();
        g.gain.value = 0.08 + Math.random() * 0.09;
        pop.connect(bp);
        bp.connect(g);
        g.connect(trackGain);
        pop.start(now);
      }, 220);
      cleanups.push(() => window.clearInterval(crackleTimer));

      trackGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
    } else if (id === 'wind') {
      // Forest breeze: pink noise swept slowly by a low-frequency LFO
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 5);
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540;
      bp.Q.value = 1.2;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.13;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;

      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      src.connect(bp);
      bp.connect(trackGain);
      src.start();
      lfo.start();

      cleanups.push(() => {
        try { src.stop(); } catch { /* noop */ }
        try { lfo.stop(); } catch { /* noop */ }
      });

      trackGain.gain.setTargetAtTime(0.48, ctx.currentTime, 0.3);
    } else if (id === 'cafe') {
      // Cozy cafe room tone: warm muffled pink + subtle brown warmth
      const pink = ctx.createBufferSource();
      pink.buffer = this.createPinkNoiseBuffer(ctx, 5);
      pink.loop = true;

      const lp1 = ctx.createBiquadFilter();
      lp1.type = 'lowpass';
      lp1.frequency.value = 520;

      const brown = ctx.createBufferSource();
      brown.buffer = this.createBrownNoiseBuffer(ctx, 4);
      brown.loop = true;

      const lp2 = ctx.createBiquadFilter();
      lp2.type = 'lowpass';
      lp2.frequency.value = 160;

      const bGain = ctx.createGain();
      bGain.gain.value = 0.45;

      pink.connect(lp1);
      lp1.connect(trackGain);
      brown.connect(lp2);
      lp2.connect(bGain);
      bGain.connect(trackGain);

      pink.start();
      brown.start();
      cleanups.push(() => {
        try { pink.stop(); } catch { /* noop */ }
        try { brown.stop(); } catch { /* noop */ }
      });

      trackGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25);
    } else {
      // Soft studio white/pink focus noise (gentle roll-off above 3.2kHz)
      const src = ctx.createBufferSource();
      src.buffer = this.createPinkNoiseBuffer(ctx, 5);
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;

      src.connect(lp);
      lp.connect(trackGain);
      src.start();
      cleanups.push(() => {
        try { src.stop(); } catch { /* noop */ }
      });

      trackGain.gain.setTargetAtTime(0.36, ctx.currentTime, 0.25);
    }

    this.activeTracks.set(id, {
      gain: trackGain,
      stop: () => {
        if (this.ctx) {
          trackGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
        }
        window.setTimeout(() => {
          cleanups.forEach((fn) => fn());
          try { trackGain.disconnect(); } catch { /* noop */ }
        }, 280);
      },
    });
  }

  public stopTrack(id: AmbientTrackId) {
    const node = this.activeTracks.get(id);
    if (!node) return;
    this.activeTracks.delete(id);
    node.stop();
  }

  public syncTracks(desired: AmbientTrackId[]) {
    const want = new Set(desired);
    Array.from(this.activeTracks.keys()).forEach((id) => {
      if (!want.has(id)) {
        this.stopTrack(id);
      }
    });
    desired.forEach((id) => {
      if (!this.activeTracks.has(id)) {
        this.startTrack(id);
      }
    });
  }

  public stopAll() {
    Array.from(this.activeTracks.keys()).forEach((id) => this.stopTrack(id));
  }

  // Warm bell triad chime when a Pomodoro session completes
  public playCompleteChime() {
    const env = this.ensureContext();
    if (!env) return;
    const { ctx } = env;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 warm bell

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }
}

export const ambientSound = new AmbientSoundEngine();
