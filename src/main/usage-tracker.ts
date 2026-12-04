/**
 * Counts which app was in front, without ever reading a window title.
 *
 * The tracker asks Windows every five seconds, gives the elapsed time to one
 * app (or to Away), and keeps only day keys and short executable names. The
 * real Windows calls are behind a probe so the maths can be tested with a
 * clock that jumps around — including across midnight and sleep.
 */
import {
  USAGE_FLUSH_INTERVAL_MS,
  USAGE_IDLE_SECONDS,
  USAGE_POLL_INTERVAL_MS,
  WELLBEING_MONTH_DAYS,
  WELLBEING_RETENTION_DAYS,
  WELLBEING_WEEK_DAYS,
} from '../shared/constants';
import { localDateKey } from '../shared/dates';
import type { WellbeingState, WellbeingView } from '../shared/types';
import { addUsage, appKeyFromPath, computeWellbeing, emptyWellbeingDay, pruneDays } from '../domain/wellbeing';
import { foregroundWindow, lastInputAgeMs, processPath, windowProcessId } from './win32';

/** Only the parts of the store the tracker needs. A full Store satisfies it. */
export interface UsageStore {
  state: { wellbeing: WellbeingState };
  setWellbeing(value: WellbeingState): void;
  flush(): void;
}

/** The two answers the tracker needs from the outside world. */
export interface UsageProbe {
  /** Short lower-cased executable name, or 'other' when Windows will not say. */
  activeAppKey(): string;
  /** Milliseconds since mouse or keyboard input, or null when unknown. */
  idleAgeMs(): number | null;
}

export const windowsUsageProbe: UsageProbe = {
  activeAppKey(): string {
    const hwnd = foregroundWindow();
    if (!hwnd) return 'other';
    const pid = windowProcessId(hwnd);
    if (pid === null) return 'other';
    const path = processPath(pid);
    return path === null ? 'other' : appKeyFromPath(path);
  },
  idleAgeMs(): number | null {
    return lastInputAgeMs();
  },
};

export class UsageTracker {
  private pollTimer: NodeJS.Timeout | null = null;
  private flushTimer: NodeJS.Timeout | null = null;
  private lastTickAt: number;

  constructor(
    private readonly store: UsageStore,
    private readonly probe: UsageProbe,
    private readonly clock: () => number = Date.now,
  ) {
    this.lastTickAt = clock();
  }

  start(): void {
    if (this.pollTimer) return;
    this.lastTickAt = this.clock();
    this.pollTimer = setInterval(() => this.sample(), USAGE_POLL_INTERVAL_MS);
    this.flushTimer = setInterval(() => this.flush(), USAGE_FLUSH_INTERVAL_MS);
  }

  stop(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.flushTimer) clearInterval(this.flushTimer);
    this.pollTimer = null;
    this.flushTimer = null;
    this.flush();
  }

  /** Advance the clock and return the span to attribute, capped after sleep. */
  private elapsedTo(now: number): number {
    const span = now - this.lastTickAt;
    this.lastTickAt = now;
    if (!Number.isFinite(span) || span <= 0) return 0;
    // A suspended machine cannot have spent eight hours in the foreground app.
    return Math.min(span, USAGE_POLL_INTERVAL_MS * 2);
  }

  /** One polling moment. Public so tests can drive it without waiting. */
  sample(now: number = this.clock()): void {
    const elapsed = this.elapsedTo(now);
    if (elapsed <= 0 || !this.store.state.wellbeing.enabled) return;

    const idleAge = this.probe.idleAgeMs();
    const away = idleAge !== null && idleAge >= USAGE_IDLE_SECONDS * 1000;
    const key = away ? 'away' : this.probe.activeAppKey();
    this.record(key, elapsed, away, now);
  }

  /** The machine slept or locked: the elapsed span was not active screen time. */
  noteAway(now: number = this.clock()): void {
    const elapsed = this.elapsedTo(now);
    if (elapsed > 0 && this.store.state.wellbeing.enabled) {
      this.record('away', elapsed, true, now);
    }
    this.flush();
  }

  /** The machine woke or unlocked: start a fresh span, do not attribute the gap. */
  noteResume(now: number = this.clock()): void {
    this.lastTickAt = now;
    this.flush();
  }

  private record(key: string, ms: number, away: boolean, now: number): void {
    const dayKey = localDateKey(now);
    const days = { ...this.store.state.wellbeing.days };
    const day = days[dayKey] ?? emptyWellbeingDay();
    days[dayKey] = addUsage(day, key, ms, new Date(now).getHours(), away);
    this.store.setWellbeing({
      ...this.store.state.wellbeing,
      days: pruneDays(days, dayKey, WELLBEING_RETENTION_DAYS),
    });
  }

  setEnabled(enabled: boolean, now: number = this.clock()): void {
    if (this.store.state.wellbeing.enabled === enabled) return;
    // Time spent while the switch was off belongs to nobody, not the next app.
    this.lastTickAt = now;
    this.store.setWellbeing({ ...this.store.state.wellbeing, enabled });
    this.flush();
  }

  clear(): void {
    this.store.setWellbeing({ ...this.store.state.wellbeing, days: {} });
    this.flush();
  }

  view(today: string = localDateKey(this.clock())): WellbeingView {
    return computeWellbeing(
      this.store.state.wellbeing,
      today,
      WELLBEING_WEEK_DAYS,
      WELLBEING_MONTH_DAYS,
    );
  }

  flush(): void {
    this.store.flush();
  }
}
