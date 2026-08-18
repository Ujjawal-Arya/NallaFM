/**
 * Web Audio Ambient Sound Generator (Rain, Vinyl, Night Crickets, Warm Drone)
 * Generates procedural lofi ambient noise purely using Web Audio API nodes.
 */

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private rainNode: AudioNode | null = null;
  private rainGain: GainNode | null = null;

  private vinylNode: AudioNode | null = null;
  private vinylGain: GainNode | null = null;

  private cricketsGain: GainNode | null = null;
  private cricketsTimer: number | null = null;

  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setRain(active: boolean, volume = 0.4) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (active) {
      if (this.rainNode) return;
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // boost pink rain texture
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(volume, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);

      noise.start();
      this.rainNode = noise;
    } else {
      if (this.rainNode) {
        try {
          (this.rainNode as AudioBufferSourceNode).stop();
        } catch {}
        this.rainNode.disconnect();
        this.rainNode = null;
      }
    }
  }

  public setVinyl(active: boolean, volume = 0.35) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (active) {
      if (this.vinylNode) return;
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        // Crackle spikes
        if (Math.random() < 0.001) {
          data[i] = (Math.random() * 2 - 1) * 0.9;
        } else if (Math.random() < 0.01) {
          data[i] = (Math.random() * 2 - 1) * 0.3;
        } else {
          data[i] = (Math.random() * 2 - 1) * 0.02;
        }
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(300, this.ctx.currentTime);

      this.vinylGain = this.ctx.createGain();
      this.vinylGain.gain.setValueAtTime(volume, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.vinylGain);
      this.vinylGain.connect(this.masterGain);

      noise.start();
      this.vinylNode = noise;
    } else {
      if (this.vinylNode) {
        try {
          (this.vinylNode as AudioBufferSourceNode).stop();
        } catch {}
        this.vinylNode.disconnect();
        this.vinylNode = null;
      }
    }
  }

  public setCrickets(active: boolean, volume = 0.25) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (active) {
      if (this.cricketsGain) return;
      this.cricketsGain = this.ctx.createGain();
      this.cricketsGain.gain.setValueAtTime(volume, this.ctx.currentTime);
      this.cricketsGain.connect(this.masterGain);

      const playCricketChirp = () => {
        if (!this.ctx || !this.cricketsGain) return;
        const osc = this.ctx.createOscillator();
        const chirpGain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4500 + Math.random() * 500, this.ctx.currentTime);

        chirpGain.gain.setValueAtTime(0, this.ctx.currentTime);
        chirpGain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.04);
        chirpGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

        osc.connect(chirpGain);
        chirpGain.connect(this.cricketsGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);

        this.cricketsTimer = window.setTimeout(playCricketChirp, 300 + Math.random() * 600);
      };

      playCricketChirp();
    } else {
      if (this.cricketsTimer) {
        clearTimeout(this.cricketsTimer);
        this.cricketsTimer = null;
      }
      if (this.cricketsGain) {
        this.cricketsGain.disconnect();
        this.cricketsGain = null;
      }
    }
  }

  public playEasterEggSound(type: 'cassette-click' | 'dj-horn' | 'lofi-bell') {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;

    if (type === 'cassette-click') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'dj-horn') {
      // Classic Desi Air Horn
      const pitches = [587.33, 739.99, 880.0];
      pitches.forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 1.05, now + 0.2);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    } else if (type === 'lofi-bell') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(520, now + 1.2);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.2);
    }
  }

  public setMasterVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : volume, this.ctx.currentTime);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
    }
    return this.isMuted;
  }
}

export const ambientAudio = new AmbientSoundEngine();
