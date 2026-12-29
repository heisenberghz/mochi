# Quiet Almanac — Mochi's Den Design System & Playbook

| Field | Value |
| --- | --- |
| Status | Shipped (Design A) |
| Version | 1.0 |
| Date | 2026-12-27 |
| Kind | Portable visual design system and implementation playbook |
| Reference implementation | [`tokens.css`](../../src/renderer/src/den/tokens.css) · [`base.css`](../../src/renderer/src/den/base.css) · [`den.css`](../../src/renderer/src/den/den.css) · [`DenApp.tsx`](../../src/renderer/src/den/DenApp.tsx) (this repository) |
| Specimens | [`.hallmark/after/`](../../.hallmark/after) (this repository) |
| Related | [Visual & motion system](visual-and-motion.md) · [Experience spec](experience-spec.md) · [Rive authoring contract](rive-authoring-contract.md) |

**What this is.** The design of record for Mochi's **Den** surface: the shipped
"Mochi's Quiet Almanac" redesign (Design A, commit `a465ffd`). It is a portable
**visual layer** — tokens, typography, geometry, components, states, motion, voice,
accessibility, and porting rules — meant to sit alongside another project's own
specifications. It does not define a product's features, navigation, routes, data
model, or content.

**Worked examples, not a required sitemap.** Mochi's Home, Focus, Time, Insights,
Looks, and Settings screens show the system in use. Borrow the visual grammar, not
the feature list: keep the target project's own structure, features, and copy, and
apply this system to them. Only reproduce Mochi's tabs, data fields, or wording when
the product actually has those things. Section 11 covers porting; Appendix A has
copy-paste markup and CSS; Appendix B is the complete token sheet.

**In this repository.** The Den is implemented in `src/renderer/src/den/`
(`tokens.css`, `base.css`, `den.css`, `DenApp.tsx`, `fonts/`) with committed renders
in `.hallmark/after/`. This document supersedes [Visual & motion system](visual-and-motion.md)
§8 "Den visual specification" for the Den window only; the pet, Rive character, motion
language, sound, and illustration guidance in that document still apply elsewhere.

---

## 1. The idea

A **stitched-pixel pocket ledger**: the calm of a well-kept Japanese stationery almanac,
rendered like a small instrument panel. Warm paper you want to touch, deep pine ink for
the one dramatic object on each screen, a pickled-plum mark for "here / now", and a
yuzu-yellow glint for warmth and live signal. Headlines and numbers look hand-stitched
from square pixels; everything you actually read is set in a clean Swiss grotesque.

It should feel **made**, not generated: printed, punched, sewn, kept on a desk.

### Six principles

1. **Paper, not glass.** Tinted paper surfaces, flat fills, hard ink. No blur, no
   translucency, no gradients except where one encodes state or a bar.
2. **One dark object per screen.** The deep pine *slab* is the single hero. Everything
   else is a pale paper patch. Drama is concentrated, never spread.
3. **Two signals, never more.** Pickled plum = action / selection / focus. Yuzu =
   warmth, live status, and the primary key *on dark pine only*. Warm yellow is not a
   page-level accent.
4. **Pixels where it counts.** The pixel-stitched display face (Array) is reserved for
   headlines, card titles, the timer, stat values and look names — never body copy,
   labels, or anything under ~17px.
5. **Square with a notch.** Corners are 0 (cards, panels) or 2px (controls). The
   signature "rounded corner" is a square **notch** cut out of all four corners with
   `clip-path`.
6. **Hard light.** Shadows are flat, unblurred ink offsets (2 / 4 / 6px). They appear
   only as interaction feedback (hover lift, active press), never as ambient elevation.

---

## 2. Colour

All colour is authored in **OKLCH**. Three anchored hues per theme:

| Role | Hue | Meaning | Where it lives |
| --- | --- | --- | --- |
| Paper | 140–168 (green) | ground | page, card fills, input fields, chart grid |
| Pine / ink | 160–165 (deep green) | structure | text, borders, sidebar, Focus slab, shadows |
| Plum | 352 (red-magenta) | signal | active tab, primary button, focus ring, first app bar |
| Yuzu | 100 (yellow) | warmth | primary button *on pine*, live dot, timers on pine, preview note |

**Chroma floor:** every neutral carries chroma (≥ 0.02) so nothing reads as pure grey,
black, or white. No `#000`, no `#fff`.

### 2.1 Light room (default)

| Token | OKLCH | Notes |
| --- | --- | --- |
| `--color-paper` | `94.5% 0.024 140` | rice-celadon page |
| `--color-paper-2` | `89% 0.034 142` | card patches |
| `--color-paper-3` | `81% 0.042 145` | wells: meter gaps, chart tracks, slider rest |
| `--color-ink` | `21% 0.032 165` | pine-black text, borders, bars |
| `--color-ink-2` | `31% 0.03 165` | secondary text |
| `--color-muted` | `44% 0.03 160` | captions, labels |
| `--color-rule` | `75% 0.038 150` | 1px hairlines, gridlines |
| `--color-scrim` | `15% 0.03 165 / 0.58` | modal backdrop |
| `--color-pine` | `25% 0.045 165` | sidebar, Focus slab |
| `--color-pine-2` | `31% 0.048 165` | hover on pine, tags on pine, rail rest |
| `--color-pine-rule` | `42% 0.04 165` | dashed stitches, rules on pine |
| `--color-panel-ink` | `95% 0.025 140` | text on pine |
| `--color-panel-muted` | `78% 0.035 150` | captions on pine |
| `--color-accent` | `50% 0.19 352` | plum |
| `--color-accent-hover` | `45% 0.19 352` | |
| `--color-accent-ink` | `97% 0.018 100` | text on plum |
| `--color-accent-soft` | `91% 0.045 352` | soft plum wash (completed tags, checks, wearing card) |
| `--color-accent-soft-hover` | `87% 0.06 352` | |
| `--color-accent-deep` | `40% 0.16 352` | text on soft plum |
| `--color-focus` | `55% 0.21 352` | focus ring |
| `--color-yuzu` | `88% 0.145 100` | yuzu key, live dot, progress fill on pine |
| `--color-yuzu-ink` | `24% 0.04 140` | text on yuzu |
| `--color-error` | `48% 0.19 25` | error fill / text |
| `--color-error-ink` | `97% 0.018 100` | text on error |
| `--color-error-soft` | `92% 0.04 25` | error wash |

Hard shadows: `--shadow-card: 4px 4px 0 ink`, `--shadow-lift: 6px 6px 0 ink`,
`--shadow-flat: 2px 2px 0 ink`.

### 2.2 Dark room (`prefers-color-scheme: dark`, scoped `.den-root:not(.high-contrast)`)

Same three hues, inverted lightness:

- paper `19.5% 0.025 168`, paper-2 `24% 0.03 168`, paper-3 `30% 0.035 166`
- ink `94% 0.022 140`, ink-2 `84% 0.025 145`, muted `73% 0.03 150`, rule `37% 0.035 160`,
  scrim `6% 0.02 165 / 0.68`
- pine `29% 0.052 164`, pine-2 `35% 0.055 164`, pine-rule `45% 0.045 164`,
  panel-ink `95% 0.025 140`, panel-muted `80% 0.03 150`
- accent `66% 0.19 352`, hover `72% 0.17 352`, accent-ink `18% 0.04 350`,
  soft `32% 0.08 352`, soft-hover `37% 0.09 352`, deep `88% 0.07 352`, focus `70% 0.19 352`
- yuzu unchanged; error `66% 0.19 25`, error-ink `18% 0.04 25`, error-soft `32% 0.07 25`
- shadows become `oklch(8% 0.02 165)`; `--toast-mark` becomes `accent-soft`.

In dark mode the relationship flips: the page drops to paper L 19.5% while the slab is
pine L 29% (with pine-2 wells at 35%), so the slab reads as a deep-green panel lifted
off the near-black ground. The inset dashed frame, pine-2 wells and the yuzu key carry
the rest. Never let pine and paper share a lightness.

### 2.3 High contrast (`.high-contrast`, a dark room with a yellow signal)

- paper `9% 0.01 165`, paper-2 `14% 0.012 165`, paper-3 `21% 0.014 165`
- ink `98% 0.006 140`, ink-2 `92% 0.008 145`, muted `86% 0.01 150`, rule `74% 0.012 155`,
  scrim `4% 0.008 165 / 0.82`
- pine `17% 0.03 165`, pine-2 `24% 0.035 165`, pine-rule `80% 0.02 155`,
  panel-ink `98% 0.006 140`, panel-muted `90% 0.01 150`
- accent `88% 0.2 98`, hover `94% 0.16 98`, accent-ink `9% 0.01 165`,
  soft `26% 0.06 98`, soft-hover `32% 0.08 98`, deep `95% 0.13 98`, focus `90% 0.12 98`
- yuzu `90% 0.18 100`, yuzu-ink `9% 0.01 165`
- error `72% 0.2 25`, error-ink `8% 0.01 25`, error-soft `26% 0.07 25`
- shadows become pale `oklch(84% 0.02 150)`.

High contrast also changes **structure**, not just colour:

- cards drop the notch and gain `2px solid rule` borders;
- banners drop the notch and gain `2px solid ink` borders;
- the sidebar gets a `2px` right border in panel ink;
- the Focus slab becomes pine-2 with an ink border;
- settings chapters keep no border (they are already open ledger sections);
- look cards get a rule border (accent border when wearing);
- the active nav pip flips to accent-ink for contrast against plum.

### 2.4 Role aliases

Components read role aliases, never palette tokens directly, so themes can re-map:

```css
--btn-soft-bg / --btn-soft-bg-hover / --btn-soft-ink
--btn-danger-bg / --btn-danger-ink
--toast-mark
--field-bg / --field-ink
```

The slab re-maps the same aliases locally (`.focus-card`) to swap plum for yuzu:
`--btn-primary-bg: yuzu`, `--btn-primary-ink: yuzu-ink`, `--btn-ghost-ink: panel-ink`,
`--btn-ghost-hover-bg: panel-ink`, `--btn-shadow: 2px 2px 0 panel-muted`.

---

## 3. Typography

### Faces

| Token | Stack | Role |
| --- | --- | --- |
| `--font-display` | `"Array", "Switzer", ui-sans-serif, sans-serif` | stitched pixel display: h1, card titles, timer, stat values, look names, brand |
| `--font-body` | `"Switzer", "Segoe UI", ui-sans-serif, sans-serif` | body, labels, buttons, inputs, chips, tags |
| `--font-mono` | `ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace` | only keyboard keys and the export JSON |

Mochi bundles the three woff2 files in `src/renderer/src/den/fonts/` (`array-600`,
`switzer-400`, `switzer-600`) with `font-display: swap; font-synthesis: none`; the
`@font-face` rules are in Appendix B. Array and Switzer are Fontshare releases —
confirm the Fontshare licence before redistributing.

### Scale (root 16px)

| Token | Size | Typical use |
| --- | --- | --- |
| `--text-2xs` | 0.75rem / 12px | labels, tags, captions, footer, kbd |
| `--text-xs` | 0.8125rem / 13px | chips, meter heads, small buttons, app times |
| `--text-sm` | 0.875rem / 14px | buttons, body small, settings labels, rows |
| `--text-md` | 0.9375rem / 15px | base body, nav items, looks note |
| `--text-lg` | 1.0625rem / 17px | look names, small card titles |
| `--text-xl` | 1.25rem / 20px | card titles, brand mark |
| `--text-2xl` | 1.5rem / 24px | modal heading, brand name, settings chapter titles |
| `--text-3xl` | 1.75rem / 28px | reserved |
| `--text-display-s` | 2.25rem / 36px | page title on small screens |
| `--text-display` | 2.5rem / 40px | page title |
| `--text-stat` | `clamp(1.25rem, 0.9rem + 0.45vw, 1.5rem)` | stat values |
| `--text-timer` | 4.5rem / 72px | timer, large variant |
| `--text-timer-l` | 5.75rem / 92px | timer on the Focus page |

Rules:

- Array is **always 600** and **never for running text**. Minimum size 17px, except
  stat values at 18px on narrow 3-up rows.
- Display type gets slight negative tracking (`-0.01em`) and tight leading (0.9–1.2).
- Labels, captions, chips, tags and buttons are **sentence case**, Swiss grotesque,
  never uppercase-tracked. Capitalisation of the headline is the headline's own copy.
- All numerals are `font-variant-numeric: tabular-nums` (stat values, timer, meter
  values, number inputs, app times, session minutes, sidebar footer).
- Body copy is 14–15px at 1.4–1.5 line-height; long notes cap at 68ch.

---

## 4. Geometry & material

### 4.1 The notch

A square bite removed from **every** corner — the pixel-art version of a rounded corner.

```css
--notch: 12px;
clip-path: polygon(
  0 var(--notch), var(--notch) var(--notch), var(--notch) 0,
  calc(100% - var(--notch)) 0, calc(100% - var(--notch)) var(--notch), 100% var(--notch),
  100% calc(100% - var(--notch)), calc(100% - var(--notch)) calc(100% - var(--notch)),
  calc(100% - var(--notch)) 100%, var(--notch) 100%,
  var(--notch) calc(100% - var(--notch)), 0 calc(100% - var(--notch))
);
```

| Notch | Applied to |
| --- | --- |
| 16px | Focus slab (`.focus-card`) |
| 12px | cards, modal |
| 8px | banners, toast, look stage (sprite well) |
| 4px | pills, phase tags/chips, look tags, session tags |

Never notch: buttons, inputs, selects, switches, range buttons, nav items, stat blocks.

`clip-path` clips children *and* shadows. Keep notched surfaces flat; place hard
shadows on non-clipped elements (e.g. the look card, the brand mark, buttons).

### 4.2 Borders and rules

| Line | Spec |
| --- | --- |
| Page header | `2px solid ink` bottom rule + `48 × 6px` plum bar sitting on its left end |
| Card head | `1px solid rule` bottom; on pine: `1px solid pine-rule` |
| Stat top | `2px solid ink` |
| Setting row | `1px solid rule` top |
| Session row | `1px solid rule` top |
| Dashed stitch | `1px dashed pine-rule` (slab rounds row, sidebar footer); sidebar seam is a 2px repeating dash (6 on / 8 off) |
| Slab inner frame | `1px dashed pine-rule`, inset 8px |
| Inputs / buttons | `2px` border: ink for ghost/fields, transparent when filled |
| kbd | `1.5px rule`, bottom `3px` |
| Quiet pills | `1.5px rule` inset ring, no fill (`.pill-muted`) |

Radii: panels `0`, controls `2px`, everything else square. No 8/12/16px rounded cards.

### 4.3 Hard shadows

- `--shadow-flat: 2px 2px 0 ink` — hover of primary/danger buttons.
- `--shadow-card: 4px 4px 0 ink` — hover of look cards, brand mark in pine-2.
- `--shadow-lift: 6px 6px 0 ink` — reserved for larger lifted tiles.
- On pine the shadow colour switches to panel-muted / pine-2.

Interaction recipe: hover lifts `translate(-2px, -2px)` and adds the flat shadow;
press returns to `translate(0, 0)` and removes it (or 1px down for buttons).

### 4.4 Functional gradients only

Gradients are allowed only when they *encode* something:

- `.ring` progress fill (yuzu over pine-2 up to `--progress`);
- slider fill (plum over paper-3 up to `--fill`);
- `.banner-recovery` 8px error stripe before the soft error wash;
- `.focus-card` never uses a gradient.

Everything else is a flat fill.

### 4.5 Texture

- `.meter-track` = paper-3 blocks 10px wide separated by 2px paper-2 gaps (stitch ticks).
- `.ring` progress rail = repeating blocks: 10px yuzu/pine rail + 2px pine stitch gap,
  cut by a crisp linear gradient at `--progress`.
- `.sidebar::after` = dashed seam running down the pine spine near its right edge.
- `.chart` / `.hour-strip` gridlines: 1px rule every 32px from the bottom, 2px ink
  baseline.

---

## 5. Space, layout & rhythm

### Spacing scale (4px base, 2px micro)

`2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96` →
`3xs, 2xs, xs, sm, md, md2, lg, lg2, xl, xl2, 2xl, 3xl`.

### Shell

- `.den-root`: CSS grid `208px minmax(0,1fr)`, `height: 100vh`, `overflow: hidden`.
- Sidebar: pine spine, vertical flex, `gap 24`, padding `24 16 16`.
- Main: the scroll container (`overflow-y: auto; overflow-x: hidden`), padding
  `24 40 64`.
- **Ledger width:** header, banners, and every page grid share `max-width: 1180px;
  margin-inline: auto`. The page never stretches wider than a readable ledger, even at
  1920px.
- Header: flex between, baseline-aligned, wrapping; `padding-bottom 16`,
  `margin-bottom 16`, `2px` ink underline, plum `48×6` tab on the left end of the rule.
  Title = page name set by the app copy; subtitle underneath in muted 15px.
  Right meta: notched pills (level, XP).

### Page grids

| Page | Grid | Areas / spans |
| --- | --- | --- |
| Home | 2 cols `1fr / 1.08fr`, gap 16 | `slab agent / slab today / tip tip`; the `.stack` wrappers dissolve with `display: contents`. Without `.card-agent`, `slab today / tip tip`. |
| Focus | 2 cols `1.35fr / 1fr`, gap 16 | `slab session / slab xp / config config` |
| Time | 12 cols, gap 24, align start | today `span 6`, screen-time `span 6`, where `span 4`, hours `span 8`, tool-runs `span 8`, privacy `span 4`; notice strip `1 / -1` |
| Insights | 2 cols `1.3fr / 1fr`, gap 24, align start | chart, stats, streaks stack in the left column; recent sessions in the right; notice `1 / -1`, `max-width 680px` |
| Looks | single column flex, gap 16 | intro note then 3-col look grid, gap 16 |
| Settings | 2 cols `1fr / 1fr`, gap 40, align start | two chapter stacks: Body → Behavior → Presence, and Quiet hours → Coding tools → Shortcuts → Data; open ledger, no card wells |

Sub-grids: `.stat-row` auto-fits `minmax(104px, 1fr)` (3-up on Today cards); `.field-grid`
4 cols; `.look-grid` 3 cols; `.rounds` wraps.

### Breakpoints (max-width)

| Width | Changes |
| --- | --- |
| 1439px | Insights → one column |
| 1279px | Time → 2 cols (today, screen-time full; where/hours/tool-runs/privacy half); large timer → 72px |
| 959px | Home & Focus → one column; stacks become real flex columns, gap 16; tip card becomes flex; field-grid → 2 cols |
| 860px | Shell stacks: sidebar becomes a top bar (brand left, status right, wrapping tab row below); seam hidden; brand mark 32px; nav pips hidden; main height auto; title 36px; Time/Insights/Settings single column; look-grid 2 cols; large timer `clamp(3rem, 15vw, 4.5rem)` |
| 520px | Main padding 16/12/40; cards 16px padding; settings stay edge-to-edge; home tip padding 16; field-grid 1 col; look-grid 1 col; stat-row 2 cols except today's three-up rows, whose values drop to 18px so all three fit; banners align to top |

---

## 6. Component catalogue

Exact Mochi CSS lives in `src/renderer/src/den/den.css`; portable markup and CSS
recipes for applying the system elsewhere are in Appendix A.

### 6.1 Sidebar — the pine spine

- Pine fill; dashed seam on the right: 2px wide, 6px dash / 8px gap, inset 16px top and
  bottom, 10px from the right edge.
- Brand: yuzu square 40px (display face, 20px), hard `4px 4px 0 pine-2` shadow; next to
  it the pet name in Array 24px over a 12px muted tagline ("quiet focus companion").
- Nav: 36px-tall rows, 4px apart, 32px left padding so an 8px status square sits at
  x=12. Rest = panel-muted text + pine-rule square. Hover = pine-2 fill, panel-ink
  text, panel-muted square. Active = full plum fill, cream text, 600 weight, yuzu
  square. Radius 0.
- Focus ring inside the sidebar is yuzu.
- Footer: dashed top rule, 8px dot (yuzu when live), 12px muted text ("Mochi is
  running" / "Preview mode").
- Mobile: brand + status on row 1, wrapping tab row on row 2; pips removed; active tab
  keeps the plum fill.

### 6.2 Pills and tags

All 4px-notched, sentence case, 600, 1.2 leading, nowrap.

| Class | Fill / ink | Height | Use |
| --- | --- | --- | --- |
| `.pill` | paper-2 / ink, 13px | 28px | header meta, counts |
| `.pill-muted` | transparent, inset 1.5px rule, ink-2 | 28px | quiet meta |
| `.phase-tag` | pine-2 / panel-ink, 12px | 28px | phase on the slab |
| `.phase-tag.is-work`, `.phase-chip.is-on` | yuzu / yuzu-ink | 28px | active work session |
| `.phase-chip` | pine-2 / panel-ink, 12px | 28px | status facts under the timer |
| `.session-tag` | paper-3 / ink, 12px | 24px | ledger status ("partial") |
| `.session-tag.is-complete` | accent-soft / accent-deep | 24px | "completed" |
| `.look-tag` | paper-3 / ink, 12px | 24px | "Free" |
| `.look-tag.is-wearing` | accent / accent-ink | 24px | "Wearing" corner badge |

### 6.3 Card (paper patch)

`background: paper-2; padding: 20px; notch 12px; display:flex column; gap:12px; no
border; no shadow.` Card head: title in Array 20px + optional right-side meta, 8px
bottom padding, 1px rule bottom. Cards sitting directly on the page read as pale paper
patches; the page background is the paper.

Variants: `.card-config { gap: 0 }`; settings `.card`s become transparent open
chapters (see 6.12); Focus slab overrides fill/ink.

### 6.4 Focus slab (the signature object)

- Pine fill, panel ink, 16px notch, padding 20.
- **Inset dashed frame:** `::before` inset 8px, 1px dashed pine-rule, pointer-events
  none; children sit above it (`z-index: 1`).
- Slab-local button aliases: primary = yuzu fill / yuzu-ink text, hover = panel-ink
  fill / yuzu-ink text, lift shadow `2px 2px 0 panel-muted`; ghost = panel-ink outline
  and text, hover panel-ink fill with pine text. Focus ring = yuzu.
- Card head rule and card note colours flip to panel ink / pine rule.
- **Timer readout (`.ring`)** — a stitched progress rail, deliberately *not* a 360°
  ring:
  - the block reserves bottom padding for a 12px-tall rail spanning its width;
  - rail background = repeating horizontal ticks (10px blocks + 2px pine stitch gap),
    clipped to `--progress` (set inline from the state 0–100%):
    ```css
    background:
      repeating-linear-gradient(to right, transparent 0 10px, var(--color-pine) 10px 12px)
        left bottom / 100% 12px no-repeat,
      linear-gradient(to right,
        var(--color-yuzu) 0 var(--progress, 0%),
        var(--color-pine-2) var(--progress, 0%) 100%)
        left bottom / 100% 12px no-repeat;
    ```
  - the timer itself is Array 600, `clamp(3rem, 15vw, 4.5rem)` (72px), line-height
    0.95, left-aligned; large variant on the Focus page is 92px, line-height 0.9;
  - caption underneath in panel-muted 13px ("ends at 12:44 PM", "Focus", "Paused").
- `.rounds`: dashed top rule, 12px square pips — rest = pine-2 with an inset 2px
  pine-rule ring; done = panel-muted fill; current = yuzu; right-aligned muted label
  ("Round 2 of 4").
- Home slab: compact readout + full-width primary Pause/Start, ghost End session, a
  small caption ("25 min work, 5 min break."), then rounds.
- Focus slab: large readout, phase chips ("In progress", "Block 3 today"), then a row
  of buttons (Pause primary, Skip ghost, End session ghost → turns danger after arming).
- **Armed destructive action:** first press of a destructive button changes it to
  `.btn-danger` and its label to the confirmation question ("End it? Press again" /
  "Erase app time?"); second press executes; an auto-disarm timer returns it to rest.

### 6.5 Buttons

- Base: inline-flex, min-height 36px, padding 8×16, 2px transparent border, radius 2px,
  Switzer 600 14px, line-height 1.2, nowrap. Hover only on non-disabled; disabled
  opacity 0.45 + not-allowed.
- **Primary** (plum fill, accent-ink text): hover accent-hover + `translate(-2px,-2px)`
  + `2px 2px 0 ink` hard shadow. On pine: yuzu fill.
- **Ghost** (transparent, ink text, ink border): hover ink fill + paper text.
- **Soft** (accent-soft fill, accent-deep text): hover accent-soft-hover. Used for
  "See its history", "Try again", "Show Mochi".
- **Danger** (error fill, error-ink text): hover keeps fill, lifts with flat shadow.
- **Small**: min-height 32px, padding 4×12, 13px.
- Press: `translateY(1px)`, shadow removed.
- One filled (plum) button per action group; secondary actions are ghost or soft. In
  dialogs the confirming action is the only filled button (danger), the escape is ghost.

### 6.6 Banners

Notched 8px, flex between with wrap, padding 12×16, 14px text, bottom margin 24.

- **Preview banner**: yuzu fill, yuzu-ink text, 600 weight, `role="note"` ("Preview
  mode. Mochi isn't running, so the controls are asleep.").
- Recovery: 8px error stripe on the left, then an error-soft wash; `.banner-text` 600
  (the recovery message) over `.banner-path` in ink-2 12px (the data folder), actions on
  the right: soft-small "Open folder" + ghost-small "Dismiss". `role="alert"`.
- Inline error / empty / loading states: same card chrome, with a kind heading, a
  plain sentence and one action ("Try again", "Start a block").

### 6.7 Stats, meters, checklist

- **Stat**: a 2px ink top rule with 8px top padding, then the value (Array 600,
  `--text-stat`, line-height 1) and a 12px muted label beneath. Rows auto-fit; Today
  cards force a persistent three-track grid.
- **Meter** (Energy, Mood): label row 13px 600 with the value right-aligned
  tabular-nums; 8px track made of paper-3 blocks with 2px paper-2 gaps; solid ink fill
  from the left at the value's width. No plum here — the bar is ink.
- **Checklist** (Focus facts): 18px square check well in accent-soft with a plum
  tick drawn from a rotated bordered box (no box outline); 14px text beside it.

### 6.8 Form controls

- **Text / select**: 36px tall, 2px ink border, square (radius 0), paper fill; 14px
  Switzer; select min-width 104px, text input 160px. Number inputs: ink tabular, 600.
  Disabled opacity 0.5. Issue: error border + error-soft fill; message underneath in
  error 12px. No in-field placeholder-as-label.
- **Slider**: 32px hit height; 8px track with 2px ink-2 border, square; filled portion
  plum from the left up to `--fill`; thumb 16×24px solid ink, square, centred on the
  track (margin-top −8px).
- **Reset button**: 32px, 2px ink border, transparent → hover ink fill / paper text.
- **Switch**: square neo-brutal checkbox: track 48×28, 2px ink-2 border, paper-3 fill;
  thumb 20×20 ink-2 at 2,2; checked → plum track and border, accent-ink thumb shifted
  20px. Hit area min-height 32px, input is opacity 0 covering the label. Focus-visible
  ring on the track. (No pill-shaped toggles.)

### 6.9 Segmented range toggle

Paper-3 tray, 2px padding and 2px inner gap; buttons 32px tall, Switzer 600 13px, ink-2
→ hover paper-2 + ink → active ink fill + paper text. Used for "7 days / 30 days".

### 6.10 Charts

- **Bar chart**: 160px plot, bars in a flex row, 2px gaps, fill ink, square tops,
  min-height 2px, bars flex to equal column widths; 2px ink baseline; gridlines every
  32px (1px rule) drawn with `repeating-linear-gradient(to top, transparent 0 31px,
  rule 31px 32px)`. No printed axes; the card's summary sentence below the chart
  carries the finding ("This week: best day was Dec 21, 2 h 30 min."). Native `title`
  tooltip per bar; a visually hidden table mirrors the data for screen readers;
  `role="img"` + descriptive aria-label on the plot.
- **Hour strip**: 104px, 24-column grid, 2px gaps, same gridlines and baseline, ink
  fills.
- **App ledger**: rows of `132px name | 10px track | time`; track paper-3, fill ink
  with min-width 2px, the top-ranked app's fill is plum; time right, tabular, 13px;
  names truncate with ellipsis.
- **Session ledger**: 4-col grid `day | phase (flex, truncates) | minutes right | tag`;
  rows separated by 1px rule, 14px; day bold ink tabular; phase ink-2; minutes ink-2
  tabular; tag notched (completed soft plum, partial paper-3).

### 6.11 Looks (specimen tiles)

3-col grid, gap 16. Card: paper-2, 12px padding, 2px transparent border, square
corners, centre-aligned, gap 12. Hover: ink border, lift `translate(-2px,-2px)` + 4px
hard shadow. Press: back to origin, no shadow. Wearing: accent-soft fill, plum border,
accent-deep text. Stage: 148px-tall paper well with an 8px notch holding a 120×132 sprite. Below it, a
centred stack: name in Array 17px, then the small 4px-notched tag ("Free" on paper-3,
or "Wearing" in plum with accent-ink text). Wearing also flips the name to accent-deep.
Mobile: 2 cols ≤ 860, 1 col ≤ 520.

### 6.12 Settings — open ledger chapters

Settings deliberately breaks the card pattern: two columns, gap 40, chapters sit
directly on paper (transparent, no notch, no padding).

- Chapter head: 10px plum square + Array 24px title, 2px ink rule underneath.
- Rows: flex between, wrap, 12px vertical padding, 1px rule top (first row after the
  head has none). Copy block: 14px 600 label over 12px muted description. Control on
  the right (switch, select, number, reset).
- Number block: 4 fields in a row inside a paper-2 panel, labels above fields, unit
  suffix beside each input.
- Shortcuts: notched kbd keys (mono, 12px, rule border, 3px bottom edge) followed by
  the action sentence.
- Export preview: `<details>`/`<summary>` 14px 600 with plum marker; `<pre>` in paper-2
  with mono 12px, max-height 220px, scrollable.
- Data chapter (bottom of the right stack): soft buttons ("Preview your data", "Save a
  backup.", "Open data folder") plus a small danger button ("Reset everything.") that
  opens the confirmation dialog (section 6.13); the dialog's filled danger button is
  the only filled button in that flow.

### 6.13 Dialog and toast

- **Dialog**: fixed centred backdrop in scrim, 24px padding; modal paper card, 440px
  max, notched 12px, 24px padding (20 top), **8px error top bar**, Array 24px heading,
  14px ink-2 body, right-aligned button row: ghost "Keep my data" + filled danger
  "Erase everything". Entrance: fade backdrop, rise + fade 6px over 220ms. Focus goes
  to the dialog; Escape / backdrop click cancels; focus ring is the global plum.
- **Toast**: fixed bottom-centre 24px, ink background, paper text, notched 8px, 14px
  600 text, 8px square mark before the text (`--toast-mark`: yuzu in light, accent-soft
  in dark, paper in HC), dismiss button 32px with 1.5px currentColor border that
  inverts on hover. z-index 350 (under the modal at 400, tooltips 600). Auto-dismiss
  via host state; errors get a dismiss control.

---

## 7. State matrix

Every data surface is designed for eight states, not just the populated one:

| State | Treatment |
| --- | --- |
| Populated | card grid / charts / ledgers |
| Loading | same card slot, sentence in progress ("Reading your day."), `role="status"` + `aria-live="polite"` |
| Empty | honest explanation + one action; never a blank region |
| Error | plain sentence that says nothing is lost + "Try again" soft button; error styling only on the action/wash, not a red wall |
| Preview | yuzu banner across the top: controls asleep, host not running; pill-focus rings remain |
| Recovery | error-stripe banner: what happened, the folder path, action + dismiss |
| Armed | destructive button relabels to a yes/no question and turns error fill; auto-disarms |
| Modal / toast | as 6.13; toast sits below the scrim so dialogs always win |

State notices live in a dedicated row inside the page grid (`grid-column: 1 / -1`),
laid out as a compact paper patch with an icon-free kicker, one sentence and an action.

---

## 8. Motion

- Durations: micro 120ms, short 220ms, long 420ms.
- Easing: out `cubic-bezier(0.16, 1, 0.3, 1)`, in `cubic-bezier(0.7, 0, 0.84, 0)`,
  in-out `cubic-bezier(0.65, 0, 0.35, 1)`.
- Animate **only opacity and transform** (plus colour/background/border transitions on
  state changes). Keyframes: `den-fade` (opacity), `den-rise` (6px translateY + fade).
- Interaction vocabulary: hover lift `-2px,-2px` + hard shadow; press drops 1px or
  returns to origin and removes the shadow.
- Honour both `prefers-reduced-motion: reduce` and a JS `.reduced-motion` class by
  collapsing all durations to 0.01ms; the host's "Motion level" setting controls this.

---

## 9. Voice & copy

Plain, warm, exact. A calm record-keeper who respects your time.

- **Short declaratives.** Subtitles state purpose in one line: "Where your day went.
  Just the facts." / "The truth about your week, without judgment." / "Small choices.
  Everything stays on this PC." / "One block at a time. Breaks are part of the work."
  / "Six free looks. Switch whenever you like."
- **Sentence case everywhere** — headings, buttons, labels, states, toasts.
- **Own the limits honestly.** "A quiet start. There is nothing to show because
  nothing has happened yet, and there is no 'behind' to catch up to. Finish one block
  and this page starts filling in." / "App time could not be read just now. Nothing is
  missing. Your data is safe."
- **Reassure with facts, not exclamation marks.** "Nothing is missing." "Your data is
  safe." "Erasing clears only app time. Everything else stays."
- **Microcopy teaches the model.** "A block is one stretch of focus: the timer, start
  to end. A round is one block plus its short break. Breaks start on their own. Work
  does not, so you can step away without coming back to a running timer."
- **Buttons are verbs in the user's voice.** "See its history", "Show Mochi", "Change
  in Settings", "Start a block", "Keep my data", "Erase everything"; destructive buttons
  ask the question when armed ("End it? Press again").
- **No jargon, no mascot-speak in UI, no exclamation marks, no emoji.** Mochi is
  referred to by name as a companion, in third person ("Mochi is hanging out.").
- **Errors:** what happened → what it means for your data → next action.

---

## 10. Accessibility

- `:focus-visible` ring: 2px solid plum (`--color-focus`), 2px offset, applied to
  every interactive element; yuzu inside the sidebar and on the pine slab.
- High-contrast theme and both motion settings are first-class, not afterthoughts.
- Charts are `role="img"` with a data-derived label, backed by `.sr-only` tables;
  hidden tables are `position: fixed` so they never create page overflow.
- Toasts use `role="status"`/`aria-live="polite"`; errors use `role="alert"`.
- Arming a destructive button changes its visible label, so the state is not
  colour-only.
- Tagged tag/status text always carries the meaning (not colour alone).
- Touch targets: controls ≥ 32px tall (most 36–40px), nav items 36px, switch hit area
  32px.
- Tabular numerals on every number that can change.
- `overflow-x: clip` on `html, body`, plus `overflow-x: hidden` on the main scroller,
  keeps hard shadows and wide notches from creating horizontal scroll.
- `aria-pressed` on the wearing look tile; `role="timer"` with an explicit label on
  the countdown; `role="progressbar"` with min/max/now on meters.

---

## 11. Porting to another project

Treat this system as a visual layer on top of the target project's own specifications:
keep its product requirements, information architecture, routes, features, data
model, and content; apply these tokens, components, states, and voice to those
screens. Do not copy Mochi's tabs, fields, or wording unless the target product
actually has them.

1. **Pick your three hues.** Keep the paper/pine/plum/yuzu *relationships*: paper is a
   pale tinted ground (L 92–96, C 0.02–0.04); pine/ink is a deep tinted dark
   (L 19–26, C 0.03–0.055) used for the spine and slab; signal is a saturated mid
   (L 45–55, C 0.17–0.21); warmth is a light saturated highlight (L 86–90, C 0.13–0.15)
   used sparingly on dark. Shift hues to fit your domain (e.g. indigo paper + ink
   navy + persimmon signal + celadon glint) without changing the lightness/chroma
   plan. Add a `--color-muted` (L 42–46), `--color-rule` (L 74–78), and paper-2/3
   tints at L 89/81.
2. **Write the three rooms before components:** light, dark (`prefers-color-scheme`
   scoped to your root class), and a high-contrast class. Re-declare role aliases in
   all three. Never leave a token unset in a theme.
3. **Start from the token sheet in Appendix B** (or `src/renderer/src/den/tokens.css`
   in this repo) as your base; rename only if you must, keeping the role → palette
   layering. Copy the three `@font-face` rules and source the woff2 files (Mochi's
   are in `src/renderer/src/den/fonts/`; you can swap in a display face with the same
   stitched/hand-made character while keeping a Swiss body face).
4. **Build in this order:** base floor (`box-sizing`, focus-visible, selection,
   reduced motion, tabular rules, `.sr-only`) → shell (root grid, spine, main scroll,
   1180px ledger, header) → notch utility + card → buttons → forms → data displays →
   overlays. Appendix A follows the same order with copy-paste snippets.
5. **Find your signature object.** Mochi's is the pine slab with the stitched timer
   rail. Another product might make its hero a pine "stage" holding a big stitched
   number, a live audio meter made of blocks, or a ledger strip. It must use only the
   system's ingredients: pine, yuzu signal, Array digits, stitch ticks, dashed inner
   frame, square pips.
6. **Use the two-level layout:** quiet paper cards for facts, one dark slab for the
   thing the user is doing right now; lists and settings become ledgers/chapters
   instead of more cards.
7. **Write the state matrix for every data component** (section 7) and the voice
   (section 9) alongside the CSS.
8. **Test at** 1440, 980×700 (the hero page must fit its equivalent of the slab +
   companion rows without scrolling), 375, 320, plus dark, high-contrast,
   reduced-motion, empty, loading, error.

### Fast palette recipe

```
paper      oklch(94.5% 0.024 H_paper)
paper-2    oklch(89%   0.034 H_paper+2)
paper-3    oklch(81%   0.042 H_paper+5)
ink        oklch(21%   0.032 H_ink)
ink-2      oklch(31%   0.03  H_ink)
muted      oklch(44%   0.03  H_ink-5)
rule       oklch(75%   0.038 H_paper+10)
pine       oklch(25%   0.045 H_ink)
pine-2     oklch(31%   0.048 H_ink)
pine-rule  oklch(42%   0.04  H_ink)
accent     oklch(50%   0.19  H_signal)
accent-soft oklch(91%  0.045 H_signal)
accent-deep oklch(40%  0.16  H_signal)
accent-ink oklch(97%   0.018 90)
yuzu       oklch(88%   0.145 H_warm)
yuzu-ink   oklch(24%   0.04  H_ink)
error      oklch(48%   0.19  25)   /* keep red-ish for danger */
```

Dark: flip paper to L 19–24 at the paper hue family, ink to L 94, pine to L 29–35,
accent to L 66, soft to L 32, deep to L 88. HC: paper L 8–14, ink L 98, accent becomes
a light signal at L 88–90 in the warm hue.

---

## 12. What breaks the spell

- Soft blurred drop shadows, glassmorphism, translucent panels, gradient meshes.
- Rounded 12–20px cards, pill buttons, pill toggles. Use square + notch; switches are
  square.
- More than one signal hue on a page (e.g. plum buttons *and* yuzu buttons in the same
  paper region), or yuzu used as a page-level button fill.
- Array in paragraphs, labels, chips, or below 17px; uppercase tracked eyebrows/labels.
- Pure black/white/grey; un-tinted neutrals.
- Border + notch + shadow all at once on the same patch (pick the material for that
  element; notched surfaces stay flat).
- Two dark slabs on one screen, or letting the slab dissolve into dark mode.
- Charts without a written finding, or decoration-only gradients.
- Copy that cheers, jokes, or scolds; exclamation marks; error walls with no next step.
- Nesting cards inside cards; settings chapters wrapped in card wells.
- Copying Mochi's tabs, timer, XP, data fields, or copy into a project that does not
  have those features; letting this visual layer override the target project's own
  product specification.
- Skipping dark, HC, reduced-motion, empty, error, or armed states.

---

## 13. QA checklist

**Design**
- [ ] One pine slab on the screen; plum appears only for action/selection/focus/wearing.
- [ ] Every card uses paper-2 tint, 12px notch (slab 16px), Array title; no radius.
- [ ] Type roles respected: Array ≥17px only where specified; labels sentence case.
- [ ] Every interactive element has hover, active, focus-visible and disabled states.
- [ ] Hard shadows are crisp offsets and only on lifted/hover elements.

**Content**
- [ ] Every page subtitle states purpose in one plain line.
- [ ] Empty/error/loading each carry a full sentence and an action; nothing is lost.
- [ ] Numbers tabular; destructive actions arm before firing.

**Technical**
- [ ] Tokens for every colour/space/type value; no raw hex/rgb.
- [ ] All three themes resolve every token and alias.
- [ ] No horizontal overflow at 320/360/375/980/1440/1920; the hero page fits 980×700 (Home in Mochi).
- [ ] Chart data available to assistive tech via hidden table or equivalent label.
- [ ] Focus visible on paper, pine, plum and yuzu backgrounds.
- [ ] Reduced motion collapses transitions; no animation relies on layout properties.
- [ ] `prefers-color-scheme` respected automatically; HC class tested separately.

---

## 14. Source map

This document is self-contained: §§ 1–13 define the system, Appendix A holds portable
markup and CSS recipes, and Appendix B holds the complete token and theme sheet. To use
the system in another project, copy this file — it does not depend on the Mochi
repository. The implementation and renders it was extracted from live in this
repository:

| Location | What it is |
| --- | --- |
| `src/renderer/src/den/tokens.css` | exact token sheet from Mochi's Den Design A (palette, type, space, z-index, aliases, fonts) — also reproduced in Appendix B |
| `src/renderer/src/den/den.css` | production stylesheet (~2,100 lines) including HC structural overrides, responsive rules, keyframes |
| `src/renderer/src/den/base.css` | base floor scoped to `.den-root` (box-sizing, focus-visible, selection, tabular numerals, reduced motion) |
| `src/renderer/src/den/DenApp.tsx` | shipped Den app: markup, state handling, copy, dialogs, look tiles |
| `src/renderer/src/den/fonts/` | `array-600.woff2`, `switzer-400.woff2`, `switzer-600.woff2` |
| `.hallmark/after/` | committed render matrix: `tabs-1440`, `tabs-980`, `mobile-375`, `dark-980`, `hc-980`, `state-{empty,error,loading}-980`, `recovery-980`, `ui` (armed focus, modal, toast) |

Provenance: designed through the Hallmark full-depth flow (app screen, editorial
genre, custom theme, light/pixel/chromatic-pink axes, restrained posture) for Mochi's
Den; finish review resolved slab column holding, 980 Home fit, 3-up mobile stats, one
filled dialog button, toast under scrim, full app names, HC pip, and display balance.

---

## Appendix A — Portable markup and CSS recipes

Copy-paste starting points for applying the system to a new project. The full Mochi
stylesheet is in `src/renderer/src/den/den.css`; the snippets below are trimmed to
the transferable anatomy and assume the token sheet in Appendix B.

### A.0 Wiring it up

1. Copy the token sheet from Appendix B and the three woff2 files (Mochi's are in
   `src/renderer/src/den/fonts/`) next to your stylesheet; adjust the `url()` paths
   in the `@font-face` rules.
2. Pick one root class for your app and replace `.den-root` throughout
   (e.g. `.qa-root`). That class owns the theme scopes
   (`.qa-root:not(.high-contrast)` dark media query, `.qa-root.high-contrast`).
3. Add the base floor (see Appendix A.1).
4. Names like `.btn`, `.card`, `.pill`, `.stat`, `.chart` are generic — if you drop
   this into a Tailwind/Bootstrap app, prefix them (`.qa-btn`, `.qa-card`, …) or scope
   under your root class.
5. Tokens are scoped with `:root` + root-class overrides. Keep palette → role aliases
   (`--btn-soft-*`, `--toast-mark`, `--field-*`) redeclared inside every theme block.
6. If you change domain hues, keep the lightness/chroma recipe in §11; never introduce
   untinted greys.
7. Keep the target project's own product structure and content; these snippets supply
   visual building blocks, not a sitemap.

### A.1 Base floor

```css
*, *::before, *::after { box-sizing: border-box; }
html, body { overflow-x: clip; }
.qa-root {
  color: var(--color-ink);
  caret-color: var(--color-accent);
  font-family: var(--font-body);
  font-size: var(--text-md);
  line-height: 1.5;
  font-synthesis: none;
  -webkit-font-smoothing: antialiased;
}
.qa-root ::selection { background: var(--color-accent); color: var(--color-accent-ink); }
.qa-root :focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.qa-root h1, .qa-root h2, .qa-root h3 { margin: 0; font-family: var(--font-display); }
.qa-root p { margin: 0; }
.qa-root button, .qa-root input, .qa-root select { font: inherit; }
.qa-root svg { display: block; }
.qa-root [hidden] { display: none !important; }

/* tabular figures on everything that counts */
.qa-root .stat-value, .qa-root .ring-time, .qa-root .meter-value,
.qa-root .number-input, .qa-root .app-time, .qa-root .pill {
  font-variant-numeric: tabular-nums;
}

.qa-root .sr-only {
  position: absolute; width: 1px; max-width: 1px; height: 1px;
  padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%);
  white-space: nowrap; border: 0;
}
.qa-root table.sr-only { position: fixed; top: 0; left: 0; }

@media (prefers-reduced-motion: reduce) {
  .qa-root *, .qa-root *::before, .qa-root *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Also mirror a JS-toggled `.reduced-motion` class with the same override.

### A.2 Notch utility

```css
.notched {
  --notch: 12px;             /* 16 slab · 12 card/modal · 8 banner/toast/stage · 4 tag */
  clip-path: polygon(
    0 var(--notch), var(--notch) var(--notch), var(--notch) 0,
    calc(100% - var(--notch)) 0, calc(100% - var(--notch)) var(--notch), 100% var(--notch),
    100% calc(100% - var(--notch)), calc(100% - var(--notch)) calc(100% - var(--notch)),
    calc(100% - var(--notch)) 100%, var(--notch) 100%,
    var(--notch) calc(100% - var(--notch)), 0 calc(100% - var(--notch))
  );
}
```

Do **not** combine `.notched` with box-shadows or outlines that must extend outside
the element — `clip-path` cuts them off. Put lifts on a non-clipped wrapper or use
notches only on flat surfaces. High contrast drops the clip and uses 2px borders.

### A.3 Shell

```html
<div class="qa-root">
  <aside class="spine">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">M</span>
      <span class="brand-copy">
        <span class="brand-name">Mochi</span>
        <span class="brand-tag">quiet focus companion</span>
      </span>
    </div>
    <nav class="nav" aria-label="Sections">
      <button class="nav-item is-active" aria-current="page">Home</button>
      <button class="nav-item">Focus</button>
    </nav>
    <div class="spine-foot"><span class="dot is-live"></span><span>Mochi is running</span></div>
  </aside>
  <main class="field">
    <header class="page-head">
      <div>
        <h1 class="page-title">Good afternoon.</h1>
        <p class="page-sub">Mochi is hanging out.</p>
      </div>
      <div class="page-meta"><span class="pill">Level 3</span><span class="pill">340 XP</span></div>
    </header>
    <section class="grid-home">…</section>
  </main>
</div>
```

```css
.qa-root {
  display: grid;
  grid-template-columns: 208px minmax(0, 1fr);
  height: 100vh;
  overflow: hidden;
  background: var(--color-paper);
}
.spine {
  position: relative;
  display: flex; flex-direction: column; gap: var(--space-lg);
  min-height: 0; padding: var(--space-lg) var(--space-md) var(--space-md);
  background: var(--color-pine); color: var(--color-panel-ink); overflow: hidden;
}
.spine::after {                     /* stitched seam down the spine */
  content: ""; position: absolute; top: var(--space-md); bottom: var(--space-md);
  right: 10px; width: 2px; pointer-events: none;
  background: repeating-linear-gradient(to bottom,
    var(--color-pine-rule) 0 6px, transparent 6px 14px);
}
.spine :focus-visible { outline-color: var(--color-yuzu); }
.field {
  min-width: 0; height: 100vh; overflow-y: auto; overflow-x: hidden;
  padding: var(--space-lg) var(--space-xl) var(--space-2xl);
  scrollbar-color: var(--color-muted) var(--color-paper); scrollbar-width: thin;
}
/* ledger width shared by every page */
.page-head, .banner, .grid-home, .grid-focus, .grid-time, .grid-insights,
.page-ledger { width: 100%; max-width: 1180px; margin-inline: auto; }

.page-head {
  position: relative; display: flex; align-items: flex-end; justify-content: space-between;
  flex-wrap: wrap; gap: var(--space-sm) var(--space-lg);
  padding-bottom: var(--space-md); margin-bottom: var(--space-md);
  border-bottom: 2px solid var(--color-ink);
}
.page-head::after {                 /* plum tab sitting on the rule */
  content: ""; position: absolute; left: 0; bottom: -2px;
  width: 48px; height: 6px; background: var(--color-accent);
}
.page-title {
  color: var(--color-ink); font-family: var(--font-display); font-weight: 600;
  font-size: var(--text-display); line-height: 1; letter-spacing: -0.01em;
}
.page-sub { margin-top: var(--space-xs); color: var(--color-muted); font-size: var(--text-md); line-height: 1.4; }
.page-meta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-xs); }

.brand { display: flex; align-items: center; gap: var(--space-sm); min-width: 0; }
.brand-mark {
  display: grid; place-items: center; width: 40px; height: 40px; flex: 0 0 auto;
  background: var(--color-yuzu); color: var(--color-yuzu-ink);
  font-family: var(--font-display); font-weight: 600; font-size: var(--text-xl); line-height: 1;
  box-shadow: 4px 4px 0 var(--color-pine-2);
}
.brand-name {
  color: var(--color-panel-ink); font-family: var(--font-display); font-weight: 600;
  font-size: var(--text-2xl); line-height: 1.1; letter-spacing: -0.01em;
}
.brand-tag { color: var(--color-panel-muted); font-size: var(--text-2xs); line-height: 1.3; }

.nav { display: flex; flex-direction: column; gap: var(--space-2xs); margin: 0; }
.nav-item {
  position: relative; appearance: none; display: flex; align-items: center;
  width: 100%; min-height: 36px; padding: var(--space-xs) var(--space-sm) var(--space-xs) var(--space-lg2);
  border: 0; border-radius: 0; background: transparent; color: var(--color-panel-muted);
  font-family: var(--font-body); font-size: var(--text-md); line-height: 1.2;
  text-align: left; white-space: nowrap; cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.nav-item::before {                 /* 8px status pip */
  content: ""; position: absolute; left: var(--space-sm); top: 50%;
  width: 8px; height: 8px; transform: translateY(-50%); background: var(--color-pine-rule);
}
.nav-item:hover { background: var(--color-pine-2); color: var(--color-panel-ink); }
.nav-item:hover::before { background: var(--color-panel-muted); }
.nav-item.is-active { background: var(--color-accent); color: var(--color-accent-ink); font-weight: 600; }
.nav-item.is-active::before { background: var(--color-yuzu); }

.spine-foot {
  display: flex; align-items: center; gap: var(--space-xs); margin-top: auto;
  padding-top: var(--space-sm); border-top: 1px dashed var(--color-pine-rule);
  color: var(--color-panel-muted); font-size: var(--text-2xs); line-height: 1.3;
}
.dot { width: 8px; height: 8px; flex: 0 0 auto; background: var(--color-pine-rule); }
.dot.is-live { background: var(--color-yuzu); }
```

At `max-width: 860px` the shell stacks: root becomes one column; `.spine` turns into a
two-row top bar (`brand` + status on row 1, wrapping `.nav` on row 2), pips are hidden,
`.field` becomes auto-height. See `src/renderer/src/den/den.css` for the exact overrides.

### A.4 Card

```html
<section class="card">
  <div class="card-head">
    <h2 class="card-title">Today</h2>
    <span class="pill">Tracking on</span>
  </div>
  <p class="tip">…</p>
</section>
```

```css
.card {
  --notch: 12px;
  display: flex; flex-direction: column; gap: var(--space-sm);
  min-width: 0; padding: var(--space-md2);
  background: var(--color-paper-2); color: var(--color-ink);
  clip-path: /* notch polygon, see Appendix A.2 */;
}
.card-head {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: var(--space-xs) var(--space-sm);
  min-width: 0; padding-bottom: var(--space-xs);
  border-bottom: 1px solid var(--color-rule);
}
.card-title {
  color: inherit; font-family: var(--font-display); font-weight: 600;
  font-size: var(--text-xl); line-height: 1.15; letter-spacing: -0.005em;
}
.tip { color: var(--color-ink-2); font-size: var(--text-sm); line-height: 1.5; }
.tip.warn { color: var(--color-error); font-weight: 600; }
```

One card per idea, no nested cards. The page itself is `--color-paper`; cards are one
tint step up (`paper-2`). Settings chapters are the exception — they drop the fill,
notch and padding and sit directly on the page.

### A.5 Buttons

```html
<button class="btn btn-primary">Pause</button>
<button class="btn btn-ghost">End session</button>
<button class="btn btn-soft">See its history</button>
<button class="btn btn-danger">Erase everything</button>
<button class="btn btn-ghost btn-small">Dismiss</button>
```

```css
.btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center;
  gap: var(--space-2xs); min-height: 36px; padding: var(--space-xs) var(--space-md);
  border: 2px solid transparent; border-radius: var(--radius-control);
  background: transparent; color: var(--color-ink);
  font-family: var(--font-body); font-weight: 600; font-size: var(--text-sm); line-height: 1.2;
  white-space: nowrap; cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out),
    border-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out),
    transform var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out);
}
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn:active:not(:disabled) { transform: translateY(1px); box-shadow: none; }

.btn-primary { background: var(--color-accent); color: var(--color-accent-ink); }
.btn-primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
  transform: translate(-2px, -2px); box-shadow: var(--shadow-flat);
}
.btn-ghost { color: var(--color-ink); border-color: var(--color-ink); }
.btn-ghost:hover:not(:disabled) { background: var(--color-ink); color: var(--color-paper); }
.btn-soft { background: var(--btn-soft-bg); color: var(--btn-soft-ink); }
.btn-soft:hover:not(:disabled) { background: var(--btn-soft-bg-hover); }
.btn-danger { background: var(--btn-danger-bg); color: var(--btn-danger-ink); }
.btn-danger:hover:not(:disabled) { transform: translate(-2px, -2px); box-shadow: var(--shadow-flat); }
.btn-small { min-height: 32px; padding: var(--space-2xs) var(--space-sm); font-size: var(--text-xs); }
.button-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-xs); }
```

On dark surfaces, re-map locally instead of writing new colours:

```css
.on-dark {
  --btn-primary-bg: var(--color-yuzu); --btn-primary-ink: var(--color-yuzu-ink);
  --btn-primary-hover: var(--color-panel-ink); --btn-primary-hover-ink: var(--color-yuzu-ink);
  --btn-ghost-ink: var(--color-panel-ink);
  --btn-ghost-hover-bg: var(--color-panel-ink); --btn-ghost-hover-ink: var(--color-pine);
  --btn-shadow: 2px 2px 0 var(--color-panel-muted);
}
```

One filled button per action group. Destructive buttons arm before firing: first
press switches the label to a question and the style to `.btn-danger`; second press
executes; a timeout disarms.

### A.6 Pills, tags, chips

```css
.pill, .tag {
  --notch: 4px;
  display: inline-flex; align-items: center; min-height: 28px;
  padding: var(--space-2xs) var(--space-sm);
  background: var(--color-paper-2); color: var(--color-ink);
  font-family: var(--font-body); font-weight: 600; font-size: var(--text-xs); line-height: 1.2;
  white-space: nowrap; clip-path: /* notch */;
}
.pill-muted { background: transparent; box-shadow: inset 0 0 0 1.5px var(--color-rule); color: var(--color-ink-2); }
.tag { min-height: 24px; padding: var(--space-3xs) var(--space-xs); font-size: var(--text-2xs); background: var(--color-paper-3); }
.tag.is-soft { background: var(--btn-soft-bg); color: var(--btn-soft-ink); }
.tag.is-signal { background: var(--color-accent); color: var(--color-accent-ink); }
.tag.is-warm { background: var(--color-yuzu); color: var(--color-yuzu-ink); }
```

### A.7 Stats, meters, checklist

```html
<div class="stat-row">
  <div class="stat"><span class="stat-value">3</span><span class="stat-label">focus blocks</span></div>
  <div class="stat"><span class="stat-value">1 h 15 min</span><span class="stat-label">focused today</span></div>
  <div class="stat"><span class="stat-value">3</span><span class="stat-label">level</span></div>
</div>

<div class="meter">
  <div class="meter-head"><span>Energy</span><span class="meter-value">82</span></div>
  <div class="meter-track" role="progressbar" aria-label="Energy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="82">
    <span class="meter-fill" style="width: 82%"></span>
  </div>
</div>
```

```css
.stat-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr));
  gap: var(--space-md) var(--space-sm); min-width: 0; }
.stat-row.is-three { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--space-xs); }
.stat { display: flex; flex-direction: column; gap: var(--space-2xs);
  min-width: 0; padding-top: var(--space-xs); border-top: 2px solid var(--color-ink); }
.stat-value { color: var(--color-ink); font-family: var(--font-display); font-weight: 600;
  font-size: var(--text-stat); line-height: 1; letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums; overflow-wrap: break-word; }
.stat-label { color: var(--color-muted); font-size: var(--text-2xs); line-height: 1.3; }

.meter { display: flex; flex-direction: column; gap: var(--space-2xs); }
.meter-head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-xs);
  font-size: var(--text-xs); font-weight: 600; color: var(--color-ink); }
.meter-value { font-variant-numeric: tabular-nums; }
.meter-track { height: 8px; overflow: hidden;
  background: repeating-linear-gradient(to right,
    var(--color-paper-3) 0 10px, var(--color-paper-2) 10px 12px); }
.meter-fill { display: block; height: 100%; background: var(--color-ink); }
```

Three-up stat rows keep all three columns on phones (values 18px ≤ 520px) so no
orphan cell appears.

Checklist item: 18px square `accent-soft` well + plum tick built from a rotated
bordered box (see `.check` in `src/renderer/src/den/den.css`), 14px ink text.

### A.8 Forms

```html
<label class="row">
  <span class="row-copy"><span class="row-label">Let Mochi wander</span>
    <span class="row-desc">Short walks now and then, from wherever you leave them.</span></span>
  <span class="switch"><input type="checkbox" checked><span class="switch-track"><span class="switch-thumb"></span></span></span>
</label>
```

```css
.row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
  gap: var(--space-sm) var(--space-md); padding: var(--space-sm) 0; border-top: 1px solid var(--color-rule); }
.row-copy { display: flex; flex-direction: column; gap: var(--space-3xs); min-width: 0; }
.row-label { color: var(--color-ink); font-size: var(--text-sm); font-weight: 600; line-height: 1.3; }
.row-desc { color: var(--color-muted); font-size: var(--text-2xs); line-height: 1.4; }

/* square switch: 48×28 track, 20×20 thumb, hit area ≥ 32px tall */
.switch { position: relative; display: inline-flex; align-items: center; min-height: 32px; cursor: pointer; }
.switch input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.switch-track { position: relative; display: block; width: 48px; height: 28px;
  background: var(--color-paper-3); border: 2px solid var(--color-ink-2); border-radius: 0;
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out); }
.switch-thumb { position: absolute; top: 2px; left: 2px; width: 20px; height: 20px;
  background: var(--color-ink-2); transition: transform var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out); }
.switch input:checked + .switch-track { background: var(--color-accent); border-color: var(--color-accent); }
.switch input:checked + .switch-track .switch-thumb { transform: translateX(20px); background: var(--color-accent-ink); }
.switch input:focus-visible + .switch-track { outline: 2px solid var(--color-focus); outline-offset: 2px; }

/* fields */
.text-input, .select-input, .number-input {
  min-height: 36px; padding: var(--space-2xs) var(--space-sm);
  background: var(--field-bg); color: var(--field-ink);
  border: 2px solid var(--color-ink); border-radius: 0;
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.3;
}
.text-input:disabled, .select-input:disabled, .number-input:disabled { opacity: 0.5; cursor: not-allowed; }
.number-input { font-weight: 600; font-variant-numeric: tabular-nums; }
.number-input.has-issue { border-color: var(--color-error); background: var(--color-error-soft); }
.field-issue { color: var(--color-error); font-size: var(--text-2xs); line-height: 1.4; }

/* slider: 8px square track, plum fill to --fill, 16×24 ink thumb */
.slider { appearance: none; -webkit-appearance: none; height: 32px; background: transparent; cursor: pointer; }
.slider::-webkit-slider-runnable-track { height: 8px; border: 2px solid var(--color-ink-2); border-radius: 0;
  background: linear-gradient(to right, var(--color-accent) 0 var(--fill, 50%), var(--color-paper-3) var(--fill, 50%) 100%); }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 24px; margin-top: -8px;
  border: 0; border-radius: 0; background: var(--color-ink); }
.slider::-moz-range-track { height: 8px; border: 2px solid var(--color-ink-2); background: var(--color-paper-3); }
.slider::-moz-range-progress { height: 8px; background: var(--color-accent); }
.slider::-moz-range-thumb { width: 16px; height: 24px; border: 0; border-radius: 0; background: var(--color-ink); }

/* segmented range toggle */
.range-toggle { display: inline-flex; gap: var(--space-3xs); padding: var(--space-3xs); background: var(--color-paper-3); }
.range-btn { appearance: none; min-height: 32px; padding: var(--space-2xs) var(--space-sm); border: 0; border-radius: 0;
  background: transparent; color: var(--color-ink-2); font-family: var(--font-body); font-weight: 600;
  font-size: var(--text-xs); line-height: 1.2; white-space: nowrap; cursor: pointer; }
.range-btn:hover { background: var(--color-paper-2); color: var(--color-ink); }
.range-btn.is-active { background: var(--color-ink); color: var(--color-paper); }
.range-btn[aria-pressed="true"] { background: var(--color-ink); color: var(--color-paper); }
```

### A.9 Data displays

```html
<!-- bar chart: always pair with a finding sentence and a hidden table -->
<div class="chart" role="img" aria-label="Focus minutes per day; tallest day 2 h 30 min.">
  <div class="chart-col"><div class="chart-bar" style="height: 72%" title="Mon: 1 h 50 min"></div></div>
  …
</div>
<table class="sr-only">…same numbers…</table>
<p class="tip">This week: best day was Dec 21, 2 h 30 min.</p>
```

```css
.chart {
  display: flex; align-items: flex-end; gap: var(--space-3xs);
  height: 160px; padding-top: var(--space-xs);
  border-bottom: 2px solid var(--color-ink);
  background-image: repeating-linear-gradient(to top,
    transparent 0 31px, var(--color-rule) 31px 32px);
}
.chart-col { display: flex; align-items: flex-end; flex: 1 1 0; min-width: 0; height: 100%; }
.chart-bar { width: 100%; min-height: 2px; background: var(--color-ink); }

/* 24-hour strip */
.hour-strip {
  display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); gap: var(--space-3xs);
  align-items: end; height: 104px; padding-top: var(--space-xs);
  border-bottom: 2px solid var(--color-ink);
  background-image: repeating-linear-gradient(to top,
    transparent 0 31px, var(--color-rule) 31px 32px);
}
.hour-col { display: flex; align-items: flex-end; min-width: 0; height: 100%; }
.hour-fill { display: block; width: 100%; min-height: 2px; background: var(--color-ink); }

/* app ledger: name | bar | time */
.app-row { display: grid; grid-template-columns: 132px minmax(0, 1fr) auto; align-items: center; gap: var(--space-sm); font-size: var(--text-sm); line-height: 1.3; }
.app-name { color: var(--color-ink); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.app-track { display: block; height: 10px; background: var(--color-paper-3); }
.app-fill { display: block; height: 100%; min-width: 2px; background: var(--color-ink); }
.app-row:first-child .app-fill { background: var(--color-accent); }
.app-time { color: var(--color-ink-2); font-size: var(--text-xs); font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }

/* session ledger */
.session-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.session-row { display: grid; grid-template-columns: minmax(52px, auto) minmax(0, 1fr) auto auto;
  align-items: center; gap: var(--space-sm); padding: var(--space-xs) 0;
  border-top: 1px solid var(--color-rule); font-size: var(--text-sm); line-height: 1.3; }
.session-row:first-child { border-top: 0; padding-top: 0; }
.session-row:last-child { padding-bottom: 0; }
.session-day { color: var(--color-ink); font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.session-phase { color: var(--color-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.session-mins { color: var(--color-ink-2); font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
```

Charts carry no printed axes in this system; the finding sentence under the chart and
the `aria-label` carry the meaning. Hover tooltips are native `title` (or a custom
tooltip in ink/paper at `--z-tooltip: 600`).

### A.10 Lift tile (specimen / choice card)

```css
.tile {
  appearance: none; display: flex; flex-direction: column; align-items: center; gap: var(--space-sm);
  min-width: 0; padding: var(--space-sm); background: var(--color-paper-2); color: var(--color-ink);
  border: 2px solid transparent; border-radius: 0; font: inherit; text-align: center; cursor: pointer;
  transition: transform var(--dur-short) var(--ease-out), border-color var(--dur-micro) var(--ease-out),
    background-color var(--dur-micro) var(--ease-out), box-shadow var(--dur-short) var(--ease-out);
}
.tile:hover:not(:disabled) { border-color: var(--color-ink); transform: translate(-2px, -2px); box-shadow: var(--shadow-card); }
.tile:active:not(:disabled) { transform: translate(0, 0); box-shadow: none; }
.tile:disabled { opacity: 0.55; cursor: not-allowed; }
.tile.is-selected { background: var(--color-accent-soft); border-color: var(--color-accent); color: var(--color-accent-deep); }
.tile-well { display: grid; place-items: center; width: 100%; height: 148px; background: var(--color-paper); clip-path: /* notch 8px */; }
```

The tile itself must stay un-notched so hover border + hard shadow render intact;
notch the inner well instead.

### A.11 Signature slab + stitched progress rail

```html
<section class="slab">
  <div class="card-head"><h2 class="card-title">Current session</h2><span class="tag is-warm">Focus</span></div>
  <div class="stitch-block" style="--progress: 38%" role="timer" aria-label="Focus session, time remaining">
    <div class="stitch-inner">
      <span class="stitch-time">18:24</span>
      <span class="stitch-caption">ends at 12:44 PM</span>
    </div>
  </div>
  <div class="button-row"><button class="btn btn-primary">Pause</button><button class="btn btn-ghost">End session</button></div>
  <div class="pips" aria-hidden="true"><span class="pip is-done"></span><span class="pip is-current"></span><span class="pip"></span><span class="pip"></span><span class="pips-label">Round 2 of 4</span></div>
</section>
```

```css
.slab {
  position: relative; --notch: 16px;
  display: flex; flex-direction: column; gap: var(--space-sm); padding: var(--space-md2);
  background: var(--color-pine); color: var(--color-panel-ink);
  clip-path: /* notch 16px */;
  --btn-primary-bg: var(--color-yuzu); --btn-primary-ink: var(--color-yuzu-ink);
  --btn-primary-hover: var(--color-panel-ink); --btn-primary-hover-ink: var(--color-yuzu-ink);
  --btn-ghost-ink: var(--color-panel-ink);
  --btn-ghost-hover-bg: var(--color-panel-ink); --btn-ghost-hover-ink: var(--color-pine);
  --btn-shadow: 2px 2px 0 var(--color-panel-muted);
}
.slab::before { content: ""; position: absolute; inset: 8px; border: 1px dashed var(--color-pine-rule); pointer-events: none; }
.slab > * { position: relative; z-index: 1; }
.slab :focus-visible { outline-color: var(--color-yuzu); }
.slab .card-head { border-bottom-color: var(--color-pine-rule); }
.slab .card-title { color: var(--color-panel-ink); }

.stitch-block {
  padding: var(--space-xs) var(--space-xs) var(--space-md2);
  background:
    repeating-linear-gradient(to right, transparent 0 10px, var(--color-pine) 10px 12px)
      left bottom / 100% 12px no-repeat,
    linear-gradient(to right,
      var(--color-yuzu) 0 var(--progress, 0%),
      var(--color-pine-2) var(--progress, 0%) 100%)
      left bottom / 100% 12px no-repeat;
}
.stitch-inner { display: flex; flex-direction: column; gap: var(--space-2xs); min-width: 0; }
.stitch-time {
  display: block; color: var(--color-panel-ink); font-family: var(--font-display); font-weight: 600;
  font-size: clamp(3rem, 15vw, var(--text-timer)); line-height: 0.95; letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}
.stitch-caption { display: block; color: var(--color-panel-muted); font-size: var(--text-xs); line-height: 1.3; }

.pips { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-xs);
  padding-top: var(--space-sm); border-top: 1px dashed var(--color-pine-rule); }
.pip { width: 12px; height: 12px; background: var(--color-pine-2); box-shadow: inset 0 0 0 2px var(--color-pine-rule); }
.pip.is-done { background: var(--color-panel-muted); box-shadow: none; }
.pip.is-current { background: var(--color-yuzu); box-shadow: none; }
.pips-label { margin-left: auto; color: var(--color-panel-muted); font-size: var(--text-xs); font-variant-numeric: tabular-nums; white-space: nowrap; }
```

The progress value is the only inline style: set `--progress` to 0–100% from state.

### A.12 Banner, dialog, toast

```css
.banner { --notch: 8px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
  gap: var(--space-sm); padding: var(--space-sm) var(--space-md); margin-bottom: var(--space-lg);
  font-size: var(--text-sm); line-height: 1.45; clip-path: /* notch 8px */; }
.banner.is-warm { background: var(--color-yuzu); color: var(--color-yuzu-ink); font-weight: 600; }
.banner.is-alert {
  background: linear-gradient(to right, var(--color-error) 0 8px, var(--color-error-soft) 8px 100%);
}
.banner-copy { display: flex; flex-direction: column; gap: var(--space-2xs); flex: 1 1 240px; min-width: 0; }
.banner-text { font-weight: 600; }
.banner-path { color: var(--color-ink-2); font-size: var(--text-2xs); overflow-wrap: anywhere; }
.banner-actions { display: flex; flex-wrap: wrap; gap: var(--space-xs); }

.backdrop { position: fixed; inset: 0; z-index: var(--z-modal); display: grid; place-items: center;
  padding: var(--space-lg); background: var(--color-scrim); animation: qa-fade var(--dur-short) var(--ease-out); }
.dialog { --notch: 12px; display: flex; flex-direction: column; gap: var(--space-md);
  width: min(440px, 100%); padding: var(--space-md2) var(--space-lg) var(--space-lg);
  background: var(--color-paper); color: var(--color-ink);
  border-top: 8px solid var(--color-error); clip-path: /* notch 12px */;
  animation: qa-rise var(--dur-short) var(--ease-out); }
.dialog h2 { font-family: var(--font-display); font-weight: 600; font-size: var(--text-2xl); line-height: 1.1; }
.dialog p { color: var(--color-ink-2); font-size: var(--text-sm); line-height: 1.5; }
.dialog .button-row { justify-content: flex-end; margin-top: var(--space-xs); }

.toast { --notch: 8px; position: fixed; left: 50%; bottom: var(--space-lg); z-index: var(--z-toast);
  transform: translateX(-50%); display: flex; align-items: center; gap: var(--space-md);
  max-width: min(560px, calc(100vw - 32px)); padding: var(--space-sm) var(--space-md);
  background: var(--color-ink); color: var(--color-paper); font-size: var(--text-sm); font-weight: 600;
  line-height: 1.4; clip-path: /* notch 8px */; animation: qa-fade var(--dur-short) var(--ease-out); }
.toast::before { content: ""; width: 8px; height: 8px; flex: 0 0 auto; background: var(--toast-mark); }
.toast-dismiss { appearance: none; min-height: 32px; padding: var(--space-2xs) var(--space-sm);
  background: transparent; color: inherit; border: 1.5px solid currentColor; border-radius: 0;
  font-family: var(--font-body); font-weight: 600; font-size: var(--text-xs); line-height: 1.2;
  white-space: nowrap; cursor: pointer; }
.toast-dismiss:hover { background: var(--color-paper); color: var(--color-ink); }
.toast :focus-visible { outline-color: var(--toast-mark); }

@keyframes qa-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes qa-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
```

Toast z-index (350) sits below the modal (400) so confirming a dialog always wins.
The dialog heading carries the question ("Reset everything?"); the ghost button is
the safe exit, the filled danger button is the single confirming action.

### A.13 Dark & high contrast hooks

```css
@media (prefers-color-scheme: dark) {
  .qa-root:not(.high-contrast) { /* dark palette + role alias re-declarations */ }
}
.qa-root.high-contrast { /* HC palette + role aliases */ }

/* HC structural overrides, after the base rules */
.qa-root.high-contrast .card { clip-path: none; border: 2px solid var(--color-rule); }
.qa-root.high-contrast .slab { background: var(--color-pine-2); border-color: var(--color-ink); }
.qa-root.high-contrast .banner { clip-path: none; border: 2px solid var(--color-ink); }
.qa-root.high-contrast .spine { border-right: 2px solid var(--color-panel-ink); }
```

### A.14 Porting gotchas

- **`clip-path` eats shadows** — notched patches stay flat; lifted elements are
  un-notched (tile) or wrap a notched inner stage.
- **`:has()` fallback** — the Home grid switches areas when the agent card is absent
  (`.grid-home:not(:has(.card-agent))`). If you need older browsers, add a class from
  JS instead of relying on `:has`.
- **Focus rings inside clipped surfaces** — outer focus rings on cards/tiles get cut
  if the element itself is clipped; put focus on un-clipped interactive elements or
  use `outline-offset: -3px` inside them.
- **Tabular numbers everywhere** — add every numeric class you introduce to the
  `font-variant-numeric` list.
- **Spacing is tokenised** — add a new step to the 4px scale rather than writing raw
  px; the whole rhythm (2/4/8/12/16/24/32/40/48) depends on it.
- **HC drops the notch** — build the high-contrast block *after* the components so its
  `border` overrides win.
- **Fonts** — keep the 600-only rule for the display face; synthesising bold ruins
  the pixel grid. Load Switzer 400 + 600 only.
- **Never** put box-shadows, blur, rounded corners > 2px on controls, uppercase
  tracked labels, or a second accent colour into the system.

---

## Appendix B — Token sheet

Complete token sheet from Mochi's Den Design A: `@font-face` rules, spacing, type,
motion, z-index, all three theme palettes, and role aliases. Copy it as-is and rename
the `.den-root` selectors to your app's root class. The woff2 files themselves live
in `src/renderer/src/den/fonts/` in this repository.

```css
/* Self-hosted faces: Array (display, stitched pixel) and Switzer (body). */
@font-face {
  font-family: "Array";
  src: url("./fonts/array-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
  font-synthesis: none;
}

@font-face {
  font-family: "Switzer";
  src: url("./fonts/switzer-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  font-synthesis: none;
}

@font-face {
  font-family: "Switzer";
  src: url("./fonts/switzer-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
  font-synthesis: none;
}

:root {
  /* Rhythm and type: one fixed app scale, 4px steps. */
  --space-3xs: 2px;
  --space-2xs: 4px;
  --space-xs: 8px;
  --space-sm: 12px;
  --space-md: 16px;
  --space-md2: 20px;
  --space-lg: 24px;
  --space-lg2: 32px;
  --space-xl: 40px;
  --space-xl2: 48px;
  --space-2xl: 64px;
  --space-3xl: 96px;

  --text-2xs: 0.75rem;
  --text-xs: 0.8125rem;
  --text-sm: 0.875rem;
  --text-md: 0.9375rem;
  --text-lg: 1.0625rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.75rem;
  --text-display-s: 2.25rem;
  --text-display: 2.5rem;
  --text-stat: clamp(1.25rem, 0.9rem + 0.45vw, 1.5rem);
  --text-timer: 4.5rem;
  --text-timer-l: 5.75rem;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-micro: 120ms;
  --dur-short: 220ms;
  --dur-long: 420ms;

  --z-base: 1;
  --z-raised: 10;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-sticky-nav: 300;
  --z-modal: 400;
  --z-toast: 350;
  --z-tooltip: 600;

  /* Faces */
  --font-display: "Array", "Switzer", ui-sans-serif, sans-serif;
  --font-body: "Switzer", "Segoe UI", ui-sans-serif, sans-serif;
  --font-mono: ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace;

  /* Rice-celadon paper, pine ink, pickled-plum signal, yuzu warmth. */
  --color-paper: oklch(94.5% 0.024 140);
  --color-paper-2: oklch(89% 0.034 142);
  --color-paper-3: oklch(81% 0.042 145);
  --color-ink: oklch(21% 0.032 165);
  --color-ink-2: oklch(31% 0.03 165);
  --color-muted: oklch(44% 0.03 160);
  --color-rule: oklch(75% 0.038 150);
  --color-scrim: oklch(15% 0.03 165 / 0.58);

  --color-pine: oklch(25% 0.045 165);
  --color-pine-2: oklch(31% 0.048 165);
  --color-pine-rule: oklch(42% 0.04 165);
  --color-panel-ink: oklch(95% 0.025 140);
  --color-panel-muted: oklch(78% 0.035 150);

  --color-accent: oklch(50% 0.19 352);
  --color-accent-hover: oklch(45% 0.19 352);
  --color-accent-ink: oklch(97% 0.018 100);
  --color-accent-soft: oklch(91% 0.045 352);
  --color-accent-soft-hover: oklch(87% 0.06 352);
  --color-accent-deep: oklch(40% 0.16 352);
  --color-focus: oklch(55% 0.21 352);

  --color-yuzu: oklch(88% 0.145 100);
  --color-yuzu-ink: oklch(24% 0.04 140);

  --color-error: oklch(48% 0.19 25);
  --color-error-ink: oklch(97% 0.018 100);
  --color-error-soft: oklch(92% 0.04 25);

  --radius-panel: 0px;
  --radius-control: 2px;
  --shadow-card: 4px 4px 0 var(--color-ink);
  --shadow-lift: 6px 6px 0 var(--color-ink);
  --shadow-flat: 2px 2px 0 var(--color-ink);

  /* Role aliases: resolved per theme on the Den root. */
  --btn-soft-bg: var(--color-accent-soft);
  --btn-soft-bg-hover: var(--color-accent-soft-hover);
  --btn-soft-ink: var(--color-accent-deep);
  --btn-danger-bg: var(--color-error);
  --btn-danger-ink: var(--color-error-ink);
  --toast-mark: var(--color-yuzu);
  --field-bg: var(--color-paper);
  --field-ink: var(--color-ink);
}

/* Dark room: same three colours, inverted lightness. */
@media (prefers-color-scheme: dark) {
  .den-root:not(.high-contrast) {
    --color-paper: oklch(19.5% 0.025 168);
    --color-paper-2: oklch(24% 0.03 168);
    --color-paper-3: oklch(30% 0.035 166);
    --color-ink: oklch(94% 0.022 140);
    --color-ink-2: oklch(84% 0.025 145);
    --color-muted: oklch(73% 0.03 150);
    --color-rule: oklch(37% 0.035 160);
    --color-scrim: oklch(6% 0.02 165 / 0.68);

    --color-pine: oklch(29% 0.052 164);
    --color-pine-2: oklch(35% 0.055 164);
    --color-pine-rule: oklch(45% 0.045 164);
    --color-panel-ink: oklch(95% 0.025 140);
    --color-panel-muted: oklch(80% 0.03 150);

    --color-accent: oklch(66% 0.19 352);
    --color-accent-hover: oklch(72% 0.17 352);
    --color-accent-ink: oklch(18% 0.04 350);
    --color-accent-soft: oklch(32% 0.08 352);
    --color-accent-soft-hover: oklch(37% 0.09 352);
    --color-accent-deep: oklch(88% 0.07 352);
    --color-focus: oklch(70% 0.19 352);

    --color-yuzu: oklch(88% 0.145 100);
    --color-yuzu-ink: oklch(24% 0.04 140);

    --color-error: oklch(66% 0.19 25);
    --color-error-ink: oklch(18% 0.04 25);
    --color-error-soft: oklch(32% 0.07 25);

    --shadow-card: 4px 4px 0 oklch(8% 0.02 165);
    --shadow-lift: 6px 6px 0 oklch(8% 0.02 165);
    --shadow-flat: 2px 2px 0 oklch(8% 0.02 165);

    --btn-soft-bg: var(--color-accent-soft);
    --btn-soft-bg-hover: var(--color-accent-soft-hover);
    --btn-soft-ink: var(--color-accent-deep);
    --btn-danger-bg: var(--color-error);
    --btn-danger-ink: var(--color-error-ink);
    --toast-mark: var(--color-accent-soft);
    --field-bg: var(--color-paper);
    --field-ink: var(--color-ink);
  }
}

/* High contrast: hard pine room, rice text, yuzu signal. */
.den-root.high-contrast {
  --color-paper: oklch(9% 0.01 165);
  --color-paper-2: oklch(14% 0.012 165);
  --color-paper-3: oklch(21% 0.014 165);
  --color-ink: oklch(98% 0.006 140);
  --color-ink-2: oklch(92% 0.008 145);
  --color-muted: oklch(86% 0.01 150);
  --color-rule: oklch(74% 0.012 155);
  --color-scrim: oklch(4% 0.008 165 / 0.82);

  --color-pine: oklch(17% 0.03 165);
  --color-pine-2: oklch(24% 0.035 165);
  --color-pine-rule: oklch(80% 0.02 155);
  --color-panel-ink: oklch(98% 0.006 140);
  --color-panel-muted: oklch(90% 0.01 150);

  --color-accent: oklch(88% 0.2 98);
  --color-accent-hover: oklch(94% 0.16 98);
  --color-accent-ink: oklch(9% 0.01 165);
  --color-accent-soft: oklch(26% 0.06 98);
  --color-accent-soft-hover: oklch(32% 0.08 98);
  --color-accent-deep: oklch(95% 0.13 98);
  --color-focus: oklch(90% 0.12 98);

  --color-yuzu: oklch(90% 0.18 100);
  --color-yuzu-ink: oklch(9% 0.01 165);

  --color-error: oklch(72% 0.2 25);
  --color-error-ink: oklch(8% 0.01 25);
  --color-error-soft: oklch(26% 0.07 25);

  --shadow-card: 4px 4px 0 oklch(84% 0.02 150);
  --shadow-lift: 6px 6px 0 oklch(84% 0.02 150);
  --shadow-flat: 2px 2px 0 oklch(84% 0.02 150);

  --btn-soft-bg: var(--color-accent-soft);
  --btn-soft-bg-hover: var(--color-accent-soft-hover);
  --btn-soft-ink: var(--color-accent-deep);
  --btn-danger-bg: var(--color-error);
  --btn-danger-ink: var(--color-error-ink);
  --toast-mark: var(--color-paper);
  --field-bg: var(--color-paper);
  --field-ink: var(--color-ink);
}
```
