import { describe, expect, it } from 'vitest';
import { CURRENT_SCHEMA_VERSION, FOCUS_DEFAULTS } from '../shared/constants';
import v1Fixture from './fixtures/state-v1.json';
import v2Fixture from './fixtures/state-v2.json';
import v3Fixture from './fixtures/state-v3.json';
import v5Fixture from './fixtures/state-v5.json';
import v6Fixture from './fixtures/state-v6.json';
import v7Fixture from './fixtures/state-v7.json';
import v8Fixture from './fixtures/state-v8.json';
import v9Fixture from './fixtures/state-v9.json';
import {
  migrateState,
  SchemaError,
  UnsupportedVersionError,
  defaultPersistedState,
  sanitiseAgents,
  sanitiseSettings,
  sanitiseWellbeing,
} from './persistence-schema';

const TODAY = '2026-03-10';

describe('migrateState', () => {
  it('upgrades a version 1 file', () => {
    const outcome = migrateState(v1Fixture, TODAY);

    expect(outcome.applied).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('keeps everything a version 1 file had', () => {
    const { state } = migrateState(v1Fixture, TODAY);

    expect(state.pet.energy).toBe(v1Fixture.pet.energy);
    expect(state.pet.mood).toBe(v1Fixture.pet.mood);
    expect(state.pet.xp).toBe(v1Fixture.pet.xp);
    expect(state.pet.facing).toBe(v1Fixture.pet.facing);
    expect(state.placement).toEqual(v1Fixture.placement);
    expect(state.hasSeenWelcome).toBe(true);

    // Every setting the old file had is kept as it was.
    expect(state.settings.petName).toBe(v1Fixture.settings.petName);
    expect(state.settings.roam).toBe(v1Fixture.settings.roam);
    expect(state.settings.reducedMotion).toBe(v1Fixture.settings.reducedMotion);
    expect(state.settings.sound).toBe(v1Fixture.settings.sound);
    expect(state.settings.launchAtLogin).toBe(v1Fixture.settings.launchAtLogin);

    // Settings the old file never had arrive with their defaults.
    expect(state.settings.pauseWhenLocked).toBe(true);
    expect(state.settings.autoResume).toBe(false);
    // The pet's size arrived after the first version: old files stand
    // at the normal size.
    expect(state.settings.petScale).toBe(1);
    expect(state.pet.lastSeenAt).toBeNull();
    expect(state.pet.look).toBe('mochi');
  });

  it('gives a version 1 file a focus section', () => {
    const { state } = migrateState(v1Fixture, TODAY);

    expect(state.focus.config).toEqual(FOCUS_DEFAULTS);
    expect(state.focus.aggregates.dayKey).toBe(TODAY);
    expect(state.focus.aggregates.completedToday).toBe(0);
    expect(state.focus.aggregates.focusedMsToday).toBe(0);
    expect(state.focus.aggregates.focusedByDay).toEqual({});
    expect(state.focus.aggregates.completedByDay).toEqual({});
    expect(state.focus.aggregates.streakDays).toBe(0);
    expect(state.focus.aggregates.lastCompletedDay).toBeNull();
    expect(state.focus.sessions).toEqual([]);
    expect(state.focus.active).toBeNull();
  });

  it('changes nothing when it is run again', () => {
    const first = migrateState(v1Fixture, TODAY);
    const second = migrateState(first.state, TODAY);

    expect(second.applied).toEqual([]);
    expect(second.state).toEqual(first.state);
  });

  it('is the same every time it is run', () => {
    const first = migrateState(v1Fixture, TODAY);
    const second = migrateState(v1Fixture, TODAY);

    expect(second.state).toEqual(first.state);
  });

  it('drops fields it does not know about', () => {
    const { state } = migrateState(
      { ...v1Fixture, somethingFromTheFuture: { nested: true } },
      TODAY,
    );

    expect('somethingFromTheFuture' in state).toBe(false);
  });

  it('refuses a file from a newer build', () => {
    expect(() => migrateState({ version: 99 }, TODAY)).toThrow(UnsupportedVersionError);
  });

  it('refuses a file with no version', () => {
    expect(() => migrateState({ pet: {} }, TODAY)).toThrow(SchemaError);
  });

  it('refuses a file that is not an object', () => {
    expect(() => migrateState('hello', TODAY)).toThrow(SchemaError);
    expect(() => migrateState([1, 2, 3], TODAY)).toThrow(SchemaError);
    expect(() => migrateState(null, TODAY)).toThrow(SchemaError);
  });

  it('clamps a pet that has impossible numbers', () => {
    const { state } = migrateState(
      { version: 1, pet: { energy: 500, mood: -20, xp: -5, level: 99, facing: 7 } },
      TODAY,
    );

    expect(state.pet.energy).toBe(100);
    expect(state.pet.mood).toBe(20);
    expect(state.pet.xp).toBe(0);
    expect(state.pet.level).toBe(20);
    expect(state.pet.facing).toBe(1);
  });

  it('clamps a focus configuration to the limits', () => {
    const { state } = migrateState(
      { version: 1, focus: { config: { workMin: 900, shortBreakMin: 0, rounds: 100 } } },
      TODAY,
    );

    expect(state.focus.config.workMin).toBe(120);
    expect(state.focus.config.shortBreakMin).toBe(1);
    expect(state.focus.config.rounds).toBe(8);
  });

  it('keeps a valid focus configuration', () => {
    const { state } = migrateState(
      {
        version: 1,
        focus: {
          config: {
            workMin: 50,
            shortBreakMin: 10,
            longBreakMin: 20,
            rounds: 3,
            autoStartBreak: false,
            autoStartWork: true,
          },
        },
      },
      TODAY,
    );

    expect(state.focus.config.workMin).toBe(50);
    expect(state.focus.config.rounds).toBe(3);
    expect(state.focus.config.autoStartBreak).toBe(false);
    expect(state.focus.config.autoStartWork).toBe(true);
  });

  it('keeps the daily totals', () => {
    const { state } = migrateState(
      {
        version: 1,
        focus: {
          aggregates: {
            dayKey: '2026-03-09',
            completedToday: 3,
            focusedMsToday: 45 * 60_000,
            focusedByDay: { '2026-03-09': 45 * 60_000 },
            streakDays: 4,
            lastCompletedDay: '2026-03-09',
          },
        },
      },
      TODAY,
    );

    expect(state.focus.aggregates.completedToday).toBe(3);
    expect(state.focus.aggregates.focusedMsToday).toBe(45 * 60_000);
    expect(state.focus.aggregates.focusedByDay['2026-03-09']).toBe(45 * 60_000);
    expect(state.focus.aggregates.streakDays).toBe(4);
    expect(state.focus.aggregates.lastCompletedDay).toBe('2026-03-09');
  });

  it('throws away day totals that make no sense', () => {
    const { state } = migrateState(
      {
        version: 1,
        focus: {
          aggregates: {
            focusedByDay: { good: 1000, bad: 'lots', negative: -5, zero: 0 },
          },
        },
      },
      TODAY,
    );

    expect(state.focus.aggregates.focusedByDay).toEqual({ good: 1000 });
  });

  it('keeps a session history but caps it', () => {
    const sessions = Array.from({ length: 60 }, (_, index) => ({
      dayKey: '2026-03-10',
      phase: 'work',
      focusedMs: index,
      completed: true,
    }));

    const { state } = migrateState({ version: 1, focus: { sessions } }, TODAY);

    expect(state.focus.sessions).toHaveLength(30);
    expect(state.focus.sessions[29]?.focusedMs).toBe(59);
  });

  it('always brings an active session back paused', () => {
    const { state } = migrateState(
      {
        version: 1,
        focus: {
          active: {
            status: 'running',
            phase: 'shortBreak',
            round: 2,
            remainingMs: 120_000,
            startedAtMs: 1234,
            pauseReason: 'idle',
          },
        },
      },
      TODAY,
    );

    expect(state.focus.active?.status).toBe('paused');
    expect(state.focus.active?.phase).toBe('shortBreak');
    expect(state.focus.active?.remainingMs).toBe(120_000);
    expect(state.focus.active?.pauseReason).toBe('idle');
  });

  it('discards an active session that is nonsense', () => {
    const { state } = migrateState(
      { version: 1, focus: { active: { status: 'wat', remainingMs: 'lots' } } },
      TODAY,
    );

    expect(state.focus.active?.status).toBe('paused');
    expect(state.focus.active?.remainingMs).toBe(1000);
    expect(state.focus.active?.pauseReason).toBe('recovered');
  });
});

describe('the version 2 to 3 migration', () => {
  it('upgrades a version 2 file', () => {
    const outcome = migrateState(v2Fixture, TODAY);

    expect(outcome.applied).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('keeps everything a version 2 file had', () => {
    const { state } = migrateState(v2Fixture, TODAY);

    expect(state.pet.xp).toBe(v2Fixture.pet.xp);
    expect(state.settings.petName).toBe(v2Fixture.settings.petName);
    expect(state.focus.config).toEqual(v2Fixture.focus.config);
    expect(state.focus.aggregates.completedToday).toBe(2);
    expect(state.focus.aggregates.streakDays).toBe(3);
    expect(state.focus.sessions).toHaveLength(1);
  });

  it('gives the pet a last-seen time, so it can catch up later', () => {
    const { state } = migrateState(v2Fixture, TODAY);
    expect(state.pet.lastSeenAt).toBeNull();
  });
});

describe('sanitiseSettings', () => {
  it('keeps a scale the file chose', () => {
    expect(sanitiseSettings({ petScale: 1.25 }).petScale).toBe(1.25);
    expect(sanitiseSettings({ petScale: 0.75 }).petScale).toBe(0.75);
    expect(sanitiseSettings({ petScale: 1.5 }).petScale).toBe(1.5);
  });

  it('falls back to the normal size for anything but the steps', () => {
    // The steps exist so the pixel cells stay whole; anything between them
    // would blur her, so it is not accepted.
    expect(sanitiseSettings({ petScale: 3 }).petScale).toBe(1);
    expect(sanitiseSettings({ petScale: 1.13 }).petScale).toBe(1);
    expect(sanitiseSettings({ petScale: 'big' }).petScale).toBe(1);
    expect(sanitiseSettings({}).petScale).toBe(1);
  });
});

describe('the version 3 to 4 migration', () => {
  it('upgrades a version 3 file', () => {
    const outcome = migrateState(v3Fixture, TODAY);

    expect(outcome.applied).toEqual([4, 5, 6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('keeps everything a version 3 file had', () => {
    const { state } = migrateState(v3Fixture, TODAY);

    expect(state.pet.xp).toBe(v3Fixture.pet.xp);
    expect(state.pet.lastSeenAt).toBe(v3Fixture.pet.lastSeenAt);
    expect(state.pet.mood).toBe(v3Fixture.pet.mood);
    expect(state.focus.config).toEqual(v3Fixture.focus.config);
    expect(state.focus.aggregates.completedToday).toBe(2);
    expect(state.focus.aggregates.streakDays).toBe(3);
    expect(state.focus.sessions).toHaveLength(1);
  });

  it('gives the aggregates a per-day completion history, starting empty', () => {
    const { state } = migrateState(v3Fixture, TODAY);
    expect(state.focus.aggregates.completedByDay).toEqual({});
  });

  it('keeps a completion history a half-migrated file already had', () => {
    const { state } = migrateState(
      {
        version: 3,
        focus: {
          aggregates: { completedByDay: { '2026-03-09': 2 } },
        },
      },
      TODAY,
    );

    expect(state.focus.aggregates.completedByDay).toEqual({ '2026-03-09': 2 });
  });
});

describe('the version 4 to 5 migration', () => {
  const v4Fixture = {
    version: 4,
    pet: { energy: 60, mood: 55, xp: 160, level: 3, facing: -1, lastSeenAt: 900 },
    focus: {},
  };

  it('upgrades a version 4 file', () => {
    const outcome = migrateState(v4Fixture, TODAY);

    expect(outcome.applied).toEqual([5, 6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('keeps everything a version 4 file had', () => {
    const { state } = migrateState(v4Fixture, TODAY);

    expect(state.pet.xp).toBe(160);
    expect(state.pet.level).toBe(3);
    expect(state.pet.facing).toBe(-1);
    expect(state.pet.lastSeenAt).toBe(900);
  });

  it('drops the old outfit list', () => {
    const { state } = migrateState(v4Fixture, TODAY);
    expect('equipped' in state.pet).toBe(false);
  });

  it('drops an outfit list an old file had, whatever was in it', () => {
    const { state } = migrateState(
      {
        ...v4Fixture,
        pet: {
          ...v4Fixture.pet,
          equipped: ['beard', 'glasses', 'scarf-moss', 'scarf-sky', 7],
        },
      },
      TODAY,
    );
    expect('equipped' in state.pet).toBe(false);
  });
});

describe('the version 5 to 6 migration', () => {
  it('upgrades a version 5 file', () => {
    const outcome = migrateState(v5Fixture, TODAY);

    expect(outcome.applied).toEqual([6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('keeps everything a version 5 file had', () => {
    const { state } = migrateState(v5Fixture, TODAY);

    expect('equipped' in state.pet).toBe(false);
    expect(state.pet.xp).toBe(240);
    expect(state.focus.config.workMin).toBe(45);
    expect(state.focus.aggregates.completedToday).toBe(2);
    expect(state.focus.sessions).toHaveLength(1);
  });

  it('starts with empty app time and all tools watched', () => {
    const { state } = migrateState(v5Fixture, TODAY);

    expect(state.wellbeing).toEqual({ enabled: true, days: {} });
    expect(state.agents.watch).toEqual({
      opencode: true,
      antigravity: true,
      claude: true,
      freebuff: true,
    });
    expect(state.agents.notify).toBe(true);
    expect(state.agents.exactAlerts).toBe(false);
    expect(state.agents.sessions).toEqual([]);
  });

  it('keeps either section a half-migrated file already had', () => {
    const { state } = migrateState(
      {
        ...v5Fixture,
        wellbeing: { enabled: false, days: {} },
        agents: { watch: { opencode: false }, exactAlerts: true, sessions: [] },
      },
      TODAY,
    );

    expect(state.wellbeing.enabled).toBe(false);
    expect(state.agents.exactAlerts).toBe(true);
    expect(state.agents.watch.opencode).toBe(false);
    // The other tools are still filled in, so the Den can always render a switch.
    expect(state.agents.watch.claude).toBe(true);
  });
});

describe('a version 6 file', () => {
  it('gains the notification switch without losing anything', () => {
    const outcome = migrateState(v6Fixture, TODAY);

    expect(outcome.applied).toEqual([7, 8, 9]);
    expect(outcome.state.agents.notify).toBe(true);
    expect(outcome.state.agents.exactAlerts).toBe(true);
    expect(outcome.state.wellbeing.days['2026-03-09']?.apps['Code.exe']).toBe(3_600_000);
  });
});

describe('a version 7 file', () => {
  it('drops the outfit list without losing anything else', () => {
    const outcome = migrateState(v7Fixture, TODAY);

    expect(outcome.applied).toEqual([8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
    expect('equipped' in outcome.state.pet).toBe(false);
    expect(outcome.state.pet.energy).toBe(v7Fixture.pet.energy);
    expect(outcome.state.pet.mood).toBe(v7Fixture.pet.mood);
    expect(outcome.state.pet.xp).toBe(v7Fixture.pet.xp);
    expect(outcome.state.pet.look).toBe('mochi');
    expect(outcome.state.agents.notify).toBe(true);
    expect(outcome.state.agents.exactAlerts).toBe(true);
    expect(outcome.state.wellbeing.days['2026-03-09']?.apps['Code.exe']).toBe(3_600_000);
  });

  it('keeps a notification choice the file already made', () => {
    const { state } = migrateState({ ...v7Fixture, agents: { ...v7Fixture.agents, notify: false } }, TODAY);
    expect(state.agents.notify).toBe(false);
  });
});

describe('a version 8 file', () => {
  it('upgrades to version 9 with classic Mochi as its look', () => {
    const outcome = migrateState(v8Fixture, TODAY);

    expect(outcome.applied).toEqual([9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
    expect(outcome.state.pet.look).toBe('mochi');
    expect(outcome.state.pet.energy).toBe(v8Fixture.pet.energy);
    expect(outcome.state.pet.mood).toBe(v8Fixture.pet.mood);
    expect(outcome.state.pet.xp).toBe(v8Fixture.pet.xp);
    expect(outcome.state.agents.exactAlerts).toBe(true);
    expect(outcome.state.wellbeing.days['2026-03-09']?.apps['Code.exe']).toBe(3_600_000);
  });

  it('keeps a look a half-migrated file already chose', () => {
    const outcome = migrateState(
      { ...v8Fixture, pet: { ...v8Fixture.pet, look: 'grogu' } },
      TODAY,
    );

    expect(outcome.state.pet.look).toBe('grogu');
  });

  it('falls back to Mochi for a look it does not know', () => {
    const outcome = migrateState(
      { ...v8Fixture, pet: { ...v8Fixture.pet, look: 'not-a-look' } },
      TODAY,
    );

    expect(outcome.state.pet.look).toBe('mochi');
  });

  it('drops an outfit list from a version 8 file', () => {
    const outcome = migrateState(
      { ...v8Fixture, pet: { ...v8Fixture.pet, equipped: ['glasses'] } },
      TODAY,
    );

    expect(outcome.applied).toEqual([9]);
    expect('equipped' in outcome.state.pet).toBe(false);
    expect(outcome.state.pet.look).toBe('mochi');
  });
});

describe('a version 9 file', () => {
  it('changes nothing when it is migrated again', () => {
    const outcome = migrateState(v9Fixture, TODAY);

    expect(outcome.applied).toEqual([]);
    expect(outcome.state).toEqual(v9Fixture);
  });

  it('keeps a different valid look', () => {
    const outcome = migrateState(
      { ...v9Fixture, pet: { ...v9Fixture.pet, look: 'spider-man-pixel' } },
      TODAY,
    );

    expect(outcome.state.pet.look).toBe('spider-man-pixel');
  });

  it('falls back to Mochi when a current file has an unknown look', () => {
    const outcome = migrateState(
      { ...v9Fixture, pet: { ...v9Fixture.pet, look: 'unknown' } },
      TODAY,
    );

    expect(outcome.state.pet.look).toBe('mochi');
  });
});

describe('sanitising the new sections', () => {
  it('keeps only the newest 90 days of app time', () => {
    const days: Record<string, unknown> = {};
    for (let index = 0; index < 95; index += 1) {
      const key = new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10);
      days[key] = { totalMs: 1000, activeMs: 1000, awayMs: 0, apps: {}, hours: [] };
    }

    const result = sanitiseWellbeing({ enabled: true, days });

    expect(Object.keys(result.days)).toHaveLength(90);
    expect(Object.keys(result.days)).not.toContain('2026-01-01');
    expect(Object.keys(result.days)).toContain('2026-04-05');
  });

  it('drops bad day keys, wrong numbers and over-long hour strips', () => {
    const result = sanitiseWellbeing({
      days: {
        'not-a-day': { totalMs: 5000, apps: {}, hours: [] },
        '2026-03-09': {
          totalMs: -1,
          activeMs: Number.NaN,
          awayMs: 60,
          apps: { 'Code.exe': 1000, 'bad.exe': -5, '': 10 },
          hours: [1, 2, 3, 4, 5],
        },
      },
    });

    expect(Object.keys(result.days)).toEqual(['2026-03-09']);
    const day = result.days['2026-03-09'];
    expect(day?.totalMs).toBe(0);
    expect(day?.activeMs).toBe(0);
    expect(day?.awayMs).toBe(60);
    expect(day?.apps).toEqual({ 'Code.exe': 1000 });
    expect(day?.hours).toHaveLength(24);
    expect(day?.hours.slice(5)).toEqual(Array(19).fill(0));
  });

  it('caps the apps remembered in a single day', () => {
    const apps: Record<string, number> = {};
    for (let index = 0; index < 250; index += 1) apps[`app-${index}.exe`] = 100;

    const day = sanitiseWellbeing({ days: { '2026-03-09': { apps, hours: [] } } }).days[
      '2026-03-09'
    ];

    expect(Object.keys(day?.apps ?? {})).toHaveLength(200);
  });

  it('caps tool history at 200 and drops sessions it cannot understand', () => {
    const sessions = Array.from({ length: 205 }, (_, index) => ({
      id: `run-${index}`,
      source: 'opencode',
      startMs: 1000 + index,
      endMs: null,
      outcome: 'done',
      confidence: 'strong',
    }));

    const result = sanitiseAgents({
      sessions: [
        { id: 'bad', source: 'unknown-tool', startMs: 1, endMs: null, outcome: 'done', confidence: 'exact' },
        { id: 'no-start', source: 'claude', startMs: -1, endMs: null, outcome: 'done', confidence: 'exact' },
        ...sessions,
      ],
    });

    expect(result.sessions).toHaveLength(200);
    expect(result.sessions[0]?.id).toBe('run-5');
  });

  it('falls back on bad switches, outcomes and confidence', () => {
    const result = sanitiseAgents({
      watch: { opencode: 'yes', claude: false },
      notify: 'yes',
      exactAlerts: 'true',
      sessions: [
        { id: 'one', source: 'process', startMs: 10, outcome: 'nonsense', confidence: 'nonsense' },
      ],
    });

    expect(result.watch.opencode).toBe(true);
    expect(result.watch.claude).toBe(false);
    expect(result.notify).toBe(true);
    expect(result.exactAlerts).toBe(false);
    expect(result.sessions[0]?.outcome).toBe('abandoned');
    expect(result.sessions[0]?.confidence).toBe('guess');
    expect(result.sessions[0]?.endMs).toBeNull();
  });
});

describe('the whole chain', () => {
  it('takes a version 1 file all the way to the current version', () => {
    const outcome = migrateState(v1Fixture, TODAY);

    expect(outcome.applied).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
    expect(outcome.state.version).toBe(CURRENT_SCHEMA_VERSION);
    expect(outcome.state.focus.config).toEqual(FOCUS_DEFAULTS);
    expect(outcome.state.pet.lastSeenAt).toBeNull();
    expect(outcome.state.pet.look).toBe('mochi');
    expect('equipped' in outcome.state.pet).toBe(false);
  });
});

describe('defaultPersistedState', () => {  it('starts a fresh install with nothing in it', () => {
    const state = defaultPersistedState(TODAY);

    expect(state.version).toBe(CURRENT_SCHEMA_VERSION);
    expect(state.pet.xp).toBe(0);
    expect(state.pet.look).toBe('mochi');
    expect('equipped' in state.pet).toBe(false);
    expect(state.placement).toBeNull();
    expect(state.hasSeenWelcome).toBe(false);
    expect(state.focus.aggregates.dayKey).toBe(TODAY);
    expect(state.focus.active).toBeNull();
    expect(state.wellbeing).toEqual({ enabled: true, days: {} });
    expect(state.agents.notify).toBe(true);
    expect(state.agents.sessions).toEqual([]);
  });
});
