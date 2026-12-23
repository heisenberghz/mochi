import { AGENT_LABELS, AGENT_MIN_DWELL_MS } from '../shared/constants';
import type {
  AgentConfidence,
  AgentOutcome,
  AgentSessionRecord,
  AgentSource,
  AgentView,
} from '../shared/types';

export type AgentEventType = 'start' | 'work' | 'idle' | 'attention' | 'finish' | 'gone';

export interface AgentEvent {
  type: AgentEventType;
  source: AgentSource;
  atMs: number;
  confidence: AgentConfidence;
}

export interface AgentActivityResult {
  view: AgentView | null;
  /** Exactly one record is produced when a run ends. Null otherwise. */
  finished: AgentSessionRecord | null;
}

const CONFIDENCE: Record<AgentConfidence, number> = { guess: 0, strong: 1, exact: 2 };

function better(a: AgentConfidence, b: AgentConfidence): AgentConfidence {
  return CONFIDENCE[b] > CONFIDENCE[a] ? b : a;
}

function weaker(event: AgentEvent, current: AgentView): boolean {
  return CONFIDENCE[event.confidence] < CONFIDENCE[current.confidence];
}

function labelFor(source: AgentSource): string {
  return AGENT_LABELS[source] ?? source;
}

function freshView(event: AgentEvent): AgentView {
  return {
    state: 'starting',
    source: event.source,
    label: labelFor(event.source),
    sinceMs: event.atMs,
    startedMs: event.atMs,
    confidence: event.confidence,
  };
}

function finishRecord(
  view: AgentView,
  outcome: AgentOutcome,
  atMs: number,
  confidence: AgentConfidence,
): AgentSessionRecord {
  return {
    id: `${view.source}-${view.startedMs}`,
    source: view.source,
    startMs: view.startedMs,
    endMs: atMs,
    outcome,
    confidence: better(view.confidence, confidence),
  };
}

/**
 * The one state machine behind every watcher.
 *
 * Watchers only report what they saw; this function decides what it means. It
 * is pure, so the debounce rules can be tested without a live coding agent.
 */
export function applyAgentEvent(
  current: AgentView | null,
  event: AgentEvent,
  minDwellMs = AGENT_MIN_DWELL_MS,
): AgentActivityResult {
  const none: AgentActivityResult = { view: current, finished: null };

  if (current === null) {
    if (event.type !== 'start') return { view: null, finished: null };
    return { view: freshView(event), finished: null };
  }

  if (event.type === 'gone') {
    // A finished run is cleared without a second record; a run that vanishes
    // mid-flight is honestly recorded as abandoned. This holds whatever the
    // confidence: a program closing is a fact, not a guess.
    if (current.state === 'done') return { view: null, finished: null };
    return {
      view: null,
      finished: finishRecord(current, 'abandoned', event.atMs, current.confidence),
    };
  }

  if (event.type === 'start') {
    if (current.source === event.source) {
      // A tool that starts working again after it finished is a new run. Late
      // work or idle events from the same process must not do this.
      if (current.state !== 'done') return none;
      return { view: freshView(event), finished: null };
    }
    if (current.state === 'done') {
      // The finished run is already recorded; a new tool starting is not a
      // second ending for it.
      return { view: freshView(event), finished: null };
    }
    if (weaker(event, current)) return none;
    // One tool at a time in the Den. A new run replaces the old one, and the
    // old run is recorded honestly as abandoned rather than silently disappearing.
    return {
      view: freshView(event),
      finished: finishRecord(current, 'abandoned', event.atMs, current.confidence),
    };
  }

  if (current.source !== event.source) return none;

  // A weaker signal never overrules a stronger one. A guessed pause cannot
  // turn a strong run into "needs you", and a guessed finish cannot end an
  // exact run.
  if (weaker(event, current)) return none;

  if (event.type === 'finish') {
    if (current.state === 'done') return none;
    return {
      view: {
        ...current,
        state: 'done',
        sinceMs: event.atMs,
        confidence: better(current.confidence, event.confidence),
      },
      finished: finishRecord(current, 'done', event.atMs, event.confidence),
    };
  }

  if (current.state === 'done') {
    // A finished run stays visible until a new one starts. Late events from the
    // same process must not wake it up or produce a second record.
    return none;
  }

  if (event.type === 'attention') {
    if (current.state === 'waiting') return none;
    return {
      view: {
        ...current,
        state: 'waiting',
        sinceMs: event.atMs,
        confidence: better(current.confidence, event.confidence),
      },
      finished: null,
    };
  }

  // Exact events come from the tool itself, so they need no settling time.
  const settled = event.confidence === 'exact' || event.atMs - current.sinceMs >= minDwellMs;
  if (!settled) return none;

  if (event.type === 'work') {
    if (current.state === 'working') {
      const upgraded = better(current.confidence, event.confidence);
      return upgraded === current.confidence
        ? none
        : { view: { ...current, confidence: upgraded }, finished: null };
    }
    return {
      view: {
        ...current,
        state: 'working',
        sinceMs: event.atMs,
        confidence: better(current.confidence, event.confidence),
      },
      finished: null,
    };
  }

  if (event.type === 'idle') {
    if (current.state === 'waiting') return none;
    return {
      view: {
        ...current,
        state: 'waiting',
        sinceMs: event.atMs,
        confidence: better(current.confidence, event.confidence),
      },
      finished: null,
    };
  }

  return none;
}
