import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  statSync,
  unlinkSync,
  watch,
  writeFileSync,
  type FSWatcher,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import type { AgentEvent, AgentEventType } from '../../domain/agent-activity';
import type { OkResult } from '../../shared/types';

/** Marks the one file Mochi owns inside OpenCode's plugins folder. */
export const ADDON_MARKER = '// mochi-opencode-alerts';
export const ADDON_FILE_NAME = 'mochi-alerts.js';

/** Notes written by OpenCode while Mochi was closed are not replayed. */
const NOTE_MAX_AGE_MS = 60_000;
/** The fallback read cadence when the folder watcher stays quiet. */
const FALLBACK_POLL_MS = 2000;
/** A partial line longer than this is treated as junk and dropped. */
const MAX_PARTIAL_CHARS = 4096;

const NOTE_TYPES: readonly AgentEventType[] = [
  'start',
  'work',
  'idle',
  'attention',
  'finish',
  'gone',
];

export function openCodePluginsFolder(): string {
  return join(homedir(), '.config', 'opencode', 'plugins');
}

export function addonFile(folder = openCodePluginsFolder()): string {
  return join(folder, ADDON_FILE_NAME);
}

export function addonEventsFile(dataFolder: string): string {
  return join(dataFolder, 'opencode-alerts.jsonl');
}

/**
 * The plugin OpenCode loads. It only tells Mochi that a turn started, is still
 * working, is waiting for the user, or ended. It never reads code, prompts or
 * terminal output, and every write is wrapped so a missing Mochi can never
 * disturb OpenCode.
 */
export function addonSource(eventsFile: string): string {
  return `${ADDON_MARKER}
// Tells Mochi when an OpenCode turn starts, needs you, or ends.
// It never reads your code, prompts or terminal output.
import { Plugin } from '@opencode/plugin';
import { appendFileSync, statSync, writeFileSync } from 'node:fs';

const EVENTS_FILE = ${JSON.stringify(eventsFile)};
const MAX_BYTES = 64 * 1024;

function note(type) {
  try {
    const line = JSON.stringify({ type, at: Date.now() }) + '\\n';
    let size = 0;
    try {
      size = statSync(EVENTS_FILE).size;
    } catch {
      // The file does not exist yet.
    }
    if (size > MAX_BYTES) writeFileSync(EVENTS_FILE, line);
    else appendFileSync(EVENTS_FILE, line);
  } catch {
    // Mochi is not listening; never disturb OpenCode.
  }
}

export default Plugin.define({
  id: 'mochi.alerts',
  async setup(ctx) {
    const busy = new Set();
    const waiting = new Set();
    let idleNoted = false;

    const idOf = (properties) =>
      properties && typeof properties.sessionID === 'string' ? properties.sessionID : null;

    const begin = (id) => {
      if (!id) return;
      const fresh = !busy.has(id);
      const resumed = waiting.delete(id);
      busy.add(id);
      idleNoted = false;
      if (fresh) note('start');
      if (fresh || resumed) note('work');
    };

    const end = (id) => {
      if (id) {
        busy.delete(id);
        waiting.delete(id);
      }
      if (busy.size === 0 && !idleNoted) {
        idleNoted = true;
        note('finish');
      }
    };

    const controller = new AbortController();
    void (async () => {
      try {
        for await (const event of ctx.event.subscribe({ signal: controller.signal })) {
          const properties = event.properties ?? event.data ?? {};
          const id = idOf(properties);
          const type = event.type;
          if (type === 'session.execution.started' || type === 'session.step.started') {
            begin(id);
          } else if (
            type === 'session.execution.succeeded' ||
            type === 'session.execution.failed' ||
            type === 'session.execution.interrupted'
          ) {
            end(id);
          } else if (type === 'session.step.ended') {
            const finish = properties.finish ?? properties.rawFinish;
            if (finish === 'stop') end(id);
          } else if (type === 'session.status') {
            const kind = properties.status && properties.status.type;
            if (kind === 'busy' || kind === 'retry') begin(id);
            else if (kind === 'idle') end(id);
          } else if (type === 'permission.asked' || type === 'question.asked') {
            if (id) waiting.add(id);
            note('attention');
          } else if (type === 'permission.replied' || type === 'question.replied') {
            if (id) {
              waiting.delete(id);
              if (busy.has(id)) note('work');
            }
          } else if (type === 'session.idle' || type === 'session.error') {
            end(id);
          }
        }
      } catch {
        // The stream closed or OpenCode is shutting down.
      }
    })();

    return () => controller.abort();
  },
});
`;
}

/** Install or refresh Mochi's add-on file inside OpenCode's plugins folder. */
export function installAddon(eventsFile: string, folder = openCodePluginsFolder()): OkResult {
  try {
    mkdirSync(folder, { recursive: true });
    writeFileSync(addonFile(folder), addonSource(eventsFile), 'utf8');
    return { ok: true };
  } catch {
    return { ok: false, error: 'could not add the OpenCode add-on' };
  }
}

/** Remove only the file Mochi wrote; a foreign file with the same name stays. */
export function removeAddon(folder = openCodePluginsFolder()): OkResult {
  const file = addonFile(folder);
  try {
    if (!existsSync(file)) return { ok: true };
    const text = readFileSync(file, 'utf8');
    if (!text.includes(ADDON_MARKER)) return { ok: true };
    unlinkSync(file);
    return { ok: true };
  } catch {
    return { ok: false, error: 'could not remove the OpenCode add-on' };
  }
}

export function addonInstalled(folder = openCodePluginsFolder()): boolean {
  try {
    return readFileSync(addonFile(folder), 'utf8').includes(ADDON_MARKER);
  } catch {
    return false;
  }
}

export interface AddonNote {
  type: AgentEventType;
  at: number;
}

export function parseAddonNote(line: string): AddonNote | null {
  try {
    const value = JSON.parse(line) as unknown;
    if (typeof value !== 'object' || value === null) return null;
    const record = value as Record<string, unknown>;
    if (typeof record.type !== 'string' || typeof record.at !== 'number') return null;
    if (!Number.isFinite(record.at)) return null;
    if (!NOTE_TYPES.includes(record.type as AgentEventType)) return null;
    return { type: record.type as AgentEventType, at: record.at };
  } catch {
    return null;
  }
}

/**
 * Watches the small notes file OpenCode writes through the add-on. New lines
 * are delivered the moment the file changes, with a slow fallback poll so a
 * missed folder event cannot leave Mochi stuck.
 */
export class AddonWatcher {
  readonly source = 'opencode' as const;
  readonly confidence = 'exact' as const;
  private offset = 0;
  private partial = '';
  private folderWatcher: FSWatcher | null = null;
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly eventsFile: string,
    private readonly onEvent: (event: AgentEvent) => void = () => {},
  ) {}

  /** Clear old notes and start listening. Safe to call once at a time. */
  start(): void {
    if (this.timer) return;
    this.reset();
    try {
      this.folderWatcher = watch(dirname(this.eventsFile), () => this.drain());
      this.folderWatcher.on('error', () => {});
    } catch {
      this.folderWatcher = null;
    }
    this.timer = setInterval(() => this.drain(), FALLBACK_POLL_MS);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.folderWatcher) {
      try {
        this.folderWatcher.close();
      } catch {
        // Already closed.
      }
    }
    this.folderWatcher = null;
  }

  /** Forget everything read so far and empty the notes file. */
  reset(): void {
    this.offset = 0;
    this.partial = '';
    try {
      mkdirSync(dirname(this.eventsFile), { recursive: true });
      writeFileSync(this.eventsFile, '', 'utf8');
    } catch {
      // The folder is not writable; polling will simply find nothing.
    }
  }

  /** Read whatever new complete notes have been appended. */
  poll(now: number): AgentEvent[] {
    let size: number;
    try {
      size = statSync(this.eventsFile).size;
    } catch {
      this.offset = 0;
      this.partial = '';
      return [];
    }
    if (size < this.offset) {
      this.offset = 0;
      this.partial = '';
    }
    if (size === this.offset) return [];

    const length = size - this.offset;
    const buffer = Buffer.alloc(length);
    let fd: number | null = null;
    try {
      fd = openSync(this.eventsFile, 'r');
      const bytesRead = readSync(fd, buffer, 0, length, this.offset);
      if (bytesRead <= 0) return [];
      this.offset += bytesRead;
      const text = this.partial + buffer.subarray(0, bytesRead).toString('utf8');
      const lines = text.split('\n');
      this.partial = lines.pop() ?? '';
      if (this.partial.length > MAX_PARTIAL_CHARS) this.partial = '';

      const events: AgentEvent[] = [];
      for (const raw of lines) {
        const line = raw.trim();
        if (!line) continue;
        const note = parseAddonNote(line);
        if (!note) continue;
        if (now - note.at > NOTE_MAX_AGE_MS) continue;
        events.push({
          type: note.type,
          source: this.source,
          atMs: note.at,
          confidence: this.confidence,
        });
      }
      return events;
    } catch {
      return [];
    } finally {
      if (fd !== null) {
        try {
          closeSync(fd);
        } catch {
          // Already closed.
        }
      }
    }
  }

  private drain(): void {
    for (const event of this.poll(Date.now())) this.onEvent(event);
  }
}
