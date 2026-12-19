---
name: MetronomeMaster
description: A tour run sheet for tonight's gig — near-black stage ground, warm paper ink, one signal amber.
colors:
  ground: "#0e0d0b"
  stage: "#100f0d"
  panel: "#171511"
  panel2: "#1e1b16"
  rule: "#2b2822"
  rule2: "#403b31"
  ink: "#f5f1e8"
  dim: "#bdb6a8"
  faint: "#978f80"
  amber: "#ffb000"
  amber-deep: "#d98e00"
  amber-ink: "#171203"
  red: "#ff5147"
  on-red: "#ffffff"
  green: "#41d97e"
typography:
  display:
    fontFamily: "Barlow Condensed, Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.025em"
  display-song:
    fontFamily: "Barlow Condensed, Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.025em"
  headline:
    fontFamily: "Barlow Condensed, Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.025em"
  bpm-performance:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "7.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  bpm-performance-lg:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "10rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  bpm-row:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label-mono:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.18em"
rounded:
  chip: "999px"
  sm: "8px"
  md: "12px"
  panel: "16px"
  modal: "24px"
  stamp: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.panel}"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.panel}"
    height: "56px"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.panel}"
    height: "52px"
  button-danger:
    backgroundColor: "{colors.red}"
    textColor: "{colors.on-red}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    height: "48px"
  chip-setlist:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.chip}"
    height: "44px"
  chip-setlist-idle:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.dim}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.chip}"
    height: "44px"
  card-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "16px"
  card-modal:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.modal}"
    padding: "20px"
  input-field:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "52px"
  nav-back:
    backgroundColor: "transparent"
    textColor: "{colors.dim}"
    typography: "{typography.label-mono}"
    height: "44px"
  transport-play:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.chip}"
    size: "96px"
  transport-stop:
    backgroundColor: "rgb(255 81 71 / 0.15)"
    textColor: "{colors.red}"
    rounded: "{rounded.chip}"
    size: "96px"
  stamp-amber:
    textColor: "{colors.amber}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.stamp}"
    padding: "2px 8px"
  stamp-next:
    textColor: "{colors.amber}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.stamp}"
    padding: "2px 6px"
---

# Design System: MetronomeMaster

## Overview

**Creative North Star: "The Tour Run Sheet"**

MetronomeMaster is styled as tonight's printed run sheet, not as a metronome app. The library is a ruled sheet: a two-pixel ink masthead rule, setlist chips, a giant condensed set name, then hairline rows — order numeral, song title and artist, huge tabular BPM, reorder and remove actions — closed by one full-width amber START TONIGHT'S SET bar. The performance screen keeps the same sheet discipline around a 7.5rem BPM readout: title, beat dots, tempo nudge, one giant round transport button, volume strip, and tonight's list where played songs are struck through, the current song burns at full strength, and the next song carries a small amber NEXT stamp. Nothing is centered-dial or decorative; every pixel either names the moment in the show or gets out of the way in a dark room.

The world is stepped, not blended. A near-black warm ramp (ground → stage → panel → panel2) separates the page, its sheet, and hovered or raised rows by single tonal steps, and hairline rules do the dividing that soft shadows do elsewhere. One signal amber carries every live-state meaning — current song, next song, playing, selected, focused — while red and green are reserved exclusively for stop/live status. Type does the shouting: Barlow Condensed poster caps for names and calls to action, Archivo for reading and editing, JetBrains Mono tabular for every number on stage, so BPM never jitters and order numerals always align.

**Key Characteristics:**
- Near-black warm ground (#0e0d0b) with a snapped four-step tonal ramp; no gradients between steps, hairline rules (#2b2822 / #403b31) separate rows.
- One signal amber (#ffb000) for current/next/playing/selected/focus; red (#ff5147) and green (#41d97e) only for stop and live status.
- Barlow Condensed (600/700) poster caps for masthead, set and song titles, section heads, and CTA labels; Archivo (500–900 variable) for all UI text; JetBrains Mono (500–800 variable, tabular) for every number and every uppercase micro-label.
- Phone-first at 390px: generous 44px+ touch targets, run-sheet row actions wrap to a second line below 640px, drag grips appear only at 640px and up, safe-area insets honored on every screen.
- Motion is the beat: 160–260ms pops, flashes, rises, and a -8deg stamp-in; every animation collapses to 1ms under prefers-reduced-motion.

## Colors

A restrained, stepped dark-neutral system warmed toward paper, with a single signal accent. All surfaces sit in one hue family (~83–93° in OKLCH, chroma ≤0.03); amber is the only saturated color in the interface, and it means exactly one thing: *this is now*. Red and green never decorate — they report stop and live state. Contrast ratios below are computed from the tokens (WCAG relative luminance).

### Primary
- **Signal Amber** (#ffb000): every current/next/playing/selected/focus state — the START CTA, the play button, the active setlist chip, the current Tonight row tint and numerals, slider fills, beat pulses, stamps, focus outline. As text on panel it measures 9.95:1; on ground 10.60:1.

### Neutral
- **Stage Ground** (#0e0d0b): the page itself (`body` background, PWA `theme-color`); the darkest step, chosen to minimise light spill in a dark room.
- **Stage** (#100f0d): one step above ground in the token ramp. Defined in `@theme` but unused by any shipped component — recorded for completeness, not yet a surface in the build.
- **Sheet Panel** (#171511): run-sheet containers, cards, inputs, modals, chips at rest, and the Tonight list. Ink on this step is 16.17:1.
- **Raised Panel** (#1e1b16): hover fills, toggle-off track, segmented hover, the secondary button in Settings, modal cancel buttons. Ink on this step is 15.23:1.
- **Hairline Rule** (#2b2822): the default 1px divider between run-sheet rows, card borders, and the Tonight list. Ink and dim clear AA against it (13.03:1 / 7.29:1), so rows read as ruled even where a border sits behind text.
- **Hairline Rule, Strong** (#403b31): scrollbar thumbs, slider track remainder, toggle borders, input focus-adjacent borders, dashed empty-state and NEW SET borders. Not a text color.
- **Paper Ink** (#f5f1e8): primary text everywhere — 16.17:1 on panel, 17.23:1 on ground. Never pure white; the warmth is the paper cue.
- **Dim Ink** (#bdb6a8): secondary text — artist lines, inactive labels, unplayed Tonight rows. 9.05:1 on panel, 8.52:1 on raised panel: comfortably AA for body text.
- **Faint Ink** (#978f80): micro-labels, order numerals, hints, placeholders, played-song text, and slider end labels. 5.69:1 on panel and 5.36:1 on raised panel — passes AA for normal text on panel, but the build leans on it mostly at 11px bold uppercase and decorative positions; treat it as large/secondary-text only and never as the sole carrier of meaning.
- **Amber Ink** (#171203): text on amber fills (CTAs, active chips, play button, selected segmented cells, text selection). 10.20:1 on amber. Ink (#f5f1e8) on amber would be 1.63:1 — never do it.

### Status (reserved)
- **Stop Red** (#ff5147): the playing stop button (border, 15% fill, red glyph), danger icon buttons, delete/reset actions and confirms, and the danger Stamp tone. As text on panel it is 5.66:1. It never appears as decoration or selection.
- **On Red** (#ffffff): text on the solid red danger buttons (Delete, Reset everything). 3.22:1 — large/bold button labels only; this is the shipped pairing, not a body-text pairing.
- **Live Green** (#41d97e): the playing status dot and "Playing / Count-in" word in the performance header only. 9.94:1 on panel. Has no other job.
- **Amber Deep** (#d98e00): defined in `@theme` (6.79:1 on panel) but unused by any shipped component. Recorded so the token is not lost; do not build new surfaces on it until the build adopts it.

### Named Rules
**The One Signal Rule.** Amber is the only accent. It marks current, next, playing, selected, or focused — nothing else. If a surface needs a second accent, it is confessing a second meaning; use ink, dim, or a rule instead.

**The Stepped Ramp Rule.** Depth is expressed by snapping between ground → stage → panel → panel2, never by tinting between steps or adding glow. A hover moves one step up (panel → panel2); it does not blend.

**The Hairline Rule.** Rows are divided by 1px rules (#2b2822), sheet edges by a 1px panel border (#2b2822), and the masthead alone gets a 2px ink rule. Rules, not shadows, do the separating.

## Typography

**Display Font:** Barlow Condensed (with Archivo Narrow, Arial Narrow fallbacks)
**Body Font:** Archivo (with ui-sans-serif, system-ui fallbacks)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo fallbacks)

All three families are self-hosted (latin + latin-ext subsets, `font-display: swap`): Archivo variable 500–900, Barlow Condensed static 600/700, JetBrains Mono variable 500–800. Condensed caps carry the poster energy; Archivo carries conversation; the mono carries every number and every stamped micro-label, tabular so digits never shift width.

### Hierarchy
- **Masthead** (Barlow Condensed 700, 1.875rem → 3rem at ≥640px, leading-none, tracking 0.025em, uppercase): METRONOMEMASTER with "Master" in amber. The wordmark is the only place amber touches a title.
- **Song title, performance** (Barlow Condensed 700, 3rem → 3.75rem at ≥640px, leading-none, uppercase): the current song name, centered, ink.
- **Set name** (Barlow Condensed 700, 1.25rem → 1.875rem at ≥640px, uppercase): the active setlist name beside rename/delete icon buttons.
- **Section heads** (Barlow Condensed 700, 1.25–1.5rem, uppercase): Settings sections (Loudness, Stage display, Backup), modal titles, empty-state headline, and all CTA labels (1.125rem–1.5rem). Amber square icons may lead them; the Reset head is the one red headline in the system.
- **Performance BPM** (JetBrains Mono 800, 7.5rem → 10rem at ≥640px, leading-none, tracking -0.04em, tabular): the single largest element in the app, readable at arm's length; the amber "BPM" tag sits beside it at 1.125rem, tracking 0.2em. Screenshot carve-out: this scale is stage equipment, not prose — see Do's and Don'ts.
- **Editor BPM** (JetBrains Mono 800, 3.75rem, tabular): the tempo field's big numeral inside its panel.
- **Row BPM** (JetBrains Mono 800, 1.25rem → 1.5rem at ≥640px, tabular): the run-sheet's right-hand tempo, over a 10px "BPM" micro-label in faint.
- **Song title, library row** (Archivo 600, 1rem → 1.125rem at ≥640px): ink, truncated to one line; the OPENER stamp rides inline after the first song's title.
- **Body / secondary** (Archivo 400–600, 0.8125–0.875rem): artist · meter · count-in lines in dim; hints and help copy in dim or faint.
- **Label mono** (JetBrains Mono 700, 0.625–0.75rem, tracking 0.08–0.22em, uppercase): field labels (0.6875rem / 0.18em, faint), header status ("SONG 1 / 12", tracking 0.2em), setlist chips (0.75rem / 0.08em), stamps (0.6875rem / 0.22em, 800 weight), footer hints (0.6875rem / 0.14em). This is the system's voice for anything stamped, counted, or status-like.
- **Count-in numeral** (Barlow Condensed 700, 3.75rem, amber, tabular): the large dropping beat count during count-in bars.

### Named Rules
**The Tabular Numbers Rule.** Every number the drummer reads on stage — BPM, order numerals, bar counts, percentages, slider ends — is JetBrains Mono with tabular figures. If it counts, it is mono.

**The Poster Caps Rule.** Barlow Condensed is always uppercase with slight tracking (0.025em), and it is reserved for names, titles, section heads, and button labels. It never carries body copy.

## Layout

Phone-first, single column, centered on a narrow sheet. The library and performance screens cap at 48rem (max-w-3xl); the editor and settings cap at 42rem (max-w-2xl) for denser form work. Horizontal padding is 1rem on phones, 1.5rem at ≥640px. Every screen pads top and bottom by `max(1rem–2rem, env(safe-area-inset-*))` so the sheet clears notches and home indicators. The PWA viewport is `viewport-fit=cover` with theme-color #0e0d0b.

The library stacks: masthead (2px ink bottom rule) → setlist chips row (wrap) → set-name line with rename/delete → song-count mono line → the ruled run sheet (a single panel whose rows divide by hairlines) → add-existing row → full-width amber START bar → two half-width secondary buttons → a centered mono hint. The sheet is `flex-1` on phones so the START bar pins near the viewport bottom; at ≥640px it relaxes to natural height.

Run-sheet rows are two-line on phones: grip (≥640px only), order numeral, title/artist block, BPM block, then the up/down/remove actions wrap onto a second line under a hairline top border, right-aligned. At ≥640px the row collapses to one line (no wrap, no top border, actions inline) and the drag grip appears. Editor and settings are single-column form stacks (`space-y-6`/`space-y-8`) with two-column grids only for paired fields and backup buttons. The performance screen is a centered stage column: header strip, song title block, BPM + beat dots, tempo slider with 64px nudge buttons, PREV / play / NEXT transport grid, volume panel, then tonight's list.

Density is stage density: 44px minimum touch targets everywhere (many at 48–64px), 16px sheet padding, 12px gaps inside transport, tight 4–8px rhythm inside rows. One breakpoint exists — `sm` at 40rem (640px) — and every responsive change keys off it: type steps up, grips appear, rows un-wrap, the CTA grows 56px → 64px, the play button 96px → 112px, modals center instead of bottom-sheeting, and the library sheet stops stretching.

## Elevation & Depth

Flat by default, tonal by design. Surfaces separate by the stepped ramp and hairline rules, not by shadow; the only shadows in the system are state glows. The amber CTA and play button carry a soft amber bloom (`0 10px 36px rgb(255 176 0 / 0.35)`, intensifying to 0.5 alpha on hover) that reads as stage light, not elevation. The playing stop button mirrors it in red (`0 0 36px rgb(255 81 71 / 0.35)`). The active downbeat dot glows amber (`0 0 28px rgb(255 176 0 / 0.75)`). Floating surfaces that must leave the sheet — the toast and the update prompt — use Tailwind's stock `shadow-2xl` (`0 25px 50px -12px rgb(0 0 0 / 0.25)`). Modals darken the page with `rgb(0 0 0 / 0.7)` instead of lifting. Slider thumbs carry a small black drop (`0 2px 10px rgb(0 0 0 / 55%)`) so the paper thumb reads against the amber fill.

### Shadow Vocabulary
- **Amber CTA glow** (`box-shadow: 0 10px 32px rgb(255 176 0 / 0.28)`): the START bar at rest; disabled state removes it.
- **Amber play glow** (`box-shadow: 0 10px 36px rgb(255 176 0 / 0.35)`, hover `0 10px 44px rgb(255 176 0 / 0.5)`): the giant play button.
- **Stop glow** (`box-shadow: 0 0 36px rgb(255 81 71 / 0.35)`): the playing stop button.
- **Downbeat glow** (`box-shadow: 0 0 28px rgb(255 176 0 / 0.75)`): the active beat-1 dot only.
- **Thumb shadow** (`box-shadow: 0 2px 10px rgb(0 0 0 / 55%)`): range-slider thumbs.
- **Floating prompt** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): toast and update prompt (stock shadow-2xl).

### Named Rules
**The Flat-By-Default Rule.** Sheets and panels are flat at rest. Shadow appears only as light: an amber (or red, when stopping) bloom on the one live control, never as generic card elevation.

## Shapes

Round where the hand lands, square where the stamp falls. Panels and cards use a generous 16px radius (rounded-2xl); modals use 24px (rounded-3xl) and present as bottom sheets on phones, centered dialogs at ≥640px. Inputs, segmented controls, and editor buttons use 12px (rounded-xl); icon buttons and the back affordance use 8px (rounded-lg). Chips, the toggle, beat dots, and the transport button are full pills/circles (rounded-full). The stamps are deliberately near-square at 4px with a 2px amber border, like ink hitting paper. Only the library's OPENER stamp carries the stamp-in animation and its resting -8deg rotation; the performance NEXT badge is upright and static — a status tag, not a landing stamp. The downbeat frame-flash is a 24px-radius amber outline that pulses once per bar.

Borders are the sheet's ruling: 1px hairlines (#2b2822) inside panels, a 1px panel border around sheet containers, dashed 1px (#403b31) for empty states and the NEW SET chip, and one 2px ink rule under the masthead. Selection is never implied by shape alone — the amber fill, tint, or stamp always pairs with it.

## Components

### Buttons
Full-width, condensed-caps, and unapologetically large — a button you can hit with a stick bag in the hand.
- **Shape:** 16px radius for sheet-level CTAs (START, Preview, transport PREV/NEXT, nudge pads); 12px for editor/settings actions; full pill for setlist chips and the play button.
- **Primary:** Signal Amber fill, Amber Ink text, Barlow Condensed 700 uppercase. The START bar is 56px tall on phones (64px at ≥640px) with the amber glow; Preview click and Stage Loud are 48–56px amber bars. Press feedback is `scale(0.98)` (0.95 on the play button, 0.90 on small preview chips).
- **Hover / Focus:** Secondary buttons lift their border to amber at 60% and text to ink on hover; press states flash amber fill with Amber Ink glyphs. Focus is a 2px amber outline at 2px offset everywhere (`:focus-visible`), never removed.
- **Secondary / Ghost:** Panel fill, 1px rule border, ink condensed text (New song, Import backup, Test loud click); ghost back buttons are transparent, mono 12px dim uppercase with chevron ("LIBRARY"), filling panel2 on hover.
- **Danger:** Solid Stop Red fill with white text for irreversible confirms (Delete set/song, Reset everything) inside modals; ghost danger is a red/50 border with red text filling red at 10% on hover.

### Chips (setlist selector)
- **Style:** Full pills, 44px minimum height, mono 12px bold uppercase, tracking 0.08em. Active chip: amber fill, Amber Ink text. Idle: panel fill, rule border, dim text, ink on hover.
- **State:** The NEW SET chip is the dashed-border sibling (rule2 dashed, dim text) that ambers its border and text on hover. Chips are `role="tab"` within a tablist.

### Cards / Containers
- **Corner Style:** 16px panels; 24px modals.
- **Background:** Sheet Panel (#171511) on Stage Ground; raised fills (#1e1b16) for hover and inner wells.
- **Shadow Strategy:** Flat; see Elevation & Depth. Floating toast/update prompts take the stock shadow-2xl.
- **Border:** 1px Hairline Rule (#2b2822) consistently; amber 1px border reserved for the toast/update prompt and focused/selected wells.
- **Internal Padding:** 16px typical (p-4); modals 20px (p-5); sheet rows 12–16px horizontal with 6–8px vertical rhythm.

### Inputs / Fields
- **Style:** 12px radius, panel fill, 1px rule border, ink text, faint placeholder; 52px tall for text/number fields. Field labels are mono 11px faint uppercase (tracking 0.18em) with an optional faint hint right-aligned.
- **Focus:** Border turns amber (inputs suppress the outline and take `border-amber`); selects follow the same rule. The global 2px amber `:focus-visible` outline stands behind every control that doesn't.
- **Error / Disabled:** No error styling exists in the build (invalid imports surface as native alerts); disabled controls drop to 35% opacity with a not-allowed cursor and no glow.

### Navigation
- **Style:** No nav bar — the masthead *is* the navigation. Library header: condensed wordmark left, gear icon in a bordered panel tile right. Editor/Perform/Settings headers: a hairline-ruled strip with a mono "← LIBRARY" back button (44px), a centered context label (song count, "Settings"), and status or actions right. On stage, the status word ("Ready / Count-in / Playing") pairs a 8px dot: rule2 when ready, green when live.

### Run Sheet (signature)
The library's ruled setlist and the performance Tonight list are the same object at two moments of the show. A single panel (16px radius, 1px rule border) holds hairline-divided rows: zero-padded mono order numeral in faint, song title in Archivo semibold ink with artist/metadata beneath in dim, right-aligned tabular BPM with a 10px BPM caption, and icon actions (up, down, remove) at 44px. The first row carries the amber OPENER stamp. In performance, the current row tints amber at 15% with amber numeral and BPM while unplayed rows stay dim; played rows strike through in faint with a 2px decoration; the next row carries the near-square NEXT stamp. Rows are full-width tap targets (56px+) and jump the performance queue in Tonight; in the library the title opens the editor.

### Performance Transport (signature)
- **Play button:** a 96px (112px at ≥640px) amber circle, 4px amber border, 44px glyph, amber glow at rest; while playing it inverts to the stop state — 4px red border, red at 15% fill, red glyph, red glow. `aria-pressed` tracks state; Space toggles it (foot-pedal key).
- **Prev / Next:** 64px condensed-caps panel buttons flanking the play button in a `1fr_auto_1fr` grid; disabled at the queue ends (35% opacity).
- **Beat dots:** one dot per beat — inactive downbeat is a 20px amber/50 ring, other beats 16px rule2 discs; the active beat pops (160ms) to a 36px glowing amber disc on beat 1 or a 28px ink disc elsewhere. During count-in the dots swap for a 60px amber dropping numeral.
- **Tempo nudge:** 64px minus/plus pads (panel, rule border, hover amber border; active flashes amber) around a stage-variant slider with 40px thumb and 20/300 mono end labels.
- **Volume strip:** a panel row — amber volume glyph, mono VOLUME label, right-aligned percentage — over a stage slider.

### Editor Segmented Groups & Rows (signature)
Grouped choices are pills-in-a-well: a 12px-radius panel well with 1px rule border, cells divided by hairlines, active cell a solid amber block with Amber Ink text (44px, or 48px at lg size). Click-sound choices are full rows instead: rounded panels that amber-border and tint at 10% when selected, with an amber 44px play tile to audition the sound. Settings rows follow the same sheet logic — title + description left, 52×32 toggle right, hairline dividers between — inside wide panels.

### Stamp & Icon System (signature)
Stamps (OPENER, NEXT, danger tone) are mono 11px extrabold uppercase, tracking 0.22em, 2px colored border, 4px radius, 8px horizontal padding — and they land rotated -8deg via a 240ms stamp-in (scale 1.6 → 0.96 → 1). Icons are one drawn stroke system (`src/components/ui.tsx`): 24px viewBox, 1.9px stroke, round caps/joins, currentColor throughout, with filled exceptions for play/stop/prev/next/zap and a custom sliders-style "gear" (three lines, ground-filled knobs). Icon buttons are 44px minimum, transparent with a rule border on hover (red at 40% border / 10% fill for danger).

### Range Sliders
One slider system, two thumb sizes. Track is 6px pill-shaped: amber fill to the `--fill` percentage over rule2 remainder (WebKit via gradient; Firefox via `::-moz-range-progress`). The standard thumb is 30px ink with a 3px amber ring and black drop shadow (24px in Firefox); the `.range-stage` variant grows it to 40px (34px in Firefox) for stage-critical sliders (tempo, volume, master boost). The whole input is a 44px-tall touch strip.

### Modals, Toasts & Prompts
Confirm dialogs (delete set/song, reset) are bottom sheets on phones and centered cards at ≥640px: 24px radius, panel fill, rule border, condensed title, dim explanation, two 48px buttons (panel2 ghost + solid red confirm) over a `rgb(0 0 0 / 0.7)` scrim. The toast and service-worker update prompt are floating panel cards with amber borders and the stock shadow-2xl, pinned 16px from the viewport edges with safe-area respect.

## Do's and Don'ts

Motion guidance lives with its components above; the canonical rules: beat-pop 160ms (`cubic-bezier(0.2, 0.9, 0.3, 1)`), frame-flash 220ms ease-out, rise-in 260ms (`cubic-bezier(0.2, 0.8, 0.3, 1)`), stamp-in 240ms (ends rotated -8deg), count-drop 180ms — all collapsed to 1ms under `prefers-reduced-motion`. Focus is a 2px amber outline at 2px offset; selection is amber fill with #171203 text; scrollbars are 8px rule2 thumbs on transparent tracks.

### Do:
- **Do** keep amber meaning *now*: current song, next song, playing, selected, focused — and nothing else (The One Signal Rule).
- **Do** set every readable number in JetBrains Mono tabular — BPM, order, bars, percentages (The Tabular Numbers Rule).
- **Do** divide the sheet with 1px rules and step surfaces ground → panel → panel2; reserve the 2px ink rule for the masthead (The Hairline Rule, The Stepped Ramp Rule).
- **Do** keep touch targets ≥44px, stage controls ≥56px, and the play button a 96px+ circle operable by Space/pedal.
- **Do** put Amber Ink (#171203) on every amber fill, and keep faint (#978f80) for labels, numerals, and played rows — never as the only carrier of a critical instruction.
- **Do** honor `prefers-reduced-motion` (all animations → 1ms) and keep the focus-visible amber outline visible on every control.
- **Do** let played songs strike through and the current song burn full-strength; state in Tonight is told by tint, strike, and stamp together, never by color alone.

### Don't:
- **Don't** use amber (or red/green) as decoration, fills for inactive UI, or a second accent — red is stop/danger only, green is live-status only.
- **Don't** put ink or dim text on amber fills (1.63:1 / failing) — amber always carries #171203 text.
- **Don't** soften the system with gradients, tinted intermediate steps, white (#ffffff) text surfaces, or generic card shadows; depth is stepped tone + hairlines.
- **Don't** center the metronome as a dial or widget — the tempo lives in the run sheet and the performance readout, never in a circular gauge.
- **Don't** shrink numbers below mono, or set BPM in proportional type; jitter on stage is a defect.
- **Don't** add kickers, eyebrows, or decorative microcopy above headings — labels are functional (field names, counts, status) or absent.
- **Don't** build on the defined-but-unused tokens (stage #100f0d, amber-deep #d98e00) until the build adopts them; they are recorded, not canonized.
