---
name: Violet and orange
colors:
  violet: "#6a28cf"
  deep: "#3b128d"
  mid: "#7a3ad9"
  white: "#ffffff"
  glow: { orange: "#ed501c", amber: "#e48521" }
typography:
  all: { fontFamily: Bricolage Grotesque, heavy: 700, light: 250, body: 500 }
rounded: { panel: 26px, panel-phone: 22px, button: 99px }
---

# Design

One page over a slow, grainy field of violet and orange. Inspired by Monopo Paris; chosen by Varun.

- **Colour:** the field is drawn in `lib/glow.ts`, with grain from `lib/grain.ts`. It is brightest at the top and the very end, and mostly violet in between so text stays easy to read. Panels are deep violet, mid violet or white. Orange belongs to the field, the bust's torn brow and the sheet behind "Building" only.
- **Lettering:** one family. Headings mix heavy with very light in the same line. Normal case.
- **Layout:** the bust leads the opening screen, just left of centre: name beside the head, role beside the shoulder, introduction lower left on the role's last line. Upright screens are a poster: ruled full-width menu, name in two huge lines, a much smaller role on the same left edge, introduction, then the bust. After that, every section has its own shape: three ripped paper sheets that climb edge to edge (About), ruled rows (Experience), a large white panel (Projects), one big sentence (Tools), two small ripped scraps, email and LinkedIn (Contact). Gaps between sections stay small.
- **Sculpture:** `components/Sculpture.tsx` and `lib/tear.ts` draw a violet marble bust as a paper cut-out, torn open at the brow over moving orange lines. The pointer tears it and the paper heals. Adapted from Paper Tear by Componentry. Pictures are in `public/`; Varun confirmed on 2026-12-30 that they may use the bust photo. One sculpture only.
- **Motion:** the field drifts and leans toward the pointer, the opening plays once as one sequence (name, role and sculpture rise, then the brow tears open; it waits up to 0.8s for the sculpture so nothing stutters), a block cursor blinks after "engineer", and the project's steps take turns going bold. Reduced motion holds all of it still.
- **Scrolling:** `components/SmoothScroll.tsx` (Lenis) eases wheel steps and menu jumps. It is off with reduced motion. Battery savers (Brave, Chrome) cap the whole page at 30 frames a second; the site can't lift that.
- **Contrast:** the shader keeps the field violet behind the menu, the About and Experience paragraphs (`notes` in `lib/glow.ts`) and the introduction, wherever the introduction moves, and across the whole top on upright screens. Text that can meet orange must be large or bold. Recheck this if the shader changes.
- **Avoid:** themes built on documents, work or systems, metro maps, cartoon drawings, large empty gaps, sections that are only text.
