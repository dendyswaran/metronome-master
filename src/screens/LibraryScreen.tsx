import { useEffect, useMemo, useRef, useState } from "react";
import type { Song } from "../lib/types";
import { formatDuration, songDurationSec } from "../lib/types";
import { useStore, parseLibraryFile } from "../lib/store";
import { Icon, IconButton, Stamp } from "../components/ui";

interface Props {
  onOpenSong: (id: string) => void;
  onPerform: () => void;
  onSettings: () => void;
  onAddSong: () => void;
}

export function LibraryScreen({ onOpenSong, onPerform, onSettings, onAddSong }: Props) {
  const {
    data,
    songsById,
    activeSetlist,
    createSetlist,
    renameSetlist,
    deleteSetlist,
    setActiveSetlist,
    removeFromSetlistAt,
    insertInSetlistAt,
    moveInSetlist,
    addToSetlist,
    importData,
  } = useStore();

  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [removedUndo, setRemovedUndo] = useState<{ songId: string; title: string; setlistId: string; index: number } | null>(null);
  const [pickedSongId, setPickedSongId] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  const orderedSongs: Song[] = useMemo(() => {
    if (!activeSetlist) return [];
    return activeSetlist.songIds
      .map((id) => songsById.get(id))
      .filter((s): s is Song => Boolean(s));
  }, [activeSetlist, songsById]);

  const totalSec = useMemo(
    () => orderedSongs.reduce((acc, s) => acc + (songDurationSec(s) ?? 0), 0),
    [orderedSongs],
  );
  const hasDurations = orderedSongs.some((s) => songDurationSec(s) != null);

  const startRename = () => {
    if (!activeSetlist) return;
    setRenameDraft(activeSetlist.name);
    setRenaming(true);
  };

  const commitRename = () => {
    if (activeSetlist && renameDraft.trim()) renameSetlist(activeSetlist.id, renameDraft.trim());
    setRenaming(false);
  };

  const doAdd = () => {
    if (!activeSetlist || !pickedSongId) return;
    addToSetlist(activeSetlist.id, pickedSongId);
    setPickedSongId("");
  };

  const notInSetlist = data.songs.filter((s) => !activeSetlist?.songIds.includes(s.id));

  // Auto-dismiss the remove-undo toast so it never lingers over the actions.
  useEffect(() => {
    if (!removedUndo) return;
    const t = window.setTimeout(() => setRemovedUndo(null), 6000);
    return () => window.clearTimeout(t);
  }, [removedUndo]);

  return (
    <div className="anim-rise mx-auto flex min-h-dvh w-full max-w-3xl flex-col sm:min-h-0 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
      {/* Masthead */}
      <header className="border-b-2 border-ink pb-3 sm:pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-cond text-3xl leading-none font-bold tracking-wide uppercase sm:text-5xl">
              Metronome<span className="text-amber">Master</span>
            </h1>
            <p className="mt-1 font-mono text-[11px] font-bold tracking-[0.18em] whitespace-nowrap text-faint uppercase sm:tracking-[0.22em]">
              Live setlist click · loud in ears
            </p>
          </div>
          <IconButton icon="gear" label="Settings" size={24} onClick={onSettings} className="mt-1 border-rule bg-panel" />
        </div>
      </header>

      {/* Setlist selector */}
      <section aria-label="Setlists" className="mt-3 sm:mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2" role="tablist" aria-label="Choose setlist">
            {data.setlists.map((sl) => {
              const active = sl.id === activeSetlist?.id;
              return (
                <button
                  key={sl.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSetlist(sl.id)}
                  className={`min-h-11 max-w-full truncate rounded-full border px-4 font-mono text-xs font-bold tracking-[0.08em] uppercase transition-colors ${
                    active ? "border-amber bg-amber text-[#171203]" : "border-rule bg-panel text-dim hover:text-ink"
                  }`}
                >
                  {sl.name}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => createSetlist()}
            className="flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-rule2 px-4 font-mono text-xs font-bold tracking-[0.08em] text-dim uppercase transition-colors hover:border-amber hover:text-amber"
          >
            <Icon name="plus" size={16} /> New set
          </button>
        </div>

        {activeSetlist ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {renaming ? (
              <form
                className="flex flex-1 items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  commitRename();
                }}
              >
                <input
                  autoFocus
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  onBlur={commitRename}
                  aria-label="Setlist name"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-amber bg-panel px-3 font-semibold text-ink focus:outline-none"
                />
                <button type="submit" className="min-h-11 rounded-xl bg-amber px-4 font-semibold text-[#171203]">
                  Save
                </button>
              </form>
            ) : (
              <>
                <h2 className="min-w-0 flex-1 font-cond text-[20px] leading-tight font-bold tracking-wide break-words uppercase sm:text-3xl">
                  {activeSetlist.name}
                </h2>
                <IconButton icon="edit" label="Rename setlist" onClick={startRename} />
                <IconButton icon="trash" label="Delete setlist" danger onClick={() => setConfirmDeleteSet(true)} />
              </>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-dim">No setlist yet. Create one, then add songs below.</p>
        )}

        <p className="mt-1 font-mono text-[11px] font-bold tracking-[0.16em] text-faint uppercase">
          {orderedSongs.length} {orderedSongs.length === 1 ? "song" : "songs"}
          {hasDurations ? <> · ≈ {formatDuration(totalSec)} with lengths set</> : null}
        </p>
      </section>

      {/* Run sheet */}
      <section aria-label="Songs in this setlist" className="mt-3 flex-1 sm:mt-4 sm:flex-none">
        {orderedSongs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rule2 bg-panel px-5 py-10 text-center">
            <Icon name="notes" size={36} className="mx-auto text-faint" />
            <p className="mt-3 font-cond text-2xl font-bold tracking-wide uppercase">No songs yet</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-dim">
              Add a song, set its tempo and click. It lands at the end of this setlist, ready for tonight.
            </p>
            <button
              type="button"
              onClick={onAddSong}
              className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-amber px-5 font-cond text-lg font-bold tracking-wide text-[#171203] uppercase"
            >
              <Icon name="plus" size={20} /> Add song
            </button>
          </div>
        ) : (
          <ol className="overflow-hidden rounded-2xl border border-rule bg-panel">
            {orderedSongs.map((song, i) => (
              <li
                key={song.id}
                className={`border-b border-rule transition-opacity last:border-b-0 ${
                  dragIndex === i ? "opacity-40" : ""
                }`}
                draggable
                onDragStart={(e) => {
                  setDragIndex(i);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", song.id);
                }}
                onDragEnd={() => setDragIndex(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!activeSetlist || dragIndex == null) return;
                  moveInSetlist(activeSetlist.id, dragIndex, i);
                  setDragIndex(null);
                }}
              >
                <div className="flex min-h-16 flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1.5 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-2">
                  <span className="hidden w-7 shrink-0 cursor-grab place-items-center text-faint active:cursor-grabbing sm:grid" aria-hidden="true" title="Drag to reorder">
                    <Icon name="grip" size={18} />
                  </span>
                  <span className="w-6 shrink-0 font-mono text-sm font-bold text-faint tabular-nums sm:w-8">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenSong(song.id)}
                    className="min-w-[110px] flex-1 text-left"
                    aria-label={`Edit ${song.title || "untitled song"}`}
                  >
                    <span className="block truncate text-base leading-tight font-semibold text-ink sm:text-lg">
                      {song.title || "Untitled song"}
                      {i === 0 ? (
                        <span className="ml-2 align-middle">
                          <Stamp>Opener</Stamp>
                        </span>
                      ) : null}
                    </span>
                    <span className="block truncate text-sm text-dim">
                      {song.artist || "—"} · {song.beatsPerBar}/4
                      {song.countInBars ? ` · ${song.countInBars}-bar count-in` : " · no count-in"}
                    </span>
                  </button>

                  <span className="shrink-0 text-right">
                    <span className="block font-mono text-xl leading-none font-extrabold text-ink tabular-nums sm:text-2xl">{song.bpm}</span>
                    <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-faint uppercase">BPM</span>
                  </span>

                  <div className="mt-0.5 flex w-full shrink-0 items-center justify-end gap-1 border-t border-rule pt-0.5 sm:mt-0 sm:w-auto sm:justify-start sm:border-t-0 sm:pt-0">
                    <IconButton
                      icon="chevron-up"
                      label={`Move ${song.title || "song"} up`}
                      onClick={() => activeSetlist && i > 0 && moveInSetlist(activeSetlist.id, i, i - 1)}
                      className={i === 0 ? "opacity-30" : ""}
                    />
                    <IconButton
                      icon="chevron-down"
                      label={`Move ${song.title || "song"} down`}
                      onClick={() =>
                        activeSetlist && i < orderedSongs.length - 1 && moveInSetlist(activeSetlist.id, i, i + 1)
                      }
                      className={i === orderedSongs.length - 1 ? "opacity-30" : ""}
                    />
                    <IconButton
                      icon="x"
                      label={`Remove ${song.title || "song"} from setlist`}
                      onClick={() => {
                        if (!activeSetlist) return;
                        setRemovedUndo({ songId: song.id, title: song.title || "Untitled song", setlistId: activeSetlist.id, index: i });
                        removeFromSetlistAt(activeSetlist.id, i);
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        {/* Add existing song */}
        {activeSetlist && notInSetlist.length > 0 ? (
          <div className="mt-3 flex items-center gap-2">
            <label className="sr-only" htmlFor="add-existing">Add an existing song to this setlist</label>
            <select
              id="add-existing"
              value={pickedSongId}
              onChange={(e) => setPickedSongId(e.target.value)}
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-rule bg-panel px-3 text-base text-ink focus:border-amber focus:outline-none"
            >
              <option value="">Add existing song…</option>
              {notInSetlist.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title || "Untitled song"} — {s.bpm} BPM
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!pickedSongId}
              onClick={doAdd}
              className="min-h-12 shrink-0 rounded-xl border border-rule bg-panel px-4 font-semibold text-ink disabled:opacity-40"
            >
              Add
            </button>
          </div>
        ) : null}
      </section>

      {/* Actions */}
      <div className="mt-4 space-y-3 sm:mt-5">
        <button
          type="button"
          disabled={orderedSongs.length === 0}
          onClick={onPerform}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-amber sm:min-h-16 font-cond text-2xl font-bold tracking-wide text-[#171203] uppercase shadow-[0_6px_18px_rgb(255_176_0/0.16)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none"
        >
          <Icon name="play" size={28} /> Start tonight’s set
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onAddSong}
            className="flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-rule bg-panel font-cond text-lg font-bold tracking-wide text-ink uppercase transition-colors hover:border-amber/60"
            style={{ height: 52 }}
          >
            <Icon name="plus" size={20} /> New song
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-rule bg-panel font-cond text-lg font-bold tracking-wide text-ink uppercase transition-colors hover:border-amber/60"
            style={{ height: 52 }}
          >
            <Icon name="upload" size={20} /> Import backup
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Import backup file" onChange={handleImport} />
        </div>
        <p className="text-center font-mono text-[11px] font-bold tracking-[0.14em] text-faint uppercase">
          Songs save on this device · export a backup in Settings
        </p>
      </div>

      {removedUndo ? (
        <div
          className="fixed inset-x-4 bottom-[calc(max(1.5rem,env(safe-area-inset-bottom))+0.5rem)] z-40 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-rule2 bg-panel px-4 py-3 shadow-2xl"
          role="status"
        >
          <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
            Removed “{removedUndo.title}” from this set
          </p>
          <button
            type="button"
            onClick={() => {
              insertInSetlistAt(removedUndo.setlistId, removedUndo.songId, removedUndo.index);
              setRemovedUndo(null);
            }}
            className="min-h-11 shrink-0 rounded-xl bg-amber px-4 font-semibold text-[#171203]"
          >
            Undo
          </button>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setRemovedUndo(null)}
            className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-xl text-dim hover:bg-panel2 hover:text-ink"
          >
            <Icon name="x" size={20} />
          </button>
        </div>
      ) : null}

      {confirmDeleteSet && activeSetlist ? (
        <div className="fixed inset-0 z-40 grid place-items-end bg-black/70 p-4 sm:place-items-center" role="alertdialog" aria-label="Delete setlist">
          <div className="anim-rise w-full max-w-sm rounded-3xl border border-rule bg-panel p-5">
            <h2 className="font-cond text-2xl font-bold tracking-wide uppercase">Delete “{activeSetlist.name}”?</h2>
            <p className="mt-2 text-sm text-dim">The setlist order is removed. The songs themselves stay in your library.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmDeleteSet(false)} className="min-h-12 rounded-xl border border-rule bg-panel2 font-semibold text-ink">
                Keep set
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSetlist(activeSetlist.id);
                  setConfirmDeleteSet(false);
                }}
                className="min-h-12 rounded-xl bg-red font-semibold text-white"
              >
                Delete set
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseLibraryFile(text);
      if (!window.confirm("Replace your current songs and setlists with this backup?")) return;
      importData(imported);
    } catch {
      window.alert("That file could not be read as a MetronomeMaster backup.");
    }
  }
}
