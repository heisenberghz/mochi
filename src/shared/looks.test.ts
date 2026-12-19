import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, LOOKS, LOOK_IDS, isLookId } from './constants';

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
});
