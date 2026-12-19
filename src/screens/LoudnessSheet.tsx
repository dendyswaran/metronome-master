import { useEffect, useRef } from "react";
import { useStore } from "../lib/store";
import { engine } from "../lib/engine";
import { Icon, Field, Toggle, rangeFillStyle } from "../components/ui";

/**
 * Loudness-only sheet opened from the stage. Deliberately NOT the full
 * Settings page: no Backup, no Reset — nothing destructive mid-song, and it
 * never covers the whole stage (Perform stays mounted underneath).
 */
export function LoudnessSheet({ onClose }: { onClose: () => void }) {
  const { data, updateSettings } = useStore();
  const s = data.settings;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const playTest = () => {
    engine.ensureContext();
    engine.applySettings(s);
    engine.preview({
      bpm: 120,
      beatsPerBar: 4,
      subdivision: 1,
      clickSound: "click",
      accentOn: true,
      countInBars: 0,
      totalBars: null,
      volume: 1,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Loudness — playback continues"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-rise max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-rule bg-panel p-5">
        <div className="flex items-center justify-between gap-3 border-b border-rule pb-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-mono text-xs font-bold tracking-[0.14em] text-dim uppercase transition-colors hover:bg-panel2 hover:text-ink"
            aria-label="Back to stage (playback continues)"
          >
            <Icon name="chevron-left" size={18} /> Stage
          </button>
          <h2 className="flex items-center gap-2 font-cond text-2xl font-bold tracking-wide uppercase">
            <Icon name="zap" size={20} className="text-amber" filled /> Loudness
          </h2>
          <span className="w-16" aria-hidden="true" />
        </div>

        <p className="mt-3 text-sm text-dim">
          Adjust without stopping the click. Hits the ceiling cleanly on wired in-ears; a mixer line-out
          is louder still.
        </p>

        <div className="mt-4 rounded-2xl border border-rule bg-stage p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-faint uppercase">Master boost</span>
            <span className="font-mono text-lg font-extrabold text-ink tabular-nums">
              {(s.masterBoost * 100).toFixed(0)}%
              {s.masterBoost >= 1.9 ? <span className="ml-2 text-xs font-bold tracking-[0.14em] text-amber uppercase">Stage loud</span> : null}
            </span>
          </div>
          <input
            type="range"
            className="range-stage"
            min={0}
            max={2}
            step={0.05}
            value={s.masterBoost}
            style={rangeFillStyle(s.masterBoost, 0, 2)}
            onChange={(e) => updateSettings({ masterBoost: Number(e.target.value) })}
            aria-label="Master boost"
          />
          <div className="flex justify-between font-mono text-[11px] font-bold text-faint tabular-nums">
            <span>0%</span>
            <span>100% unity</span>
            <span>200% max</span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-rule pt-4">
            <div>
              <div className="font-semibold text-ink">Limiter</div>
              <div className="text-sm text-dim">Keeps boosted click loud without harsh clipping.</div>
            </div>
            <Toggle label="Limiter" checked={s.limiterOn} onChange={(v) => updateSettings({ limiterOn: v })} />
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ masterBoost: 2 })}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber font-cond text-lg font-bold tracking-wide text-[#171203] uppercase active:scale-[0.98]"
          >
            <Icon name="zap" size={20} filled /> Stage Loud mode
          </button>
          <button
            type="button"
            onClick={playTest}
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-rule bg-panel2 font-cond text-lg font-bold tracking-wide text-ink uppercase hover:border-amber/60"
          >
            <Icon name="play" size={20} /> Test loud click
          </button>
        </div>

        <div className="mt-4 divide-y divide-rule rounded-2xl border border-rule bg-stage">
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <div>
              <div className="font-semibold text-ink">Keep screen on</div>
              <div className="text-sm text-dim">Wake Lock while the click plays.</div>
            </div>
            <Toggle label="Keep screen on" checked={s.wakeLock} onChange={(v) => updateSettings({ wakeLock: v })} />
          </div>
          <div className="px-4 py-4">
            <Field label="Visual latency" hint={`${s.latencyMs} ms`}>
              <input
                type="range"
                min={0}
                max={300}
                step={10}
                value={s.latencyMs}
                style={rangeFillStyle(s.latencyMs, 0, 300)}
                onChange={(e) => updateSettings({ latencyMs: Number(e.target.value) })}
                aria-label="Visual latency in milliseconds"
              />
              <p className="text-xs text-faint">
                Delays the flashing dots to line up with sound on Bluetooth speakers. Leave at 0 for wired in-ears.
              </p>
            </Field>
          </div>
        </div>

        <p className="mt-3 text-center font-mono text-[11px] font-bold tracking-[0.14em] text-faint uppercase">
          Playback continues · full settings in Library
        </p>
      </div>
    </div>
  );
}
