import { describe, expect, it } from 'vitest';
import { WELLBEING_RETENTION_DAYS } from '../shared/constants';
import {
  addUsage,
  appKeyFromPath,
  appLabel,
  buildRange,
  compareWithYesterday,
  computeWellbeing,
  dayKeysBefore,
  emptyWellbeingDay,
  pruneDays,
} from './wellbeing';

describe('appKeyFromPath', () => {
  it('keeps only the lower-cased executable name, never the folder', () => {
    expect(appKeyFromPath('C:\\Program Files\\Microsoft VS Code\\Code.exe')).toBe('code.exe');
    expect(appKeyFromPath('/home/me/tools/MyTool.App')).toBe('mytool.app');
  });

  it('handles quoted paths and trailing padding', () => {
    expect(appKeyFromPath('"C:\\Apps\\Chrome.EXE"\0')).toBe('chrome.exe');
  });

  it('falls back when there is nothing usable', () => {
    expect(appKeyFromPath('')).toBe('unknown');
    expect(appKeyFromPath(null)).toBe('unknown');
  });
});

describe('appLabel', () => {
  it('uses a friendly name where one is known', () => {
    expect(appLabel('code.exe')).toBe('Visual Studio Code');
    expect(appLabel('opencode.exe')).toBe('OpenCode');
  });

  it('tidies up an unknown name without inventing details', () => {
    expect(appLabel('my-tool.exe')).toBe('My tool');
    expect(appLabel('unknown')).toBe('Other');
  });
});

describe('addUsage', () => {
  it('adds active time to the app, the day and the right hour', () => {
    const day = addUsage(undefined, 'code.exe', 5000, 9, false);

    expect(day.totalMs).toBe(5000);
    expect(day.activeMs).toBe(5000);
    expect(day.awayMs).toBe(0);
    expect(day.apps['code.exe']).toBe(5000);
    expect(day.hours[9]).toBe(5000);
    expect(day.hours).toHaveLength(24);
  });

  it('puts away time in its own bucket and not in an app', () => {
    const day = addUsage(emptyWellbeingDay(), 'code.exe', 30_000, 9, true);

    expect(day.totalMs).toBe(30_000);
    expect(day.awayMs).toBe(30_000);
    expect(day.activeMs).toBe(0);
    expect(day.apps).toEqual({});
    expect(day.hours[9]).toBe(0);
  });

  it('leaves the original day alone', () => {
    const first = addUsage(undefined, 'code.exe', 1000, 9, false);
    const second = addUsage(first, 'chrome.exe', 2000, 10, false);

    expect(first.apps).toEqual({ 'code.exe': 1000 });
    expect(second.apps).toEqual({ 'code.exe': 1000, 'chrome.exe': 2000 });
  });

  it('ignores impossible spans and clamps a bad hour', () => {
    expect(addUsage(undefined, 'code.exe', -5, 9, false).totalMs).toBe(0);
    expect(addUsage(undefined, 'code.exe', 1000, 99, false).hours[23]).toBe(1000);
  });
});

describe('dayKeysBefore', () => {
  it('returns days oldest first, including today', () => {
    expect(dayKeysBefore('2026-03-10', 3)).toEqual([
      '2026-03-08',
      '2026-03-09',
      '2026-03-10',
    ]);
  });

  it('crosses month and year boundaries', () => {
    expect(dayKeysBefore('2026-01-01', 3)).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
    ]);
  });
});

describe('pruneDays', () => {
  it('keeps the retention window and drops everything outside it', () => {
    const days: Record<string, ReturnType<typeof emptyWellbeingDay>> = {
      '2025-12-01': emptyWellbeingDay(),
      '2026-03-09': emptyWellbeingDay(),
      '2026-03-10': emptyWellbeingDay(),
      '2099-01-01': emptyWellbeingDay(),
    };

    const kept = pruneDays(days, '2026-03-10');

    expect(Object.keys(kept)).toEqual(['2026-03-09', '2026-03-10']);
    expect(Object.keys(kept)).toHaveLength(Math.min(2, WELLBEING_RETENTION_DAYS));
  });
});

describe('buildRange', () => {
  const days = {
    '2026-03-09': addUsage(undefined, 'code.exe', 120_000, 14, false),
    '2026-03-10': addUsage(
      addUsage(undefined, 'code.exe', 60_000, 10, false),
      'chrome.exe',
      30_000,
      10,
      false,
    ),
  };

  it('totals the days and puts zeros in for quiet ones', () => {
    const range = buildRange(days, '2026-03-10', 3);

    expect(range.days).toEqual([
      { dayKey: '2026-03-08', totalMs: 0, activeMs: 0, awayMs: 0 },
      { dayKey: '2026-03-09', totalMs: 120_000, activeMs: 120_000, awayMs: 0 },
      { dayKey: '2026-03-10', totalMs: 90_000, activeMs: 90_000, awayMs: 0 },
    ]);
    expect(range.totalMs).toBe(210_000);
  });

  it('ranks apps and uses friendly labels', () => {
    const range = buildRange(days, '2026-03-10', 7);

    expect(range.topApps[0]).toEqual({
      key: 'code.exe',
      label: 'Visual Studio Code',
      ms: 180_000,
    });
    expect(range.topApps[1]?.label).toBe('Chrome');
  });

  it('finds the busiest hour across the whole range', () => {
    const range = buildRange(days, '2026-03-10', 7);

    expect(range.busiestHour).toBe(14);
    expect(range.hours).toHaveLength(24);
  });

  it('reports no busiest hour when nothing was recorded', () => {
    expect(buildRange({}, '2026-03-10', 7).busiestHour).toBeNull();
  });
});

describe('compareWithYesterday', () => {
  it('is positive for more time and negative for less', () => {
    const days = {
      '2026-03-09': addUsage(undefined, 'code.exe', 100_000, 9, false),
      '2026-03-10': addUsage(undefined, 'code.exe', 60_000, 9, false),
    };

    expect(compareWithYesterday(days, '2026-03-10')).toBe(-40_000);
  });
});

describe('computeWellbeing', () => {
  it('gives the Den an honest empty state', () => {
    const view = computeWellbeing({ enabled: true, days: {} }, '2026-03-10');

    expect(view.empty).toBe(true);
    expect(view.today.totalMs).toBe(0);
    expect(view.week.totalMs).toBe(0);
    expect(view.month.days).toHaveLength(30);
  });

  it('keeps the switch and today separate from the totals', () => {
    const view = computeWellbeing(
      { enabled: false, days: { '2026-03-10': addUsage(undefined, 'code.exe', 1000, 9, false) } },
      '2026-03-10',
    );

    expect(view.enabled).toBe(false);
    expect(view.empty).toBe(false);
    expect(view.today.activeMs).toBe(1000);
    expect(view.deltaMs).toBe(1000);
  });
});
