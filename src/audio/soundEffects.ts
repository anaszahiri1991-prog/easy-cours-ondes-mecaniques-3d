class SoundEngine {
  private ctx: AudioContext | null = null;
  private bellOsc: OscillatorNode | null = null;
  private bellGain: GainNode | null = null;
  private speakerOsc: OscillatorNode | null = null;
  private speakerGain: GainNode | null = null;
  private isMuted: boolean = false;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      if (this.bellGain) this.bellGain.gain.value = 0;
      if (this.speakerGain) this.speakerGain.gain.value = 0;
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Bell jar alarm clock sound
  public updateBellAlarm(isPlaying: boolean, pressure: number) {
    if (this.isMuted || !isPlaying || pressure <= 0.01) {
      if (this.bellGain && this.ctx) {
        this.bellGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    this.initContext();
    if (!this.ctx) return;

    if (!this.bellOsc) {
      this.bellOsc = this.ctx.createOscillator();
      this.bellOsc.type = 'triangle';
      this.bellOsc.frequency.setValueAtTime(880, this.ctx.currentTime); // 880 Hz buzzer

      this.bellGain = this.ctx.createGain();
      this.bellGain.gain.value = 0;

      // Add a periodic pulse effect for classic alarm bell ringing
      this.bellOsc.connect(this.bellGain);
      this.bellGain.connect(this.ctx.destination);
      this.bellOsc.start();
    }

    // Sound transmission is directly proportional to air density / pressure
    const effectiveVolume = Math.max(0, Math.min(0.2, pressure * 0.15));
    if (this.bellGain) {
      this.bellGain.gain.setTargetAtTime(effectiveVolume, this.ctx.currentTime, 0.05);
    }
  }

  public stopBellAlarm() {
    if (this.bellGain && this.ctx) {
      this.bellGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  // Speaker simulation tone
  public updateSpeakerTone(isPlaying: boolean, frequency: number, amplitude: number) {
    if (this.isMuted || !isPlaying || amplitude <= 0.01) {
      if (this.speakerGain && this.ctx) {
        this.speakerGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    this.initContext();
    if (!this.ctx) return;

    if (!this.speakerOsc) {
      this.speakerOsc = this.ctx.createOscillator();
      this.speakerOsc.type = 'sine';
      this.speakerOsc.frequency.setValueAtTime(frequency * 50, this.ctx.currentTime);

      this.speakerGain = this.ctx.createGain();
      this.speakerGain.gain.value = 0;

      this.speakerOsc.connect(this.speakerGain);
      this.speakerGain.connect(this.ctx.destination);
      this.speakerOsc.start();
    }

    const targetFreq = Math.max(60, Math.min(440, frequency * 60));
    const targetVol = Math.max(0, Math.min(0.12, amplitude * 0.08));

    if (this.speakerOsc && this.speakerGain && this.ctx) {
      this.speakerOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.05);
      this.speakerGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.05);
    }
  }

  public stopSpeakerTone() {
    if (this.speakerGain && this.ctx) {
      this.speakerGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  // Play water droplet splash sound
  public playWaterDrip() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Play rope pulse whip sound
  public playPulse() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const soundEngine = new SoundEngine();
