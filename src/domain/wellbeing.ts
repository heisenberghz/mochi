import {
  APP_LABELS,
  WELLBEING_RETENTION_DAYS,
  WELLBEING_TOP_APPS,
} from '../shared/constants';
import type {
  UsageApp,
  UsageDaySummary,
  UsageRange,
  WellbeingDay,
  WellbeingState,
  WellbeingView,
} from '../shared/types';

/** A day with no time in it. Charts show it as an honest zero, never as a gap. */
export function emptyWellbeingDay(): WellbeingDay {
  return {
    totalMs: 0,
    activeMs: 0,
    awayMs: 0,
    apps: {},
    hours: Array.from({ length: 24 }, () => 0),
  };
}

/**
 * The key saved for an app is its executable name, lower-cased.
 *
 * A path is never stored — only this short key. That keeps the save file small
 * and means a friendly label can be improved later without losing history.
 */
export function appKeyFromPath(value: unknown): string {
  if (typeof value !== 'string') return 'unknown';
  const clean = value
    .trim()
    .replace(/\0+$/, '')
    .replace(/^["']|["']$/g, '');
  const parts = clean.split(/[\\/]/);
  const file = (parts[parts.length - 1] ?? '').trim();
  return file ? file.toLowerCase() : 'unknown';
}

/** A readable name for a saved app key. Never a window title. */
export function appLabel(key: string): string {
  const known = APP_LABELS[key.toLowerCase()];
  if (known) return known;
  if (key === 'unknown' || key === 'other') return 'Other';
  const plain = key.replace(/\.(exe|app|bin)$/i, '').replace(/[-_]+/g, ' ').trim();
  if (!plain) return 'Other';
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}

/** Add one span of time to a day, returning a new day rather than changing it. */
export function addUsage(
  day: WellbeingDay | undefined,
  appKey: string,
  ms: number,
  hour: number,
  away: boolean,
): WellbeingDay {
  const base = day ?? emptyWellbeingDay();
  if (!Number.isFinite(ms) || ms <= 0) return base;

  const amount = Math.round(ms);
  const bucket = Number.isInteger(hour) ? Math.min(23, Math.max(0, hour)) : 0;
  const hours = base.hours.length === 24 ? [...base.hours] : emptyWellbeingDay().hours;
  if (!away) hours[bucket] = (hours[bucket] ?? 0) + amount;

  return {
    totalMs: base.totalMs + amount,
    activeMs: base.activeMs + (away ? 0 : amount),
    awayMs: base.awayMs + (away ? amount : 0),
    apps: away
      ? { ...base.apps }
      : { ...base.apps, [appKey]: (base.apps[appKey] ?? 0) + amount },
    hours,
  };
}

/** Calendar days ending today, oldest first. */
export function dayKeysBefore(today: string, count: number): string[] {
  const parsed = new Date(`${today}T00:00:00Z`);
  const start = Number.isNaN(parsed.getTime()) ? new Date('1970-01-01T00:00:00Z') : parsed;
  const keys: string[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(start.getTime());
    date.setUTCDate(date.getUTCDate() - index);
    keys.push(date.toISOString().slice(0, 10));
  }
  return keys;
}

/** Keep only the newest days. Called on every write so the file cannot grow forever. */
export function pruneDays(
  days: Record<string, WellbeingDay>,
  today: string,
  retention = WELLBEING_RETENTION_DAYS,
): Record<string, WellbeingDay> {
  const allowed = new Set(dayKeysBefore(today, retention));
  const kept: Record<string, WellbeingDay> = {};
  for (const [key, day] of Object.entries(days)) {
    if (allowed.has(key)) kept[key] = day;
  }
  return kept;
}

function summariseDay(dayKey: string, day: WellbeingDay | undefined): UsageDaySummary {
  const value = day ?? emptyWellbeingDay();
  return { dayKey, totalMs: value.totalMs, activeMs: value.activeMs, awayMs: value.awayMs };
}

export function buildRange(
  days: Record<string, WellbeingDay>,
  today: string,
  count: number,
): UsageRange {
  const keys = dayKeysBefore(today, count);
  const perDay = keys.map((key) => summariseDay(key, days[key]));
  const totals = perDay.reduce(
    (sum, day) => ({
      totalMs: sum.totalMs + day.totalMs,
      activeMs: sum.activeMs + day.activeMs,
      awayMs: sum.awayMs + day.awayMs,
    }),
    { totalMs: 0, activeMs: 0, awayMs: 0 },
  );

  const appTotals: Record<string, number> = {};
  const hours = Array.from({ length: 24 }, () => 0);
  for (const key of keys) {
    const day = days[key];
    if (!day) continue;
    for (const [appKey, ms] of Object.entries(day.apps)) {
      appTotals[appKey] = (appTotals[appKey] ?? 0) + ms;
    }
    const recorded = day.hours.length === 24 ? day.hours : emptyWellbeingDay().hours;
    for (let hour = 0; hour < 24; hour += 1) {
      hours[hour] = (hours[hour] ?? 0) + (recorded[hour] ?? 0);
    }
  }

  const topApps: UsageApp[] = Object.entries(appTotals)
    .map(([key, ms]) => ({ key, label: appLabel(key), ms }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, WELLBEING_TOP_APPS);

  let busiestHour: number | null = null;
  let best = 0;
  for (let hour = 0; hour < 24; hour += 1) {
    if ((hours[hour] ?? 0) > best) {
      best = hours[hour] ?? 0;
      busiestHour = hour;
    }
  }

  return { ...totals, days: perDay, topApps, hours, busiestHour };
}

/** Positive means more time today than yesterday. */
export function compareWithYesterday(
  days: Record<string, WellbeingDay>,
  today: string,
): number {
  const keys = dayKeysBefore(today, 2);
  const current = days[keys[1] ?? today]?.totalMs ?? 0;
  const previous = days[keys[0] ?? today]?.totalMs ?? 0;
  return current - previous;
}

export function computeWellbeing(
  state: WellbeingState,
  today: string,
  weekDays = 7,
  monthDays = 30,
): WellbeingView {
  return {
    enabled: state.enabled,
    today: state.days[today] ?? emptyWellbeingDay(),
    week: buildRange(state.days, today, weekDays),
    month: buildRange(state.days, today, monthDays),
    deltaMs: compareWithYesterday(state.days, today),
    empty: Object.keys(state.days).length === 0,
  };
}
