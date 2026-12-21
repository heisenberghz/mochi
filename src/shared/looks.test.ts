import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, LOOKS, LOOK_IDS, isLookId } from './constants';
import { lookLabel, withWornLook } from './looks';
import type { AppSnapshot } from './types';

function snapshotWithLook(): AppSnapshot {
  return {
    pet: {
      behavior: 'idle',
      mode: 'awake',
      look: 'mochi',
      energy: 42,
      mood: 64,
      xp: 70,
      level: 2,
      facing: 1,
      animationPaused: false,
    },
    focus: {
      status: 'running',
      phase: 'work',
      remainingMs: 123_456,
      phaseDurationMs: 1_500_000,
      round: 2,
      totalRounds: 4,
      completedToday: 1,
      focusedMsToday: 600_000,
      streakDays: 3,
      pauseReason: null,
      startedAtMs: 1_000,
      config: {
        workMin: 25,
        shortBreakMin: 5,
        longBreakMin: 15,
        rounds: 4,
        autoStartBreak: true,
        autoStartWork: false,
      },
    },
    settings: {
      petName: 'Mochi',
      petScale: 1,
      roam: true,
      reducedMotion: 'system',
      sound: true,
      launchAtLogin: false,
      pauseWhenLocked: true,
      autoResume: false,
      quietHoursEnabled: true,
      quietStartMin: 22 * 60,
      quietEndMin: 7 * 60,
      hideInFullscreen: true,
      globalHotkeys: true,
    },
    welcome: false,
    recovery: null,
    hotkeyConflicts: [],
    agent: null,
    agentOptions: {
      watch: { opencode: true, antigravity: true, claude: true, freebuff: true },
      notify: true,
      exactAlerts: false,
    },
  };
}

describe('looks', () => {
  it('offers six unique looks with classic Mochi as the default', () => {
    expect(LOOKS).toHaveLength(6);
    expect(new Set(LOOK_IDS).size).toBe(6);
    expect(DEFAULT_LOOK).toBe('mochi');
    expect(isLookId(DEFAULT_LOOK)).toBe(true);
  });

  it('uses the real character names', () => {
    expect(LOOKS).toEqual([
      { id: 'mochi', label: 'Mochi' },
      { id: 'darth-vader', label: 'Darth Vader' },
      { id: 'charmander', label: 'Charmander' },
      { id: 'grogu', label: 'Grogu' },
      { id: 'spider-man-pixel', label: 'Spider-Man (Pixel)' },
      { id: 'spider-man-chibi', label: 'Spider-Man (Chibi)' },
    ]);
  });

  it('recognises every look and refuses anything else', () => {
    for (const look of LOOK_IDS) expect(isLookId(look)).toBe(true);

    expect(isLookId('unknown')).toBe(false);
    expect(isLookId(null)).toBe(false);
    expect(isLookId(3)).toBe(false);
  });

  it('gives every look its real, plain-language name', () => {
    for (const look of LOOKS) expect(lookLabel(look.id)).toBe(look.label);
  });

  it('changes only the look and leaves progress and focus untouched', () => {
    const before = snapshotWithLook();

    const after = withWornLook(before, 'grogu');

    expect(after.pet.look).toBe('grogu');
    expect(after.pet.energy).toBe(42);
    expect(after.pet.mood).toBe(64);
    expect(after.pet.xp).toBe(70);
    expect(after.pet.level).toBe(2);
    expect(after.focus).toEqual(before.focus);
    expect(before.pet.look).toBe('mochi');
    expect(withWornLook(after, 'grogu')).toBe(after);
  });
});
