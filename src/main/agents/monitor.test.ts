import { describe, expect, it } from 'vitest';
import type { AgentsState, AgentView } from '../../shared/types';
import { defaultAgents } from '../../domain/persistence-schema';
import { AgentMonitor, type AgentStore } from './monitor';
import type { AgentWatcher } from './types';
import type { AgentEvent } from '../../domain/agent-activity';

function harness() {
  let agents: AgentsState = defaultAgents();
  let writes = 0;
  const store: AgentStore = {
    get state() {
      return { agents };
    },
    setAgents(value: AgentsState): void {
      agents = value;
    },
    flush(): void {
      writes += 1;
    },
  };
  const queue: AgentEvent[] = [];
  const watcher: AgentWatcher = {
    source: 'process',
    confidence: 'guess',
    poll: () => queue.splice(0, queue.length),
  };
  const seen: Array<AgentView | null> = [];
  const monitor = new AgentMonitor(store, (view) => seen.push(view), true, [watcher]);

  return { store, queue, seen, monitor, sessions: () => agents.sessions, writes: () => writes };
}

describe('AgentMonitor', () => {
  it('turns watcher reports into one running view', () => {
    const h = harness();
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'strong' });
    h.monitor.submit({ type: 'work', source: 'opencode', atMs: 8000, confidence: 'strong' });

    expect(h.monitor.getView()?.state).toBe('working');
    expect(h.monitor.getView()?.label).toBe('OpenCode');
    expect(h.seen).toHaveLength(2);
  });

  it('saves a finished run once and keeps only the newest history', () => {
    const h = harness();
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'strong' });
    h.monitor.submit({ type: 'finish', source: 'opencode', atMs: 9000, confidence: 'strong' });
    h.monitor.submit({ type: 'finish', source: 'opencode', atMs: 10_000, confidence: 'strong' });

    expect(h.sessions()).toHaveLength(1);
    expect(h.sessions()[0]).toMatchObject({ outcome: 'done', startMs: 1000, endMs: 9000 });
    expect(h.writes()).toBe(1);
    expect(h.monitor.getView()?.state).toBe('done');
  });

  it('accepts an exact event from a future plugin', () => {
    const h = harness();
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'guess' });
    h.monitor.submit({ type: 'attention', source: 'opencode', atMs: 2000, confidence: 'exact' });

    expect(h.monitor.getView()?.state).toBe('waiting');
    expect(h.monitor.getView()?.confidence).toBe('exact');
  });

  it('forgets the current tool when everything is erased', () => {
    const h = harness();
    h.monitor.submit({ type: 'start', source: 'claude', atMs: 1000, confidence: 'strong' });
    h.monitor.clear();

    expect(h.monitor.getView()).toBeNull();
    expect(h.seen[h.seen.length - 1]).toBeNull();
  });

  it('ignores guessed OpenCode events while exact alerts are on', () => {
    const h = harness();
    h.monitor.setExactAlerts(true);
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'guess' });
    h.monitor.submit({ type: 'finish', source: 'opencode', atMs: 9000, confidence: 'strong' });

    expect(h.monitor.getView()).toBeNull();
    expect(h.sessions()).toHaveLength(0);
  });

  it('accepts exact OpenCode events while exact alerts are on', () => {
    const h = harness();
    h.monitor.setExactAlerts(true);
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'exact' });
    h.monitor.submit({ type: 'finish', source: 'opencode', atMs: 9000, confidence: 'exact' });

    expect(h.monitor.getView()?.state).toBe('done');
    expect(h.monitor.getView()?.confidence).toBe('exact');
    expect(h.sessions()).toHaveLength(1);
  });

  it('drops a guessed OpenCode view when exact alerts are turned on', () => {
    const h = harness();
    h.monitor.submit({ type: 'start', source: 'opencode', atMs: 1000, confidence: 'strong' });
    expect(h.monitor.getView()?.source).toBe('opencode');

    h.monitor.setExactAlerts(true);
    expect(h.monitor.getView()).toBeNull();
    expect(h.seen[h.seen.length - 1]).toBeNull();
  });
});
