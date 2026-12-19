# MetronomeMaster

A loud, precise **live setlist metronome** PWA for drummers. Create multiple songs — each with its own tempo, meter, click voice and count-in — order them into setlists, then run the show from one huge performance screen. No backend, no account: everything lives on your device and works fully offline once installed.

## Run it

```bash
bun install
bun run dev        # http://localhost:5173
```

Production build (type-checks, then builds the PWA into `dist/`):

```bash
bun run build
bun run preview    # serves dist/ locally
```

## Deploy to Vercel

This is a static Vite site — Vercel needs almost no configuration (`vercel.json` is included):

1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project**, import the repo.
3. Framework preset: **Vite** (auto-detected). Build command `bun run build`, output `dist`. No environment variables.
4. Deploy. HTTPS is automatic — required for the service worker, install prompt, Wake Lock and audio.

On your phone browser: **Install app** (Android Chrome: menu → *Install app* / *Add to Home screen*). After the first load it works offline, including mid-gig with no signal.

> Service-worker updates use a **prompt**: you’ll see “A new version is ready” and reload between songs — the app never reloads itself mid-performance.

## Using it live

- **Library** — setlists as chips, songs as a ruled run sheet. Drag (desktop) or use ↑/↓ on each row to reorder; × removes a song from the set (the song stays in your library via the editor trash = delete everywhere).
- **Song editor** — BPM slider + tap tempo, time signature, subdivision, three click voices (sharp click, woodblock, hi-hat) with preview, count-in bars, downbeat accent, per-song volume, optional song length in bars (enables auto-advance), notes.
- **Performance** — giant BPM readout, beat dots, count-in countdown, ±1 BPM nudge, huge play/stop transport, Prev/Next, volume, and tonight’s list (played songs strike through, next is stamped). Foot pedal / keyboard: `Space` play-stop, `←`/`→` prev/next.

## Loudness

Gain chain: per-song volume → master boost (up to 200%) → 3 kHz presence lift → limiter (−3 dB) → output. **Settings → Stage Loud mode** maxes the boost; *Test loud click* proves it. The physical ceiling is your phone’s headphone amp: use wired in-ears for the tightest live click, or a headphone/line-out into the mixer. Bluetooth adds delay — there’s a visual-latency slider in Settings to compensate the flashing dots.

## Data & backup

Songs and setlists are stored in `localStorage` only. **Settings → Export** downloads a JSON backup; **Import** restores it (also available on the library screen). Export before clearing browser data or switching phones.

## Tech

Vite + React + TypeScript + Tailwind CSS v4, `vite-plugin-pwa` (Workbox), Web Audio API lookahead scheduler, Wake Lock API. Fonts (Archivo, Barlow Condensed, JetBrains Mono) are self-hosted in `public/fonts/`.
