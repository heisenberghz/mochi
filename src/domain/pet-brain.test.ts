import { describe, expect, it } from 'vitest';
import { LOOKS } from '../shared/constants';
import { PetBrain, levelForXp } from './pet-brain';

const context = {
  idleSeconds: 0,
  focusActive: false,
  quietHours: false,
  canRoam: true,
};

describe('PetBrain', () => {
  it('starts idle and awake with healthy energy', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });
    const state = brain.snapshot();
    expect(state.behavior).toBe('idle');
    expect(state.mode).toBe('awake');
    expect(state.energy).toBe(80);
    expect(state.mood).toBe(70);
  });

  it('starts a walk when the roam timer is due', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const result = brain.tick(now + 90_000, context);

    expect(result.walkStart).toEqual({ durationMs: 2600, facing: -1 });
    expect(result.state.behavior).toBe('walk');
  });

  it('returns to idle and schedules the next walk after a walk ends', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const walk = brain.tick(now + 90_000, context);
    expect(walk.walkStart).toBeDefined();

    const after = brain.tick(now + 90_000 + 3000, context);
    expect(after.state.behavior).toBe('idle');
  });

  it('sleeps after ten minutes of idle and wakes when the user returns', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    const asleep = brain.tick(now + 1_000, { ...context, idleSeconds: 600 });
    expect(asleep.state.behavior).toBe('sleep');
    expect(asleep.state.mode).toBe('sleep');

    const awake = brain.tick(now + 3000, { ...context, idleSeconds: 0 });
    expect(awake.state.behavior).toBe('wake');
  });

  it('sleeps during quiet hours after five idle minutes', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const result = brain.tick(now + 1_000, {
      ...context,
      idleSeconds: 300,
      quietHours: true,
    });
    expect(result.state.behavior).toBe('sleep');
  });

  it('forces sleep when energy is low, and a poke wakes the pet', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.restore({ energy: 10 }, now);

    const asleep = brain.tick(now + 1000, context);
    expect(asleep.state.behavior).toBe('sleep');

    const poked = brain.poke(now + 2000);
    expect(poked.woke).toBe(true);
    expect(poked.state.behavior).toBe('wake');
  });

  it('caps mood gain from pokes at eight per day', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    let gained = 0;
    for (let i = 0; i < 12; i += 1) {
      gained += brain.poke(now + i).moodGain;
    }

    expect(gained).toBe(8);
    expect(brain.snapshot().mood).toBe(78);
  });

  it('enters and leaves focus mode', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    const focused = brain.tick(now + 1000, { ...context, focusActive: true });
    expect(focused.state.behavior).toBe('focus');
    expect(focused.state.mode).toBe('focus');

    const after = brain.tick(now + 2000, { ...context, focusActive: false });
    expect(after.state.behavior).toBe('idle');
    expect(after.state.mode).toBe('awake');
  });

  it('leaves focus immediately when the session stops', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.tick(now + 500, { ...context, focusActive: true });
    expect(brain.snapshot().behavior).toBe('focus');

    brain.endFocus(now + 1000);
    expect(brain.snapshot().behavior).toBe('idle');
    expect(brain.snapshot().mode).toBe('awake');
  });

  it('handles drag start and end', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.startDrag(now);

    expect(brain.tick(now + 1000, context).state.behavior).toBe('drag');

    brain.endDrag(now + 2000);
    expect(brain.tick(now + 2500, context).state.behavior).toBe('idle');
  });

  it('goes back to what it was doing after being put down', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.tick(now + 500, { ...context, focusActive: true });
    expect(brain.snapshot().mode).toBe('focus');

    brain.startDrag(now + 1000);
    expect(brain.snapshot().behavior).toBe('drag');

    brain.endDrag(now + 2000);
    expect(brain.snapshot().mode).toBe('focus');
    expect(brain.snapshot().behavior).toBe('focus');
  });

  it('adds XP and derives levels from the documented thresholds', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });
    brain.addXp(70);
    expect(brain.snapshot().level).toBe(2);

    // Thresholds are 10 x (n - 1) x (n + 5): level 3 starts at 160 XP.
    expect(levelForXp(159)).toBe(2);
    expect(levelForXp(160)).toBe(3);

    brain.addXp(90); // 160 total = level 3 threshold
    expect(brain.snapshot().level).toBe(3);
    expect(levelForXp(1350)).toBe(10);
  });
});

describe('PetBrain small things', () => {
  it('does something of its own when the user is away', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    // The user walked away a while ago.
    const away = { ...context, idleSeconds: 300 };
    brain.tick(now + 1000, away);

    // Over a few minutes it should do a handful of different things.
    const seen = new Set<string>();
    for (let step = 0; step < 400; step += 1) {
      brain.tick(now + 1000 + step * 1000, away);
      if (brain.snapshot().behavior !== 'idle') seen.add(brain.snapshot().behavior);
    }

    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('stays out of the way while the user is at the keyboard', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    for (let step = 0; step < 60; step += 1) {
      brain.tick(now + 1000 + step * 1000, { ...context, idleSeconds: 0 });
    }

    expect(brain.snapshot().behavior).toBe('idle');
  });

  it('never does the same small thing twice running', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const away = { ...context, idleSeconds: 300 };

    let previous = '';
    for (let step = 0; step < 200; step += 1) {
      brain.tick(now + 1000 + step * 1000, away);
      const behavior = brain.snapshot().behavior;
      if (behavior !== 'idle' && behavior !== previous) {
        expect(behavior).not.toBe(previous);
        previous = behavior;
      }
    }
  });

  it('comes back to rest between its small things', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const away = { ...context, idleSeconds: 300 };

    const seen = new Set<string>();
    for (let step = 0; step < 200; step += 1) {
      brain.tick(now + 1000 + step * 1000, away);
      seen.add(brain.snapshot().behavior);
    }

    // It rests in between, and it does more than one thing.
    expect(seen.has('idle')).toBe(true);
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});

describe('PetBrain mood', () => {
  it('is pleased by a finished block', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const before = brain.snapshot().mood;

    brain.rewardFocusPhase();

    expect(brain.snapshot().mood).toBe(before + 6);
  });

  it('is pleased by a finished break, just a little less', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const before = brain.snapshot().mood;

    brain.rewardBreak();

    expect(brain.snapshot().mood).toBe(before + 3);
  });

  it('is pleased by a level up', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    const before = brain.snapshot().mood;

    brain.addXp(70); // reaches level 2

    expect(brain.snapshot().level).toBe(2);
    expect(brain.snapshot().mood).toBe(before + 2);
  });

  it('never falls below twenty, however long it is neglected', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    for (let step = 0; step < 500; step += 1) {
      brain.tick(now + step * 1000, context);
    }

    expect(brain.snapshot().mood).toBeGreaterThanOrEqual(20);
  });
});

describe('PetBrain time away', () => {
  it('recovers energy while the user is gone', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.restore({ energy: 20, lastSeenAt: now - 6 * 60 * 60 * 1000 }, now);

    // Six hours away, at the same rate as a nap.
    expect(brain.snapshot().energy).toBeGreaterThan(20);
  });

  it('does not recover more than twelve hours of energy', () => {
    const now = 1_000_000;

    const twelve = new PetBrain({ now, rng: () => 0 });
    twelve.restore({ energy: 0, lastSeenAt: now - 12 * 60 * 60 * 1000 }, now);

    const twoDays = new PetBrain({ now, rng: () => 0 });
    twoDays.restore({ energy: 0, lastSeenAt: now - 48 * 60 * 60 * 1000 }, now);

    // Two days away is no better than twelve hours.
    expect(twelve.snapshot().energy).toBe(twoDays.snapshot().energy);
    expect(twelve.snapshot().energy).toBe(100);
  });

  it('recovers more the longer it was away', () => {
    const now = 1_000_000;

    const six = new PetBrain({ now, rng: () => 0 });
    six.restore({ energy: 0, lastSeenAt: now - 6 * 60 * 60 * 1000 }, now);

    const twelve = new PetBrain({ now, rng: () => 0 });
    twelve.restore({ energy: 0, lastSeenAt: now - 12 * 60 * 60 * 1000 }, now);

    // Six hours is ninety points at fifteen an hour.
    expect(six.snapshot().energy).toBe(90);
    expect(twelve.snapshot().energy).toBeGreaterThan(six.snapshot().energy);
  });

  it('fades the mood a little for every day it was ignored', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.restore({ mood: 80, lastSeenAt: now - 24 * 60 * 60 * 1000 }, now);

    expect(brain.snapshot().mood).toBe(76);
  });

  it('never loses more than four mood for being away', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });
    brain.restore({ mood: 80, lastSeenAt: now - 30 * 24 * 60 * 60 * 1000 }, now);

    expect(brain.snapshot().mood).toBe(76);
  });

  it('does nothing about time away when it does not know when the user left', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.restore({ energy: 50, mood: 70 }, now);

    expect(brain.snapshot().energy).toBe(50);
    expect(brain.snapshot().mood).toBe(70);
  });
});

describe('PetBrain priority', () => {  it('does not let a celebration interrupt a focus session', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.tick(now + 500, { ...context, focusActive: true });
    expect(brain.snapshot().behavior).toBe('focus');

    brain.celebrate(now + 1000);
    expect(brain.snapshot().behavior).toBe('focus');
  });

  it('does not let a celebration interrupt being carried', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.startDrag(now);
    brain.celebrate(now + 1000);

    expect(brain.snapshot().behavior).toBe('drag');
  });

  it('does not let a wave interrupt a focus session', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.tick(now + 500, { ...context, focusActive: true });
    brain.wave(now + 1000);

    expect(brain.snapshot().behavior).toBe('focus');
  });

  it('does not let one celebration interrupt another', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.celebrate(now + 1000);
    expect(brain.snapshot().behavior).toBe('celebrate');

    brain.celebrate(now + 2000);
    expect(brain.snapshot().behavior).toBe('celebrate');
  });

  it('waits ten seconds between celebrations', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.celebrate(now + 1000);
    // The celebration finishes, then another one is refused.
    brain.tick(now + 5000, context);
    brain.celebrate(now + 5000);
    expect(brain.snapshot().behavior).toBe('idle');

    // Ten seconds later it is allowed again.
    brain.celebrate(now + 12_000);
    expect(brain.snapshot().behavior).toBe('celebrate');
  });
});

describe('PetBrain watchdog', () => {
  // The pet is kept from wandering, so the only thing that happens in these
  // tests is the watchdog.
  const still = { ...context, canRoam: false };

  it('rescues the pet when it is left being carried', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.startDrag(now);
    expect(brain.snapshot().behavior).toBe('drag');

    // Nobody let go.
    brain.tick(now + 60_000, still);
    expect(brain.snapshot().behavior).toBe('idle');
    expect(brain.snapshot().mode).toBe('awake');
  });

  it('leaves a focus session alone, however long it runs', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    brain.tick(now + 500, { ...still, focusActive: true });
    brain.tick(now + 60 * 60_000, { ...still, focusActive: true });

    expect(brain.snapshot().behavior).toBe('focus');
  });

  it('stops the animation when it keeps having to rescue the pet', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      brain.startDrag(now + attempt * 60_000);
      brain.tick(now + attempt * 60_000 + 60_000, still);
    }

    expect(brain.snapshot().animationPaused).toBe(true);
  });

  it('starts the animation again once the pet behaves', () => {
    const now = 1_000_000;
    const brain = new PetBrain({ now, rng: () => 0 });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      brain.startDrag(now + attempt * 60_000);
      brain.tick(now + attempt * 60_000 + 60_000, still);
    }
    expect(brain.snapshot().animationPaused).toBe(true);

    // The pet settles down and does something deliberate again.
    brain.wave(now + 200_000);
    brain.tick(now + 201_000, still);

    expect(brain.snapshot().animationPaused).toBe(false);
  });
});

describe('PetBrain looks', () => {
  it('starts as classic Mochi', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });

    expect(brain.snapshot().look).toBe('mochi');
  });

  it('switches freely to every look without changing progress', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });
    brain.restore({ energy: 42, mood: 64, xp: 70 }, 1_000_000);
    const before = brain.snapshot();

    for (const look of LOOKS) {
      expect(brain.setLook(look.id)).toBe(true);
      expect(brain.snapshot().look).toBe(look.id);
    }

    const after = brain.snapshot();
    expect(after.energy).toBe(before.energy);
    expect(after.mood).toBe(before.mood);
    expect(after.xp).toBe(before.xp);
    expect(after.level).toBe(before.level);
  });

  it('refuses a look it does not know', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });
    expect(brain.setLook('grogu')).toBe(true);

    expect(brain.setLook('not-a-look')).toBe(false);
    expect(brain.setLook(null)).toBe(false);
    expect(brain.snapshot().look).toBe('grogu');
  });

  it('restores the saved look', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });

    brain.restore({ look: 'charmander' }, 1_000_000);

    expect(brain.snapshot().look).toBe('charmander');
  });

  it('ignores a missing or unknown look when restoring', () => {
    const brain = new PetBrain({ now: 1_000_000, rng: () => 0 });

    brain.restore({}, 1_000_000);
    expect(brain.snapshot().look).toBe('mochi');

    brain.restore({ look: 'unknown' as never }, 1_000_000);
    expect(brain.snapshot().look).toBe('mochi');
  });
});

