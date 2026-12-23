import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { WatchableAgent } from '../../shared/types';
import { makeEvent, type AgentWatcher } from './types';

const HOME = homedir();
// OpenCode can think silently for minutes, so a guessed finish waits much
// longer than a quick tool pause. With the exact add-on on, this never fires
// because guessed OpenCode events are ignored.
const QUIET_FINISH_MS = 120_000;

const ROOTS: Record<WatchableAgent, readonly string[]> = {
  opencode: [join(HOME, '.local', 'share', 'opencode', 'log', 'opencode.log')],
  antigravity: [
    join(HOME, '.gemini', 'antigravity-cli', 'history.jsonl'),
    join(HOME, '.gemini', 'antigravity-cli', 'conversations'),
  ],
  claude: [join(HOME, '.claude', 'projects')],
  freebuff: [],
};

interface Seen {
  stamp: number | null;
  busy: boolean;
  lastBusyAt: number;
}

function newestStamp(path: string): number {
  try {
    if (!existsSync(path)) return 0;
    const stat = statSync(path);
    if (!stat.isDirectory()) return stat.mtimeMs;
    let newest = 0;
    for (const entry of readdirSync(path, { withFileTypes: true }).slice(0, 200)) {
      if (!entry.isFile() && !entry.isDirectory()) continue;
      const child = statSync(join(path, entry.name));
      newest = Math.max(newest, child.mtimeMs);
      if (entry.isDirectory()) {
        for (const inner of readdirSync(join(path, entry.name), { withFileTypes: true }).slice(0, 200)) {
          if (!inner.isFile()) continue;
          newest = Math.max(newest, statSync(join(path, entry.name, inner.name)).mtimeMs);
        }
      }
    }
    return newest;
  } catch {
    return 0;
  }
}

/**
 * Watches the files the tools write while working. A growing file is a strong
 * sign of activity; quiet after activity is a strong sign of finishing.
 * Nothing is read — only when a file last changed.
 */
export class FileWatcher implements AgentWatcher {
  readonly confidence = 'strong' as const;
  private readonly seen = new Map<WatchableAgent, Seen>();

  constructor(private readonly isEnabled: (source: WatchableAgent) => boolean) {}

  get source(): 'process' {
    return 'process';
  }

  poll(now: number): ReturnType<AgentWatcher['poll']> {
    const events: ReturnType<AgentWatcher['poll']> = [];
    for (const source of Object.keys(ROOTS) as WatchableAgent[]) {
      if (!this.isEnabled(source) || ROOTS[source].length === 0) continue;

      const stamp = Math.max(0, ...ROOTS[source].map(newestStamp));
      if (stamp === 0) continue;
      const state = this.seen.get(source) ?? { stamp: null, busy: false, lastBusyAt: now };

      if (state.stamp === null) {
        // The first sighting only establishes a baseline. Work that happened
        // before Mochi opened is not new activity.
        state.stamp = stamp;
      } else if (stamp > state.stamp) {
        if (!state.busy) events.push(makeEvent('start', source, now, this.confidence));
        events.push(makeEvent('work', source, now, this.confidence));
        state.stamp = stamp;
        state.busy = true;
        state.lastBusyAt = now;
      } else if (state.busy && now - state.lastBusyAt >= QUIET_FINISH_MS) {
        events.push(makeEvent('finish', source, now, this.confidence));
        state.busy = false;
      }
      this.seen.set(source, state);
    }
    return events;
  }
}
