/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynthManager {
  private ctx: AudioContext | null = null;
  private isRunning = false;
  private bpm = 110;
  private currentGenre: 'synthwave' | 'ambient' | 'lofi' | 'retro' | 'techno' = 'lofi';
  private timerId: any = null;
  private nextNoteTime = 0.0;
  private currentStep = 0;
  private masterGain: GainNode | null = null;
  private targetVolume = 0.5;
  
  // Keep track of active sound sources to stop them cleanly
  private activeNodes: AudioNode[] = [];

  constructor() {
    // Lazy initialisation on first play gesture
  }

  private initContext() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.targetVolume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  public setVolume(vol: number) {
    this.targetVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.targetVolume, this.ctx.currentTime);
    }
  }

  public async start(genre: 'synthwave' | 'ambient' | 'lofi' | 'retro' | 'techno') {
    this.initContext();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.stopSequencer();
    this.currentGenre = genre;
    this.isRunning = true;

    // Set BPM and steps according to genre
    switch (genre) {
      case 'synthwave':
        this.bpm = 120;
        break;
      case 'ambient':
        this.bpm = 70;
        break;
      case 'lofi':
        this.bpm = 85;
        break;
      case 'retro':
        this.bpm = 135;
        break;
      case 'techno':
        this.bpm = 128;
        break;
    }

    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime;
    this.runScheduler();
  }

  public stop() {
    this.stopSequencer();
  }

  private stopSequencer() {
    this.isRunning = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }

    // Cleanly cancel and stop active nodes
    this.activeNodes.forEach(node => {
      try {
        if ('stop' in node) {
          (node as any).stop();
        }
        node.disconnect();
      } catch (e) {
        // Suppress node already stopped error
      }
    });
    this.activeNodes = [];
  }

  private runScheduler() {
    if (!this.isRunning || !this.ctx) return;

    // Schedule entries looking ahead 150ms
    const scheduleAheadTime = 0.15;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.advanceStep();
    }

    // Polling interval of 40ms
    this.timerId = setTimeout(() => this.runScheduler(), 40);
  }

  private advanceStep() {
    if (!this.ctx) return;
    const secondsPerBeat = 60.0 / this.bpm;
    const stepDuration = secondsPerBeat / 4; // 16th note steps
    this.nextNoteTime += stepDuration;
    this.currentStep = (this.currentStep + 1) % 16;
  }

  // Synthesize instruments depending on step and genre
  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;

    const ctx = this.ctx;
    const dest = this.masterGain;

    // 1. Kick Drum (For upbeat genres)
    if (
      (this.currentGenre === 'synthwave' || this.currentGenre === 'techno' || this.currentGenre === 'retro') &&
      (step % 4 === 0)
    ) {
      this.playKick(ctx, dest, time);
    } else if (this.currentGenre === 'lofi' && (step === 0 || step === 10)) {
      this.playKick(ctx, dest, time, 0.4);
    }

    // 2. Hi-Hat
    if (this.currentGenre === 'techno' && (step % 2 === 2)) {
      this.playHihat(ctx, dest, time, 0.15);
    } else if (this.currentGenre === 'synthwave' && (step % 4 === 2 || step % 4 === 0)) {
      this.playHihat(ctx, dest, time, 0.08);
    } else if (this.currentGenre === 'lofi' && (step % 2 === 1)) {
      this.playHihat(ctx, dest, time, 0.03); // Softer ambient hats
    }

    // 3. Play Chords and Melodies
    this.playHarmonies(step, time);
  }

  private playKick(ctx: AudioContext, dest: AudioNode, time: number, level = 0.6) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(dest);

    // Initial sharp sweep down
    osc.frequency.setValueAtTime(120, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.15);

    // Volume envelope
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.18);

    osc.start(time);
    osc.stop(time + 0.2);

    this.activeNodes.push(osc);
  }

  private playHihat(ctx: AudioContext, dest: AudioNode, time: number, level = 0.1) {
    // Simple synthesized high-hat using bandpass filtered white noise
    const bufferSize = ctx.sampleRate * 0.04;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 8000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 0.04);

    this.activeNodes.push(noise);
  }

  private playHarmonies(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const dest = this.masterGain;

    // Define harmonic progressions based on genre (Root, Fifth, Third, etc.)
    // Pentatonic scale degrees for safe, beautiful auto-melodies
    const synthwaveScale = [110, 130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00]; // Am pentatonic
    const lofiScale = [130.81, 146.83, 155.56, 174.61, 196.00, 233.08, 261.63, 293.66, 311.13, 349.23, 392.00]; // Cm pentatonic/jazz
    const ambientScale = [146.83, 164.81, 185.00, 220.00, 246.94, 293.66, 329.63, 370.00, 440.00, 493.88]; // D Major pentatonic
    const retroScale = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25]; // C Major scale

    let scale = lofiScale;
    let waveType: OscillatorType = 'triangle';
    let filterCutoff = 1000;
    let synthVol = 0.15;
    let releaseMultiplier = 1.0;

    switch (this.currentGenre) {
      case 'synthwave':
        scale = synthwaveScale;
        waveType = 'sawtooth';
        filterCutoff = 1400;
        synthVol = 0.12;
        break;
      case 'lofi':
        scale = lofiScale;
        waveType = 'triangle';
        filterCutoff = 650; // Cozy lowpass filter
        synthVol = 0.18;
        break;
      case 'ambient':
        scale = ambientScale;
        waveType = 'sine';
        filterCutoff = 800; // soft
        synthVol = 0.22;
        releaseMultiplier = 4.0; // Long pad release
        break;
      case 'retro':
        scale = retroScale;
        waveType = 'square';
        filterCutoff = 3000;
        synthVol = 0.08;
        break;
      case 'techno':
        scale = lofiScale;
        waveType = 'sawtooth';
        filterCutoff = 700;
        synthVol = 0.1;
        break;
    }

    // Melody Logic
    let shouldPlayMelody = false;
    let noteIndex = 0;

    if (this.currentGenre === 'synthwave') {
      // 16th note driving running arpeggio
      shouldPlayMelody = step % 2 === 0;
      const arpNotes = [4, 5, 6, 7, 6, 5, 4, 3, 5, 6, 7, 8, 7, 6, 5, 4];
      noteIndex = arpNotes[step];
    } else if (this.currentGenre === 'lofi') {
      // Jazzy sparse melody
      shouldPlayMelody = step === 2 || step === 6 || step === 11 || step === 14;
      const lofiNotes = [5, 7, 4, 8];
      noteIndex = lofiNotes[step % 4];
    } else if (this.currentGenre === 'retro') {
      // Fast chiptune blips
      shouldPlayMelody = step % 2 === 0 || step % 3 === 0;
      noteIndex = (step * 3 + 2) % scale.length;
    } else if (this.currentGenre === 'ambient') {
      // Sparse slow pad chords & bells
      shouldPlayMelody = step === 0 || step === 8;
      noteIndex = step === 0 ? 3 : 5;
    } else if (this.currentGenre === 'techno') {
      // Hypnotic acid line
      shouldPlayMelody = step % 4 !== 3; // play steps 0, 1, 2 but not 3
      const technoNotes = [0, 0, 3, 2, 0, 5, 0, 1, 0, 4, 0, 3, 1, 0, 2, 0];
      noteIndex = technoNotes[step];
    }

    if (shouldPlayMelody) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = waveType;
      // Get base note
      let frequency = scale[noteIndex % scale.length];

      // Add octaves based on genre
      if (this.currentGenre === 'synthwave') {
        frequency *= 2; // high octave
      } else if (this.currentGenre === 'ambient' && step === 8) {
        frequency *= 1.5; // fifth chime
      } else if (this.currentGenre === 'retro') {
        frequency *= 2.5; // pixel beep
      }

      osc.frequency.setValueAtTime(frequency, time);

      // Volume envelope details
      filter.type = 'lowpass';
      if (this.currentGenre === 'synthwave') {
        // Enveloped filter sweep
        filter.frequency.setValueAtTime(filterCutoff * 2, time);
        filter.frequency.exponentialRampToValueAtTime(filterCutoff, time + 0.15);
      } else {
        filter.frequency.setValueAtTime(filterCutoff, time);
      }

      // Gain setup
      const attack = 0.01 * releaseMultiplier;
      const decay = 0.15 * releaseMultiplier;
      const sustain = 0.4;
      const release = 0.3 * releaseMultiplier;

      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(synthVol, time + attack);
      gain.gain.exponentialRampToValueAtTime(synthVol * sustain, time + attack + decay);
      gain.gain.exponentialRampToValueAtTime(0.001, time + attack + decay + release);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(time);
      osc.stop(time + attack + decay + release + 0.05);

      this.activeNodes.push(osc);
    }

    // 4. Ambient Base Pad Synth (Plays root drone in step 0, 8 for depth)
    if (step === 0 || step === 8) {
      const baseNote = scale[0] / 2; // sub-bass tone or pad
      const oscPad = ctx.createOscillator();
      const gainPad = ctx.createGain();
      
      oscPad.type = 'sine';
      oscPad.frequency.setValueAtTime(baseNote, time);

      // Super slow warm volume pad wrap
      const duration = (60.0 / this.bpm) * 2; // 2 full beats long
      gainPad.gain.setValueAtTime(0, time);
      gainPad.gain.linearRampToValueAtTime(synthVol * 0.5, time + 0.3);
      gainPad.gain.setValueAtTime(synthVol * 0.5, time + duration - 0.5);
      gainPad.gain.exponentialRampToValueAtTime(0.001, time + duration);

      oscPad.connect(gainPad);
      gainPad.connect(dest);

      oscPad.start(time);
      oscPad.stop(time + duration);

      this.activeNodes.push(oscPad);
    }
  }
}

export const audioSynth = new AudioSynthManager();
