# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript + Tailwind CSS (user-confirmed; delegated for implementation details). Static PWA deployed to Vercel, no backend.

## Users

Live drummer (primary) running the app on Android phone/tablet during gigs and rehearsals, often in dim stage light, with in-ear monitors / wired earbuds, needing large touch targets and pedal/keyboard control. Secondary: drummer preparing setlists at home.

## Product Purpose

Play a precise, loud metronome click per song and run an ordered setlist live without a backend. Each song carries its own BPM, meter, click voice, volume and count-in. Success = click never drifts, never stops, is heard over drums in in-ears, and next song is one tap/pedal press away.

## Positioning

A purpose-built live setlist metronome — not a generic practice timer. Setlist order, count-in bars, auto-advance by song length, and stage-loud gain staging are the mechanism.

## Operating Context

Dark stage, noise, gloves/sweaty hands, screen must stay on (Wake Lock), output via wired in-ears or phone→mixer/interface. Songs edited/rehearsed at home, performed live; data must survive offline (installed PWA). Bluetooth page-turner foot pedal may send keyboard keys.

## Capabilities and Constraints

- Multiple songs, each: BPM 20–300, beats/bar, subdivision, click sound, accent, count-in bars, volume, optional total bars, notes.
- Multiple ordered setlists; performance mode with next/prev, auto-advance, tap tempo.
- Web Audio lookahead scheduler (no drift); master boost + limiter for maximum clean loudness (physical ceiling is device/headphone amp).
- No backend, no accounts, no cloud sync. localStorage persistence + JSON export/import backup.
- Android Chrome PWA first (installable, offline, HTTPS on Vercel); iOS best-effort. Deployed as static site on Vercel (`vercel.json`, SPA fallback, SW no-cache headers, prompt-style SW updates so an update never interrupts a show).
- Undecided: sections/tempo maps per song (explicitly deferred — one tempo per song in v1).

## Brand Commitments

Name: MetronomeMaster. Voice: terse, stage-practical, no hype. Dark stage theme (minimise light spill).

## Evidence on Hand

No existing assets, testimonials, logos, or imagery. Icons and demo starter songs are authored in-project and labelled as samples.

## Product Principles

1. The click is the product — timing accuracy and loudness outrank decoration.
2. One tap / one pedal press to the next song on stage; edits happen off stage.
3. Nothing live depends on a network.
4. Big in the dark: huge BPM readout, beat pulse readable at arm's length.
