# Surface brief — MetronomeMaster app (Operate)

Target: src/App.tsx (mobile-first PWA, Android Chrome first, deploys static to Vercel)

## Direction contract
THESIS: A tour run sheet for tonight's gig — the setlist is a ruled sheet that cancels songs as they play; refuses the centered-dial metronome-app default.
OWN-WORLD: Near-black stage ground (#0e0d0b family, stepped tonal ramp), warm paper ink, one signal-amber accent for current/next/playing state; hairline rules; Barlow Condensed poster caps for titles, Archivo for UI, JetBrains Mono tabular for every number. Raised by challengers: played songs strike through (ticket wallet), current row burns full-strength while others dim (transit diagram), 1px hairline discipline (design annual), banded current-beat highlight (labanotation), snapped tonal steps (exposure record).
STORY: Drummer builds songs at home, runs the sheet live: opener stamped, NEXT stamped, one tap/pedal to advance, count-in visible, auto-advance when song length is set.
FIRST VIEWPORT: Masthead (METRONOMEMASTER, gear), setlist chips + NEW SET, giant condensed set name with rename/delete, then the ruled run sheet (order numeral, title/artist, huge mono BPM, grip + up/down/remove), full-width amber START TONIGHT'S SET. Performance viewport: title, huge mono BPM (7.5rem), beat dots, −/+ nudge, PREV / giant round play / NEXT, volume strip, Tonight list.
FORM: assigned direction (roll, operate mode); seed:1609162dc4167384. Top-ranked grounded candidate (taped setlist paper) offered as Pick, not chosen.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Constraints: 44px+ targets (transport 64–112px), dark stage (low light spill), keyboard/pedal (Space, arrows), Wake Lock, offline PWA, prompt-style SW updates.
Unresolved: DESIGN.md written at finish by documenter; iOS best-effort.
