import { useCallback, useEffect, useMemo, useState } from "react";
import { StoreProvider, useStore } from "./lib/store";
import { LibraryScreen } from "./screens/LibraryScreen";
import { SongEditor } from "./screens/SongEditor";
import { PerformScreen } from "./screens/PerformScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { engine } from "./lib/engine";

type View =
  | { name: "library" }
  | { name: "editor"; songId: string }
  | { name: "perform" }
  | { name: "settings" };

function AppShell() {
  const { data, songsById, activeSetlist, createSong } = useStore();
  const [view, setView] = useState<View>({ name: "library" });
  const [perfIndex, setPerfIndex] = useState(0);
  // Settings opened FROM performance: overlays Perform without unmounting it,
  // so the click keeps playing while loudness is adjusted on stage.
  const [settingsFromStage, setSettingsFromStage] = useState(false);

  const queue = useMemo(() => {
    if (!activeSetlist) return [];
    return activeSetlist.songIds
      .map((id) => songsById.get(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, [activeSetlist, songsById]);

  // Keep the engine's gain staging in sync everywhere (incl. previews).
  useEffect(() => {
    engine.applySettings(data.settings);
  }, [data.settings]);

  const goPerform = useCallback(
    (startIndex = 0) => {
      if (queue.length === 0) return;
      setPerfIndex(Math.min(Math.max(0, startIndex), queue.length - 1));
      setView({ name: "perform" });
    },
    [queue.length],
  );

  const addSong = useCallback(() => {
    const song = createSong();
    setView({ name: "editor", songId: song.id });
  }, [createSong]);

  if (view.name === "editor") {
    return (
      <>
        <main>
        <SongEditor
          songId={view.songId}
          onBack={() => setView({ name: "library" })}
          onDeleted={() => setView({ name: "library" })}
        />
        </main>
        <UpdatePrompt />
      </>
    );
  }

  if (view.name === "settings") {
    return (
      <>
        <main>
        <SettingsScreen onBack={() => setView({ name: "library" })} />
        </main>
        <UpdatePrompt />
      </>
    );
  }

  if (view.name === "perform" && queue.length > 0) {
    const safeIndex = Math.min(perfIndex, queue.length - 1);
    const song = queue[safeIndex];
    return (
      <>
        <main>
        <PerformScreen
          song={song}
          index={safeIndex}
          total={queue.length}
          queue={queue}
          onPrev={() => setPerfIndex((i) => Math.max(0, i - 1))}
          onNext={() => setPerfIndex((i) => Math.min(queue.length - 1, i + 1))}
          onJump={(i) => setPerfIndex(i)}
          onDone={() => setPerfIndex((i) => Math.min(queue.length - 1, i + 1))}
          onExit={() => setView({ name: "library" })}
          onOpenSettings={() => setSettingsFromStage(true)}
        />
        {settingsFromStage ? (
          <div
            className="fixed inset-0 z-50 overflow-y-auto bg-ground"
            role="dialog"
            aria-modal="true"
            aria-label="Loudness settings — playback continues"
          >
            <SettingsScreen onBack={() => setSettingsFromStage(false)} />
          </div>
        ) : null}
        </main>
        <UpdatePrompt />
      </>
    );
  }

  return (
    <>
      <main>
      <LibraryScreen
        onOpenSong={(id) => setView({ name: "editor", songId: id })}
        onPerform={() => goPerform(0)}
        onSettings={() => setView({ name: "settings" })}
        onAddSong={addSong}
      />
      </main>
      <UpdatePrompt />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
