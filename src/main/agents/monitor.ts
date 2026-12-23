import { AGENT_POLL_INTERVAL_MS, AGENT_SESSION_LIMIT } from '../../shared/constants';
import type { AgentsState, AgentView, WatchableAgent } from '../../shared/types';
import { applyAgentEvent, type AgentEvent } from '../../domain/agent-activity';
import { FileWatcher } from './file-watcher';
import { ProcessWatcher } from './process-watcher';
import type { AgentWatcher } from './types';

/** Only the parts of the store the monitor needs. A full Store satisfies it. */
export interface AgentStore {
  state: { agents: AgentsState };
  setAgents(value: AgentsState): void;
  flush(): void;
}

/** One view of one tool at a time, built from several imperfect watchers. */
export class AgentMonitor {
  private readonly watchers: AgentWatcher[];
  private readonly processWatcher: ProcessWatcher | null;
  private view: AgentView | null = null;
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly store: AgentStore,
    private readonly onChange: (view: AgentView | null) => void,
    enabledByDefault = true,
    watchers?: AgentWatcher[],
  ) {
    const enabled = (source: WatchableAgent): boolean =>
      enabledByDefault && this.store.state.agents.watch[source] === true;
    if (watchers) {
      this.watchers = watchers;
      this.processWatcher = null;
    } else {
      this.processWatcher = new ProcessWatcher(enabled);
      this.watchers = [this.processWatcher, new FileWatcher(enabled)];
    }
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(), AGENT_POLL_INTERVAL_MS);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const watcher of this.watchers) watcher.stop?.();
  }

  getView(): AgentView | null {
    return this.view;
  }

  clear(): void {
    this.view = null;
    this.onChange(null);
  }

  /** Only alert when the user is looking at some other application. */
  isForeground(): boolean {
    return this.processWatcher?.isForeground() ?? false;
  }

  sessions() {
    return this.store.state.agents.sessions;
  }

  setWatch(source: WatchableAgent, enabled: boolean): void {
    const agents = this.store.state.agents;
    this.store.setAgents({
      ...agents,
      watch: { ...agents.watch, [source]: enabled },
    });
    this.store.flush();
  }

  setNotify(enabled: boolean): void {
    const agents = this.store.state.agents;
    this.store.setAgents({ ...agents, notify: enabled });
    this.store.flush();
  }

  setExactAlerts(enabled: boolean): void {
    const agents = this.store.state.agents;
    this.store.setAgents({ ...agents, exactAlerts: enabled });
    this.store.flush();
    // A guessed OpenCode view must not linger once exact alerts take over.
    if (
      enabled &&
      this.view &&
      this.view.source === 'opencode' &&
      this.view.confidence !== 'exact'
    ) {
      this.view = null;
      this.onChange(null);
    }
  }

  /** An exact source (such as the optional OpenCode add-on) can speak here. */
  submit(event: AgentEvent): void {
    this.apply(event);
  }

  private tick(): void {
    const now = Date.now();
    for (const watcher of this.watchers) {
      for (const event of watcher.poll(now)) {
        this.apply(event);
      }
    }
  }

  private apply(event: AgentEvent): void {
    // While the add-on is on, exact OpenCode events are the only OpenCode
    // voice. Guesses would flicker or contradict them.
    if (
      this.store.state.agents.exactAlerts &&
      event.source === 'opencode' &&
      event.confidence !== 'exact'
    ) {
      return;
    }
    const result = applyAgentEvent(this.view, event);
    const changed = result.view !== this.view;
    this.view = result.view;

    if (result.finished) {
      const agents = this.store.state.agents;
      this.store.setAgents({
        ...agents,
        sessions: [...agents.sessions, result.finished].slice(-AGENT_SESSION_LIMIT),
      });
      this.store.flush();
    }
    if (changed || result.finished !== null) this.onChange(this.view);
  }
}
