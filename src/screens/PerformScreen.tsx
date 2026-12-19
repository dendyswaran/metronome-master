import { useEffect, useMemo, useRef, useState } from "react";
import type { Song } from "../lib/types";
import { formatDuration, songDurationSec } from "../lib/types";
import { useStore } from "../lib/store";
import { engine, type BeatEvent, type EngineSong } from "../lib/engine";
import { Icon, rangeFillStyle } from "../components/ui";

interface Props {
  song: Song;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  queue: Song[];
  onDone: () => void;
  onExit: () => void;
  onOpenSettings?: () => void;
}


type Phase = "idle" | "countin" | "playing";

export function PerformScreen({ song, index, total, onPrev, onNext, onJump, queue, onDone, onExit, onOpenSettings }: Props) {
  const { data, updateSong } = useStore();
  const settings = data.settings;

  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [beat, setBeat] = useState<{ beatIndex: number; kind: BeatEvent["kind"] } | null>(null);
  const [countInBeat, setCountInBeat] = useState<number | null>(null);
  const [bar, setBar] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  // Stage-only overrides: nudging tempo/volume on stage must not permanently
  // rewrite the saved song. Overrides live per song id, reset on song change.
  const [bpmOverride, setBpmOverride] = useState<number | null>(null);
  const [volOverride, setVolOverride] = useState<number | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  // Held-lock truth: "Screen Awake" must reflect the real sentinel, not the
  // preference. held = lock acquired; failed = requested but not held.
  const [wakeHeld, setWakeHeld] = useState(false);
  const [wakeFailed, setWakeFailed] = useState(false);
  // Final bar count preserved through the idle transition so the end state renders.
  const [finalBar, setFinalBar] = useState(0);
  const [discardNotice, setDiscardNotice] = useState(false);
  const overrideSongIdRef = useRef<string | null>(null);

  const effBpm = bpmOverride ?? song.bpm;
  const effVolume = volOverride ?? song.volume;
  const hasOverride = bpmOverride != null || volOverride != null;

  const songRef = useRef(song);
  songRef.current = song;
  const playingRef = useRef(false);
  const queueRef = useRef(queue);
  queueRef.current = queue;
  const idxRef = useRef(index);
  idxRef.current = index;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Keep engine settings in sync (boost / limiter / latency visual offset).
  useEffect(() => {
    engine.applySettings(settings);
  }, [settings]);

  const engineSong = useCallbackRef((): EngineSong => {
    const s = songRef.current;
    return {
      bpm: bpmOverride ?? s.bpm,
      beatsPerBar: s.beatsPerBar,
      subdivision: s.subdivision,
      clickSound: s.clickSound,
      accentOn: s.accentOn,
      countInBars: s.countInBars,
      totalBars: s.totalBars,
      volume: volOverride ?? s.volume,
    };
  });

  function startPlayback() {
    engine.ensureContext();
    engine.applySettings(settings);
    playingRef.current = true;
    setPlaying(true);
    setFinalBar(0);
    setDiscardNotice(false);
    setPhase(engineSong().countInBars > 0 ? "countin" : "playing");
    setBeat(null);
    setCountInBeat(null);
    setBar(0);

    engine.start(engineSong(), {
      onBeat: (e) => {
        setPhase(e.isCountIn ? "countin" : "playing");
        setBeat((prev) =>
          prev?.beatIndex === e.beatIndex && prev.kind === e.kind ? { ...prev } : { beatIndex: e.beatIndex, kind: e.kind },
        );
        if (e.isCountIn) {
          setCountInBeat(e.countInBeat);
        } else {
          setCountInBeat(null);
          setBar(e.barIndex + 1);
        }
        if (settings.flashOnBeat && e.kind === "accent") {
          setFlashKey((k) => k + 1);
        }
      },
      onEnd: () => {
        const q = queueRef.current;
        const cur = idxRef.current;
        if (cur < q.length - 1) {
          // Auto-advance: keep playing into the next song (its count-in runs,
          // then its own tempo). The song-change effect restarts playback;
          // do not clear playingRef here or the chain would stop idle.
          onDoneRef.current();
        } else {
          playingRef.current = false;
          setPlaying(false);
          setPhase("idle");
          setBeat(null);
          setCountInBeat(null);
          setFinalBar((prev) => Math.max(prev, songRef.current.totalBars ?? 0));
        }
      },
    });
  }

  function stopPlayback() {
    engine.stop();
    playingRef.current = false;
    setPlaying(false);
    setPhase("idle");
    setBeat(null);
    setCountInBeat(null);
    setFinalBar(0);
  }

  const toggle = () => {
    if (playingRef.current) stopPlayback();
    else startPlayback();
  };

  // Wake lock while playing (re-acquired on visibility regain). The strip
  // shows the lock's real state: held, lost, or pending — never the toggle.
  useEffect(() => {
    if (!playing || !settings.wakeLock) {
      setWakeHeld(false);
      setWakeFailed(false);
      return;
    }
    let cancelled = false;
    const acquire = async () => {
      try {
        const nav = navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<WakeLockSentinel> } };
        if (!nav.wakeLock) {
          if (!cancelled) setWakeFailed(true);
          return;
        }
        const lock = await nav.wakeLock.request("screen");
        if (cancelled) {
          void lock.release();
          return;
        }
        wakeLockRef.current = lock;
        setWakeHeld(true);
        setWakeFailed(false);
        lock.addEventListener("release", () => {
          if (wakeLockRef.current === lock) wakeLockRef.current = null;
          if (!cancelled) {
            setWakeHeld(false);
            setWakeFailed(true);
          }
        });
      } catch {
        if (!cancelled) {
          setWakeHeld(false);
          setWakeFailed(true);
        }
      }
    };
    void acquire();
    const onVis = () => {
      if (document.visibilityState === "visible" && !cancelled) void acquire();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      void wakeLockRef.current?.release().catch(() => undefined);
      wakeLockRef.current = null;
    };
  }, [playing, settings.wakeLock]);

  // Overrides are per-song: clear them when the song changes so startPlayback
  // (triggered by the change effect below) reads the saved values.
  useEffect(() => {
    if (overrideSongIdRef.current !== song.id) {
      const hadOverride =
        overrideSongIdRef.current != null && (bpmOverride != null || volOverride != null);
      overrideSongIdRef.current = song.id;
      setBpmOverride(null);
      setVolOverride(null);
      if (hadOverride) {
        setDiscardNotice(true);
        const t = window.setTimeout(() => setDiscardNotice(false), 6000);
        return () => window.clearTimeout(t);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song.id]);

  // Song change while playing: restart click at the new song's tempo.
  const firstSongRef = useRef(true);
  useEffect(() => {
    if (firstSongRef.current) {
      firstSongRef.current = false;
      return;
    }
    if (playingRef.current) {
      startPlayback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song.id]);

  // Live tempo/volume edits while playing.
  useEffect(() => {
    if (!playingRef.current) return;
    engine.setBpm(effBpm);
  }, [effBpm]);
  useEffect(() => {
    if (!playingRef.current) return;
    engine.setVolume(effVolume);
  }, [effVolume]);

  // Foot pedal / keyboard: Space play-stop, arrows prev/next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        onNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        onPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext, onPrev]);

  // Stop audio when leaving the screen for good.
  useEffect(() => {
    return () => {
      engine.stop();
      playingRef.current = false;
    };
  }, []);

  const bump = (delta: number) => setBpmOverride(Math.min(300, Math.max(20, effBpm + delta)));

  const shownBar = phase === "playing" ? bar : 0;
  const duration = songDurationSec(song);

  const beatDots = useMemo(
    () => Array.from({ length: song.beatsPerBar }, (_, i) => i),
    [song.beatsPerBar],
  );

  const countInTotal = song.countInBars * song.beatsPerBar;
  const barsLeft = song.totalBars != null ? Math.max(0, song.totalBars - shownBar) : null;
  const secondsLeft =
    barsLeft != null ? Math.round(barsLeft * song.beatsPerBar * (60 / effBpm)) : null;
  const setComplete = !playing && index === total - 1 && finalBar > 0;
  const wakeState: "held" | "lost" | "off" = !settings.wakeLock
    ? "off"
    : wakeHeld
      ? "held"
      : playing || wakeFailed
        ? "lost"
        : "off";
  const headerStatus = setComplete
    ? "Set complete"
    : playing
      ? phase === "countin"
        ? "Count-in"
        : "Playing"
      : "Ready";

  return (
    <div className="anim-rise mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
      {/* Header strip */}
      <header className="flex items-center justify-between gap-3 border-b border-rule pb-3">
        <button
          type="button"
          onClick={() => {
            if (playingRef.current) {
              setConfirmExit(true);
            } else {
              stopPlayback();
              onExit();
            }
          }}
          className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-mono text-xs font-bold tracking-[0.14em] text-dim uppercase transition-colors hover:bg-panel2 hover:text-ink"
          aria-label="Back to library"
        >
          <Icon name="chevron-left" size={18} /> Library
        </button>
        <div className="font-mono text-[11px] font-bold tracking-[0.2em] text-faint uppercase">
          Song {index + 1} / {total}
        </div>
        <div
          className={`flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase ${
            playing ? "text-green" : "text-faint"
          }`}
          aria-live="polite"
        >
          <span className={`h-2 w-2 rounded-full ${playing ? "bg-green" : "bg-rule2"}`} />
          {headerStatus}
        </div>
      </header>

      {/* Stage state: loudness + screen proof, visible without leaving the song */}
      <div
        className="mt-3 flex flex-wrap items-center gap-2"
        aria-label={`Stage loudness ${Math.round(settings.masterBoost * 100)} percent${settings.limiterOn ? ", limiter on" : ", limiter off"}. Screen ${wakeState === "held" ? "held awake" : wakeState === "lost" ? "lock lost — screen may sleep" : "lock off"}.`}
      >
        <span
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-bold tracking-[0.08em] uppercase ${
            settings.masterBoost >= 1.9
              ? "border-amber bg-amber text-[#171203]"
              : "border-rule bg-panel text-dim"
          }`}
        >
          <Icon name="zap" size={16} filled />
          Boost {Math.round(settings.masterBoost * 100)}%
          {settings.masterBoost >= 1.9 ? " · Stage Loud" : ""}
        </span>
        <span
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-bold uppercase ${
            settings.limiterOn ? "border-rule2 bg-panel2 text-ink" : "border-rule bg-panel text-faint"
          }`}
        >
          Limiter {settings.limiterOn ? "On" : "Off"}
        </span>
        <span
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-bold uppercase ${
            wakeState === "held"
              ? "border-rule2 bg-panel2 text-ink"
              : wakeState === "lost"
                ? "border-red bg-red/15 text-red"
                : "border-rule bg-panel text-faint"
          }`}
          role={wakeState === "lost" ? "alert" : undefined}
        >
          <Icon name="lock" size={15} />
          {wakeState === "held" ? "Screen Held" : wakeState === "lost" ? "Screen Lost" : "Screen Off"}
        </span>
        {onOpenSettings ? (
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open loudness settings (playback continues)"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-rule2 px-3 font-mono text-xs font-bold tracking-[0.08em] text-dim uppercase transition-colors hover:border-amber hover:text-amber"
          >
            <Icon name="gear" size={16} /> Loudness
          </button>
        ) : null}
      </div>

      {/* Current song */}
      <div className="pt-5 text-center">
        <h1 className="font-cond text-5xl leading-none font-bold tracking-wide text-ink uppercase sm:text-6xl">
          {song.title || "Untitled song"}
        </h1>
        <p className="mt-2 text-sm font-medium text-dim">
          {song.artist || "—"}
          <span className="mx-2 text-rule2">·</span>
          {song.beatsPerBar}/4
          <span className="mx-2 text-rule2">·</span>
          {subdivisionLabel(song.subdivision)}
          {duration ? (
            <>
              <span className="mx-2 text-rule2">·</span>
              {formatDuration(duration)}
              {song.totalBars ? <span className="text-faint"> ({song.totalBars} bars)</span> : null}
            </>
          ) : null}
        </p>
      </div>

      {/* BPM readout + beat dots */}
      <div className="relative mt-2 flex flex-col items-center">
        {settings.flashOnBeat && playing && flashKey > 0 ? (
          <div
            key={flashKey}
            className="anim-frame-flash pointer-events-none absolute inset-x-6 top-2 bottom-6 rounded-3xl border-2 border-amber"
            aria-hidden="true"
          />
        ) : null}

        <div className="flex items-start gap-2" aria-label={`Tempo ${effBpm} beats per minute${bpmOverride != null ? `, stage override (saved ${song.bpm})` : ", as saved"}`}>
          <span className="font-mono text-[7.5rem] leading-none font-extrabold tracking-[-0.04em] text-ink tabular-nums sm:text-[10rem]">
            {effBpm}
          </span>
          <span className="mt-5 font-mono text-lg font-bold tracking-[0.2em] text-amber uppercase sm:mt-7">BPM</span>
        </div>

        {phase === "countin" && countInBeat != null ? (
          <div className="flex h-16 flex-col items-center justify-center" aria-live="polite">
            <span key={countInBeat} className="anim-count font-cond text-6xl leading-none font-bold text-amber tabular-nums">
              {countInBeat}
            </span>
            <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-faint uppercase">
              Count-in · {countInBeat} of {countInTotal}
            </span>
          </div>
        ) : (
          <div className="flex h-16 items-center gap-3 sm:gap-4" aria-hidden="true">
            {beatDots.map((i) => {
              const active = playing && phase === "playing" && beat?.beatIndex === i;
              const isDownbeat = i === 0;
              return (
                <span
                  key={`${i}-${active ? beat?.kind : ""}`}
                  className={`rounded-full transition-colors duration-75 ${
                    active
                      ? `anim-beat-pop ${isDownbeat ? "h-9 w-9 bg-amber shadow-[0_0_28px_rgb(255_176_0/0.75)]" : "h-7 w-7 bg-ink"}`
                      : isDownbeat
                        ? "h-5 w-5 border-2 border-amber/50"
                        : "h-4 w-4 bg-rule2"
                  }`}
                />
              );
            })}
          </div>
        )}

        <div className="font-mono text-xs font-bold tracking-[0.18em] text-faint uppercase" aria-live="polite">
          {setComplete
            ? "Set complete — nice one"
            : playing
              ? phase === "countin"
                ? null
                : song.totalBars != null
                  ? `Bar ${shownBar || 1} of ${song.totalBars}${barsLeft != null ? ` · ${barsLeft} to go${secondsLeft != null ? ` · ≈${formatDuration(secondsLeft)}` : ""}` : ""}`
                  : `Bar ${shownBar || 1}`
              : song.countInBars > 0
                ? "Press play — count-in first"
                : "Press play"}
        </div>
      </div>

      {/* Tempo nudge */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          aria-label="Tempo down 1 BPM"
          onClick={() => bump(-1)}
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-rule bg-panel text-ink transition-colors hover:border-amber/60 hover:bg-panel2 active:bg-amber active:text-[#171203]"
        >
          <Icon name="minus" size={28} />
        </button>
        <div className="flex-1">
          <input
            type="range"
            className="range-stage"
            min={20}
            max={300}
            step={1}
            value={effBpm}
            style={rangeFillStyle(effBpm, 20, 300)}
            onChange={(e) => setBpmOverride(Number(e.target.value))}
            aria-label="Tempo in BPM"
          />
          <div className="flex justify-between font-mono text-[11px] font-bold text-faint tabular-nums">
            <span>20</span>
            <span>{bpmOverride != null ? <span className="text-amber" title="Stage override — saved tempo differs">● {effBpm}*</span> : "300"}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Tempo up 1 BPM"
          onClick={() => bump(1)}
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-rule bg-panel text-ink transition-colors hover:border-amber/60 hover:bg-panel2 active:bg-amber active:text-[#171203]"
        >
          <Icon name="plus" size={28} />
        </button>
      </div>

      {/* Reserved override slot: transport never shifts when this appears. */}
      <div className="mt-3 min-h-[82px]" aria-live="polite">
        {discardNotice && !hasOverride ? (
          <div className="flex min-h-[82px] flex-col justify-center gap-2 rounded-2xl border border-rule bg-panel px-3 py-2">
            <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-dim uppercase">
              Stage tweaks from the last song weren’t saved
            </span>
          </div>
        ) : hasOverride ? (
          <div
            className="flex min-h-[82px] flex-col justify-center gap-2 rounded-2xl border border-amber/60 bg-amber/10 px-3 py-2"
            role="status"
          >
            <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-amber uppercase">
              Stage override{bpmOverride != null ? ` · ${effBpm} BPM (saved ${song.bpm})` : ""}
              {volOverride != null ? ` · ${Math.round(effVolume * 100)}% (saved ${Math.round(song.volume * 100)}%)` : ""}
            </span>
            <span className="flex flex-wrap gap-2">
              {bpmOverride != null ? (
                <button
                  type="button"
                  onClick={() => {
                    updateSong(song.id, { bpm: bpmOverride });
                    setBpmOverride(null);
                  }}
                  className="min-h-9 rounded-lg bg-amber px-3 font-mono text-xs font-bold tracking-[0.1em] text-[#171203] uppercase"
                >
                  Save tempo
                </button>
              ) : null}
              {volOverride != null ? (
                <button
                  type="button"
                  onClick={() => {
                    updateSong(song.id, { volume: volOverride });
                    setVolOverride(null);
                  }}
                  className="min-h-9 rounded-lg bg-amber px-3 font-mono text-xs font-bold tracking-[0.1em] text-[#171203] uppercase"
                >
                  Save volume
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setBpmOverride(null);
                  setVolOverride(null);
                }}
                className="min-h-9 rounded-lg border border-rule2 bg-panel px-3 font-mono text-xs font-bold tracking-[0.1em] text-ink uppercase"
              >
                Revert
              </button>
            </span>
          </div>
        ) : null}
      </div>

      {/* Transport */}
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={index <= 0}
          className="flex min-h-16 items-center justify-center gap-2 rounded-2xl border border-rule bg-panel font-cond text-xl font-bold tracking-wide text-ink uppercase transition-colors hover:border-rule2 hover:bg-panel2 disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Previous song"
        >
          <Icon name="prev" size={24} /> Prev
        </button>

        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Stop metronome" : "Play metronome"}
          aria-pressed={playing}
          className={`grid h-24 w-24 place-items-center rounded-full border-4 transition-all sm:h-28 sm:w-28 ${
            playing
              ? "border-red bg-red/15 text-red shadow-[0_0_36px_rgb(255_81_71/0.35)]"
              : "border-amber bg-amber text-[#171203] shadow-[0_10px_36px_rgb(255_176_0/0.35)] hover:shadow-[0_10px_44px_rgb(255_176_0/0.5)] active:scale-95"
          }`}
        >
          <Icon name={playing ? "stop" : "play"} size={44} />
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={index >= total - 1}
          className="flex min-h-16 items-center justify-center gap-2 rounded-2xl border border-rule bg-panel font-cond text-xl font-bold tracking-wide text-ink uppercase transition-colors hover:border-rule2 hover:bg-panel2 disabled:cursor-not-allowed disabled:opacity-35"
          aria-label="Next song"
        >
          Next <Icon name="next" size={24} />
        </button>
      </div>

      <p className="mt-2 text-center font-mono text-[11px] font-bold tracking-[0.14em] text-faint uppercase">
        Space = play/stop · ←/→ = prev/next (foot pedal)
      </p>


      {/* Volume */}
      <div className="mt-4 rounded-2xl border border-rule bg-panel px-4 py-3">
        <div className="flex items-center gap-3">
          <Icon name="volume" size={20} className="shrink-0 text-amber" />
          <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-faint uppercase">Volume</span>
          <span className="ml-auto font-mono text-sm font-bold text-ink tabular-nums">
            {Math.round(effVolume * 100)}%
            {volOverride != null ? <span className="ml-1 text-amber" title="Stage override — saved volume differs">●</span> : null}
          </span>
        </div>
        <input
          type="range"
          className="range-stage"
          min={0}
          max={1}
          step={0.01}
          value={effVolume}
          style={rangeFillStyle(effVolume, 0, 1)}
          onChange={(e) => setVolOverride(Number(e.target.value))}
          aria-label="Song volume"
        />
      </div>

      {/* Tonight's run sheet */}
      <section className="mt-6" aria-label="Setlist">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-mono text-[11px] font-bold tracking-[0.22em] text-faint uppercase">Tonight</h2>
          <span className="font-mono text-[11px] text-faint tabular-nums">
            {index + 1} of {total}
          </span>
        </div>
        <ol className="overflow-hidden rounded-2xl border border-rule bg-panel">
          {queue.map((s, i) => {
            const isCurrent = i === index;
            const isPlayed = i < index;
            const isNext = i === index + 1;
            return (
              <li key={s.id} className="border-b border-rule last:border-b-0">
                <button
                  type="button"
                  onClick={() => onJump(i)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`flex min-h-14 w-full items-center gap-3 px-4 text-left transition-colors ${
                    isCurrent ? "bg-amber/15" : "hover:bg-panel2"
                  }`}
                >
                  <span
                    className={`w-8 shrink-0 font-mono text-sm font-bold tabular-nums ${
                      isCurrent ? "text-amber" : "text-faint"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`min-w-0 flex-1 truncate font-semibold ${
                      isPlayed ? "text-faint line-through decoration-2" : isCurrent ? "text-ink" : "text-dim"
                    }`}
                  >
                    {s.title || "Untitled song"}
                    {s.artist ? <span className="ml-2 text-sm font-normal text-faint">{s.artist}</span> : null}
                    {isCurrent && s.notes ? (
                      <span className="mt-1 line-clamp-2 block text-sm font-normal whitespace-normal text-dim">
                        {s.notes}
                      </span>
                    ) : null}
                  </span>
                  {isNext ? (
                    <span className="shrink-0 rounded-[4px] border-2 border-amber px-1.5 py-0.5 font-mono text-[11px] font-extrabold tracking-[0.18em] text-amber uppercase">
                      Next
                    </span>
                  ) : null}
                  <span className={`shrink-0 font-mono text-sm font-bold tabular-nums ${isCurrent ? "text-amber" : "text-dim"}`}>
                    {isCurrent ? effBpm : s.bpm}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {confirmExit ? (
        <div
          className="fixed inset-0 z-40 grid place-items-end bg-black/70 p-4 sm:place-items-center"
          role="alertdialog"
          aria-label="Stop the click and leave performance?"
        >
          <div className="anim-rise w-full max-w-sm rounded-3xl border border-rule bg-panel p-5">
            <h2 className="font-cond text-2xl font-bold tracking-wide uppercase">Stop the click?</h2>
            <p className="mt-2 text-sm text-dim">
              You’re mid-song. Leaving stops the metronome for the whole band.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="min-h-12 rounded-xl border border-rule bg-panel2 font-semibold text-ink"
              >
                Keep playing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmExit(false);
                  stopPlayback();
                  onExit();
                }}
                className="min-h-12 rounded-xl bg-red font-semibold text-white"
              >
                Stop + exit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function subdivisionLabel(sub: number): string {
  switch (sub) {
    case 2:
      return "8ths";
    case 3:
      return "Triplets";
    case 4:
      return "16ths";
    default:
      return "Quarter";
  }
}

/** Stable callback ref helper (avoids re-subscribing engine handlers). */
function useCallbackRef<T extends (...args: never[]) => unknown>(fn: T): T {
  const ref = useRef(fn);
  ref.current = fn;
  return useMemo(() => ((...args: never[]) => ref.current(...args)) as T, []);
}
