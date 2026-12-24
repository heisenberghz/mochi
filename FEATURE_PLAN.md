# Mochi — the three new features, step by step

This file is our to-do list.

- When you finish a small job, put an `x` in its box: `- [ ]` becomes `- [x]`.
- When you finish a whole step, write one line at the bottom in "Progress".
- Do not tick a box until the checks at the end of that step pass.

Written 29 November 2026. Steps 0–7 are built (the last three features committed by
7 December 2026); Step 8 notes were added 19 December 2026.

---

## The rules we do not break

- This is a Windows app. We are not making a Mac or web version.
- No Rive, no shop, no money, no "unlock everything" button.
- Mochi is one picture file (`assets/pet/mochi.svg`). We never edit that picture by hand.
- The part that does the thinking stays separate from the part that talks to Windows.
  That makes it easy to test without starting the whole app.
- The Den must be easy for everyone to read: clear words, visible focus, no tiny faint text.
  After any screen change, the design checker must report **0 problems**.
- Everything stays on your computer. No account, no internet, no keys.
- For app time we save **only which app was used and for how long**.
  Never what you typed. Never the window title.
- You make the commits. I do not commit anything unless you tell me to.

---

## What we decided

**Screenshot**

Right-click Mochi → **Take a screenshot** → drag a box → the picture is copied.
Press Enter for the whole screen, Escape to cancel.
Nothing is saved as a file, and there is no drawing tool. We also add `Ctrl+Alt+S` as a shortcut.

**Time**

A new tab in the Den called **Time**. It shows how long you used each app today and over
90 days. It never asks you anything and never shows a permission popup. It just notices.
You can turn it off and erase the history whenever you want.

**Your coding tools**

Mochi watches OpenCode, Antigravity, freebuff and Claude.
While one is working she looks busy. When it finishes or needs you, she tells you — even if
you are in another window. A small optional add-on makes "needs you" exact; without it we say
"Still working?" instead of guessing.

One thing still open: left-click on Mochi currently pokes her. I want to keep that and leave
the menu on right-click. Say so if you want it the other way.

---

## One small tidy-up before the three features

The app already asks Windows: "which window is on top right now?" It uses that to hide Mochi
when a game is fullscreen. Two of the new features need the same question.

Right now that code lives in one place and only does one job. We move it into a single home so
all three features ask through the same door. If we don't, Windows gets confused when two parts
of the app try to set up the same question at once.

File: `src/main/win32.ts` — one place that asks Windows questions.

---

## The steps

### Step 0 — Write this plan

- [x] Create this file. *(done 29 November 2026)*

---

### Step 1 — Put the Windows questions in one place

Nothing you can see changes here. This is cleaning, so the next steps are safe.

- [x] Make `src/main/win32.ts` the only place that asks Windows: which window is on top,
      which program owns it, what that program is called, and how long since you last
      touched the mouse or keyboard.
- [x] Make every question return "I don't know" instead of crashing when Windows says no.
- [x] Change the fullscreen check (`src/main/fullscreen-detector.ts`) to use this one place.
- [x] Add small tests for the parts that can be tested without Windows.
- [x] Run the checks. Mochi must look and act exactly the same as before.
- [ ] Commit message: `refactor(main): one Win32 bridge for foreground and input state`

**Checked on the real PC:** the bridge saw VS Code in front, found its process,
and gave the full path `...\Microsoft VS Code\Code.exe`. Time since last input was
reported too. So the questions the next steps depend on really work.

---

### Step 2 — Make room in the save file

Think of the save file as a notebook with a page number on the cover. When we add new pages we
write "version 6" on it, and we teach the app how to bring an older notebook up to date without
throwing anything away.

- [x] Change the version number from 5 to 6 in `src/shared/constants.ts`.
- [x] Add two new parts to the save file: one for app time, one for coding-tool history.
- [x] Write the "old file → new file" step. A version 5 file keeps all its pet, XP, settings and
      focus history; it just gains two empty new parts.
- [x] When loading, ignore bad numbers instead of breaking. Keep at most 90 days of app time
      and 200 tool sessions.
- [x] Add test files for a version 5 file, a version 6 file, a very new file and a broken file.
- [x] Run the checks.
- [ ] Commit message: `feat(data): version 6 for usage and agent history`

**Real files added:** `state-v5.json` and `state-v6.json`. The 90-day and 200-run caps
are checked with 95 days and 205 runs in the tests. Nothing in the Den has changed yet.

---

### Step 3 — Start counting app time, quietly

- [x] Every 5 seconds, ask which app is in front and give it the last 5 seconds.
- [x] If you have not touched the mouse or keyboard for a minute, or the PC is locked or
      asleep, put that time in "Away" instead of blaming an app.
- [x] Turn "Visual Studio Code", "Chrome" and similar names into friendly labels.
      A few common ones get nice names; anything else keeps its file name.
      Never read window titles.
- [x] Throw away days older than 90 days.
- [x] Add the counting code in `src/domain/wellbeing.ts`: 7-day totals, 30-day totals,
      top apps, busiest hour, and a 24-hour picture of the day.
- [x] Connect it to the existing lock / sleep signals so "Away" is honest.
- [x] Add three new ways for the Den to ask the app for this data: get it, switch it off, erase it.
- [x] Tests: changing apps, going away, crossing midnight, old days being dropped.
- [x] Run the checks.
- [ ] Commit message: `feat(wellbeing): track foreground app time locally`

**Working now in the background:** the counting runs while Mochi is open, writes to the save
file every minute, and never reads a window title. The export now includes this data too.
There is still **no screen for it** — that is step 4.

---

### Step 4 — The Time screen

- [x] Add a **Time** tab in the Den, between Focus and Insights.
- [x] Show: total time today, active vs Away, your top three apps as bars,
      a 7-day bar chart, and a strip showing which hours of the day you were at the PC.
- [ ] Draw your finished focus blocks on that strip. No other app can show you
      "two good blocks, but four hours in Chrome".
- [x] When there is nothing yet, say "Nothing recorded yet". Never a blank box or a fake spinner.
- [x] Reuse the chart words from Insights so screen readers can read it too.
- [x] In Settings: one switch to turn tracking off, one plain sentence saying what is saved,
      and an **Erase app time** button with the same two-press safety as ending a session.
- [x] Use the same Paper Den colors and spacing as the rest of the Den.
- [x] The design checker must say 0 problems.
- [ ] Check the Time tab with your own eyes in light mode, dark mode and high contrast,
      then tick this box. The checker cannot see everything a person can.
- [ ] Commit message: `feat(den): the Time tab`

**One honest deviation:** the hour strip currently shows a line with today's focus minutes
and block count beside it, not blocks drawn over the hours. The save file does not record
*which hour* a block finished in, so drawing them on the strip would be a guess. Adding that
is a separate small piece of work (record the hour with each focus session) — not done here.

---

### Step 5 — Screenshot from Mochi's menu

The trick: take the picture **before** showing the dimmed selection screen.
Otherwise we photograph our own dim layer, like taking a photo of a window and getting the
window reflection.

- [x] Add one place in the app that takes a picture of a screen at full size.
- [x] Add simple, testable maths for turning your drag into a rectangle, including moving
      between screens with different text sizes.
- [x] Add a new small window that shows the frozen picture, dimmed, with a box you can drag.
      Enter takes everything, Escape cancels.
- [x] Make one of these windows per monitor. The first drag wins; the rest close together.
- [x] Copy the result to the Windows clipboard. Mochi says "Copied".
      If it fails, say so plainly instead of doing nothing.
- [x] Add **Take a screenshot** to the menu you already get by right-clicking Mochi.
      The menu closes before the picture is taken, so it is not in the picture.
- [x] Add `Ctrl+Alt+S` as a shortcut, and show it in the Den's shortcut list.
- [ ] Try it at 100%, 125% and 150% text size, and with two monitors.
      Some protected video windows may come out black — say that honestly if it happens.
- [x] Run the checks.
- [ ] Commit message: `feat(screenshot): region capture to the clipboard from Mochi's menu`

**Note:** Electron 44 no longer has the old one-line clipboard image call. The app now uses
its newer clipboard item API. That is why the picture is copied as a real PNG item, which
Windows apps can paste. The scaling and two-monitor check still needs your eyes.

---

### Step 6 — Notice what the coding tools are doing (no picture yet)

This is like a detective with three levels of certainty. We tell the truth about which level
we are at instead of pretending we know.

- [x] Add one small "brain" for the states: off, starting, working, needs you, finished, failed.
      Wait a moment before changing her mind, so one quiet second does not look like "needs you".
      Say "finished" only once per run.
- [x] Add two working watchers, with a third deliberately left for later:
  1. **Watch the programs** — see if OpenCode, Codebuff, Claude or Antigravity is running
     and busy. This always works, but it is a guess about "needs you".
  2. **Watch their own files** — OpenCode, Antigravity and Claude each write files while working.
     A growing file means working; quiet after that means finished. This is stronger.
  3. Optional add-on for OpenCode — built: a small plugin file that writes tiny
     start, working, waiting and finish notes to a file Mochi owns. It is added or removed
     only when you flip the Settings switch; your OpenCode config is never edited.
- [x] Do **not** use OpenCode's private web address. I tried it: it refuses our password.
      Depending on it would break whenever OpenCode updates.
- [x] Add the current tool state to what Mochi knows, so both windows can see it.
- [x] Save a short history of tool runs, newest first, at most 200.
- [x] Tests: every state change, the waiting-before-changing rule, and each watcher failing safely.
- [x] Run the checks.
- [ ] Commit message: `feat(agents): detect coding agent activity with tiered confidence`

**Checked on the real PC:** the Windows process list returned 308 processes, found VS Code,
and read its CPU time. So the process watcher has real data to work with. The exact
OpenCode add-on was added later, after step 7.

---

### Step 7 — Mochi reacts and tells you

- [x] When a tool finishes or needs you, and its window is not the one you are looking at:
      show a Windows notification, make Mochi speak, and play the soft chime if sound is on.
- [x] Quiet hours still work. Do not repeat the same alert over and over.
- [x] Mochi uses poses she already has: busy pose while working, wave when she needs you,
      celebrate when it is done. Add a small text tag beside her: "OpenCode · 4m".
      Do not change the picture file.
- [x] On the Den's Home tab: a small card "OpenCode · working · 4m".
      Clicking it takes you to the tool history in Time.
- [x] In Time: today's tool runs with how long they took and how they ended.
- [x] In Settings: which tools to watch, whether to alert, and the **Exact OpenCode alerts**
      switch for the optional OpenCode add-on.
- [x] Design checker 0 problems.
- [ ] Check the pet tag, the Home card and the Settings switches with your own eyes in
      light, dark and high contrast, then tick this box.
- [x] Run the checks.
- [ ] Commit message: `feat(den): agent status on Home and in Time`

**Two honest notes:** the save file moved to version 7 to store the notification switch;
older files gain it with the choice set to "on". The exact OpenCode add-on now has a real
Settings switch: turning it on writes one plugin file, turning it off deletes that file, and
your OpenCode config is never edited. Without the switch on, Mochi still guesses and says so.

---

### Step 8 — Notes and final look

- [x] Update `ROADMAP.md` with what we built.
- [x] Add a short plain-language note: what is saved, that it never leaves your PC,
      and how to erase it. *(added as `PRIVACY.md`, linked from `README.md`)*
- [ ] Final walk-through: light, dark, high contrast, 100–150% text size, two monitors,
      quiet hours on. *(needs your eyes)*
- [ ] If you want, re-run the design review so the score history grows past 29/40.
- [x] Run the checks one last time.
- [ ] Commit message: `docs: roadmap and privacy note for the three new features`

---

## How to check a step is finished

Open a terminal in `D:\pet` and run these. They mean:

- `npm run typecheck` — checks the code makes sense.
- `npm run lint` — checks the code follows our rules.
- `npm test` — runs the tests. There are 329 now (stage 1 removed 13 cosmetic tests; stage 2
  added 14 look-foundation tests); that number must not go down.
- `npm run build` — makes sure the app still builds.
- The last command — checks the Den's design. It must say **0 problems**.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
.opencode\skills\impeccable\scripts\impeccable.cmd detect --json src\renderer\src\den
```

After that, `git status --short` should show only the files that step changed.

---

## What the app saves after step 2

- **App time:** for each day, how long you were there, how long you were Away,
  how long each app had, and a 24-hour picture of the day.
- **Coding tools:** which tools to watch, whether the extra OpenCode add-on is on,
  and a short list of past runs (at most 200).

Nothing else. No titles. No typing. No internet.

The small note in `src/shared/types.ts` is called the API list. It grows from version 1 to 2
because we are adding new questions the Den can ask. Nothing old is removed.

---

## Things that are not perfect (say this in the app)

- App time is only counted while Mochi is running. "Start with Windows" fixes that,
  but we leave it off unless you turn it on.
- Some programs run as administrator and refuse to say their name. We record
  "an administrator program".
- Windows Store apps all look like one program from the outside. We do our best to name them.
- All Chrome tabs count as Chrome. We do not read tab names.
- Some protected video windows come out black in a screenshot.
- The coding tools can change how they save their files. If that happens, Mochi falls back to
  watching the program only, and her wording becomes vaguer. She never crashes or nags.
- freebuff has no status file, so Mochi can never be sure when it needs you.
- We do not use OpenCode's private web address because it refuses our password.

---

## Progress

- **29 November 2026** — Plan written after reading the real code and checking the tools
  installed on this PC. Step 0 done. No code changed, no commit made.
- **29 November 2026 — Step 1 done (not committed yet).** All Windows questions now live in
  `src/main/win32.ts`; the fullscreen check uses them. Real-PC check: saw VS Code in front,
  resolved its path, reported time since last input. Checks: typecheck 0, lint 0,
  266/266 tests, build ok, detector 0. No behaviour change you can see.
- **2 December 2026 — Step 2 done (not committed yet).** Save file is now version 6 with empty
  app-time and tool-history sections. An old file keeps everything it had; bad numbers are
  ignored and the file stays small. Checks: typecheck 0, lint 0, 277/277 tests, build ok,
  detector 0. Nothing visible has changed yet.
- **3 December 2026 — Steps 1 and 2 committed by you.** Both clean in the repository history.
- **3 December 2026 — Step 3 done (not committed yet).** App time is being counted quietly in
  the background every 5 seconds, with Away for idle, lock and sleep, friendly app names,
  90-day retention, and honest Den data functions. No screen yet. Checks: typecheck 0, lint 0,
  305/305 tests, build ok, detector 0.
- **3 December 2026 — Step 4 done except the eyeball check (not committed yet).** The Time tab
  exists with today's totals, 7/30-day chart, top apps, hour strip, privacy controls and honest
  empty/loading/error states. Focus blocks are shown as a count beside the strip, not drawn over
  the hours, because the hour of a finished block is not saved. Checks: typecheck 0, lint 0,
  305/305 tests, build ok, detector 0.
- **4 December 2026 — Step 5 done except the scaling check (not committed yet).** Right-click
  Mochi → Take a screenshot (also Ctrl+Alt+S and the tray menu). The screen is captured before
  the dimmed selection windows appear; drag a box, Enter takes all, Escape cancels, and the
  image goes to the clipboard. Checks: typecheck 0, lint 0, 312/312 tests, build ok, detector 0.
- **6 December 2026 — Step 6 done (not committed yet).** A pure state machine turns watcher
  reports into starting/working/waiting/done, with debounce and one ending per run. Two watchers
  (process + CPU, and tool log files) feed it with explicit confidence. Real-PC check found
  308 processes and read VS Code's CPU time. Checks: typecheck 0, lint 0, 327/327 tests,
  build ok, detector 0. No pet behaviour or screen yet — that is step 7.
- **7 December 2026 — Step 7 done except the eyeball check (not committed yet).** Mochi uses
  her existing poses and a small status tag, alerts only when you are in another app and only
  once per event, and the Den has a Home card, tool-run history and watch/notify switches.
  Save file is version 7. Checks: typecheck 0, lint 0, 328/328 tests, build ok, detector 0.
- **19 December 2026 — Step 8 done except the walk-through and optional design review (not
  committed yet).** `ROADMAP.md` records the three new features and honest gaps,
  `PRIVACY.md` says in plain English what is saved and how to erase it, and `README.md` links
  to it. No app code changed. Checks: typecheck 0, lint 0, 328/328 tests, build ok,
  detector 0.
- **19 December 2026 — Pet looks, stage 1 done (not committed yet).** Outfits, cosmetics
  and the Locker are removed from the app, art, save data, tests and smoke checks; the save
  file is version 8 (migration drops the old equipped list); classic Mochi is regenerated
  plain. Checks: typecheck 0, lint 0, 315/315 tests, build ok, detector 0.
- **19 December 2026 — Pet looks, stage 2 done (not committed yet).** The save file is
  version 9 with one validated `look` field; old files start as classic Mochi, all six look
  IDs and real names are defined once, and the pet brain accepts only known looks for free.
  `pet:setLook` saves and broadcasts a switch straight away, and the sprite carries
  `data-look` while the five unbuilt looks safely fall back to Mochi art until stage 3.
  No Den Looks tab yet. Checks: typecheck 0, lint 0, 329/329 tests, build ok, detector 0.
- **19 December 2026 — Pet looks, stage 3 done (not committed yet).** Darth Vader, Charmander,
  Grogu, Spider-Man (Pixel) and Spider-Man (Chibi) each have their own generated SVG with full
  pose and animation hooks, plus a curled sleeping pose. One shared helper checks classes,
  palette and bounds; every look comes from a small script and the test suite runs the generator
  in check mode so hand edits fail. The sprite registry now points at all five real files.
  Visually inspected light and dark contact sheets at 200x220 plus each look's sleep and celebrate
  states. Still owed: the user's eyes in the real app. Smoke not run yet; stage 4 adds the Den
  Looks tab and restart check. Checks: typecheck 0, lint 0, 349/349 tests, build ok, detector 0.
- **20 December 2026 — Pet looks, stage 4 done except the real-app look (not committed yet).**
  The Den now has a **Looks** tab between Insights and Settings with a lead note and six free
  cards: animated previews, real names, and a quiet `Free` tag; the worn one has a warm stage,
  an accent ring and `Wearing`. Choosing a card saves and broadcasts the look at once and
  leaves XP, level, mood, energy and focus progress untouched; classic Mochi is unchanged.
  Smoke now switches to Grogu, proves the progress fields did not move, and checks the look and
  pet sprite come back after a restart. Visual review in light, dark and high contrast at
  default size, a narrow two-column width and 200% zoom also fixed two theme bugs: the dark
  toast had pale text on its pale inverted background, and the high-contrast room kept a cream
  background glow. Checks: typecheck 0, lint 0, 351/351 tests, build ok, detector 0, smoke all
  phases green. Still owed: your own eyes in the real app.
- **21 December 2026 — Whole-screen pet placement fix (not committed yet).** The pet can now
  be placed anywhere on the display: over the taskbar, against the top and side edges, and
  across monitors. The corner snap and the work-area lock are gone, a drop stays exactly
  where it was left, and at least 48 DIPs of the visible pet stay on screen so she can always
  be grabbed again. Settings now says walks happen from wherever you leave her.
  A follow-up fix made grabbing work again right after a drop: every
  click-through change now goes through one helper that keeps the cursor
  watcher's state in step, and a drop immediately re-checks the pointer so the
  pet does not stay stuck click-through while the cursor is still on her.
  Checks: typecheck 0, lint 0, 358/358 tests, build ok, detector 0, smoke all
  phases green.
- **22 December 2026 — Exact OpenCode alerts add-on and truthful finish timing (not committed
  yet).** Settings now has a real **Exact OpenCode alerts** switch: on writes one plugin file
  to OpenCode's plugins folder and off deletes only that file; OpenCode writes tiny
  start/working/waiting/finish notes to Mochi's data folder and Mochi reacts instantly.
  Guessed OpenCode events are ignored while exact alerts are on; without the add-on a guessed
  finish waits 2 minutes. The state machine now starts a fresh run after done, never records
  a finished run twice, and never lets a weaker signal overrule a stronger one. Checks:
  typecheck 0, lint 0, 385/385 tests, build ok, detector 0, smoke all phases green. Still
  owed: your eyes on the real app with the switch on.
- **23 December 2026 — OpenCode finish note fixed (not committed yet).** A probe of OpenCode
  v2.1.4 showed a turn ends with `session.step.ended` (finish `stop`) and
  `session.execution.succeeded`, never `session.idle` or `session.status`. The add-on now
  listens for the real execution events, with the final `stop` step and the old idle/status
  events as fallbacks, and writes one finish note per turn. The installed plugin was
  refreshed and OpenCode loaded it. Checks: typecheck 0, lint 0, 385/385 tests, build ok,
  detector 0, smoke all phases green. Still owed: your eyes on the real app with the switch
  on.
- _Write one line here each time you finish a step: date, step number, commit name, checks result._
