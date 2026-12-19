import { useRef, useState } from "react";
import { useStore, serializeLibrary, parseLibraryFile } from "../lib/store";
import { engine } from "../lib/engine";
import { Icon, Field, Toggle, rangeFillStyle } from "../components/ui";

interface Props {
  onBack: () => void;
}

export function SettingsScreen({ onBack }: Props) {
  const { data, updateSettings, importData, resetAll } = useStore();
  const s = data.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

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

  const exportBackup = () => {
    const blob = new Blob([serializeLibrary({ ...data })], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `metronome-master-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Backup downloaded.");
  };

  const onImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseLibraryFile(text);
      if (!window.confirm("Replace all songs and setlists with this backup?")) return;
      importData(imported);
      showToast("Backup restored.");
    } catch {
      showToast("Could not read that backup file.");
    }
  };

  return (
    <div className="anim-rise mx-auto w-full max-w-2xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
      <header className="flex items-center justify-between border-b border-rule pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-mono text-xs font-bold tracking-[0.14em] text-dim uppercase transition-colors hover:bg-panel2 hover:text-ink"
        >
          <Icon name="chevron-left" size={18} /> Library
        </button>
        <h1 className="font-cond text-2xl font-bold tracking-wide uppercase">Settings</h1>
        <span className="w-20" aria-hidden="true" />
      </header>

      <div className="mt-6 space-y-8">
        {/* Loudness */}
        <section aria-label="Loudness">
          <h2 className="flex items-center gap-2 font-cond text-2xl font-bold tracking-wide uppercase">
            <Icon name="zap" size={22} className="text-amber" filled /> Loudness
          </h2>
          <p className="mt-1 text-sm text-dim">
            Master boost drives a limiter so the click hits the ceiling cleanly. The hardest limit is your
            phone’s headphone amp — use wired in-ears, or run a line/headphone-out into the mixer for true stage volume.
          </p>

          <div className="mt-4 rounded-2xl border border-rule bg-panel p-4">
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
            <p className="mt-2 text-xs text-faint">
              Tip: test at gig volume before the show. Bluetooth adds delay — wired is tightest for live click.
            </p>
          </div>
        </section>

        {/* Stage display */}
        <section aria-label="Stage display">
          <h2 className="flex items-center gap-2 font-cond text-2xl font-bold tracking-wide uppercase">
            <Icon name="sun" size={22} className="text-amber" /> Stage display
          </h2>
          <div className="mt-4 divide-y divide-rule rounded-2xl border border-rule bg-panel">
            <div className="flex items-center justify-between gap-3 px-4 py-4">
              <div>
                <div className="font-semibold text-ink">Keep screen on</div>
                <div className="text-sm text-dim">Wake Lock while the click plays.</div>
              </div>
              <Toggle label="Keep screen on" checked={s.wakeLock} onChange={(v) => updateSettings({ wakeLock: v })} />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-4">
              <div>
                <div className="font-semibold text-ink">Flash on downbeat</div>
                <div className="text-sm text-dim">Amber frame pulse on beat 1.</div>
              </div>
              <Toggle label="Flash on downbeat" checked={s.flashOnBeat} onChange={(v) => updateSettings({ flashOnBeat: v })} />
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
                  Delay the flashing dots to line up with sound on Bluetooth speakers. Leave at 0 for wired in-ears.
                </p>
              </Field>
            </div>
          </div>
        </section>

        {/* Backup */}
        <section aria-label="Backup">
          <h2 className="flex items-center gap-2 font-cond text-2xl font-bold tracking-wide uppercase">
            <Icon name="download" size={22} className="text-amber" /> Backup
          </h2>
          <p className="mt-1 text-sm text-dim">
            Songs live only on this device (no account, no cloud). Export a JSON backup before clearing browser
            data or switching phones.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={exportBackup}
              className="flex min-h-13 items-center justify-center gap-2 rounded-xl bg-amber font-cond text-lg font-bold tracking-wide text-[#171203] uppercase active:scale-[0.98]"
              style={{ height: 52 }}
            >
              <Icon name="download" size={20} /> Export
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex min-h-13 items-center justify-center gap-2 rounded-xl border border-rule bg-panel font-cond text-lg font-bold tracking-wide text-ink uppercase hover:border-amber/60"
              style={{ height: 52 }}
            >
              <Icon name="upload" size={20} /> Import
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Import backup file" onChange={onImportFile} />
          </div>
        </section>

        {/* Danger zone */}
        <section aria-label="Reset">
          <h2 className="font-cond text-2xl font-bold tracking-wide text-red uppercase">Reset</h2>
          <p className="mt-1 text-sm text-dim">Restore the sample setlist and factory settings. Export a backup first if you have real songs.</p>
          {confirmReset ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-12 rounded-xl border border-rule bg-panel font-semibold text-ink">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                  showToast("Reset to sample setlist.");
                }}
                className="min-h-12 rounded-xl bg-red font-semibold text-white"
              >
                Reset everything
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mt-3 flex min-h-12 items-center gap-2 rounded-xl border border-red/50 px-5 font-semibold text-red transition-colors hover:bg-red/10"
            >
              <Icon name="refresh" size={18} /> Reset to samples
            </button>
          )}
        </section>

        <div className="rounded-2xl border border-rule bg-panel px-4 py-4">
          <h3 className="font-mono text-[11px] font-bold tracking-[0.18em] text-faint uppercase">Controls on stage</h3>
          <ul className="mt-2 space-y-1 text-sm text-dim">
            <li><span className="font-mono font-bold text-ink">Space</span> — play / stop</li>
            <li><span className="font-mono font-bold text-ink">→ / PageDown</span> — next song</li>
            <li><span className="font-mono font-bold text-ink">← / PageUp</span> — previous song</li>
            <li>Bluetooth page-turner pedals usually send these keys.</li>
          </ul>
        </div>
      </div>

      {toast ? (
        <div className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl border border-amber bg-panel px-4 py-3 text-center font-semibold text-ink shadow-2xl" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
