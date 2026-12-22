import { AGENT_IDLE_MS } from '../../shared/constants';
import type { AgentSource, WatchableAgent } from '../../shared/types';
import { foregroundWindow, processCpuMs, processPath, runningProcesses, windowProcessId } from '../win32';
import { makeEvent, type AgentWatcher } from './types';

/**
 * The executables each tool runs as, in lower case.
 *
 * Only names that belong to one tool go here. Google's Gemini desktop app runs
 * `Gemini.exe`, which has nothing to do with Antigravity: watching that name
 * made Mochi announce Antigravity on machines where it had never been opened.
 * Antigravity itself runs `Antigravity.exe`, `Antigravity IDE.exe` and its
 * command-line tool `agy.exe`.
 */
const NAMES: Record<WatchableAgent, readonly string[]> = {
  opencode: ['opencode.exe'],
  antigravity: ['antigravity.exe', 'antigravity ide.exe', 'agy.exe'],
  claude: ['claude.exe'],
  freebuff: ['freebuff.exe', 'codebuff.exe'],
};

/** Does an executable name belong to a tool? Compared in lower case. */
export function ownsName(source: WatchableAgent, name: string): boolean {
  return NAMES[source].includes(name.toLowerCase());
}

/** The windows an agent commonly runs inside, including its own terminal. */
const HOST_NAMES = new Set([
  'code.exe',
  'antigravity.exe',
  'antigravity ide.exe',
  'opencode.exe',
  'claude.exe',
  'codebuff.exe',
  'freebuff.exe',
  'windowsterminal.exe',
]);

/** Could an agent be living inside a window owned by this program? */
export function isHostName(name: string): boolean {
  return HOST_NAMES.has(name.toLowerCase());
}

interface Seen {
  pid: number | null;
  cpuMs: number | null;
  busy: boolean;
  lastBusyAt: number;
}

/**
 * The fallback that needs no cooperation from any coding tool.
 *
 * It can tell a tool is running and whether it is using the CPU. A quiet
 * process might be waiting for you, but it might just be thinking, so its
 * events carry the lowest confidence and the Den words them gently.
 */
export class ProcessWatcher implements AgentWatcher {
  readonly confidence = 'guess' as const;
  private readonly seen = new Map<WatchableAgent, Seen>();

  constructor(private readonly isEnabled: (source: WatchableAgent) => boolean) {}

  get source(): AgentSource {
    return 'process';
  }

  /** Is the user currently looking at a window an agent could live in? */
  isForeground(): boolean {
    const hwnd = foregroundWindow();
    if (!hwnd) return false;
    const pid = windowProcessId(hwnd);
    if (pid === null) return false;
    const path = processPath(pid);
    if (path === null) return false;
    const name = path.split(/[\\/]/).pop()?.toLowerCase() ?? '';
    return isHostName(name);
  }

  poll(now: number): ReturnType<AgentWatcher['poll']> {
    const events: ReturnType<AgentWatcher['poll']> = [];
    const processes = runningProcesses();
    if (processes === null) return events;

    for (const source of Object.keys(NAMES) as WatchableAgent[]) {
      if (!this.isEnabled(source)) continue;
      const match = processes.find((process) => {
        if (!ownsName(source, process.name)) return false;
        // The Claude desktop app is not a coding terminal. It refuses to reveal
        // a path to a normal process; the CLI happily gives one.
        if (source === 'claude') {
          const path = processPath(process.pid);
          return path !== null && !path.toLowerCase().includes('windowsapps');
        }
        return true;
      });

      const state = this.seen.get(source) ?? {
        pid: null,
        cpuMs: null,
        busy: false,
        lastBusyAt: now,
      };

      if (!match) {
        if (state.pid !== null) {
          events.push(makeEvent('gone', source, now, this.confidence));
          state.pid = null;
          state.cpuMs = null;
          state.busy = false;
        }
        this.seen.set(source, state);
        continue;
      }

      if (state.pid === null) {
        state.pid = match.pid;
        state.cpuMs = processCpuMs(match.pid);
        state.busy = false;
        state.lastBusyAt = now;
        events.push(makeEvent('start', source, now, this.confidence));
        this.seen.set(source, state);
        continue;
      }

      const cpu = processCpuMs(match.pid);
      const delta = cpu !== null && state.cpuMs !== null ? Math.max(0, cpu - state.cpuMs) : 0;
      if (cpu !== null) state.cpuMs = cpu;

      if (delta > 40) {
        state.busy = true;
        state.lastBusyAt = now;
        events.push(makeEvent('work', source, now, this.confidence));
      } else {
        state.busy = false;
        if (now - state.lastBusyAt >= AGENT_IDLE_MS) {
          events.push(makeEvent('idle', source, now, this.confidence));
          state.lastBusyAt = now;
        }
      }
      this.seen.set(source, state);
    }

    return events;
  }
}
