import { useMemo, useState } from "react";
import type { Song, Subdivision } from "../lib/types";
import { CLICK_SOUND_LABELS, SUBDIVISION_LABELS, clampBpm } from "../lib/types";
import { useStore } from "../lib/store";
import { engine } from "../lib/engine";
import { Icon, Field, SegControl, Toggle, rangeFillStyle, IconButton } from "../components/ui";

interface Props {
  songId: string;
  onBack: () => void;
  onDeleted: () => void;
  onPreviewDone?: () => void;
}

export function SongEditor({ songId, onBack, onDeleted }: Props) {
  const { data, songsById, updateSong, deleteSong, duplicateSong } = useStore();
  const song = songsById.get(songId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [tapFlash, setTapFlash] = useState(0);


  const preview = () => {
    if (!song) return;
    engine.ensureContext();
    engine.applySettings(data.settings);
    engine.preview({
      bpm: song.bpm,
      beatsPerBar: song.beatsPerBar,
      subdivision: song.subdivision,
      clickSound: song.clickSound,
      accentOn: song.accentOn,
      countInBars: song.countInBars,
      totalBars: song.totalBars,
      volume: song.volume,
    });
  };

  const tappedBpm = useMemo(() => {
    if (tapTimes.length < 2) return null;
    const intervals: number[] = [];
    for (let i = 1; i < tapTimes.length; i += 1) intervals.push(tapTimes[i] - tapTimes[i - 1]);
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    if (avg <= 0) return null;
    return clampBpm(60000 / avg);
  }, [tapTimes]);

  if (!song) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-dim">This song no longer exists.</p>
        <button type="button" onClick={onBack} className="mt-4 min-h-12 rounded-xl border border-rule bg-panel px-5 font-semibold text-ink">
          Back to library
        </button>
      </div>
    );
  }

  const handleTap = () => {
    const now = performance.now();
    setTapTimes((prev) => {
      const kept = prev.length && now - prev[prev.length - 1] > 2000 ? [now] : [...prev.slice(-5), now];
      return kept;
    });
    setTapFlash((k) => k + 1);
    engine.ensureContext();
    engine.preview({
      bpm: song.bpm,
      beatsPerBar: song.beatsPerBar,
      subdivision: song.subdivision,
      clickSound: song.clickSound,
      accentOn: song.accentOn,
      countInBars: 0,
      totalBars: null,
      volume: song.volume,
    });
  };

  const applyTap = () => {
    if (tappedBpm != null) updateSong(song.id, { bpm: tappedBpm });
    setTapTimes([]);
  };

  const set = (patch: Partial<Song>) => updateSong(song.id, patch);

  return (
    <div className="anim-rise mx-auto w-full max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
      <header className="flex items-center justify-between gap-2 border-b border-rule pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-mono text-xs font-bold tracking-[0.14em] text-dim uppercase transition-colors hover:bg-panel2 hover:text-ink"
        >
          <Icon name="chevron-left" size={18} /> Library
        </button>
        <div className="flex items-center gap-1">
          <IconButton
            icon="copy"
            label="Duplicate song"
            onClick={() => {
              const copy = duplicateSong(song.id);
              if (copy) onBack();
            }}
          />
          <IconButton
            icon="trash"
            label="Delete song"
            danger
            onClick={() => setConfirmDelete(true)}
          />
        </div>
      </header>

      <div className="mt-5 space-y-6">
        <Field label="Title">
          <input
            type="text"
            value={song.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Song title"
            className="min-h-13 w-full rounded-xl border border-rule bg-panel px-4 text-lg font-semibold text-ink placeholder:text-faint focus:border-amber focus:outline-none"
            style={{ height: 52 }}
          />
        </Field>

        <Field label="Artist">
          <input
            type="text"
            value={song.artist}
            onChange={(e) => set({ artist: e.target.value })}
            placeholder="Artist (optional)"
            className="min-h-13 w-full rounded-xl border border-rule bg-panel px-4 text-base text-ink placeholder:text-faint focus:border-amber focus:outline-none"
            style={{ height: 52 }}
          />
        </Field>

        {/* Tempo */}
        <Field label="Tempo" hint={`${song.bpm} BPM`}>
          <div className="rounded-2xl border border-rule bg-panel p-4">
            <div className="flex items-end justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min={20}
                  max={300}
                  step={1}
                  value={song.bpm}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isNaN(n)) set({ bpm: n });
                  }}
                  onBlur={(e) => {
                    const n = Number(e.target.value);
                    set({ bpm: Number.isNaN(n) || e.target.value === "" ? song.bpm : n });
                  }}
                  aria-label="Tempo in BPM (type a number)"
                  className="w-36 bg-transparent font-mono text-6xl leading-none font-extrabold text-ink tabular-nums focus:outline-none"
                />
                <span className="font-mono text-xs font-bold tracking-[0.2em] text-amber uppercase">BPM</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Tempo down"
                  onClick={() => set({ bpm: song.bpm - 1 })}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-rule bg-panel2 text-ink transition-colors hover:border-amber/60 active:bg-amber active:text-[#171203]"
                >
                  <Icon name="minus" size={22} />
                </button>
                <button
                  type="button"
                  aria-label="Tempo up"
                  onClick={() => set({ bpm: song.bpm + 1 })}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-rule bg-panel2 text-ink transition-colors hover:border-amber/60 active:bg-amber active:text-[#171203]"
                >
                  <Icon name="plus" size={22} />
                </button>
              </div>
            </div>
            <input
              type="range"
              className="range-stage mt-3"
              min={20}
              max={300}
              step={1}
              value={song.bpm}
              style={rangeFillStyle(song.bpm, 20, 300)}
              onChange={(e) => set({ bpm: Number(e.target.value) })}
              aria-label="Tempo in BPM"
            />
            <div className="mt-4 flex items-center gap-3 border-t border-rule pt-4">
              <button
                type="button"
                onClick={handleTap}
                className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border border-amber/60 bg-amber/10 font-cond text-xl font-bold tracking-wide text-amber uppercase transition-colors active:bg-amber active:text-[#171203]"
                aria-live="polite"
              >
                <span key={tapFlash} className={tapFlash ? "anim-beat-pop" : ""}>
                  <Icon name="tap" size={24} />
                </span>
                Tap tempo
              </button>
              <div className="min-w-28 text-right">
                {tappedBpm != null ? (
                  <>
                    <div className="font-mono text-2xl font-extrabold text-ink tabular-nums">{tappedBpm}</div>
                    <button type="button" onClick={applyTap} className="mt-1.5 min-h-11 rounded-lg bg-amber px-4 font-mono text-xs font-bold tracking-[0.12em] text-[#171203] uppercase active:scale-95">
                      Apply {tappedBpm}
                    </button>
                  </>
                ) : (
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-faint uppercase">
                    {tapTimes.length ? `${tapTimes.length} taps…` : "Tap 2+ times"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Field>

        <Field label="Time signature" hint="Beats per bar">
          <SegControl
            ariaLabel="Beats per bar"
            size="lg"
            value={song.beatsPerBar}
            onChange={(v) => set({ beatsPerBar: v })}
            options={[2, 3, 4, 5, 6, 7, 12].map((n) => ({ value: n, label: `${n}/4` }))}
          />
        </Field>

        <Field label="Subdivision" hint="Clicks inside each beat">
          <SegControl
            ariaLabel="Subdivision"
            size="lg"
            value={song.subdivision}
            onChange={(v) => set({ subdivision: v as Subdivision })}
            options={([1, 2, 3, 4] as Subdivision[]).map((n) => ({ value: n, label: SUBDIVISION_LABELS[n] }))}
          />
        </Field>

        <Field label="Click sound" hint="Tap ▶ to hear it">
          <div className="space-y-2">
            {(Object.keys(CLICK_SOUND_LABELS) as (keyof typeof CLICK_SOUND_LABELS)[]).map((key) => {
              const active = song.clickSound === key;
              return (
                <div
                  key={key}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${
                    active ? "border-amber bg-amber/10" : "border-rule bg-panel"
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => set({ clickSound: key })}
                    className={`min-h-11 flex-1 text-left font-semibold ${active ? "text-ink" : "text-dim"}`}
                  >
                    {CLICK_SOUND_LABELS[key]}
                    {active ? <span className="ml-2 font-mono text-[11px] font-bold tracking-[0.18em] text-amber uppercase">Selected</span> : null}
                  </button>
                  <button
                    type="button"
                    aria-label={`Preview ${CLICK_SOUND_LABELS[key]}`}
                    onClick={() => {
                      engine.ensureContext();
                      engine.preview({ ...songToEngine(song), clickSound: key });
                    }}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-amber text-[#171203] transition-transform active:scale-90"
                  >
                    <Icon name="play" size={20} />
                  </button>
                </div>
              );
            })}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Count-in bars">
            <SegControl
              ariaLabel="Count-in bars"
              value={song.countInBars}
              onChange={(v) => set({ countInBars: v })}
              options={[
                { value: 0, label: "None" },
                { value: 1, label: "1" },
                { value: 2, label: "2" },
                { value: 4, label: "4" },
              ]}
            />
          </Field>
          <Field label="Accent downbeat">
            <div className="flex min-h-11 items-center justify-between rounded-xl border border-rule bg-panel px-3">
              <span className="text-sm text-dim">{song.accentOn ? "On" : "Off"}</span>
              <Toggle label="Accent downbeat" checked={song.accentOn} onChange={(v) => set({ accentOn: v })} />
            </div>
          </Field>
        </div>

        <Field label="Song volume" hint={`${Math.round(song.volume * 100)}%`}>
          <div className="rounded-2xl border border-rule bg-panel px-4 py-2">
            <input
              type="range"
              className="range-stage"
              min={0}
              max={1}
              step={0.01}
              value={song.volume}
              style={rangeFillStyle(song.volume, 0, 1)}
              onChange={(e) => set({ volume: Number(e.target.value) })}
              aria-label="Song volume"
            />
          </div>
        </Field>

        <Field label="Song length (bars)" hint="Optional — enables auto-advance">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={999}
            value={song.totalBars ?? ""}
            placeholder="Leave empty to play until stopped"
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") set({ totalBars: null });
              else {
                const n = Math.round(Number(v));
                if (!Number.isNaN(n)) set({ totalBars: Math.min(999, Math.max(1, n)) });
              }
            }}
            className="min-h-13 w-full rounded-xl border border-rule bg-panel px-4 font-mono text-base text-ink tabular-nums placeholder:text-faint focus:border-amber focus:outline-none"
            style={{ height: 52 }}
          />
        </Field>

        <Field label="Notes">
          <textarea
            value={song.notes}
            onChange={(e) => set({ notes: e.target.value })}
            placeholder="Key changes, cues, gear notes…"
            rows={3}
            className="w-full resize-y rounded-xl border border-rule bg-panel px-4 py-3 text-base text-ink placeholder:text-faint focus:border-amber focus:outline-none"
          />
        </Field>

        <button
          type="button"
          onClick={preview}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-amber font-cond text-xl font-bold tracking-wide text-[#171203] uppercase transition-transform active:scale-[0.98]"
        >
          <Icon name="play" size={22} /> Preview click
        </button>
      </div>

      {confirmDelete ? (
        <div className="fixed inset-0 z-40 grid place-items-end bg-black/70 p-4 sm:place-items-center" role="alertdialog" aria-label="Delete song">
          <div className="anim-rise w-full max-w-sm rounded-3xl border border-rule bg-panel p-5">
            <h2 className="font-cond text-2xl font-bold tracking-wide uppercase">Delete “{song.title}”?</h2>
            <p className="mt-2 text-sm text-dim">It will be removed from this library and every setlist. This cannot be undone.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-12 rounded-xl border border-rule bg-panel2 font-semibold text-ink"
              >
                Keep song
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSong(song.id);
                  onDeleted();
                }}
                className="min-h-12 rounded-xl bg-red font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function songToEngine(song: Song) {
  return {
    bpm: song.bpm,
    beatsPerBar: song.beatsPerBar,
    subdivision: song.subdivision,
    clickSound: song.clickSound,
    accentOn: song.accentOn,
    countInBars: song.countInBars,
    totalBars: song.totalBars,
    volume: song.volume,
  };
}

