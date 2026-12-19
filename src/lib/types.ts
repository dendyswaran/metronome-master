export type ClickSound = "click" | "woodblock" | "hat";
export type Subdivision = 1 | 2 | 3 | 4;

export interface Song {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  beatsPerBar: number;
  subdivision: Subdivision;
  clickSound: ClickSound;
  accentOn: boolean;
  countInBars: number;
  volume: number; // 0..1
  totalBars: number | null;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Setlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export interface Settings {
  masterBoost: number; // 0..2 multiplier before limiter
  limiterOn: boolean;
  flashOnBeat: boolean;
  wakeLock: boolean;
  latencyMs: number; // visual delay compensation
}

export interface LibraryData {
  songs: Song[];
  setlists: Setlist[];
  activeSetlistId: string | null;
  settings: Settings;
}

export const CLICK_SOUND_LABELS: Record<ClickSound, string> = {
  click: "Sharp click",
  woodblock: "Woodblock",
  hat: "Hi-hat",
};

export const SUBDIVISION_LABELS: Record<Subdivision, string> = {
  1: "Quarter",
  2: "8ths",
  3: "Triplets",
  4: "16ths",
};

export function clampBpm(v: number): number {
  return Math.min(300, Math.max(20, Math.round(v)));
}

export function songDurationSec(song: Song): number | null {
  if (!song.totalBars) return null;
  return song.totalBars * song.beatsPerBar * (60 / song.bpm);
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
}
