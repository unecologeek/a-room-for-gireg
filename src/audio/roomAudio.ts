export interface PianoTrackInfo {
  id: string;
  artist: 'BTS' | 'Starmania';
  title: string;
  tempoBpm: number;
  notes: Array<{ midi: number; beats: number; vel?: number; bassMidi?: number }>;
}

const PIANO_REPERTOIRE: PianoTrackInfo[] = [
  {
    id: 'bts_dynamite',
    artist: 'BTS',
    title: 'Dynamite',
    tempoBpm: 114,
    notes: [
      { midi: 64, beats: 0.5, bassMidi: 49 }, // E4
      { midi: 68, beats: 0.5 }, // G#4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 73, beats: 1.0, vel: 0.9 }, // C#5
      { midi: 71, beats: 0.5 }, // B4
      { midi: 68, beats: 1.0 }, // G#4
      { midi: 64, beats: 0.5, bassMidi: 42 }, // E4
      { midi: 68, beats: 0.5 }, // G#4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 73, beats: 0.5, vel: 0.92 }, // C#5
      { midi: 71, beats: 0.5 }, // B4
      { midi: 68, beats: 0.5 }, // G#4
      { midi: 66, beats: 0.5 }, // F#4
      { midi: 64, beats: 1.5, bassMidi: 47 }, // E4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 73, beats: 0.5, bassMidi: 40 }, // C#5
      { midi: 76, beats: 1.0, vel: 0.95 }, // E5
      { midi: 68, beats: 0.5 }, // G#4
      { midi: 66, beats: 0.5 }, // F#4
      { midi: 64, beats: 1.5, vel: 0.85 }, // E4
      { midi: 0, beats: 0.5 },
    ],
  },
  {
    id: 'bts_spring_day',
    artist: 'BTS',
    title: 'Spring Day (봄날)',
    tempoBpm: 102,
    notes: [
      { midi: 79, beats: 1.0, vel: 0.85, bassMidi: 51 }, // G5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 79, beats: 1.0, vel: 0.88 }, // G5
      { midi: 70, beats: 1.0, bassMidi: 46 }, // Bb4
      { midi: 79, beats: 0.5 }, // G5
      { midi: 80, beats: 0.5, vel: 0.9 }, // Ab5
      { midi: 79, beats: 0.5 }, // G5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 75, beats: 1.5, bassMidi: 48 }, // Eb5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 75, beats: 0.5, bassMidi: 44 }, // Eb5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 79, beats: 1.0, vel: 0.9 }, // G5
      { midi: 82, beats: 1.0, vel: 0.95 }, // Bb5
      { midi: 79, beats: 0.5 }, // G5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 75, beats: 2.0, bassMidi: 51 }, // Eb5
    ],
  },
  {
    id: 'bts_butter',
    artist: 'BTS',
    title: 'Butter',
    tempoBpm: 110,
    notes: [
      { midi: 75, beats: 0.5, bassMidi: 44 }, // Eb5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 77, beats: 1.0, vel: 0.92, bassMidi: 41 }, // F5
      { midi: 75, beats: 1.0 }, // Eb5
      { midi: 75, beats: 0.5, bassMidi: 49 }, // Eb5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 80, beats: 0.5, vel: 0.95, bassMidi: 46 }, // Ab5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 72, beats: 0.5, bassMidi: 44 }, // C5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 80, beats: 0.5, vel: 0.95 }, // Ab5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 75, beats: 0.5 }, // Eb5
      { midi: 72, beats: 1.0 }, // C5
    ],
  },
  {
    id: 'starmania_businessman',
    artist: 'Starmania',
    title: 'Le Blues du businessman',
    tempoBpm: 80,
    notes: [
      { midi: 64, beats: 0.5, bassMidi: 45 }, // E4
      { midi: 69, beats: 0.5 }, // A4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 72, beats: 1.5, vel: 0.88 }, // C5
      { midi: 71, beats: 0.5 }, // B4
      { midi: 69, beats: 1.0 }, // A4
      { midi: 74, beats: 0.5, bassMidi: 50 }, // D5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 71, beats: 1.0 }, // B4
      { midi: 64, beats: 1.5, bassMidi: 40 }, // E4
      { midi: 0, beats: 0.5 },
      { midi: 69, beats: 0.5, bassMidi: 45 }, // A4 ("J'aurais voulu...")
      { midi: 71, beats: 0.5 }, // B4
      { midi: 72, beats: 0.5 }, // C5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 76, beats: 1.5, vel: 0.95, bassMidi: 48 }, // E5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 71, beats: 1.0, bassMidi: 43 }, // B4
      { midi: 69, beats: 1.0 }, // A4
      { midi: 69, beats: 0.5, bassMidi: 41 }, // A4
      { midi: 71, beats: 0.5 }, // B4
      { midi: 72, beats: 0.5 }, // C5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 76, beats: 1.25, vel: 0.95, bassMidi: 40 }, // E5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 76, beats: 1.75 }, // E5
    ],
  },
  {
    id: 'starmania_sos',
    artist: 'Starmania',
    title: 'SOS d’un terrien en détresse',
    tempoBpm: 76,
    notes: [
      { midi: 71, beats: 1.0, bassMidi: 40 }, // B4 ("Pourquoi...")
      { midi: 76, beats: 1.5, vel: 0.92 }, // E5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 72, beats: 1.0, bassMidi: 48 }, // C5
      { midi: 71, beats: 1.0 }, // B4
      { midi: 69, beats: 1.0, bassMidi: 45 }, // A4
      { midi: 72, beats: 1.5, vel: 0.9 }, // C5
      { midi: 71, beats: 0.5 }, // B4
      { midi: 69, beats: 1.0, bassMidi: 47 }, // A4
      { midi: 67, beats: 1.0 }, // G4
      { midi: 64, beats: 0.5, bassMidi: 40 }, // E4 ("J'ai jamais eu...")
      { midi: 66, beats: 0.5 }, // F#4
      { midi: 67, beats: 1.0 }, // G4
      { midi: 71, beats: 1.0 }, // B4
      { midi: 76, beats: 1.5, vel: 0.95, bassMidi: 48 }, // E5
      { midi: 78, beats: 0.5 }, // F#5
      { midi: 79, beats: 1.5, vel: 0.95, bassMidi: 47 }, // G5
      { midi: 78, beats: 0.5 }, // F#5
      { midi: 76, beats: 2.0 }, // E5
    ],
  },
  {
    id: 'starmania_ville',
    artist: 'Starmania',
    title: 'Quand on arrive en ville',
    tempoBpm: 118,
    notes: [
      { midi: 74, beats: 0.5, bassMidi: 50, vel: 0.92 }, // D5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 77, beats: 0.5, vel: 0.95 }, // F5
      { midi: 76, beats: 0.5 }, // E5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 72, beats: 1.0, bassMidi: 48 }, // C5
      { midi: 69, beats: 0.5, bassMidi: 45 }, // A4
      { midi: 72, beats: 0.5 }, // C5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 77, beats: 0.5, vel: 0.95 }, // F5
      { midi: 76, beats: 0.5 }, // E5
      { midi: 74, beats: 0.5 }, // D5
      { midi: 72, beats: 0.5 }, // C5
      { midi: 69, beats: 1.5, bassMidi: 45 }, // A4
      { midi: 74, beats: 0.5, bassMidi: 46 }, // D5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 79, beats: 1.0, vel: 0.98 }, // G5
      { midi: 77, beats: 0.5 }, // F5
      { midi: 76, beats: 0.5 }, // E5
      { midi: 74, beats: 2.0, bassMidi: 50 }, // D5
    ],
  },
];

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class RoomAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pianoDelay: DelayNode | null = null;
  private pianoWetGain: GainNode | null = null;

  // Birdsong state
  private birdsActive = false;
  private birdTimerId: number | null = null;
  private breezeGain: GainNode | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;

  // Piano sequencer state
  private pianoPlaying = false;
  private pianoStepTimer: number | null = null;
  private currentTrack: PianoTrackInfo | null = null;
  private currentNoteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);

      // Gentle Yamaha keyboard room echo
      this.pianoDelay = this.ctx.createDelay(0.5);
      this.pianoDelay.delayTime.value = 0.14;
      this.pianoWetGain = this.ctx.createGain();
      this.pianoWetGain.gain.value = 0.18;
      this.pianoDelay.connect(this.pianoWetGain);
      this.pianoWetGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  // ------------------------------------------------------------------
  // BIRDS & OUTDOOR BREEZE (active when East window is open)
  // ------------------------------------------------------------------
  setBirdsActive(active: boolean) {
    if (this.birdsActive === active) return;
    this.birdsActive = active;

    if (active) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      this.startBreeze(ctx);
      this.scheduleNextBirdChirp(120);
    } else {
      if (this.birdTimerId !== null) {
        window.clearTimeout(this.birdTimerId);
        this.birdTimerId = null;
      }
      this.stopBreeze();
    }
  }

  private startBreeze(ctx: AudioContext) {
    if (this.breezeSource || !this.masterGain) return;
    const sampleCount = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 1.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.5);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.breezeSource = src;
    this.breezeGain = gain;
  }

  private stopBreeze() {
    const ctx = this.ctx;
    if (this.breezeGain && ctx) {
      const g = this.breezeGain;
      const s = this.breezeSource;
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      window.setTimeout(() => {
        try {
          s?.stop();
          s?.disconnect();
        } catch {
          // Ignore already stopped
        }
      }, 280);
    }
    this.breezeSource = null;
    this.breezeGain = null;
  }

  private scheduleNextBirdChirp(delayMs: number) {
    if (!this.birdsActive) return;
    this.birdTimerId = window.setTimeout(() => {
      if (!this.birdsActive) return;
      this.playBirdPhrase();
      const nextGap = 580 + Math.random() * 1450;
      this.scheduleNextBirdChirp(nextGap);
    }, delayMs);
  }

  private playBirdPhrase() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const style = Math.random();

    if (style < 0.38) {
      // Two-note cheerful robin/sparrow chirp
      this.spawnChirp(ctx, now, 2800 + Math.random() * 700, 3900 + Math.random() * 600, 0.085, 0.07);
      this.spawnChirp(ctx, now + 0.13, 3300 + Math.random() * 500, 4400 + Math.random() * 600, 0.095, 0.065);
    } else if (style < 0.72) {
      // Mellow blackbird warble (3 melodic whistles)
      const base = 1850 + Math.random() * 450;
      this.spawnChirp(ctx, now, base, base * 1.24, 0.16, 0.065);
      this.spawnChirp(ctx, now + 0.2, base * 1.18, base * 0.94, 0.18, 0.06);
      this.spawnChirp(ctx, now + 0.42, base * 1.05, base * 1.38, 0.2, 0.07);
    } else {
      // Quick rapid 4-syllable trill
      const base = 3100 + Math.random() * 650;
      for (let i = 0; i < 4; i++) {
        this.spawnChirp(ctx, now + i * 0.075, base, base * (1.18 - i * 0.02), 0.06, 0.055);
      }
    }
  }

  private spawnChirp(
    ctx: AudioContext,
    startTime: number,
    fStart: number,
    fEnd: number,
    dur: number,
    peakGain: number,
  ) {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(400, fEnd), startTime + dur * 0.75);

    vibrato.type = 'sine';
    vibrato.frequency.value = 34 + Math.random() * 14;
    vibGain.gain.value = 95;
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + dur * 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    vibrato.start(startTime);
    osc.stop(startTime + dur + 0.02);
    vibrato.stop(startTime + dur + 0.02);
  }

  // ------------------------------------------------------------------
  // YAMAHA PSR-E323 PIANO SYNTHESIZER (BTS & Starmania)
  // ------------------------------------------------------------------
  toggleRandomPianoTrack(): PianoTrackInfo | null {
    if (this.pianoPlaying) {
      this.stopPiano();
      return null;
    }

    const candidates = PIANO_REPERTOIRE.filter((t) => t.id !== this.currentTrack?.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? PIANO_REPERTOIRE[0];
    this.startTrack(chosen);
    return chosen;
  }

  playAnotherRandomTrack(): PianoTrackInfo {
    const candidates = PIANO_REPERTOIRE.filter((t) => t.id !== this.currentTrack?.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? PIANO_REPERTOIRE[0];
    this.stopPiano();
    this.startTrack(chosen);
    return chosen;
  }

  stopPiano() {
    this.pianoPlaying = false;
    if (this.pianoStepTimer !== null) {
      window.clearTimeout(this.pianoStepTimer);
      this.pianoStepTimer = null;
    }
  }

  private startTrack(track: PianoTrackInfo) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.currentTrack = track;
    this.currentNoteIndex = 0;
    this.pianoPlaying = true;
    this.stepPianoNote();
  }

  private stepPianoNote() {
    if (!this.pianoPlaying || !this.currentTrack) return;
    const track = this.currentTrack;
    const note = track.notes[this.currentNoteIndex];
    const secPerBeat = 60 / track.tempoBpm;
    const durSec = note.beats * secPerBeat;

    if (note.midi > 0) {
      this.triggerPianoKey(note.midi, Math.max(0.28, durSec * 1.35), note.vel ?? 0.82);
    }
    if (note.bassMidi && note.bassMidi > 0) {
      this.triggerPianoKey(note.bassMidi, Math.max(0.65, secPerBeat * 2.2), 0.52);
    }

    this.currentNoteIndex = (this.currentNoteIndex + 1) % track.notes.length;

    this.pianoStepTimer = window.setTimeout(() => {
      this.stepPianoNote();
    }, durSec * 1000);
  }

  private triggerPianoKey(midi: number, durSec: number, velocity: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const freq = midiToHz(midi);

    // Dual-oscillator Yamaha E323 electric-grand piano tone
    const oscFund = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    oscFund.type = 'triangle';
    oscFund.frequency.setValueAtTime(freq, now);

    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, now);
    oscHarm.detune.value = 3;

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.28;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(6000, freq * 6.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(450, freq * 1.8), now + durSec * 0.75);

    const env = ctx.createGain();
    const peak = 0.16 * velocity;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    oscFund.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);

    env.connect(this.masterGain);
    if (this.pianoDelay) {
      env.connect(this.pianoDelay);
    }

    oscFund.start(now);
    oscHarm.start(now);
    oscFund.stop(now + durSec + 0.05);
    oscHarm.stop(now + durSec + 0.05);
  }

  dispose() {
    this.setBirdsActive(false);
    this.stopPiano();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const roomAudio = new RoomAudioEngine();
