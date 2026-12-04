import { describe, expect, it } from 'vitest';
import { dayKeysBefore, emptyWellbeingDay } from '../domain/wellbeing';
import type { WellbeingDay, WellbeingState } from '../shared/types';
import { UsageTracker, type UsageProbe, type UsageStore } from './usage-tracker';

const START = Date.parse('2026-03-10T09:00:00');

function harness(days: Record<string, WellbeingDay> = {}) {
  let now = START;
  let appKey = 'code.exe';
  let idleAge: number | null = 1000;
  let writes = 0;

  const store: UsageStore = {
    state: { wellbeing: { enabled: true, days } },
    setWellbeing(value: WellbeingState): void {
      this.state.wellbeing = value;
    },
    flush(): void {
      writes += 1;
    },
  };
  const probe: UsageProbe = {
    activeAppKey: () => appKey,
    idleAgeMs: () => idleAge,
  };
  const tracker = new UsageTracker(store, probe, () => now);

  return {
    store,
    tracker,
    advance: (ms: number): void => {
      now += ms;
    },
    setNow: (value: number): void => {
      now = value;
    },
    setAppKey: (value: string): void => {
      appKey = value;
    },
    setIdle: (value: number | null): void => {
      idleAge = value;
    },
    setEnabled: (value: boolean): void => {
      tracker.setEnabled(value, now);
    },
    now: (): number => now,
    writes: (): number => writes,
  };
}

describe('UsageTracker', () => {
  it('gives the elapsed time to the app in front', () => {
    const h = harness();
    h.tracker.sample();
    h.advance(5000);
    h.tracker.sample();

    const day = h.store.state.wellbeing.days['2026-03-10'];
    expect(day?.totalMs).toBe(5000);
    expect(day?.activeMs).toBe(5000);
    expect(day?.apps['code.exe']).toBe(5000);
    expect(day?.hours[9]).toBe(5000);
  });

  it('changes app when the foreground window changes', () => {
    const h = harness();
    h.tracker.sample();
    h.advance(5000);
    h.tracker.sample();
    h.setAppKey('chrome.exe');
    h.advance(5000);
    h.tracker.sample();

    expect(h.store.state.wellbeing.days['2026-03-10']?.apps).toEqual({
      'code.exe': 5000,
      'chrome.exe': 5000,
    });
  });

  it('uses Away at the idle boundary and not one millisecond before', () => {
    const h = harness();
    h.tracker.sample();
    h.advance(5000);
    h.setIdle(59_999);
    h.tracker.sample();
    expect(h.store.state.wellbeing.days['2026-03-10']?.awayMs).toBe(0);

    h.advance(5000);
    h.setIdle(60_000);
    h.tracker.sample();

    const day = h.store.state.wellbeing.days['2026-03-10'];
    expect(day?.awayMs).toBe(5000);
    expect(day?.apps['code.exe']).toBe(5000);
  });

  it('records nothing while the switch is off, and starts clean when it is on again', () => {
    const h = harness();
    h.tracker.sample();
    h.setEnabled(false);
    h.advance(600_000);
    h.tracker.sample();

    expect(h.store.state.wellbeing.days['2026-03-10']?.totalMs ?? 0).toBe(0);

    h.tracker.setEnabled(true, h.now());
    h.advance(5000);
    h.tracker.sample();
    expect(h.store.state.wellbeing.days['2026-03-10']?.totalMs).toBe(5000);
  });

  it('puts sleep and lock time in Away, then starts a fresh span', () => {
    const h = harness();
    h.tracker.sample();
    h.setNow(START + 8 * 60 * 60 * 1000);
    h.tracker.noteAway();
    const afterSleep = h.store.state.wellbeing.days['2026-03-10'];

    expect(afterSleep?.awayMs).toBe(10_000);
    expect(afterSleep?.activeMs).toBe(0);

    h.tracker.noteResume();
    h.advance(5000);
    h.tracker.sample();
    expect(h.store.state.wellbeing.days['2026-03-10']?.activeMs).toBe(5000);
  });

  it('splits a session that crosses midnight into two days', () => {
    const h = harness();
    h.setNow(Date.parse('2026-03-10T23:59:58'));
    h.tracker.noteResume();
    h.tracker.sample();
    h.advance(1000);
    h.tracker.sample();
    h.advance(4000);
    h.tracker.sample();

    expect(h.store.state.wellbeing.days['2026-03-10']?.hours[23]).toBe(1000);
    expect(h.store.state.wellbeing.days['2026-03-11']?.hours[0]).toBe(4000);
  });

  it('prunes old days on every write', () => {
    const days: Record<string, WellbeingDay> = {};
    for (const key of dayKeysBefore('2026-03-10', 95)) days[key] = emptyWellbeingDay();
    const h = harness(days);
    h.tracker.sample();
    h.advance(5000);
    h.tracker.sample();

    expect(Object.keys(h.store.state.wellbeing.days)).toHaveLength(90);
    expect(h.store.state.wellbeing.days['2026-03-10']?.totalMs).toBe(5000);
  });

  it('clears the history but keeps the switch, and writes the change', () => {
    const h = harness({ '2026-03-10': addFiveSeconds() });
    h.tracker.clear();

    expect(h.store.state.wellbeing.days).toEqual({});
    expect(h.store.state.wellbeing.enabled).toBe(true);
    expect(h.writes()).toBe(1);
  });

  it('builds the Den view from what was collected', () => {
    const h = harness();
    h.tracker.sample();
    h.advance(5000);
    h.tracker.sample();

    const view = h.tracker.view('2026-03-10');
    expect(view.enabled).toBe(true);
    expect(view.empty).toBe(false);
    expect(view.today.activeMs).toBe(5000);
    expect(view.week.days).toHaveLength(7);
    expect(view.month.days).toHaveLength(30);
    expect(view.week.topApps[0]?.label).toBe('Visual Studio Code');
  });
});

function addFiveSeconds(): WellbeingDay {
  return {
    totalMs: 5000,
    activeMs: 5000,
    awayMs: 0,
    apps: { 'code.exe': 5000 },
    hours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 5000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}
