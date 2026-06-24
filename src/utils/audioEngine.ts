/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

function getScaleNotes(scaleType: string, rootNote: number = 45, range: number = 36): number[] {
  const scalePatterns: Record<string, number[]> = {
    pentatonicMajor: [0, 2, 4, 7, 9],
    pentatonicMinor: [0, 3, 5, 7, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11],
    chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  };

  const pattern = scalePatterns[scaleType] || scalePatterns.pentatonicMajor;
  const notes: number[] = [];
  let octave = 0;
  
  while (true) {
    for (const offset of pattern) {
      const note = rootNote + octave * 12 + offset;
      if (note > rootNote + range) return notes;
      notes.push(note);
    }
    octave++;
  }
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  public waveform: OscillatorType = 'sine';
  public scale: string = 'continuous';

  /**
   * Safe initialization of AudioContext on user action.
   */
  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Play a short, pleasant synthesizer blip.
   * Uses pitch mapping for standard visualizer cues.
   */
  public playNote(value: number, maxVal: number, type: 'compare' | 'swap') {
    try {
      this.init();
      if (!this.ctx) return;

      // Map value ratio to frequency
      const max = maxVal > 0 ? maxVal : 100;
      const ratio = Math.min(Math.max(value / max, 0.05), 1);
      
      let frequency = 180 + ratio * 850;

      if (this.scale !== 'continuous') {
        const notes = getScaleNotes(this.scale, 45, 36); // MIDI notes A2 to A5
        if (notes.length > 0) {
          const index = Math.floor(ratio * (notes.length - 1));
          const midiNote = notes[index];
          // MIDI note to frequency: 440 * 2^((d-69)/12)
          frequency = 440 * Math.pow(2, (midiNote - 69) / 12);
        }
      }

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      // Use dynamic user-selected waveform
      osc.type = this.waveform;
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

      const duration = type === 'compare' ? 0.06 : 0.09;
      const now = this.ctx.currentTime;

      // ADSR-like volume envelope to prevent clicking/clipping
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(type === 'compare' ? 0.12 : 0.18, now + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      console.warn('AudioEngine failed to emit pulse:', e);
    }
  }
}

export const audioEngine = new AudioEngine();
