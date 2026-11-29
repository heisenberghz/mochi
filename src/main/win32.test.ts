import { describe, expect, it } from 'vitest';
import { elapsedSince, trimNul } from './win32';

describe('elapsedSince', () => {
  it('counts normally when the tick has not wrapped', () => {
    expect(elapsedSince(100, 2_600)).toBe(2_500);
  });

  it('counts correctly across the 32-bit tick wrap', () => {
    expect(elapsedSince(0xffff_fff0, 10)).toBe(26);
  });

  it('treats an unchanged tick as no time at all', () => {
    expect(elapsedSince(500, 500)).toBe(0);
  });

  it('never returns a negative age', () => {
    expect(elapsedSince(1_000, 900)).toBe(4_294_967_196);
  });
});

describe('trimNul', () => {
  it('strips the padding Win32 wide-string buffers come back with', () => {
    expect(trimNul('C:\\Program Files\\App.exe\0\0\0')).toBe('C:\\Program Files\\App.exe');
  });

  it('keeps a plain string', () => {
    expect(trimNul('Mochi')).toBe('Mochi');
  });

  it('returns null for an empty or missing buffer', () => {
    expect(trimNul('\0\0\0')).toBeNull();
    expect(trimNul('')).toBeNull();
    expect(trimNul(null)).toBeNull();
    expect(trimNul(42)).toBeNull();
  });

  it('trims stray whitespace around a path', () => {
    expect(trimNul(' C:\\App.exe \0')).toBe('C:\\App.exe');
  });
});
