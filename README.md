<div align="center">
  <img src="docs/readme/hero.png" alt="Mochi — a calm, always-there desktop companion for Windows. The Den Home screen is shown beside Mochi wearing the Spider-Man (Chibi) look, with a speech note saying Hi, I'm Mochi." width="100%">
</div>

<h1 align="center">Mochi</h1>

<p align="center">
  <strong>Know when your coding tool needs you. See where your screen time went.</strong><br>
  Mochi is a small companion who lives in a corner of your desktop and quietly does two useful things well — Mochi is the companion's name; the default look is the cream blob-cat named Mochi, and the other five looks (including Spider-Man (Chibi), worn in the screenshots below) are free costumes for the same companion:
  <strong>tagging coding-tool runs</strong> so you never have to babysit a terminal, and <strong>keeping an honest screen-time ledger</strong> that records only app names and durations — never what you type, open, or write.
</p>

<p align="center">
  Personal-use Windows app · built and run from source · <strong>no installer, auto-update, telemetry, account, or network calls</strong>
</p>

---

## Contents

- [Highlights](#highlights)
- [The coding-tool tag](#the-coding-tool-tag)
- [Screen time: where the day went](#screen-time-where-the-day-went)
- [Also included](#also-included)
- [Private by default](#private-by-default)
- [Run it from source](#run-it-from-source)
- [Quality gates](#quality-gates)
- [How it's built](#how-its-built)
- [Documentation and design records](#documentation-and-design-records)
- [Deliberately not built](#deliberately-not-built)

---

## Highlights

Two features carry Mochi. Everything else is there to support them.

| Highlight | What it does | Why it helps |
| :--- | :--- | :--- |
| **Coding-tool tag** | A small status strip above Mochi shows when OpenCode, Claude, Antigravity, or freebuff is **starting, working, needs you, finished, or stopped** — with elapsed time, so colour is never the only signal. | Long agent runs no longer need babysitting. Glance at the corner instead of staring at a terminal; come back when the tag says *needs you* or *finished*. |
| **Screen time** | The **Time** tab is a plain ledger of the day: at-the-screen / active / away totals, a 7- or 30-day chart, **Where it went** (top apps), **Your hours** (activity by hour), and recent **Tool runs**. | You see where the day actually went — which app, how long — without titles, tabs, keystrokes, or guilt. |

Both are private by construction: the tag never reads your code, prompts, or terminal output, and screen time stores only which app was in front and for how long. Details below; the pet, focus timer, insights, looks, and settings that round Mochi out are collected in [Also included](#also-included).

---

## The coding-tool tag

**Highlight 1 of 2.** Coding agents run for minutes at a time, and the usual way to know they're done is to keep a terminal in sight. Mochi sits above the corner of your desktop wearing a small tag for the run instead: starting, working, needs you, finished, or stopped, with the tool's name and elapsed time beside a shape-and-text state stamp.

| Starting | Working |
| :---: | :---: |
| <img src="docs/readme/tag-starting.png" width="350" alt="Coding-tool tag in the starting state: starting · OpenCode · 0 min, worn by Mochi in the Spider-Man (Chibi) look"> | <img src="docs/readme/tag-working.png" width="350" alt="Coding-tool tag in the working state: working · OpenCode · 2 min, worn by Mochi in the Spider-Man (Chibi) look"> |
| *Mochi notices a run begin.* | *Busy, with elapsed time beside the tool name.* |
| **Needs you** | **Finished** |
| <img src="docs/readme/tag-needs-you.png" width="350" alt="Coding-tool tag in the needs-you state: needs you · OpenCode · 2 min in plum, worn by Mochi in the Spider-Man (Chibi) look"> | <img src="docs/readme/tag-finished.png" width="350" alt="Coding-tool tag in the finished state: finished · Claude · 1 min in yuzu, worn by Mochi in the Spider-Man (Chibi) look"> |
| *A plum tag asks for your attention.* | *A yuzu check marks the finish, with a short sparkle.* |

When a working run finishes, the tag stamps **finished** in yuzu and Mochi does a short sparkle before settling. A run that ends badly shows **stopped**. The tag shares its slot with Mochi's other notes (see [Also included](#also-included)): while a note is up, the tag politely steps aside and returns when the note leaves.

- **Which tools are watched.** OpenCode, Antigravity, Claude, and freebuff are watched by default; each has its own switch in **Settings → Coding tools**. Up to 200 recent runs are remembered and shown as **Tool runs** in the Time tab.
- **How Mochi knows, without reading your work.** Without the add-on, Mochi guesses from whether the tool's process is running and busy, and when the tool's own log or history files were last changed. Mochi never reads what is inside those files — or your code, prompts, or terminal output.
- **Optional Exact OpenCode alerts.** Turning this on writes one small file, `mochi-alerts.js`, into OpenCode's plugins folder (`~/.config/opencode/plugins`). OpenCode then writes short event-only notes — event name and time, nothing else — to `opencode-alerts.jsonl` in Mochi's data folder whenever a turn starts, keeps working, waits for you, or ends. Turning the switch off deletes Mochi's plugin file; Mochi never edits OpenCode's config.
- **Polite alerts.** "Tell me when a tool finishes or needs me" only speaks up while you're in another app and never during quiet hours.

Want to try the tag without launching the app? The interactive preview at [preview.html](preview.html) plays with every tag state (and the notes below) in a normal browser.

---

## Screen time: where the day went

**Highlight 2 of 2.** The Time tab is Mochi's second headline feature: a plain-spoken ledger of where the day went, with a hard boundary around what is collected.

<p align="center">
  <img src="docs/readme/den-time.png" alt="Den Time tab showing today's at-the-screen, active, and away totals; a 7-day screen-time chart; top apps in Where it went; hourly activity in Your hours; recent tool runs; and the top of the Privacy card" width="100%">
</p>

- **Today.** Time at the screen, split into active and away, compared with yesterday. After a minute without mouse or keyboard activity — or while the PC is locked or asleep — time goes to **Away** instead of being blamed on an app.
- **Patterns.** A 7-day or 30-day screen-time chart, **Where it went** (top apps with durations), **Your hours** (active time across the 24-hour clock), and recent **Tool runs** with outcome tags (`done`, `failed`, `abandoned`) — the same runs the coding-tool tag watches live.
- **Only names and durations.** Mochi records which app was in front and for how long. Mochi never saves window titles, tab or page names, or what you type. All Chrome tabs count as Chrome. Some administrator or Store apps may show up as a generic label because Windows won't share their real name.
- **Bounded memory.** App time is kept for 90 days; older days drop off automatically. Counting only happens while Mochi is running — with Start with Windows off, time before you open Mochi is not counted.
- **Clear controls.** **Track app time** can be switched off with one toggle. **Erase app time** (in the Time tab or Settings) asks for a second press and clears only app-time history; your pet, focus history, and settings stay untouched.

---

## Also included

The rest of Mochi is deliberately quiet supporting cast: a charming pet to carry the tag, a gentle focus timer, honest insights, free looks, and plain settings.

### The companion and its notes

Mochi is a transparent, frameless, always-on-top pet overlay. The window is click-through everywhere except Mochi's sprite and any open note, so it never eats a click meant for the app underneath.

- **Drag Mochi anywhere** (the sprite stays clamped to your monitors and settles with a small bounce). **Click to poke, double-click to open the Den, right-click for the menu.** Poking gives a small happy reaction and a mood lift with a daily cap.
- **A small life of its own.** A behaviour brain runs idle looks, ear flicks, stretches, yawns, short walks, waves, focus poses, sleep, and celebrations — shaped by your idle state, its energy and mood, and quiet hours. Mochi naps when you're away; no interaction is ever required to keep the pet alive.
- **The Den** is a regular window (opens at 980×700, minimum 820×580) with six tabs: **Home, Focus, Time, Insights, Looks, Settings**. Closing it hides it to the tray; Mochi keeps running. The tray icon toggles Mochi and carries the same menu as a right-click, and launching a second copy surfaces Mochi and opens the Den instead of starting another app.
- **Paper speech notes and pine nudges** are how Mochi speaks above the sprite: pale paper slips with a plum name tag for greetings, responses, level-ups, notices, and partial-block confirmations, and deep-pine slabs with a yuzu rail for focus and break nudges. They enter in 420 ms, swap or leave in 220 ms (120 ms fades under reduced motion), hold open while you hover or focus them with a 1,500 ms dwell grace, and are exposed as polite ARIA live regions. Unsolicited notes are rate-limited — at most one every five minutes, six per hour — so Mochi nudges once, then stays quiet.

<p align="center">
  <img src="docs/readme/popout-speech.png" width="230" alt="Speech note: Hi, I'm Mochi, with a Start a 25-minute focus button, worn by Mochi in the Spider-Man (Chibi) look">
  <img src="docs/readme/popout-nudge-paused.png" width="230" alt="Paused nudge: You went quiet for a while, so I paused. Carry on? with Resume and End buttons, worn by Mochi in the Spider-Man (Chibi) look">
  <img src="docs/readme/popout-nudge-focus.png" width="230" alt="Focus nudge: 25 minutes. That's a good block., worn by Mochi in the Spider-Man (Chibi) look">
</p>

### Focus timer and Insights, without the guilt

<table>
  <tr>
    <td width="50%"><img src="docs/readme/den-focus.png" alt="Den Focus tab with a large 18:24 focus slab, session checklist, XP note, and editable session lengths for focus, short break, long break, and rounds" width="100%"></td>
    <td width="50%"><img src="docs/readme/den-insights.png" alt="Den Insights tab showing a 7-day focus-minutes chart, totals for focused time, blocks, breaks and active days, current and longest streaks, and recent sessions tagged completed or partial" width="100%"></td>
  </tr>
</table>

- **Focus.** A calm Pomodoro-style timer: 25 min focus / 5 min short break / 15 min long break / 4 rounds by default, every value editable (focus 5–120, short break 1–30, long break 5–60, rounds 2–8). Breaks start automatically; the next work block doesn't, so coming back to a running timer is always your choice. A work phase pauses itself after three minutes without input (breaks are never interrupted), locking the screen or suspending the PC pauses it too, and you'll be asked to **Resume** or **End** when you return — "Carry on by itself" can instead let focus keep running through idle time. Ending a work phase after at least half of it is done still logs the actual minutes and XP as a *partial* block, and ending always takes a second click ("End it? Press again"). A finished work block earns 1 XP per focused minute plus a 5 XP bonus (finished breaks add XP too), sends one toast and a chime, shows a Focus nudge, and celebrates; a finished break shows a Break nudge and celebrates with no toast or chime. Quiet hours rest the toast and chime while the celebration still happens in place.
- **Insights.** 7-day and 30-day views of focus minutes, total focused time, blocks, breaks, active days, and the best day in the range; current and longest streaks; and recent sessions marked `completed` or `partial`. A fresh install gets the quiet-start message — "A quiet start. There is nothing to show because nothing has happened yet, and there is no 'behind' to catch up to. Finish one block and this page starts filling in." — with a **Start a block** button. Charts are backed by hidden data tables and explicit labels, and timer, stat, meter, and ledger numerals use tabular figures.

### Looks, settings, and shortcuts

<table>
  <tr>
    <td width="50%"><img src="docs/readme/den-looks.png" alt="Den Looks tab showing six free looks: Mochi, Darth Vader, Charmander, Grogu, Spider-Man (Pixel), and Spider-Man (Chibi)" width="100%"></td>
    <td width="50%"><img src="docs/readme/den-settings.png" alt="Den Settings tab showing Body, Behavior, and Presence on the left, with Quiet hours and Coding tools on the right" width="100%"></td>
  </tr>
</table>

- **Six looks, all free.** Mochi, Darth Vader, Charmander, Grogu, Spider-Man (Pixel), and Spider-Man (Chibi) — the look worn in this README's screenshots. Switching only changes how the pet looks; XP, level, mood, energy, and focus stay exactly the same, and there is no shop or currency. Each look is a generated pixel-art SVG in `assets/pet/`, animated with CSS keyframes and sized on crisp pixel steps (0.75×, 1×, 1.25×, 1.5× in Settings); the generators live in `scripts/`.

<details>
<summary><strong>See all six looks at idle, and every look asleep and celebrating</strong></summary>

<br>

<p align="center">
  <img src="docs/readme/looks-idle.png" alt="All six looks at idle: Mochi, Darth Vader, Charmander, Grogu, Spider-Man (Pixel), and Spider-Man (Chibi)" width="64%">
</p>

| Mochi · Darth Vader · Charmander | Grogu · Spider-Man (Pixel) · Spider-Man (Chibi) |
| :---: | :---: |
| <img src="docs/readme/looks-states-1.png" width="100%" alt="Mochi, Darth Vader, and Charmander in idle, sleep, and celebrate poses"> | <img src="docs/readme/looks-states-2.png" width="100%" alt="Grogu, Spider-Man (Pixel), and Spider-Man (Chibi) in idle, sleep, and celebrate poses"> |

</details>
- **Settings** covers: **Body** (rename the pet — up to 20 characters — pet size, reset to 1×); **Behavior** (wander, sound, Motion level Follow Windows / Reduced / Full, Carry on by itself); **Presence** (Start with Windows as a best-effort login item, High contrast Den, Hide in fullscreen apps, Pause when the computer is locked — on by default); **Quiet hours** (on by default 22:00–07:00, adjustable by the hour, able to cross midnight; suppresses toasts and chimes); **Coding tools** (the switches in [The coding-tool tag](#the-coding-tool-tag)); **Shortcuts**; and **Data & privacy** (Track app time, Erase app time, Preview your data, Save a backup…, Open data folder, Reset everything…).
- **Global shortcuts** work while another app is in front: <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd> show/hide Mochi, <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> start/pause focus, <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd> open the Den, <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> region screenshot. If another app already owns one, Settings warns you and the tray menu still works. The tray and right-click menus carry the same actions: start/pause/stop focus, **Make Mochi walk**, **Bring Mochi here**, **Nap** / **Wake Mochi**, **Take a screenshot**, **Open Den**, **Hide/Show Mochi**, and **Quit Mochi**.
**Region screenshots.** Press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> (or choose **Take a screenshot** from the tray or Mochi's right-click menu), drag a rectangle over any part of the screen, and that selection is copied to the Windows clipboard as a PNG with a small "Copied to clipboard." notice. Mochi never saves the image as a file, keeps no copy, and never reads your clipboard.
- **Themes and accessibility, briefly.** Light and dark follow Windows, with a High contrast Den option; reduced motion (system, on, or off) stops roaming, quiets the pet and Den, and collapses transitions — pop-outs included. Controls are keyboard-operable with visible focus rings, dialogs trap focus and return it, destructive buttons arm in place and change their label, status is never carried by colour alone, and the layout reflows down to narrow widths.

---

## Private by default

This matters most for the two headline features, and Mochi is built to be inspectable rather than trusted on faith. Mochi's memory is one file on this PC — `state.json` in Electron's per-user data folder (open it from **Settings → Data & privacy → Open data folder**).

<p align="center">
  <img src="docs/readme/den-reset-dialog.png" alt="Reset everything? confirmation dialog over the Settings screen in the dark theme, offering Keep my data or Erase everything" width="60%">
</p>

- **What Mochi saves.** Your pet's name, size, placement, energy, mood, XP and level; your settings; focus history, daily minutes, breaks, and streaks; app time and up to 200 recent tool runs for Time; which coding tools you watch; and whether you've seen the welcome note.
- **What Mochi never does.** No account, sign-in, cloud sync, ads, analytics, telemetry, uploads, or usage report sent anywhere. The app does not connect to the internet; external links are restricted to an allowlist and open only in your browser. Mochi never records what you type, never reads your documents, code, prompts, or terminal output, and never reads log/history file contents — only activity and modification times.
- **Screenshots stay yours.** Captures go only to the clipboard. No file, no copy kept, no clipboard reading.
- **Backups and reset are explicit.** **Preview your data** shows the exact JSON an export writes. **Save a backup…** writes a copy only where you choose. **Reset everything…** opens a labelled confirmation dialog and erases every level, minute, and setting — with no undo. **Erase app time** clears only app time. Turning off Exact OpenCode alerts deletes Mochi's plugin file; turning off a watched tool stops new runs being recorded for it.
- **The full policy in plain English** is in [PRIVACY.md](PRIVACY.md).

---

## Run it from source

Mochi is a personal-use Windows app, distributed as source only. There is no installer, signed build, auto-update, or packaged release artifact in this repository.

**Requirements:** Windows, Node.js `>=22.12.0`, npm, and a normal Windows desktop session for the pet overlay and smoke harness.

```powershell
npm install
npm run dev        # Mochi appears in the corner of your desktop
```

Open the Den by double-clicking Mochi, using the tray menu, or pressing `Ctrl+Alt+D`.

```powershell
npm run build      # production build into out/
npm run preview    # run the built app
```

The **Start with Windows** switch in Settings stores the preference and calls Electron's login-item API as a best effort; as the UI itself notes, it applies once Mochi is installed as an app (this repo ships source only).

---

## Quality gates

```powershell
npm run typecheck   # strict TypeScript, node + web projects
npm run lint        # ESLint, flat config
npm test            # Vitest: 25 files, 385 tests
npm run build       # electron-vite production build
npm run smoke       # two-phase real Electron smoke run
```

`npm run smoke` needs the build output (`npm run build`) and a real Windows desktop. It launches the built app twice against a clean temporary profile (`%TEMP%\mochi-smoke`), leaving your real data untouched. It checks pet and Den window flags, renderer mounting and non-empty captures, sprite/click-target alignment, all six Looks and the live look switch, the focus start/pause/stop flow, screen-corner placement and drop position, that a hidden pet keeps living, reduced motion and walk speed, welcome-message ownership, pause on suspend and lock (staying paused after wake and unlock), and restart recovery of a session that returns paused with its remaining time, length, and look. Ignored `smoke-*.json` / `smoke-*.png` result and capture files are written to the repo root for inspection.

---

## How it's built

Architecture in one line: **the main process decides, the renderers draw.**

```text
Renderers (sandboxed, no Node)     Main process (all decisions)            OS / disk
pet · den · capture ─ typed IPC ─> controller · agents · usage tracker
                    <─ snapshots ─ windows · store · capture
                                   │      │
                                   │      ├─ Electron APIs ─> windows, tray, hotkeys, notifications
                                   │      ├─ koffi (Win32) ──> foreground window, process, idle
                                   │      └─ store ──────────> atomic state.json (schema v9)
                                   │
                                   └─ pure TypeScript domain core (no Electron / React / Node I/O)
                                      focus · behaviour brain · insights · quiet hours · schema
```

| Layer | Choice | Notes |
| --- | --- | --- |
| Shell | Electron 44 | Main process owns state, tray, hotkeys, notifications, windows |
| UI | React 19 + TypeScript 5.9 (strict) | Pet overlay, Den, region-capture overlay |
| Build | electron-vite 6 + Vite 7 | `npm run dev`, `build`, `preview` |
| Contracts | Zod 4 | Typed IPC and persisted-schema validation |
| Native bridge | [koffi](https://github.com/Koromix/koffi) 3 | One Win32 home for window, app, idle, and process questions |
| Data | Versioned JSON store (schema v9) | Atomic writes, corruption recovery, migrations |
| Art | Generated pixel-art SVG + CSS keyframes | Six looks in `assets/pet/`, written by scripts |
| Fonts | Array + Switzer, self-hosted `.woff2` | No external font requests |
| Tests | Vitest 4 + `scripts/smoke.mjs` | Pure-domain unit tests and a real desktop smoke harness |

- The domain core in `src/domain/` is pure TypeScript with no Electron, React, or Node I/O imports. The main process feeds it contexts and persists its outputs.
- Renderers run with `contextIsolation`, `sandbox`, no Node integration, denied permission requests, and a strict production CSP (`default-src 'self'`, no inline/eval scripts). Navigation is locked down and external links are allowlisted.
- The pet overlay's hit testing uses the same geometry as the renderer, with hysteresis and a short exit delay so the interactive/click-through switch doesn't flicker at the edges.
- The pet window uses a transparent Chromium surface; the Den uses standard window chrome. Both load from the same built renderer bundle, with separate surfaces selected by query parameter.

### Repository layout

```text
.
├─ src/
│  ├─ domain/            # Pure TS: focus timer, pet brain, insights, quiet hours, persistence schema, agent/capture logic
│  ├─ main/              # Electron main: controller, store, windows, capture, usage tracker, Win32 bridge
│  │  └─ agents/         # Coding-tool watchers and the optional OpenCode add-on
│  ├─ preload/           # contextBridge API for pet, Den, and capture surfaces
│  ├─ shared/            # Constants, Zod contracts, geometry, look metadata, CSP, shared types
│  └─ renderer/src/
│     ├─ den/            # Home, Focus, Time, Insights, Looks, Settings + tokens/fonts
│     ├─ pet/            # Pet sprite overlay, speech notes, nudges, coding-tool tag
│     └─ capture/        # Region screenshot overlay
├─ assets/pet/           # Generated pixel-art SVG sprites for all six looks
├─ scripts/              # Art/icon generators and the two-phase desktop smoke harness
├─ docs/                 # Original v1 spec, architecture, ADRs, design records, README images
├─ .hallmark/after/      # Committed Den design specimens (light, dark, high contrast, mobile, states)
├─ look-sheets/          # Committed sprite state sheets
├─ preview.html          # Interactive browser preview of pop-outs and tag
├─ PRODUCT.md            # Product positioning, principles, brand commitments
├─ PRIVACY.md            # What Mochi saves and how to erase it
├─ ROADMAP.md            # Live working roadmap and build log
└─ README.md
```

---

## Documentation and design records

- [PRODUCT.md](PRODUCT.md) — who Mochi is for, what Mochi optimizes for, brand commitments, and evidence boundaries.
- [PRIVACY.md](PRIVACY.md) — the authoritative plain-English account of what is saved, when app time counts, and how to erase it.
- [ROADMAP.md](ROADMAP.md) — the living roadmap and truthful build log, including what is parked.
- [docs/README.md](docs/README.md) — reading paths into the original v1 specification (`docs/01`–`06`). It is kept as history and as a requirement catalogue.
- [docs/03-design/quiet-almanac.md](docs/03-design/quiet-almanac.md) — the shipped Den design system and implementation playbook: tokens, components, states, motion, voice, accessibility, and porting rules.
- [docs/04-adr/README.md](docs/04-adr/README.md) — architecture decision records (including ADR-0010, generated SVG + CSS sprites superseding the Rive runtime).
- [preview.html](preview.html) — interactive pop-out and tag preview in one self-contained page.
- [.hallmark/after/](.hallmark/after) — committed Den specimens for light, dark, high-contrast, narrow, empty, loading, and error states.
- [look-sheets/](look-sheets) — committed sheets showing looks in idle, sleep, and celebrate poses.
- [docs/readme/](docs/readme) — the images used in this README.

**About the screenshots:** the Den images are committed renders from `.hallmark/after/`; the pop-out and coding-tag captures show the real built renderer driven by test fixtures, wearing the Spider-Man (Chibi) look; the hero is composed from the app's real Den Home screenshot and the generated Spider-Man (Chibi) sprite art. The hero illustration reflects the shipped UI, not a mock-up of unbuilt features.

**A note on the name:** Mochi started life in a repository called `virtual_pet` — the simplest honest description of what it was. The companion was always Mochi, and the app keeps the name it was born with.

---

## Deliberately not built

Mochi is a personal app, so some ideas in the original spec and roadmap stay parked:

- **No installer, signing, or auto-update.** No NSIS installer, code signing certificate, staged rollout, or update hosting. Run from source.
- **No telemetry or accounts.** No analytics, diagnostics upload, cloud sync, sign-in, ads, or usage reporting.
- **No surveillance coaching.** No app blocking, keystroke logging, window-title capture, or guilt-driven coaching.
- **No Rive runtime or binary art pipeline.** The generated SVG + CSS sprite renderer replaced it (ADR-0010).
- **No shop, currency, or paid looks.** All six looks are free and cosmetic only.
- **No localization yet.** English only.
