import { LOOKS, type LookId } from './constants';
import type { AppSnapshot } from './types';

/** The real name of a look, with the id as a safe fallback. */
export function lookLabel(look: LookId): string {
  return LOOKS.find((item) => item.id === look)?.label ?? look;
}

/**
 * The snapshot after choosing a look. Only `pet.look` changes; XP, level,
 * mood, energy and focus are carried over untouched.
 */
export function withWornLook(snapshot: AppSnapshot, look: LookId): AppSnapshot {
  if (snapshot.pet.look === look) return snapshot;
  return { ...snapshot, pet: { ...snapshot.pet, look } };
}
