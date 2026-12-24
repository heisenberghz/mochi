import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgentEvent } from '../../domain/agent-activity';
import {
  ADDON_MARKER,
  AddonWatcher,
  addonEventsFile,
  addonFile,
  addonInstalled,
  addonSource,
  installAddon,
  parseAddonNote,
  removeAddon,
} from './opencode-addon';

const folders: string[] = [];

function tempFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'mochi-addon-'));
  folders.push(folder);
  return folder;
}

afterEach(() => {
  vi.useRealTimers();
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

describe('parseAddonNote', () => {
  it('reads a valid note', () => {
    expect(parseAddonNote('{"type":"finish","at":1234}')).toEqual({ type: 'finish', at: 1234 });
  });

  it('rejects junk, unknown types and bad times', () => {
    expect(parseAddonNote('not json')).toBeNull();
    expect(parseAddonNote('{"type":"dance","at":1234}')).toBeNull();
    expect(parseAddonNote('{"type":"finish"}')).toBeNull();
    expect(parseAddonNote('{"type":"finish","at":"soon"}')).toBeNull();
    expect(parseAddonNote('null')).toBeNull();
  });
});

describe('add-on install and removal', () => {
  it('writes the plugin with the marker and removes only its own file', () => {
    const root = tempFolder();
    const folder = join(root, 'plugins');
    const events = addonEventsFile(root);

    expect(addonInstalled(folder)).toBe(false);
    expect(installAddon(events, folder)).toEqual({ ok: true });
    expect(addonInstalled(folder)).toBe(true);

    const text = readFileSync(addonFile(folder), 'utf8');
    expect(text.startsWith(ADDON_MARKER)).toBe(true);
    expect(text).toContain(JSON.stringify(events));
    expect(text).toContain("import { Plugin } from '@opencode/plugin'");
    expect(text).toContain('session.execution.started');
    expect(text).toContain('session.execution.succeeded');
    expect(text).toContain('session.execution.failed');
    expect(text).toContain('session.execution.interrupted');
    expect(text).toContain("finish === 'stop'");
    expect(text).toContain('session.idle');

    expect(removeAddon(folder)).toEqual({ ok: true });
    expect(existsSync(addonFile(folder))).toBe(false);
    expect(addonInstalled(folder)).toBe(false);
  });

  it('leaves a foreign file with the same name alone', () => {
    const root = tempFolder();
    const folder = join(root, 'plugins');
    installAddon(addonEventsFile(root), folder);
    writeFileSync(addonFile(folder), '// somebody else wrote this\n', 'utf8');

    expect(addonInstalled(folder)).toBe(false);
    expect(removeAddon(folder)).toEqual({ ok: true });
    expect(existsSync(addonFile(folder))).toBe(true);
  });

  it('puts the events file in the data folder', () => {
    expect(addonEventsFile('C:\\data')).toBe(join('C:\\data', 'opencode-alerts.jsonl'));
  });

  it('embeds the events path safely in the plugin source', () => {
    const source = addonSource('C:\\Users\\me\\App Data\\mochi\\opencode-alerts.jsonl');
    expect(source).toContain(JSON.stringify('C:\\Users\\me\\App Data\\mochi\\opencode-alerts.jsonl'));
  });
});

describe('AddonWatcher', () => {
  it('delivers complete notes as exact OpenCode events', () => {
    const root = tempFolder();
    const events = addonEventsFile(root);
    writeFileSync(
      events,
      [
        JSON.stringify({ type: 'start', at: 1000 }),
        JSON.stringify({ type: 'work', at: 1500 }),
        JSON.stringify({ type: 'attention', at: 2000 }),
        JSON.stringify({ type: 'finish', at: 2500 }),
        '',
      ].join('\n'),
      'utf8',
    );
    const watcher = new AddonWatcher(events);

    expect(watcher.poll(3000)).toEqual([
      { type: 'start', source: 'opencode', atMs: 1000, confidence: 'exact' },
      { type: 'work', source: 'opencode', atMs: 1500, confidence: 'exact' },
      { type: 'attention', source: 'opencode', atMs: 2000, confidence: 'exact' },
      { type: 'finish', source: 'opencode', atMs: 2500, confidence: 'exact' },
    ]);
    expect(watcher.poll(3000)).toEqual([]);
  });

  it('waits for the rest of a partial line', () => {
    const root = tempFolder();
    const events = addonEventsFile(root);
    writeFileSync(events, '{"type":"start","at":1000}\n{"type":"wo', 'utf8');
    const watcher = new AddonWatcher(events);

    expect(watcher.poll(2000).map((event) => event.type)).toEqual(['start']);

    appendFileSync(events, 'rk","at":2000}\n', 'utf8');
    expect(watcher.poll(3000).map((event) => event.type)).toEqual(['work']);
  });

  it('ignores stale notes and junk lines', () => {
    const root = tempFolder();
    const events = addonEventsFile(root);
    writeFileSync(
      events,
      [
        'garbage',
        JSON.stringify({ type: 'finish', at: 1000 }),
        JSON.stringify({ type: 'start', at: 70_000 }),
        '',
      ].join('\n'),
      'utf8',
    );
    const watcher = new AddonWatcher(events);

    expect(watcher.poll(80_000).map((event) => event.type)).toEqual(['start']);
  });

  it('starts over when the notes file is truncated', () => {
    const root = tempFolder();
    const events = addonEventsFile(root);
    writeFileSync(
      events,
      [
        JSON.stringify({ type: 'start', at: 1000 }),
        JSON.stringify({ type: 'start', at: 1001 }),
        '',
      ].join('\n'),
      'utf8',
    );
    const watcher = new AddonWatcher(events);
    expect(watcher.poll(2000)).toHaveLength(2);

    writeFileSync(events, JSON.stringify({ type: 'finish', at: 2000 }) + '\n', 'utf8');
    expect(watcher.poll(3000).map((event) => event.type)).toEqual(['finish']);
  });

  it('truncates old notes when started and delivers new ones promptly', () => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
    const root = tempFolder();
    const events = addonEventsFile(root);
    writeFileSync(events, JSON.stringify({ type: 'finish', at: 1000 }) + '\n', 'utf8');

    const seen: AgentEvent[] = [];
    const watcher = new AddonWatcher(events, (event) => seen.push(event));
    watcher.start();
    expect(readFileSync(events, 'utf8')).toBe('');

    appendFileSync(events, JSON.stringify({ type: 'start', at: 10_000 }) + '\n', 'utf8');
    vi.advanceTimersByTime(2000);

    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({
      type: 'start',
      source: 'opencode',
      confidence: 'exact',
      atMs: 10_000,
    });

    watcher.stop();
    watcher.stop();
  });
});
