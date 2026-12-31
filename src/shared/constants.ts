export const PET_WINDOW = { width: 320, height: 360 } as const;

/**
 * How much bigger the hit region grows when the cursor is moving onto the
 * pet, so it does not flicker at the edge.
 */
export const HIT_HYSTERESIS = 8;
export const INTERACTIVE_EXIT_DELAY = 150;

/**
 * How often the main process polls the real cursor to throw the
 * interactive/click-through switch. Fast enough that hovering in feels
 * instant, slow enough to be invisible in the process budget.
 */
export const CURSOR_WATCH_INTERVAL_MS = 100;

export const DRAG_THRESHOLD = 4;
export const CLICK_MAX_DURATION = 400;

/**
 * Pop-out motion timings. Both the renderer's CSS variables and its timers
 * read these, so what the eye sees and what the state machine counts down can
 * never drift apart.
 */
export const POPOUT_ENTER_MS = 420;
export const POPOUT_SWAP_MS = 220;
export const POPOUT_EXIT_MS = 220;
export const POPOUT_REDUCED_MS = 120;
/** How long the pointer or focus keeps a note up after it leaves. */
export const POPOUT_DWELL_GRACE_MS = 1500;
/** How long the working → finished stamp celebration lasts. */
export const POPOUT_FINISH_MS = 520;

/** How long the pet takes to settle after being put down. */
export const SETTLE_DURATION_MS = 250;

export const SLEEP_AFTER_IDLE_SECONDS = 600;
export const QUIET_SLEEP_AFTER_IDLE_SECONDS = 300;

export const WALK_INTERVAL_MIN_MS = 90_000;
export const WALK_INTERVAL_MAX_MS = 240_000;
export const WALK_DURATION_MIN_MS = 2600;
export const WALK_DURATION_MAX_MS = 5200;
export const WALK_SPEED_DIP_PER_SECOND = 70;

/**
 * The six looks the pet can wear. They are all free and can be switched at
 * any time; the first one is the classic Mochi everyone starts with.
 */
export const LOOKS = [
  { id: 'mochi', label: 'Mochi' },
  { id: 'darth-vader', label: 'Darth Vader' },
  { id: 'charmander', label: 'Charmander' },
  { id: 'grogu', label: 'Grogu' },
  { id: 'spider-man-pixel', label: 'Spider-Man (Pixel)' },
  { id: 'spider-man-chibi', label: 'Spider-Man (Chibi)' },
] as const;

export type LookId = (typeof LOOKS)[number]['id'];

export const LOOK_IDS: readonly LookId[] = LOOKS.map((look) => look.id);

export const DEFAULT_LOOK: LookId = 'mochi';

export function isLookId(value: unknown): value is LookId {
  return typeof value === 'string' && LOOK_IDS.some((id) => id === value);
}

/**
 * The steps the pet can be scaled to.
 *
 * These are not free choices: the sprite is pixel art on an 8-unit cell, and
 * each step below lands every cell on a whole number of screen pixels (6, 8,
 * 10 or 12), so Mochi stays crisp. Anything between the steps blurs her.
 */
export const PET_SCALES = [0.75, 1, 1.25, 1.5] as const;
export type PetScale = (typeof PET_SCALES)[number];

/**
 * What one paw cycle is worth in ground distance. Two steps happen inside it
 * — one near paw and one far paw lift together in a trot.
 */
export const WALK_STRIDE_DIP = 63;

/**
 * How long one paw cycle takes, so the stride and the window glide agree:
 * the pet's feet cover exactly the ground the window moves in that time.
 */
export const WALK_CYCLE_MS = Math.round((WALK_STRIDE_DIP / WALK_SPEED_DIP_PER_SECOND) * 1000);

export const BEHAVIOR_TICK_MS = 500;
export const FOCUS_TICK_MS = 1000;
export const SESSION_ENERGY_DRAIN_MS = 600_000; // 1 energy per 10 min awake
export const SESSION_ENERGY_RECOVERY_MS = 240_000; // 1 energy per 4 min asleep
export const POKE_MOOD_DAILY_CAP = 8;

export const FOCUS_DEFAULTS = {
  workMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  rounds: 4,
  autoStartBreak: true,
  autoStartWork: false,
} as const;

/** The range each focus setting may take. Anything outside it is rejected. */
export const FOCUS_LIMITS = {
  workMin: { min: 5, max: 120 },
  shortBreakMin: { min: 1, max: 30 },
  longBreakMin: { min: 5, max: 60 },
  rounds: { min: 2, max: 8 },
} as const;

/**
 * A partial session only counts once this much of it was actually focused.
 * Below that, the time is recorded but earns nothing.
 */
export const FOCUS_PARTIAL_CREDIT_RATIO = 0.5;

/** How long the system may sit idle before a work phase pauses itself. */
export const IDLE_AUTO_PAUSE_SECONDS = 180;

/**
 * How often the pet does something small of its own, when the user is away.
 * The gap is uneven, so it never looks like a loop.
 */
export const MICRO_BEHAVIOR_INTERVAL_MIN_MS = 4_000;
export const MICRO_BEHAVIOR_INTERVAL_MAX_MS = 12_000;

/** How long the user must be away before the pet starts fidgeting. */
export const MICRO_BEHAVIOR_IDLE_SECONDS = 60;

/** How long the pet may be away before it stops recovering energy. */
export const MAX_OFFLINE_HOURS = 12;

/** Mood lost for every six hours awake, and the most it may lose in a day. */
export const MOOD_DECAY_INTERVAL_MS = 6 * 60 * 60 * 1000;
export const MOOD_DECAY_DAILY_CAP = 4;

/** Mood lost for being away for a whole day, and the most it may lose. */
export const MOOD_OFFLINE_DECAY = 4;

/** Mood gained for a finished block, a finished break, and a level up. */
export const MOOD_FOCUS_REWARD = 6;
export const MOOD_BREAK_REWARD = 3;
export const MOOD_LEVEL_REWARD = 2;

/** Bubbles the pet shows on its own are rate-limited so they never nag. */
export const BUBBLE_UNSOLICITED_MIN_GAP_MS = 5 * 60_000;
export const BUBBLE_UNSOLICITED_MAX_PER_HOUR = 6;

/** XP for each minute of a finished work phase. */
export const FOCUS_XP_PER_MINUTE = 1;

/** XP on top of the minutes, for finishing a whole phase. */
export const FOCUS_PHASE_BONUS_XP = 5;

/** XP for finishing a break. */
export const FOCUS_BREAK_XP = 2;

/**
 * The schema version this build writes. Bump it whenever the persisted shape
 * changes, and add a migration for the previous version.
 */
export const CURRENT_SCHEMA_VERSION = 9;

/** How much app-time history the save file keeps. */
export const WELLBEING_RETENTION_DAYS = 90;
/** A cap on distinct apps in one day, so a corrupted file cannot grow forever. */
export const WELLBEING_MAX_APPS_PER_DAY = 200;
/** How many finished coding-tool runs are remembered. */
export const AGENT_SESSION_LIMIT = 200;

/** How often Mochi notices which app is in front. */
export const USAGE_POLL_INTERVAL_MS = 5000;
/** After this long without input, the time belongs to Away, not to an app. */
export const USAGE_IDLE_SECONDS = 60;
/** How often the collected time is written to the save file. */
export const USAGE_FLUSH_INTERVAL_MS = 60_000;
export const WELLBEING_WEEK_DAYS = 7;
export const WELLBEING_MONTH_DAYS = 30;
export const WELLBEING_TOP_APPS = 5;

/**
 * Friendly names for the apps Mochi is most likely to see. Anything else keeps
 * its executable name, tidied up. Neither titles nor paths are ever saved.
 */
export const APP_LABELS: Readonly<Record<string, string>> = {
  'code.exe': 'Visual Studio Code',
  'chrome.exe': 'Chrome',
  'msedge.exe': 'Edge',
  'firefox.exe': 'Firefox',
  'explorer.exe': 'File Explorer',
  'opencode.exe': 'OpenCode',
  'claude.exe': 'Claude',
  'gemini.exe': 'Gemini',
  'antigravity.exe': 'Antigravity',
  'freebuff.exe': 'freebuff',
  'codebuff.exe': 'Codebuff',
  'cmd.exe': 'Command Prompt',
  'powershell.exe': 'PowerShell',
  'pwsh.exe': 'PowerShell',
  'windowsterminal.exe': 'Windows Terminal',
  'discord.exe': 'Discord',
  'slack.exe': 'Slack',
  'spotify.exe': 'Spotify',
  'notion.exe': 'Notion',
  'obsidian.exe': 'Obsidian',
  'steam.exe': 'Steam',
};

/** Short words for the agent states, used beside the pet and in the Den. */
export const AGENT_STATE_LABEL: Readonly<Record<string, string>> = {
  starting: 'starting',
  working: 'working',
  waiting: 'needs you',
  done: 'finished',
  failed: 'stopped',
};

/** Names shown in the Den for each watched tool. */
export const AGENT_LABELS: Readonly<Record<string, string>> = {
  opencode: 'OpenCode',
  antigravity: 'Antigravity',
  claude: 'Claude',
  freebuff: 'freebuff',
  codebuff: 'Codebuff',
  gemini: 'Gemini',
  process: 'A coding tool',
};

/** A state change must hold this long before a second one is believed. */
export const AGENT_MIN_DWELL_MS = 5000;
/** A process with no CPU time for this long may be waiting for the user. */
export const AGENT_IDLE_MS = 20_000;
/** How often the watchers look for changes. */
export const AGENT_POLL_INTERVAL_MS = 2000;
/** Two alerts about the same agent must never land close together. */
export const AGENT_ALERT_GAP_MS = 60_000;

/** Which tools Mochi watches by default. All can be switched off in Settings. */
export const DEFAULT_AGENT_WATCH = {
  opencode: true,
  antigravity: true,
  claude: true,
  freebuff: true,
} as const;

export const DEFAULT_SETTINGS = {
  petName: 'Mochi',
  /** How big the pet stands on the desk: one of PET_SCALES. */
  petScale: 1 as PetScale,
  roam: true,
  reducedMotion: 'system',
  sound: true,
  launchAtLogin: false,
  pauseWhenLocked: true,
  autoResume: false,
  /** A toast and a sound are quiet between these hours, when enabled. */
  quietHoursEnabled: true,
  /** Minutes past midnight; 1320 = 22:00, 420 = 07:00. */
  quietStartMin: 22 * 60,
  quietEndMin: 7 * 60,
  /** Best effort: hide the pet while an exclusive-fullscreen app has the screen. */
  hideInFullscreen: true,
  /** The three global hotkeys control pet visibility, focus and the Den. */
  globalHotkeys: true,
} as const;

/** Bound for quiet-hour times, in minutes past midnight, on 15-minute steps. */
export const QUIET_MINUTE_MIN = 0;
export const QUIET_MINUTE_MAX = 24 * 60;

/**
 * Hotkey defaults, shared by the main process (registration) and the Den
 * (displaying them). Electron accelerators.
 */
export const HOTKEY_DEFAULTS = {
  pet: 'Ctrl+Alt+P',
  focus: 'Ctrl+Alt+F',
  den: 'Ctrl+Alt+D',
  screenshot: 'Ctrl+Alt+S',
} as const;

/**
 * Hosts allowed to open in the user's browser. Anything not listed here is
 * refused. The support and privacy pages will live on the project's GitHub
 * organisation, so that is the only host allowed today. Add an entry here when
 * a real link ships — never widen this at the call site.
 */
export const EXTERNAL_LINK_HOSTS: readonly string[] = ['github.com'];
