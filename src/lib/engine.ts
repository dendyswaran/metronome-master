import type { ClickSound, Settings } from "./types";

export interface EngineSong {
  bpm: number;
  beatsPerBar: number;
  subdivision: number;
  clickSound: ClickSound;
  accentOn: boolean;
  countInBars: number;
  totalBars: number | null;
  volume: number; // 0..1
}

export interface BeatEvent {
  /** audio-clock time the beat sounds */
  time: number;
  kind: "accent" | "beat" | "sub";
  beatIndex: number; // 0-based within bar (beat starts only emit)
  barIndex: number; // playing bar, 0-based; -1 during count-in
  stepInBar: number;
  stepsPerBar: number;
  isCountIn: boolean;
  /** 1-based count-in beat number, null when playing */
  countInBeat: number | null;
  countInTotalBeats: number;
  /** steps across the whole song so far (drives flash animation keys) */
  globalStep: number;
}

interface StartHandlers {
  onBeat: (e: BeatEvent) => void;
  onEnd: () => void;
}

const LOOKAHEAD_SEC = 0.12;
const TICK_MS = 25;

export class MetronomeEngine {
  private ctx: AudioContext | null = null;
  private songGain: GainNode | null = null;
  private previewGain: GainNode | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private timer: number | null = null;
  private visualTimeouts = new Set<number>();
  private playing = false;
  private song: EngineSong | null = null;
  private handlers: StartHandlers | null = null;

  private nextTime = 0;
  private step = 0; // global step counter (subdivision ticks)
  private latencyMs = 0;

  get isPlaying(): boolean {
    return this.playing;
  }

  /** Must be called from a user gesture at least once. */
  ensureContext(): AudioContext {
    if (!this.ctx) {
      const AC: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();

      this.songGain = this.ctx.createGain();
      this.songGain.gain.value = 0;
      this.previewGain = this.ctx.createGain();
      this.previewGain.gain.value = 0.9;
      this.master = this.ctx.createGain();

      // Presence lift so the click cuts through a drum kit in in-ears.
      const presence = this.ctx.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 3200;
      presence.Q.value = 0.9;
      presence.gain.value = 3;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -3;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 12;
      this.compressor.attack.value = 0.002;
      this.compressor.release.value = 0.18;

      this.songGain.connect(this.master);
      this.previewGain.connect(this.master);
      this.master.connect(presence);
      presence.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  applySettings(s: Settings): void {
    this.latencyMs = s.latencyMs;
    if (!this.ctx || !this.master || !this.compressor) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(Math.min(2, Math.max(0, s.masterBoost)), t, 0.03);
    if (s.limiterOn) {
      this.compressor.threshold.setTargetAtTime(-3, t, 0.03);
      this.compressor.ratio.setTargetAtTime(12, t, 0.03);
    } else {
      this.compressor.threshold.setTargetAtTime(0, t, 0.03);
      this.compressor.ratio.setTargetAtTime(1, t, 0.03);
    }
  }

  setBpm(bpm: number): void {
    if (this.song) this.song = { ...this.song, bpm };
  }

  setVolume(v: number): void {
    if (this.song) this.song = { ...this.song, volume: v };
    if (this.ctx && this.songGain && this.playing) {
      this.songGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
    }
  }

  start(song: EngineSong, handlers: StartHandlers): void {
    const ctx = this.ensureContext();
    this.stopInternal();
    this.song = { ...song };
    this.handlers = handlers;
    this.step = 0;
    this.playing = true;
    if (this.songGain) {
      this.songGain.gain.cancelScheduledValues(ctx.currentTime);
      this.songGain.gain.setTargetAtTime(song.volume, ctx.currentTime, 0.005);
    }
    this.nextTime = ctx.currentTime + 0.08;
    this.timer = window.setInterval(() => this.pump(), TICK_MS);
    this.pump();
  }

  stop(): void {
    this.stopInternal();
    this.handlers = null;
    this.song = null;
  }

  private stopInternal(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.visualTimeouts.forEach((id) => window.clearTimeout(id));
    this.visualTimeouts.clear();
    this.playing = false;
    if (this.ctx && this.songGain) {
      this.songGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.008);
    }
  }

  private pump(): void {
    if (!this.ctx || !this.song || !this.handlers) return;
    const stepDur = 60 / this.song.bpm / this.song.subdivision;
    const stepsPerBar = this.song.beatsPerBar * this.song.subdivision;
    const countInSteps = this.song.countInBars * stepsPerBar;
    const endStep =
      this.song.totalBars != null
        ? countInSteps + this.song.totalBars * stepsPerBar
        : Number.POSITIVE_INFINITY;

    while (this.nextTime < this.ctx.currentTime + LOOKAHEAD_SEC) {
      if (this.step >= endStep) {
        // Song length reached: stop scheduling, fire onEnd at the bar line.
        const delayMs = Math.max(0, (this.nextTime - this.ctx.currentTime) * 1000);
        const done = this.handlers;
        if (done) this.defer(() => done.onEnd(), delayMs);
        if (this.timer !== null) {
          window.clearInterval(this.timer);
          this.timer = null;
        }
        this.playing = false;
        return;
      }
      this.scheduleStep(this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step += 1;
    }
  }

  private scheduleStep(time: number, stepDur: number): void {
    const song = this.song;
    const ctx = this.ctx;
    const handlers = this.handlers;
    if (!song || !ctx || !handlers || !this.songGain) return;

    const stepsPerBar = song.beatsPerBar * song.subdivision;
    const countInSteps = song.countInBars * stepsPerBar;
    const isCountIn = this.step < countInSteps;
    const stepInBar = this.step % stepsPerBar;
    const beatIndex = Math.floor(stepInBar / song.subdivision);
    const isBeatStart = stepInBar % song.subdivision === 0;

    // During count-in only the beats click (no subdivision ticks).
    if (!isCountIn || isBeatStart) {
      const isAccent = song.accentOn && beatIndex === 0 && isBeatStart;
      const kind: BeatEvent["kind"] = isAccent ? "accent" : isBeatStart ? "beat" : "sub";
      this.playVoice(time, song.clickSound, kind, this.songGain);

      if (isBeatStart) {
        const event: BeatEvent = {
          time,
          kind,
          beatIndex,
          barIndex: isCountIn ? -1 : Math.floor((this.step - countInSteps) / stepsPerBar),
          stepInBar,
          stepsPerBar,
          isCountIn,
          countInBeat: isCountIn ? Math.floor(this.step / song.subdivision) + 1 : null,
          countInTotalBeats: song.countInBars * song.beatsPerBar,
          globalStep: this.step,
        };
        const delayMs = Math.max(0, (time - ctx.currentTime) * 1000) + this.latencyMs;
        this.defer(() => handlers.onBeat(event), delayMs);
      }
    }
    void stepDur;
  }

  private defer(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      this.visualTimeouts.delete(id);
      fn();
    }, ms);
    this.visualTimeouts.add(id);
  }

  /** Plays a short attract pattern: accent + three beats at the song tempo. */
  preview(song: EngineSong): void {
    const ctx = this.ensureContext();
    if (!this.previewGain) return;
    this.previewGain.gain.setTargetAtTime(song.volume, ctx.currentTime, 0.005);
    const t0 = ctx.currentTime + 0.03;
    const beatSec = 60 / song.bpm;
    this.playVoice(t0, song.clickSound, "accent", this.previewGain);
    for (let i = 1; i <= 3; i += 1) {
      this.playVoice(t0 + i * beatSec, song.clickSound, "beat", this.previewGain);
    }
  }

  private getNoise(): AudioBuffer {
    const ctx = this.ctx as AudioContext;
    if (!this.noiseBuffer) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuffer;
  }

  private playVoice(
    time: number,
    sound: ClickSound,
    kind: "accent" | "beat" | "sub",
    dest: GainNode,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const peak = kind === "accent" ? 1 : kind === "beat" ? 0.62 : 0.34;

    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(dest);

    const env = (decay: number) => {
      out.gain.setValueAtTime(0, time);
      out.gain.linearRampToValueAtTime(peak, time + 0.001);
      out.gain.exponentialRampToValueAtTime(0.001, time + decay);
    };

    if (sound === "hat") {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoise();
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = kind === "accent" ? 7500 : 6800;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = kind === "accent" ? 9800 : 8600;
      bp.Q.value = 0.8;
      src.connect(hp);
      hp.connect(bp);
      bp.connect(out);
      env(kind === "sub" ? 0.03 : kind === "accent" ? 0.055 : 0.04);
      src.start(time);
      src.stop(time + 0.08);
      return;
    }

    const osc = ctx.createOscillator();
    if (sound === "woodblock") {
      const f = kind === "accent" ? 920 : kind === "beat" ? 660 : 540;
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * 1.35, time);
      osc.frequency.exponentialRampToValueAtTime(f, time + 0.012);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f;
      bp.Q.value = 2.2;
      osc.connect(bp);
      bp.connect(out);
      env(kind === "accent" ? 0.085 : kind === "beat" ? 0.06 : 0.045);
    } else {
      // Sharp click: fast downward chirp + a breath of noise so it reads loud in-ears.
      const f0 = kind === "accent" ? 4200 : kind === "beat" ? 3300 : 2600;
      osc.type = "square";
      osc.frequency.setValueAtTime(f0, time);
      osc.frequency.exponentialRampToValueAtTime(850, time + 0.009);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1400;
      osc.connect(hp);
      hp.connect(out);
      env(kind === "accent" ? 0.05 : kind === "beat" ? 0.038 : 0.028);

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoise();
      const nhp = ctx.createBiquadFilter();
      nhp.type = "highpass";
      nhp.frequency.value = 5000;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(peak * 0.5, time);
      ng.gain.exponentialRampToValueAtTime(0.001, time + 0.012);
      noise.connect(nhp);
      nhp.connect(ng);
      ng.connect(dest);
      noise.start(time);
      noise.stop(time + 0.03);
    }
    osc.start(time);
    osc.stop(time + 0.12);
  }
}

export const engine = new MetronomeEngine();
