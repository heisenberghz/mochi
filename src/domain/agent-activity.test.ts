import { describe, expect, it } from 'vitest';
import { applyAgentEvent, type AgentEvent } from './agent-activity';
import type { AgentConfidence, AgentSource, AgentView } from '../shared/types';

function event(
  type: AgentEvent['type'],
  atMs: number,
  source: AgentSource = 'opencode',
  confidence: AgentConfidence = 'strong',
): AgentEvent {
  return { type, atMs, source, confidence };
}

function start(atMs: number, source: AgentSource = 'opencode'): AgentView {
  const result = applyAgentEvent(null, event('start', atMs, source));
  return result.view as AgentView;
}

describe('applyAgentEvent', () => {
  it('opens with a starting state', () => {
    const view = start(1000);
    expect(view.state).toBe('starting');
    expect(view.label).toBe('OpenCode');
    expect(view.startedMs).toBe(1000);
  });

  it('ignores anything but a start when nothing is running', () => {
    expect(applyAgentEvent(null, event('work', 1000)).view).toBeNull();
    expect(applyAgentEvent(null, event('finish', 1000)).finished).toBeNull();
  });

  it('waits before believing a quiet moment', () => {
    const early = applyAgentEvent(start(1000), event('idle', 3000));
    expect(early.view?.state).toBe('starting');

    const later = applyAgentEvent(start(1000), event('idle', 7000));
    expect(later.view?.state).toBe('waiting');
  });

  it('moves between working and waiting without losing the run', () => {
    let view = start(1000);
    view = applyAgentEvent(view, event('work', 7000)).view as AgentView;
    expect(view.state).toBe('working');

    view = applyAgentEvent(view, event('idle', 14_000)).view as AgentView;
    expect(view.state).toBe('waiting');
    expect(view.startedMs).toBe(1000);

    view = applyAgentEvent(view, event('work', 21_000)).view as AgentView;
    expect(view.state).toBe('working');
  });

  it('lets an exact attention event arrive immediately', () => {
    const result = applyAgentEvent(start(1000), event('attention', 2000, 'opencode', 'exact'));
    expect(result.view?.state).toBe('waiting');
    expect(result.view?.confidence).toBe('exact');
  });

  it('finishes exactly once per run', () => {
    const view = start(1000);
    const first = applyAgentEvent(view, event('finish', 20_000));
    const second = applyAgentEvent(first.view, event('finish', 21_000));

    expect(first.view?.state).toBe('done');
    expect(first.finished).toMatchObject({
      source: 'opencode',
      outcome: 'done',
      startMs: 1000,
      endMs: 20_000,
    });
    expect(second.finished).toBeNull();
  });

  it('does not wake a finished run with late activity', () => {
    const done = applyAgentEvent(start(1000), event('finish', 20_000)).view as AgentView;
    expect(applyAgentEvent(done, event('work', 30_000)).view?.state).toBe('done');
    expect(applyAgentEvent(done, event('idle', 30_000)).view?.state).toBe('done');
  });

  it('records an abandoned run when the process disappears', () => {
    const view = applyAgentEvent(start(1000), event('work', 7000)).view as AgentView;
    const gone = applyAgentEvent(view, event('gone', 9000));

    expect(gone.view).toBeNull();
    expect(gone.finished?.outcome).toBe('abandoned');
    expect(gone.finished?.endMs).toBe(9000);
  });

  it('does not record a second ending when a finished process disappears', () => {
    const done = applyAgentEvent(start(1000), event('finish', 20_000)).view as AgentView;
    const gone = applyAgentEvent(done, event('gone', 21_000));

    expect(gone.view).toBeNull();
    expect(gone.finished).toBeNull();
  });

  it('replaces a run when another tool starts, recording the first as abandoned', () => {
    const result = applyAgentEvent(start(1000), event('start', 8000, 'claude'));

    expect(result.view?.source).toBe('claude');
    expect(result.view?.label).toBe('Claude');
    expect(result.finished?.source).toBe('opencode');
    expect(result.finished?.outcome).toBe('abandoned');
  });

  it('upgrades confidence when a better source agrees', () => {
    let view = applyAgentEvent(null, event('start', 1000, 'opencode', 'guess')).view as AgentView;
    view = applyAgentEvent(view, event('work', 7000, 'opencode', 'guess')).view as AgentView;
    expect(view.confidence).toBe('guess');

    view = applyAgentEvent(view, event('work', 14_000, 'opencode', 'exact')).view as AgentView;
    expect(view.confidence).toBe('exact');
  });

  it('starts a fresh run when the same tool works again after finishing', () => {
    const done = applyAgentEvent(start(1000), event('finish', 20_000)).view as AgentView;
    const next = applyAgentEvent(done, event('start', 30_000));

    expect(next.finished).toBeNull();
    expect(next.view?.state).toBe('starting');
    expect(next.view?.startedMs).toBe(30_000);
  });

  it('does not record a finished run again when another tool starts', () => {
    const done = applyAgentEvent(start(1000), event('finish', 20_000)).view as AgentView;
    const next = applyAgentEvent(done, event('start', 30_000, 'claude'));

    expect(next.finished).toBeNull();
    expect(next.view?.source).toBe('claude');
    expect(next.view?.state).toBe('starting');
  });

  it('does not let a guess overrule a strong view', () => {
    let view = applyAgentEvent(null, event('start', 1000, 'opencode', 'strong')).view as AgentView;
    view = applyAgentEvent(view, event('work', 7000, 'opencode', 'strong')).view as AgentView;

    const guessedIdle = applyAgentEvent(view, event('idle', 14_000, 'opencode', 'guess'));
    expect(guessedIdle.view?.state).toBe('working');
    expect(guessedIdle.view?.confidence).toBe('strong');

    const guessedFinish = applyAgentEvent(view, event('finish', 14_000, 'opencode', 'guess'));
    expect(guessedFinish.view?.state).toBe('working');
    expect(guessedFinish.finished).toBeNull();
  });

  it('does not let a guessed start replace an active strong run', () => {
    let view = applyAgentEvent(null, event('start', 1000, 'opencode', 'strong')).view as AgentView;
    view = applyAgentEvent(view, event('work', 7000, 'opencode', 'strong')).view as AgentView;

    const next = applyAgentEvent(view, event('start', 8000, 'claude', 'guess'));
    expect(next.view?.source).toBe('opencode');
    expect(next.view?.state).toBe('working');
    expect(next.finished).toBeNull();
  });

  it('lets a guessed start replace a finished run', () => {
    const done = applyAgentEvent(start(1000), event('finish', 20_000)).view as AgentView;
    const next = applyAgentEvent(done, event('start', 30_000, 'claude', 'guess'));

    expect(next.finished).toBeNull();
    expect(next.view?.source).toBe('claude');
    expect(next.view?.confidence).toBe('guess');
  });

  it('believes an exact work event without waiting', () => {
    const opened = applyAgentEvent(null, event('start', 1000, 'opencode', 'exact'));
    const working = applyAgentEvent(opened.view, event('work', 1000, 'opencode', 'exact'));

    expect(working.view?.state).toBe('working');
  });
});
