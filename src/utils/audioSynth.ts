import confetti from 'canvas-confetti';
import { Track } from '../types';

class DesiAudioSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isMuted: boolean = false;
  private isBeatLooping: boolean = false;
  private loopIntervalId: any = null;
  private currentStep: number = 0;
  private currentTrackRef: Track | null = null;
  private currentVolume: number = 0.8;

  public initCtx(): AudioContext | null {
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxClass) return null;

        this.ctx = new AudioCtxClass();
        
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.8;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
        
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    try {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(muted ? 0.0001 : Math.max(0.0001, this.currentVolume), this.ctx.currentTime);
      }
    } catch {}
  }

  public setVolume(vol: number) {
    this.currentVolume = Math.max(0, Math.min(1, vol / 100));
    try {
      if (this.masterGain && this.ctx && !this.isMuted) {
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.currentVolume), this.ctx.currentTime);
      }
    } catch {}
  }

  private getDestinationNode(): AudioNode | null {
    const ctx = this.initCtx();
    if (!ctx) return null;
    return this.masterGain || ctx.destination;
  }

  // Helper to safely schedule exponential ramps without RangeErrors
  private safeExpRamp(param: AudioParam, targetValue: number, endTime: number) {
    try {
      const safeVal = Math.max(0.0001, Number.isFinite(targetValue) ? targetValue : 0.0001);
      param.exponentialRampToValueAtTime(safeVal, endTime);
    } catch {
      try {
        param.setValueAtTime(Math.max(0.0001, targetValue), endTime);
      } catch {}
    }
  }

  // 1. Dholak Bass Boom (Dhum / Geh)
  public playDholakBass(volume: number = 0.9) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      this.safeExpRamp(osc.frequency, 45, now + 0.18);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, volume * 0.9), now + 0.015);
      this.safeExpRamp(gain.gain, 0.001, now + 0.35);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + 0.36);
    } catch {
      // Safe catch
    }
  }

  // 2. Dholak Slap / Thappi (Sharp treble transient)
  public playDholakSlap(volume: number = 0.8) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      this.safeExpRamp(osc.frequency, 180, now + 0.08);

      oscGain.gain.setValueAtTime(Math.max(0.01, volume * 0.7), now);
      this.safeExpRamp(oscGain.gain, 0.01, now + 0.09);

      osc.connect(oscGain);
      oscGain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.1);

      // Noise burst
      const bufferSize = Math.max(128, Math.floor(ctx.sampleRate * 0.06));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1800, now);
      noiseFilter.Q.setValueAtTime(3, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(Math.max(0.01, volume * 0.8), now);
      this.safeExpRamp(noiseGain.gain, 0.001, now + 0.07);

      whiteNoise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(dest);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.08);
    } catch {
      // Safe catch
    }
  }

  // 3. Ahuja Concert Whistle / Seeti
  public playAhujaWhistle(volume: number = 0.7) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(1400, now);
      osc1.frequency.linearRampToValueAtTime(2600, now + 0.08);
      osc1.frequency.linearRampToValueAtTime(2400, now + 0.25);
      osc1.frequency.linearRampToValueAtTime(2800, now + 0.35);

      osc2.frequency.setValueAtTime(1410, now);
      osc2.frequency.linearRampToValueAtTime(2615, now + 0.08);
      osc2.frequency.linearRampToValueAtTime(2410, now + 0.25);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, volume * 0.6), now + 0.04);
      gain.gain.setValueAtTime(Math.max(0.01, volume * 0.6), now + 0.28);
      this.safeExpRamp(gain.gain, 0.001, now + 0.42);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch {
      // Safe catch
    }
  }

  public playWhistle(volume: number = 0.8) {
    this.playAhujaWhistle(volume);
  }

  // 4. Sub-Bass Drop (808 Sub Boom)
  public playSubBassDrop(volume: number = 0.9) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      this.safeExpRamp(osc.frequency, 32, now + 0.6);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, volume), now + 0.02);
      this.safeExpRamp(gain.gain, 0.001, now + 0.85);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + 0.9);
    } catch {
      // Safe catch
    }
  }

  // 5. Chimta / Desi Brass Chime
  public playChimta(volume: number = 0.6) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const freqs = [1820, 2460, 3100, 4200];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq + (Math.random() * 20 - 10), now);

        gain.gain.setValueAtTime(Math.max(0.01, volume * 0.25), now);
        this.safeExpRamp(gain.gain, 0.001, now + 0.22);

        osc.connect(gain);
        gain.connect(dest);

        osc.start(now);
        osc.stop(now + 0.25);
      });
    } catch {
      // Safe catch
    }
  }

  // 6. Tau Stage Horn / Cheer Blast
  public playTauCheer(volume: number = 0.8) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(440, now + 0.1);
      osc.frequency.linearRampToValueAtTime(330, now + 0.3);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, now);
      filter.Q.setValueAtTime(4, now);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, volume * 0.7), now + 0.03);
      this.safeExpRamp(gain.gain, 0.001, now + 0.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + 0.48);
    } catch {
      // Safe catch
    }
  }

  // 7. Harmonium Melodic Note / Drone Chord
  public playHarmoniumChord(freq: number, duration: number = 0.4, volume: number = 0.35) {
    if (this.isMuted) return;
    try {
      const safeFreq = Number.isFinite(freq) && freq > 20 ? freq : 220;
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(safeFreq, now);
      osc2.frequency.setValueAtTime(safeFreq * 1.003, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, volume), now + 0.04);
      gain.gain.setValueAtTime(Math.max(0.01, volume * 0.8), now + duration * 0.7);
      this.safeExpRamp(gain.gain, 0.001, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    } catch {
      // Safe catch
    }
  }

  // 8. Ghungroo / Shaker Accent
  public playGhungroo(volume: number = 0.3) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const dest = this.getDestinationNode();
      if (!ctx || !dest) return;

      const now = ctx.currentTime;
      [2800, 3600, 5200].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() * 80 - 40), now);
        gain.gain.setValueAtTime(Math.max(0.01, volume * 0.2), now);
        this.safeExpRamp(gain.gain, 0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.09);
      });
    } catch {
      // Safe catch
    }
  }

  // 9. Cash Shower / Noton Ki Baarish
  public playCashShower(volume: number = 0.8) {
    try {
      if (!this.isMuted) {
        const ctx = this.initCtx();
        const dest = this.getDestinationNode();
        if (ctx && dest) {
          const now = ctx.currentTime;
          [900, 1200, 1500, 1800, 2100].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(0.001, now + idx * 0.05);
            gain.gain.linearRampToValueAtTime(Math.max(0.01, volume * 0.3), now + idx * 0.05 + 0.01);
            this.safeExpRamp(gain.gain, 0.001, now + idx * 0.05 + 0.25);

            osc.connect(gain);
            gain.connect(dest);

            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.3);
          });
        }
      }
    } catch {
      // Safe catch
    }

    try {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#eab308', '#f59e0b', '#ec4899', '#3b82f6', '#ffffff'],
        shapes: ['square', 'circle'],
        scalar: 1.2,
      });
    } catch {}
  }

  // 10. REAL-TIME DESI CONCERT BEAT & LEHRA LOOP ENGINE
  public startConcertBeat(
    track: Track,
    mode: 'desi-live-orchestra' | 'ahuja-tape-deck' | 'akhada-club-mix' = 'desi-live-orchestra',
    onTick?: (step: number) => void
  ) {
    try {
      this.stopConcertBeat();
      this.initCtx();
      this.isBeatLooping = true;
      this.currentTrackRef = track;
      this.currentStep = 0;

      const bpm = (track && track.tempoBpm) ? track.tempoBpm : 102;
      const stepDurationMs = Math.max(50, (60 / bpm / 4) * 1000);

      const noteFreqMap: Record<string, number[]> = {
        'F#': [185.0, 220.0, 277.18, 329.63, 370.0],
        'A': [220.0, 261.63, 293.66, 329.63, 392.0],
        'C#': [138.59, 164.81, 207.65, 246.94, 277.18],
        'G': [196.0, 246.94, 293.66, 329.63, 392.0],
        'D': [146.83, 185.0, 220.0, 261.63, 293.66],
        'E': [164.81, 196.0, 246.94, 293.66, 329.63],
        'C': [130.81, 164.81, 196.0, 220.0, 261.63]
      };
      const key = (track && track.keyNote) ? track.keyNote : 'F#';
      const scale = noteFreqMap[key] || noteFreqMap['F#'] || [185.0, 220.0, 277.18, 329.63, 370.0];

      const note0 = scale[0] || 185.0;
      const note1 = scale[1] || note0;
      const note2 = scale[2] || note0;
      const note3 = scale[3] || note0;

      this.loopIntervalId = setInterval(() => {
        try {
          if (!this.isBeatLooping) return;

          const step = this.currentStep % 16;
          this.currentStep++;

          if (onTick) {
            try {
              onTick(step);
            } catch {}
          }

          // If mode is ahuja-tape-deck, don't play acoustic synth layers (pure original song audio)
          if (mode === 'ahuja-tape-deck') {
            return;
          }

          if (mode === 'akhada-club-mix') {
            // DJ club mix adds punchy 808 sub-bass drops
            if (step === 0) {
              this.playDholakBass(0.7);
            } else if (step === 8) {
              this.playDholakBass(0.55);
            }
            return;
          }

          // Desi Live Orchestra mode: subtle rhythmic live accompaniments
          // Step 0: Downbeat acoustic Dholak thud + Chimta
          if (step === 0) {
            this.playDholakBass(0.5);
            this.playChimta(0.25);
          }
          // Step 2: Ghungroo
          else if (step === 2) {
            this.playGhungroo(0.2);
          }
          // Step 4: High sharp Thappi slap
          else if (step === 4) {
            this.playDholakSlap(0.45);
          }
          // Step 6: Off-beat Chimta chime
          else if (step === 6) {
            this.playChimta(0.2);
          }
          // Step 8: Secondary Dholak Geh boom
          else if (step === 8) {
            this.playDholakBass(0.45);
          }
          // Step 12: Accent Thappi slap + Chimta ring
          else if (step === 12) {
            this.playDholakSlap(0.45);
            this.playChimta(0.25);
          }
        } catch {
          // Safe catch
        }
      }, stepDurationMs);
    } catch {
      // Safe catch
    }
  }

  public stopConcertBeat() {
    this.isBeatLooping = false;
    if (this.loopIntervalId) {
      clearInterval(this.loopIntervalId);
      this.loopIntervalId = null;
    }
  }

  // Get real-time visualizer audio level
  public getAudioPeak(): number {
    try {
      if (!this.analyser) return Math.random() * 20;
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      return sum / dataArray.length;
    } catch {
      return 15;
    }
  }

  public triggerSoundByType(type: string) {
    try {
      switch (type) {
        case 'dholak-bass':
          this.playDholakBass();
          break;
        case 'dholak-slap':
          this.playDholakSlap();
          break;
        case 'whistle':
          this.playAhujaWhistle();
          break;
        case 'bass-drop':
          this.playSubBassDrop();
          break;
        case 'chimta':
          this.playChimta();
          break;
        case 'tau-cheer':
          this.playTauCheer();
          break;
        case 'cash-shower':
          this.playCashShower();
          break;
        default:
          this.playDholakBass();
      }
    } catch {
      // Safe catch
    }
  }
}

export const desiAudioSynth = new DesiAudioSynth();
