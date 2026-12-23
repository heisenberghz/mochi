# Privacy — what Mochi saves and how to erase it

Mochi is a personal desktop pet. Everything she remembers stays on this PC. There is no
account, no sign-in, no ads, and no usage report sent anywhere. She does not connect to the
internet.

## What she saves

Mochi keeps her memory in one file on this PC, called `state.json`. It holds:

- **Your pet:** her name, size, where she stands on screen, her energy and mood, your level
  and experience, and whether you have seen her welcome message.
- **Your settings:** sound, movement, quiet hours, shortcuts, and the switches for app time
  and coding tools.
- **Your focus history:** the timer settings, finished and partial focus sessions, minutes
  per day, breaks, and streaks.
- **App time for the Time tab:** for each of the last 90 days, how long the screen was
  active, how long you were away, how long each app was in front, and how much active time
  fell in each hour of the day. Only the app's name and the time are saved. Mochi never
  saves window titles, tab or page names, or what you type. All Chrome tabs count as Chrome.
- **Coding tools:** which tools you asked her to watch, whether she may alert you, and up to
  200 recent runs. Each run saves the tool's name, when it started and ended, how it ended
  (finished, stopped, or abandoned), and how sure Mochi was. To notice a tool working, she
  checks whether its program is running and busy, and when the tool's own log or history
  files were last changed. She never reads what is inside those files.
- **The optional OpenCode add-on:** when you turn on **Exact OpenCode alerts** in Settings,
  Mochi writes one small file, `mochi-alerts.js`, into OpenCode's own plugins folder. OpenCode
  then writes a short note to `opencode-alerts.jsonl` in Mochi's data folder when a run
  starts, keeps working, waits for you, or ends. Those notes hold only the event name and
  time — never code, prompts, or terminal output. Turning the switch off deletes Mochi's
  plugin file. Mochi never edits your OpenCode config files.

Screenshots are different. A screenshot goes onto the Windows clipboard so you can paste it.
Mochi does not save it as a file and keeps no copy. She never reads your clipboard.

Mochi never records what you type, and she never reads your documents or the contents of
your coding tools' files.

## When app time counts

App time is counted only while Mochi is running. If "Start with Windows" is off (the
default), time before you open her is not counted.

After a minute with no mouse or keyboard activity, or while the PC is locked or asleep, the
time goes into "Away" instead of being blamed on an app.

Some programs run as administrator or come from the Windows Store and will not say their
real name. Those may show up as "an administrator program" or a generic label. Mochi keeps
at most 90 days of app time; older days are dropped automatically.

## How to erase it

- **Erase app time only:** open the Den, go to the Time tab's Privacy card or to Settings →
  Data & privacy, and press **Erase app time** twice. This clears only app-time history.
  Your pet, focus history, and settings stay. Turning off **Track app time** stops new
  counting.
- **Erase everything:** in Settings → Data & privacy, press **Reset everything…**, then
  **Erase everything**. This removes the pet's level and mood, focus history, app time,
  tool-run history, and settings, and starts fresh. There is no undo.
- **Erase tool-run history on its own:** there is no separate erase button for it yet.
  Switching a tool off in Settings stops new runs for that tool being watched; past runs
  stay until you reset everything.
- **Erase the OpenCode add-on:** turn off **Exact OpenCode alerts** in Settings → Coding
  tools. Mochi deletes its plugin file from OpenCode's plugins folder and stops listening.
  You can also delete `mochi-alerts.js` from `~/.config/opencode/plugins` yourself.
- **Erase the file yourself:** Settings → Data & privacy → **Open data folder** shows where
  `state.json` lives. Close Mochi and delete or move that file if you want it gone from
  outside the app. Mochi starts with a fresh file next time. The add-on's notes file,
  `opencode-alerts.jsonl`, sits in the same folder and is emptied every time Mochi starts;
  deleting it is harmless.
- **Backups:** **Save a backup…** writes a copy wherever you choose. That copy is yours and
  stays where you put it; delete it yourself if you do not want it.
- **Screenshots:** these leave no file behind in Mochi. If you pasted one somewhere, delete
  it in that app.

## What never happens

Mochi has no account, no cloud sync, no analytics, and no uploads. She does not send your
pet, settings, app time, focus history, tool runs, or screenshots anywhere.
