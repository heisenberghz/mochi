import type { AgentEvent } from '../../domain/agent-activity';
import type { AgentConfidence, AgentSource } from '../../shared/types';

/** A watcher reports what it saw. It never decides what it means. */
export interface AgentWatcher {
  readonly source: AgentSource;
  readonly confidence: AgentConfidence;
  poll(now: number): AgentEvent[];
  stop?(): void;
}

export function makeEvent(
  type: AgentEvent['type'],
  source: AgentSource,
  atMs: number,
  confidence: AgentConfidence,
): AgentEvent {
  return { type, source, atMs, confidence };
}
