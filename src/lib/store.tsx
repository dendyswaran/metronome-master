import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LibraryData, Settings, Setlist, Song } from "./types";
import { clampBpm } from "./types";

const STORAGE_KEY = "metronome-master:v1";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const DEFAULT_SETTINGS: Settings = {
  masterBoost: 1.5,
  limiterOn: true,
  flashOnBeat: true,
  wakeLock: true,
  latencyMs: 0,
};

function makeSong(partial: Partial<Song>, title: string, bpm: number): Song {
  const now = Date.now();
  return {
    id: uid(),
    title,
    artist: "",
    bpm: clampBpm(bpm),
    beatsPerBar: 4,
    subdivision: 1,
    clickSound: "click",
    accentOn: true,
    countInBars: 1,
    volume: 0.9,
    totalBars: null,
    notes: "",
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

function seedData(): LibraryData {
  const a = makeSong({ artist: "Sample band", clickSound: "click", countInBars: 1 }, "Midnight Run", 128);
  const b = makeSong(
    { artist: "Sample band", clickSound: "woodblock", beatsPerBar: 6, countInBars: 1, bpm: 72, totalBars: 64 },
    "Ballad for June",
    72,
  );
  const c = makeSong(
    { artist: "Sample band", clickSound: "hat", subdivision: 2, countInBars: 2 },
    "Funk Interlude",
    104,
  );
  const d = makeSong(
    { artist: "Sample band", clickSound: "click", beatsPerBar: 3, countInBars: 1 },
    "Finale",
    140,
  );
  const setlist: Setlist = {
    id: uid(),
    name: "Tonight — sample set",
    songIds: [a.id, b.id, c.id, d.id],
    createdAt: Date.now(),
  };
  return {
    songs: [a, b, c, d],
    setlists: [setlist],
    activeSetlistId: setlist.id,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function loadInitial(): LibraryData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedData();
    const parsed = JSON.parse(raw) as LibraryData;
    if (!Array.isArray(parsed.songs) || !Array.isArray(parsed.setlists)) return seedData();
    return {
      songs: parsed.songs,
      setlists: parsed.setlists,
      activeSetlistId: parsed.activeSetlistId ?? parsed.setlists[0]?.id ?? null,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return seedData();
  }
}

interface Store {
  data: LibraryData;
  songsById: Map<string, Song>;
  activeSetlist: Setlist | null;
  createSong: () => Song;
  updateSong: (id: string, patch: Partial<Song>) => void;
  deleteSong: (id: string) => void;
  duplicateSong: (id: string) => Song | null;
  createSetlist: (name?: string) => Setlist;
  renameSetlist: (id: string, name: string) => void;
  deleteSetlist: (id: string) => void;
  setActiveSetlist: (id: string) => void;
  addToSetlist: (setlistId: string, songId: string) => void;
  removeFromSetlist: (setlistId: string, songId: string) => void;
  removeFromSetlistAt: (setlistId: string, index: number) => void;
  insertInSetlistAt: (setlistId: string, songId: string, index: number) => void;
  moveInSetlist: (setlistId: string, fromIndex: number, toIndex: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  importData: (incoming: LibraryData) => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LibraryData>(loadInitial);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage full/blocked: app keeps working in-memory for the session
    }
  }, [data]);

  const songsById = useMemo(() => {
    const m = new Map<string, Song>();
    data.songs.forEach((s) => m.set(s.id, s));
    return m;
  }, [data.songs]);

  const activeSetlist = useMemo(
    () => data.setlists.find((s) => s.id === data.activeSetlistId) ?? data.setlists[0] ?? null,
    [data.setlists, data.activeSetlistId],
  );

  const createSong = useCallback((): Song => {
    const song = makeSong({}, "Untitled song", 120);
    setData((d) => {
      const target = d.setlists.find((s) => s.id === d.activeSetlistId) ?? d.setlists[0];
      return {
        ...d,
        songs: [...d.songs, song],
        setlists: target
          ? d.setlists.map((s) => (s.id === target.id ? { ...s, songIds: [...s.songIds, song.id] } : s))
          : d.setlists,
      };
    });
    return song;
  }, []);

  const updateSong = useCallback((id: string, patch: Partial<Song>) => {
    setData((d) => ({
      ...d,
      songs: d.songs.map((s) =>
        s.id === id ? { ...s, ...patch, bpm: patch.bpm != null ? clampBpm(patch.bpm) : s.bpm, updatedAt: Date.now() } : s,
      ),
    }));
  }, []);

  const deleteSong = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      songs: d.songs.filter((s) => s.id !== id),
      setlists: d.setlists.map((s) => ({ ...s, songIds: s.songIds.filter((x) => x !== id) })),
    }));
  }, []);

  const duplicateSong = useCallback(
    (id: string): Song | null => {
      const src = data.songs.find((s) => s.id === id);
      if (!src) return null;
      const copy: Song = { ...src, id: uid(), title: `${src.title} (copy)`, createdAt: Date.now(), updatedAt: Date.now() };
      setData((d) => {
        const setlists = d.setlists.map((s) => {
          const idx = s.songIds.indexOf(id);
          if (idx < 0) return s;
          const ids = [...s.songIds];
          ids.splice(idx + 1, 0, copy.id);
          return { ...s, songIds: ids };
        });
        return { ...d, songs: [...d.songs, copy], setlists };
      });
      return copy;
    },
    [data.songs],
  );

  const createSetlist = useCallback((name?: string): Setlist => {
    const sl: Setlist = {
      id: uid(),
      name: name?.trim() ? name.trim() : `Setlist ${data.setlists.length + 1}`,
      songIds: [],
      createdAt: Date.now(),
    };
    setData((d) => ({ ...d, setlists: [...d.setlists, sl], activeSetlistId: sl.id }));
    return sl;
  }, [data.setlists.length]);

  const renameSetlist = useCallback((id: string, name: string) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) => (s.id === id ? { ...s, name } : s)),
    }));
  }, []);

  const deleteSetlist = useCallback((id: string) => {
    setData((d) => {
      const setlists = d.setlists.filter((s) => s.id !== id);
      return {
        ...d,
        setlists,
        activeSetlistId: d.activeSetlistId === id ? (setlists[0]?.id ?? null) : d.activeSetlistId,
      };
    });
  }, []);

  const setActiveSetlist = useCallback((id: string) => {
    setData((d) => ({ ...d, activeSetlistId: id }));
  }, []);

  const addToSetlist = useCallback((setlistId: string, songId: string) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) =>
        s.id === setlistId && !s.songIds.includes(songId) ? { ...s, songIds: [...s.songIds, songId] } : s,
      ),
    }));
  }, []);

  const removeFromSetlist = useCallback((setlistId: string, songId: string) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) =>
        s.id === setlistId ? { ...s, songIds: s.songIds.filter((x) => x !== songId) } : s,
      ),
    }));
  }, []);

  const removeFromSetlistAt = useCallback((setlistId: string, index: number) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) => {
        if (s.id !== setlistId) return s;
        const ids = [...s.songIds];
        ids.splice(index, 1);
        return { ...s, songIds: ids };
      }),
    }));
  }, []);

  const insertInSetlistAt = useCallback((setlistId: string, songId: string, index: number) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) => {
        if (s.id !== setlistId || s.songIds.includes(songId)) return s;
        const ids = [...s.songIds];
        ids.splice(Math.max(0, Math.min(index, ids.length)), 0, songId);
        return { ...s, songIds: ids };
      }),
    }));
  }, []);

  const moveInSetlist = useCallback((setlistId: string, fromIndex: number, toIndex: number) => {
    setData((d) => ({
      ...d,
      setlists: d.setlists.map((s) => {
        if (s.id !== setlistId) return s;
        const ids = [...s.songIds];
        const [moved] = ids.splice(fromIndex, 1);
        ids.splice(Math.max(0, Math.min(toIndex, ids.length)), 0, moved);
        return { ...s, songIds: ids };
      }),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const importData = useCallback((incoming: LibraryData) => {
    setData({
      songs: incoming.songs,
      setlists: incoming.setlists,
      activeSetlistId: incoming.activeSetlistId ?? incoming.setlists[0]?.id ?? null,
      settings: { ...DEFAULT_SETTINGS, ...incoming.settings },
    });
  }, []);

  const resetAll = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setData(seedData());
  }, []);

  const value: Store = {
    data,
    songsById,
    activeSetlist,
    createSong,
    updateSong,
    deleteSong,
    duplicateSong,
    createSetlist,
    renameSetlist,
    deleteSetlist,
    setActiveSetlist,
    addToSetlist,
    removeFromSetlist,
    removeFromSetlistAt,
    insertInSetlistAt,
    moveInSetlist,
    updateSettings,
    importData,
    resetAll,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore outside StoreProvider");
  return ctx;
}

export function serializeLibrary(data: LibraryData): string {
  return JSON.stringify({ app: "metronome-master", version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}

export function parseLibraryFile(text: string): LibraryData {
  const json = JSON.parse(text) as { data?: LibraryData } & LibraryData;
  const raw: LibraryData = (json.data ?? json) as LibraryData;
  if (!Array.isArray(raw.songs) || !Array.isArray(raw.setlists)) {
    throw new Error("Not a MetronomeMaster backup file.");
  }
  const songs = raw.songs.map((s) => ({
    ...makeSong({}, typeof s.title === "string" && s.title ? s.title : "Untitled song", 120),
    ...s,
    bpm: clampBpm(Number(s.bpm) || 120),
    beatsPerBar: Math.min(12, Math.max(2, Number(s.beatsPerBar) || 4)),
    volume: Math.min(1, Math.max(0, Number(s.volume) || 0.9)),
  }));
  const songIds = new Set(songs.map((s) => s.id));
  const setlists = raw.setlists.map((sl) => ({
    id: typeof sl.id === "string" ? sl.id : uid(),
    name: typeof sl.name === "string" && sl.name ? sl.name : "Imported setlist",
    songIds: Array.isArray(sl.songIds) ? sl.songIds.filter((id) => songIds.has(id)) : [],
    createdAt: Number(sl.createdAt) || Date.now(),
  }));
  return {
    songs,
    setlists,
    activeSetlistId: raw.activeSetlistId ?? setlists[0]?.id ?? null,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
  };
}
