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

<!-- impeccable:design-map -->
Name: MetronomeMaster
Colors: primary: amber #ffb000; secondary: red #ff5147; tertiary: green #41d97e; neutral: ground #0e0d0b; primary: amber-deep #d98e00; neutral: stage #100f0d; neutral: panel #171511 (+8 more in the sidecar)
Fonts: Barlow Condensed (display, display-song, headline); JetBrains Mono (bpm-performance, bpm-performance-lg, bpm-row, label-mono); Archivo (title, body)
Spacing: xs 4px, sm 8px, md 12px, lg 16px, xl 24px
Radius: chip 999px, sm 8px, md 12px, panel 16px, modal 24px, stamp 4px
North Star: "The Tour Run Sheet"
Rules:
- The One Signal Rule. Amber is the only accent.
- The Stepped Ramp Rule. Depth is expressed by snapping between ground → stage → panel → panel2, never by tinting between steps or adding glow.
- The Hairline Rule. Rows are divided by 1px rules (#2b2822), sheet edges by a 1px panel border (#2b2822), and the masthead alone gets a 2px ink rule.
- (+3 more)
Elevation:
- Amber CTA glow: 0 10px 32px rgb(255 176 0 / 0.28)
- Amber play glow: 0 10px 36px rgb(255 176 0 / 0.35)
- Stop glow: 0 0 36px rgb(255 81 71 / 0.35)
- Downbeat glow: 0 0 28px rgb(255 176 0 / 0.75)
- Thumb shadow: 0 2px 10px rgb(0 0 0 / 55%)
- Floating prompt: 0 25px 50px -12px rgb(0 0 0 / 0.25)
Don't:
- Don't use amber (or red/green) as decoration, fills for inactive UI, or a second accent — red is stop/danger only, green is live-status only.
- Don't put ink or dim text on amber fills (1.63:1 / failing) — amber always carries #171203 text.
- Don't soften the system with gradients, tinted intermediate steps, white (#ffffff) text surfaces, or generic card shadows; depth is stepped tone + hairlines.
- Don't center the metronome as a dial or widget — the tempo lives in the run sheet and the performance readout, never in a circular gauge.
- Don't shrink numbers below mono, or set BPM in proportional type; jitter on stage is a defect.
- Don't add kickers, eyebrows, or decorative microcopy above headings — labels are functional (field names, counts, status) or absent.
- Don't build on the defined-but-unused tokens (stage #100f0d, amber-deep #d98e00) until the build adopts them; they are recorded, not canonized.
Map: src/components/ui.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
