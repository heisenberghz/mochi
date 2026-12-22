import { describe, expect, it } from 'vitest';
import type { WatchableAgent } from '../../shared/types';
import { isHostName, ownsName } from './process-watcher';

const TOOLS: WatchableAgent[] = ['opencode', 'antigravity', 'claude', 'freebuff'];

describe('ownsName', () => {
  it('recognises each tool by its own executable', () => {
    expect(ownsName('opencode', 'opencode.exe')).toBe(true);
    expect(ownsName('antigravity', 'Antigravity.exe')).toBe(true);
    expect(ownsName('antigravity', 'Antigravity IDE.exe')).toBe(true);
    expect(ownsName('antigravity', 'agy.exe')).toBe(true);
    expect(ownsName('claude', 'claude.exe')).toBe(true);
    expect(ownsName('freebuff', 'freebuff.exe')).toBe(true);
    expect(ownsName('freebuff', 'codebuff.exe')).toBe(true);
  });

  it('compares names without caring about case', () => {
    expect(ownsName('antigravity', 'ANTIGRAVITY.EXE')).toBe(true);
    expect(ownsName('antigravity', 'Agy.EXE')).toBe(true);
  });

  it("does not mistake Google's Gemini desktop app for Antigravity", () => {
    // Gemini.exe is a separate product that can sit in the tray all day.
    for (const tool of TOOLS) {
      expect(ownsName(tool, 'Gemini.exe')).toBe(false);
      expect(ownsName(tool, 'gemini.exe')).toBe(false);
    }
  });

  it('leaves unrelated programs alone', () => {
    for (const tool of TOOLS) {
      expect(ownsName(tool, 'explorer.exe')).toBe(false);
      expect(ownsName(tool, 'code.exe')).toBe(false);
    }
  });
});

describe('isHostName', () => {
  it('counts the windows a coding tool runs in', () => {
    expect(isHostName('code.exe')).toBe(true);
    expect(isHostName('windowsterminal.exe')).toBe(true);
    expect(isHostName('Antigravity.exe')).toBe(true);
    expect(isHostName('Antigravity IDE.exe')).toBe(true);
  });

  it("does not count the Gemini desktop app as an agent's window", () => {
    expect(isHostName('Gemini.exe')).toBe(false);
  });

  it('ignores ordinary apps', () => {
    expect(isHostName('chrome.exe')).toBe(false);
  });
});
