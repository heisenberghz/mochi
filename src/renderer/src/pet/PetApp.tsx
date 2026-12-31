import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  AGENT_STATE_LABEL,
  CLICK_MAX_DURATION,
  DRAG_THRESHOLD,
  INTERACTIVE_EXIT_DELAY,
  POPOUT_DWELL_GRACE_MS,
  POPOUT_ENTER_MS,
  POPOUT_EXIT_MS,
  POPOUT_FINISH_MS,
  POPOUT_REDUCED_MS,
  POPOUT_SWAP_MS,
  SETTLE_DURATION_MS,
} from '../../../shared/constants';
import {
  BUBBLE_REGION,
  MAX_SPRITE_DRIFT_DIP,
  isInsideHitRegion,
  spriteOffsetDrift,
} from '../../../shared/geometry';
import type {
  AgentState,
  AgentView,
  AppSnapshot,
  Behavior,
  BubbleAction,
  BubbleSpec,
} from '../../../shared/types';
import { emotionFor } from '../../../shared/emotion';
import { mockSnapshot } from '../mock';
import { PetSprite } from './PetSprite';

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startedAt: number;
  dragging: boolean;
}

interface BubbleView {
  spec: BubbleSpec;
  /** Bumped on every fresh note or replacement so content animations restart. */
  seq: number;
  entering: boolean;
  swapping: boolean;
  leaving: boolean;
}

interface TagView {
  agent: AgentView;
  /** Bumped on every fresh tag mount. */
  seq: number;
  /** Bumped when the state stamp changes, so its animations replay. */
  stampKey: number;
  swapping: boolean;
  entering: boolean;
  leaving: boolean;
  finishing: boolean;
}

interface DwellState {
  phase: 'idle' | 'delay' | 'running' | 'holding';
  remainingMs: number;
  /** performance.now() when the running countdown last started. */
  since: number;
  delayTimer: number | null;
  runTimer: number | null;
  token: number;
}

const AGENT_VERB: Record<AgentState, string> = {
  starting: 'is starting',
  working: 'is working',
  waiting: 'needs you',
  done: 'has finished',
  failed: 'stopped',
};

/** How long the little hop on the pet lasts through a finished tag. */
const PET_HOP_MS = 460;

function agentMinutes(agent: AgentView, now: number): number {
  return Math.max(0, Math.round((now - agent.startedMs) / 60_000));
}

function clearTimer(ref: { current: number | null }): void {
  if (ref.current !== null) {
    window.clearTimeout(ref.current);
    ref.current = null;
  }
}

/**
 * Is a point on the pet, or on its speech bubble?
 *
 * Entering uses the larger region and leaving the smaller one, so the pet
 * does not flicker at its edge and does not stay grabbable once the cursor
 * has left it.
 */
function isInside(
  x: number,
  y: number,
  behavior: Behavior,
  bubbleVisible: boolean,
  expanded: boolean,
): boolean {
  if (isInsideHitRegion(x, y, behavior, expanded)) return true;

  if (bubbleVisible) {
    const bubble = BUBBLE_REGION;
    if (x >= bubble.x && x <= bubble.x + bubble.width) {
      if (y >= bubble.y && y <= bubble.y + bubble.height) return true;
    }
  }

  return false;
}

function useReducedMotion(snapshot: AppSnapshot | null): boolean {
  const [systemPrefers, setSystemPrefers] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => setSystemPrefers(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const setting = snapshot?.settings.reducedMotion ?? 'system';
  return setting === 'on' || (setting === 'system' && systemPrefers);
}

/**
 * A two-note chime, made on the spot — nothing to ship, nothing to load.
 *
 * Quiet by construction: a low gain on a soft sine, gone within a second.
 */
let chimeContext: AudioContext | null = null;

function playChime(): void {
  try {
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    chimeContext = chimeContext ?? new Ctor();
    const ctx = chimeContext;
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    // C5 then G5 — a small rising pair, like a day ending well.
    const notes = [523.25, 783.99];
    notes.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + index * 0.16;

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);

      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.9);
    });
  } catch {
    // No audio is no tragedy; the celebration in the pet still happens.
  }
}

export function PetApp() {
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);
  const agent = snapshot?.agent ?? null;
  /** A slow tick keeps the tag's minute count honest without extra IPC. */
  const [agentNow, setAgentNow] = useState(() => Date.now());
  const [bubbleView, setBubbleView] = useState<BubbleView | null>(null);
  const [tagView, setTagView] = useState<TagView | null>(null);
  const [agentLive, setAgentLive] = useState('');
  const [poked, setPoked] = useState(false);
  const [interactive, setInteractive] = useState(false);
  /** The pet is settling after being put down. */
  const [settling, setSettling] = useState(false);
  /** The pet hops once when a working tag lands as finished. */
  const [hopActive, setHopActive] = useState(false);
  /** Which way the pet is looking, in degrees (-25 to 25). */
  const [lookAngle, setLookAngle] = useState(0);

  const interactiveRef = useRef(false);
  const exitTimer = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pokeTimer = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);
  /** Where the cursor last was, so the exit check knows where it went. */
  const pointerRef = useRef({ x: 0, y: 0 });
  /** The pet's current behaviour, which decides where its edges are. */
  const behaviorRef = useRef<Behavior>('idle');
  /** The art, so it can be checked against the click target. */
  const spriteRef = useRef<HTMLDivElement | null>(null);
  /** The pet's size: window pixels are the page grown by this much. */
  const petScale = snapshot?.settings.petScale ?? 1;
  const scaleRef = useRef(1);
  const reducedMotion = useReducedMotion(snapshot);
  const reducedRef = useRef(reducedMotion);

  scaleRef.current = petScale;
  reducedRef.current = reducedMotion;

  // ----- Pop-out note state machine -------------------------------------

  const bubbleRef = useRef<BubbleView | null>(null);
  const contentSeqRef = useRef(0);
  const enterTimerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const pointerInsideRef = useRef(false);
  const focusInsideRef = useRef(false);
  const dwellRef = useRef<DwellState>({
    phase: 'idle',
    remainingMs: 0,
    since: 0,
    delayTimer: null,
    runTimer: null,
    token: 0,
  });

  const commitBubble = useCallback((next: BubbleView | null) => {
    bubbleRef.current = next;
    setBubbleView(next);
  }, []);

  const popoutDurations = useCallback(() => {
    if (reducedRef.current) {
      return { enter: POPOUT_REDUCED_MS, swap: POPOUT_REDUCED_MS, exit: POPOUT_REDUCED_MS };
    }
    return { enter: POPOUT_ENTER_MS, swap: POPOUT_SWAP_MS, exit: POPOUT_EXIT_MS };
  }, []);

  const stopDwell = useCallback(() => {
    const d = dwellRef.current;
    d.token += 1;
    if (d.delayTimer !== null) window.clearTimeout(d.delayTimer);
    if (d.runTimer !== null) window.clearTimeout(d.runTimer);
    d.delayTimer = null;
    d.runTimer = null;
    d.phase = 'idle';
    d.remainingMs = 0;
    d.since = 0;
  }, []);

  const beginLeaving = useCallback(() => {
    const current = bubbleRef.current;
    if (!current || current.leaving) return;

    stopDwell();
    clearTimer(enterTimerRef);
    clearTimer(swapTimerRef);
    clearTimer(leaveTimerRef);

    const { exit } = popoutDurations();
    commitBubble({ ...current, entering: false, swapping: false, leaving: true });
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      pointerInsideRef.current = false;
      focusInsideRef.current = false;
      commitBubble(null);
    }, exit);
  }, [commitBubble, popoutDurations, stopDwell]);

  const armDwellRun = useCallback(() => {
    const d = dwellRef.current;
    const token = d.token;
    d.phase = 'running';
    d.since = performance.now();
    d.runTimer = window.setTimeout(() => {
      d.runTimer = null;
      if (token !== d.token) return;
      d.phase = 'idle';
      d.remainingMs = 0;
      beginLeaving();
    }, d.remainingMs);
  }, [beginLeaving]);

  /**
   * Start a fresh countdown. The dwell only begins after the entrance or swap
   * motion has landed, so the reader never loses time to the animation.
   */
  const startDwell = useCallback(
    (delayMs: number, durationMs: number) => {
      const d = dwellRef.current;
      d.token += 1;
      if (d.delayTimer !== null) window.clearTimeout(d.delayTimer);
      if (d.runTimer !== null) window.clearTimeout(d.runTimer);
      d.delayTimer = null;
      d.runTimer = null;
      d.remainingMs = durationMs;
      d.since = 0;
      d.phase = 'delay';

      const token = d.token;
      d.delayTimer = window.setTimeout(() => {
        d.delayTimer = null;
        if (token !== d.token) return;
        if (pointerInsideRef.current || focusInsideRef.current) {
          d.phase = 'holding';
          return;
        }
        armDwellRun();
      }, delayMs);
    },
    [armDwellRun],
  );

  /** Pause the countdown while the note is hovered or holds focus. */
  const syncHold = useCallback(() => {
    const current = bubbleRef.current;
    if (!current || current.leaving) return;

    const d = dwellRef.current;
    const held = pointerInsideRef.current || focusInsideRef.current;

    if (held) {
      if (d.phase === 'running') {
        const elapsed = performance.now() - d.since;
        d.remainingMs = Math.max(0, d.remainingMs - elapsed);
        if (d.runTimer !== null) window.clearTimeout(d.runTimer);
        d.runTimer = null;
        d.since = 0;
        d.phase = 'holding';
      }
      return;
    }

    if (d.phase === 'holding') {
      // Leaving the note never makes it vanish instantly: there is always at
      // least the grace period to move back or finish reading.
      d.remainingMs = Math.max(d.remainingMs, POPOUT_DWELL_GRACE_MS);
      armDwellRun();
    }
  }, [armDwellRun]);

  const showBubble = useCallback(
    (next: BubbleSpec) => {
      const current = bubbleRef.current;
      const seq = contentSeqRef.current + 1;
      contentSeqRef.current = seq;
      clearTimer(leaveTimerRef);

      const durs = popoutDurations();

      if (!current || current.leaving) {
        // A fresh note, or a new one arriving while the last is folding away:
        // put the slip back in its entrance and start the countdown over.
        clearTimer(enterTimerRef);
        clearTimer(swapTimerRef);
        focusInsideRef.current = false;
        commitBubble({ spec: next, seq, entering: true, swapping: false, leaving: false });
        enterTimerRef.current = window.setTimeout(() => {
          enterTimerRef.current = null;
          const cur = bubbleRef.current;
          if (!cur || cur.leaving) return;
          commitBubble({ ...cur, entering: false });
        }, durs.enter);
        startDwell(durs.enter, next.durationMs);
        return;
      }

      // Replacement: the slip stays put, its copy swaps in place, and the
      // countdown resets.
      clearTimer(swapTimerRef);
      focusInsideRef.current = false;
      commitBubble({ ...current, spec: next, seq, swapping: true });
      swapTimerRef.current = window.setTimeout(() => {
        swapTimerRef.current = null;
        const cur = bubbleRef.current;
        if (!cur || cur.seq !== seq) return;
        commitBubble({ ...cur, swapping: false });
      }, durs.swap);
      startDwell(durs.swap, next.durationMs);
    },
    [commitBubble, popoutDurations, startDwell],
  );

  // ----- Coding-tool tag state machine ----------------------------------

  const tagRef = useRef<TagView | null>(null);
  const tagSeqRef = useRef(0);
  const tagStampSeqRef = useRef(0);
  const tagEnterTimerRef = useRef<number | null>(null);
  const tagLeaveTimerRef = useRef<number | null>(null);
  const tagFinishTimerRef = useRef<number | null>(null);
  const tagSwapTimerRef = useRef<number | null>(null);
  const latestAgentRef = useRef<AgentView | null>(agent);
  latestAgentRef.current = agent;

  const commitTag = useCallback((next: TagView | null) => {
    tagRef.current = next;
    setTagView(next);
  }, []);

  const beginTagLeave = useCallback(() => {
    const current = tagRef.current;
    if (!current || current.leaving) return;

    clearTimer(tagEnterTimerRef);
    clearTimer(tagFinishTimerRef);
    clearTimer(tagLeaveTimerRef);
    clearTimer(tagSwapTimerRef);

    const { exit } = popoutDurations();
    const seq = current.seq;
    commitTag({ ...current, entering: false, finishing: false, swapping: false, leaving: true });
    tagLeaveTimerRef.current = window.setTimeout(() => {
      tagLeaveTimerRef.current = null;
      const cur = tagRef.current;
      if (cur && cur.seq === seq && cur.leaving) commitTag(null);
    }, exit);
  }, [commitTag, popoutDurations]);

  const scheduleTagEnterClear = useCallback(
    (seq: number) => {
      clearTimer(tagEnterTimerRef);
      const { enter } = popoutDurations();
      tagEnterTimerRef.current = window.setTimeout(() => {
        tagEnterTimerRef.current = null;
        const cur = tagRef.current;
        if (!cur || cur.seq !== seq || cur.leaving) return;
        commitTag({ ...cur, entering: false });
      }, enter);
    },
    [commitTag, popoutDurations],
  );

  const announceAgent = useCallback((view: AgentView) => {
    setAgentLive(`${view.label} ${AGENT_VERB[view.state]}, ${agentMinutes(view, Date.now())} min.`);
    setAgentNow(Date.now());
  }, []);

  const triggerHop = useCallback(() => {
    if (reducedRef.current) return;
    setHopActive(true);
    clearTimer(hopTimerRef);
    hopTimerRef.current = window.setTimeout(() => {
      hopTimerRef.current = null;
      setHopActive(false);
    }, PET_HOP_MS);
  }, []);

  // The main process cannot read the system's motion preference, so it is told
  // what the effective setting is. Without this, reduced motion would only
  // quiet the CSS and the pet would still walk across the screen.
  useEffect(() => {
    const api = window.mochi;
    if (!api) return;
    void api.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (!agent) return;
    setAgentNow(Date.now());
    const timer = window.setInterval(() => setAgentNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [agent?.startedMs]);

  // The main process needs to know when the note is really live so its cursor
  // watcher keeps the pop-out clickable through entrance, holds and swaps.
  const bubbleActive = bubbleView !== null && !bubbleView.leaving;
  useEffect(() => {
    const api = window.mochi;
    if (!api) return;
    void api.setBubbleActive(bubbleActive);
  }, [bubbleActive]);

  // Stop the hop if reduced motion turns on mid-celebration.
  useEffect(() => {
    if (!reducedMotion) return;
    clearTimer(hopTimerRef);
    setHopActive(false);
  }, [reducedMotion]);

  const bubbleMounted = bubbleView !== null;
  const agentKey = agent
    ? `${agent.source}|${agent.state}|${agent.label}|${agent.startedMs}`
    : '';

  useEffect(() => {
    const next = latestAgentRef.current;
    const current = tagRef.current;

    // A bubble owns the upper slot. The tag steps aside and only returns to
    // the DOM after the bubble has gone.
    if (bubbleMounted) {
      if (current && !current.leaving) beginTagLeave();
      setAgentLive('');
      return;
    }

    if (!next) {
      if (current && !current.leaving) beginTagLeave();
      setAgentLive('');
      return;
    }

    if (!current || current.leaving) {
      clearTimer(tagLeaveTimerRef);
      clearTimer(tagFinishTimerRef);
      clearTimer(tagSwapTimerRef);
      const seq = tagSeqRef.current + 1;
      tagSeqRef.current = seq;
      const stampKey = tagStampSeqRef.current + 1;
      tagStampSeqRef.current = stampKey;
      commitTag({
        agent: { ...next },
        seq,
        stampKey,
        swapping: false,
        entering: true,
        leaving: false,
        finishing: false,
      });
      scheduleTagEnterClear(seq);
      announceAgent(next);
      return;
    }

    const unchanged =
      current.agent.state === next.state &&
      current.agent.label === next.label &&
      current.agent.source === next.source &&
      current.agent.startedMs === next.startedMs;
    if (unchanged) return;

    const prevState = current.agent.state;
    const stampChanged =
      prevState !== next.state || current.agent.label !== next.label;
    const stampKey = stampChanged ? (tagStampSeqRef.current += 1) : current.stampKey;
    let finishing = current.finishing;

    if (stampChanged) {
      // The remounted stamp replays its label entrance, so the swap marker
      // only has to live for one swap.
      clearTimer(tagSwapTimerRef);
      const seq = current.seq;
      tagSwapTimerRef.current = window.setTimeout(() => {
        tagSwapTimerRef.current = null;
        const cur = tagRef.current;
        if (cur && cur.seq === seq && cur.stampKey === stampKey && cur.swapping) {
          commitTag({ ...cur, swapping: false });
        }
      }, popoutDurations().swap);
    }

    if (prevState !== next.state) {
      clearTimer(tagFinishTimerRef);
      if (prevState === 'working' && next.state === 'done') {
        finishing = true;
        const seq = current.seq;
        tagFinishTimerRef.current = window.setTimeout(() => {
          tagFinishTimerRef.current = null;
          const cur = tagRef.current;
          if (cur && cur.seq === seq && cur.finishing) {
            commitTag({ ...cur, finishing: false });
          }
        }, POPOUT_FINISH_MS);
        triggerHop();
      } else {
        finishing = false;
      }
      announceAgent(next);
    }

    commitTag({
      ...current,
      agent: { ...next },
      stampKey,
      swapping: stampChanged ? true : current.swapping,
      finishing,
    });
  }, [
    agentKey,
    bubbleMounted,
    announceAgent,
    beginTagLeave,
    commitTag,
    popoutDurations,
    scheduleTagEnterClear,
    triggerHop,
  ]);

  // Cancel every pending pop-out timer when the pet window goes away.
  useEffect(() => {
    return () => {
      stopDwell();
      clearTimer(enterTimerRef);
      clearTimer(swapTimerRef);
      clearTimer(leaveTimerRef);
      clearTimer(tagEnterTimerRef);
      clearTimer(tagLeaveTimerRef);
      clearTimer(tagFinishTimerRef);
      clearTimer(tagSwapTimerRef);
      clearTimer(hopTimerRef);
    };
  }, [stopDwell]);

  useEffect(() => {
    if (!window.mochi) {
      const fallback = mockSnapshot();
      setSnapshot(fallback);
      if (fallback.welcome) {
        showBubble({
          id: 'welcome',
          text: "Hi, I'm Mochi.",
          action: { id: 'start-focus', label: 'Start a 25-minute focus' },
          durationMs: 6000,
        });
      }
      return;
    }

    let alive = true;
    const unsubscribeState = window.mochi.onState((next) => {
      if (alive) setSnapshot(next);
    });
    const unsubscribeBubble = window.mochi.onBubble((next) => {
      if (alive) showBubble(next);
    });
    const unsubscribeSound = window.mochi.onSound((sound) => {
      if (alive && sound.kind === 'chime') playChime();
    });

    window.mochi
      .bootstrap()
      .then((initial) => {
        if (!alive) return;
        setSnapshot(initial);
        if (initial.welcome) {
          showBubble({
            id: 'welcome',
            text: "Hi, I'm Mochi.",
            action: { id: 'start-focus', label: 'Start a 25-minute focus' },
            durationMs: 6000,
          });
          // The pet owns the welcome message, so it is the pet that claims it.
          void window.mochi.ackWelcome();
        }
      })
      .catch((error: unknown) => {
        console.error('bootstrap failed', error);
        setSnapshot(mockSnapshot());
      });

    return () => {
      alive = false;
      unsubscribeState();
      unsubscribeBubble();
      unsubscribeSound();
      void window.mochi.setInteractive(false);
    };
  }, [showBubble]);

  const setWindowInteractive = useCallback((next: boolean) => {
    if (interactiveRef.current === next) return;
    interactiveRef.current = next;
    setInteractive(next);
    if (window.mochi) void window.mochi.setInteractive(next);
  }, []);

  useEffect(() => {
    const clearExit = (): void => {
      if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
      exitTimer.current = null;
    };

    const scheduleExit = (): void => {
      if (exitTimer.current !== null) return;
      exitTimer.current = window.setTimeout(() => {
        exitTimer.current = null;
        // Leaving uses the smaller region, so the pet is not left grabbable
        // just because the cursor is sitting on its edge.
        const bubbleUp = bubbleRef.current !== null && !bubbleRef.current.leaving;
        const stillInside = isInside(
          pointerRef.current.x,
          pointerRef.current.y,
          behaviorRef.current,
          bubbleUp,
          false,
        );
        if (!stillInside) setWindowInteractive(false);
      }, INTERACTIVE_EXIT_DELAY);
    };

    const onMove = (event: MouseEvent): void => {
      // Window pixels are the page grown by the pet's scale, so everything
      // the art contract measures in page pixels is reached by the divisor.
      const scale = scaleRef.current;
      pointerRef.current = { x: event.clientX / scale, y: event.clientY / scale };

      // A drag in progress must never lose the window's interactivity. If it
      // did, the pointerup would never arrive and the pet would stay stuck
      // being carried until the watchdog rescued it.
      if (dragRef.current) {
        clearExit();
        setWindowInteractive(true);
        return;
      }

      const bubbleUp = bubbleRef.current !== null && !bubbleRef.current.leaving;
      const inside = isInside(
        event.clientX / scale,
        event.clientY / scale,
        behaviorRef.current,
        bubbleUp,
        true,
      );
      if (inside) {
        clearExit();
        setWindowInteractive(true);
        // When the cursor is over the pet, Mochi turns its head to look at it.
        // The art's own glances sit at seven degrees, so anything much past
        // ten reads as a neck out of joint rather than a look.
        const angle =
          Math.atan2(event.clientY / scale - 274, event.clientX / scale - 160) *
          (180 / Math.PI);
        setLookAngle(Math.max(-10, Math.min(10, angle)));
      } else if (interactiveRef.current) {
        scheduleExit();
      }
    };

    const onLeave = (): void => {
      if (dragRef.current) return;
      if (interactiveRef.current) {
        setLookAngle(0);
        scheduleExit();
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);
    return () => {
      clearExit();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [setWindowInteractive]);

  /**
   * Watch for the art drifting away from where the hit region expects it.
   *
   * If the CSS and the artwork ever disagree, the clickable area stops
   * matching what the user can see. The warning shows up in the smoke
   * harness, which collects console messages.
   */
  useEffect(() => {
    const svg = spriteRef.current;
    if (!svg) return;

    const check = (): void => {
      // The zoom reports grown pixels; the contract speaks page pixels, so
      // the measurement is divided back first.
      const scale = scaleRef.current;
      const rect = svg.getBoundingClientRect();
      const drift = spriteOffsetDrift({ left: rect.left / scale, top: rect.top / scale });
      if (drift > MAX_SPRITE_DRIFT_DIP) {
        console.warn(
          `[mochi] the pet's art has drifted ${drift.toFixed(1)}px from where the click target expects it`,
        );
      }
    };

    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
    // The scale joins the deps so the check re-runs with the divisor it
    // needs: on a scaled launch the first paint measures grown pixels.
  }, [petScale]);

  const triggerPoke = useCallback(() => {
    if (!window.mochi) return;
    setPoked(true);
    if (pokeTimer.current !== null) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoked(false), 420);
    void window.mochi.poke();
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.screenX,
      startY: event.screenY,
      startedAt: performance.now(),
      dragging: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.screenX - drag.startX;
    const dy = event.screenY - drag.startY;
    if (!drag.dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
      drag.dragging = true;
      if (window.mochi) {
        void window.mochi.dragStart({ x: event.screenX, y: event.screenY });
      }
    }
  };

  const endPointer = (event: React.PointerEvent<HTMLDivElement>, canceled: boolean): void => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // The capture may already be gone after a cancel.
    }

    if (drag.dragging) {
      // The pet settles for a moment after being put down.
      setSettling(true);
      window.setTimeout(() => setSettling(false), SETTLE_DURATION_MS);
      if (window.mochi) void window.mochi.dragEnd({ x: event.screenX, y: event.screenY });
      return;
    }

    const duration = performance.now() - drag.startedAt;
    if (!canceled && duration <= CLICK_MAX_DURATION) triggerPoke();
  };

  const action = useMemo(() => bubbleView?.spec.action ?? null, [bubbleView]);
  const secondaryAction = useMemo(
    () => bubbleView?.spec.secondaryAction ?? null,
    [bubbleView],
  );

  const runBubbleAction = (target: BubbleAction | null): void => {
    if (!target) return;
    if (window.mochi) {
      if (target.id === 'start-focus') void window.mochi.focus('start');
      if (target.id === 'resume-focus') void window.mochi.focus('resume');
      if (target.id === 'end-focus') void window.mochi.focus('stop');
    }
    beginLeaving();
  };

  const pet = snapshot?.pet ?? mockSnapshot().pet;
  // A watched tool borrows poses Mochi already owns. No new drawing is needed:
  // busy, needs-you and finished are the focus, wave and celebrate poses.
  const behavior: Behavior =
    agent?.state === 'starting' || agent?.state === 'working'
      ? 'focus'
      : agent?.state === 'waiting'
        ? 'wave'
        : agent?.state === 'done'
          ? 'celebrate'
          : pet.behavior;
  behaviorRef.current = behavior;

  // The pet settles after a walk ends, the same way it settles after being
  // put down — the glide stops, and the pose drops back onto the ground.
  const prevBehaviorRef = useRef<Behavior>('idle');
  useEffect(() => {
    const previous = prevBehaviorRef.current;
    prevBehaviorRef.current = behavior;
    if (previous === 'walk' && behavior !== 'walk') {
      setSettling(true);
      const timer = window.setTimeout(() => setSettling(false), SETTLE_DURATION_MS);
      return () => window.clearTimeout(timer);
    }
  }, [behavior]);

  const popoutTiming = {
    '--popout-enter': `${POPOUT_ENTER_MS}ms`,
    '--popout-swap': `${POPOUT_SWAP_MS}ms`,
    '--popout-exit': `${POPOUT_EXIT_MS}ms`,
    '--popout-reduced': `${POPOUT_REDUCED_MS}ms`,
  } as CSSProperties;

  const tagStampLabel = tagView
    ? (AGENT_STATE_LABEL[tagView.agent.state] ?? tagView.agent.state)
    : '';
  const tagMinutes = tagView ? agentMinutes(tagView.agent, agentNow) : 0;

  return (
    <div
      className={`pet-root${reducedMotion ? ' reduced' : ''}`}
      style={popoutTiming}
    >
      <div
        className="pet-scaled"
        style={{ zoom: petScale }}
      >
        <div className="popout-slot">
          {bubbleView ? (
            <div
              className={`popout${bubbleView.entering ? ' is-entering' : ''}${
                bubbleView.leaving ? ' is-leaving' : ''
              }`}
              data-kind={bubbleView.spec.kind ?? 'speech'}
              onPointerEnter={() => {
                pointerInsideRef.current = true;
                syncHold();
              }}
              onPointerLeave={() => {
                pointerInsideRef.current = false;
                syncHold();
              }}
              onPointerMove={() => {
                if (!pointerInsideRef.current) {
                  pointerInsideRef.current = true;
                  syncHold();
                }
              }}
              onFocusCapture={() => {
                focusInsideRef.current = true;
                syncHold();
              }}
              onBlurCapture={(event) => {
                const next = event.relatedTarget as Node | null;
                focusInsideRef.current = Boolean(next && event.currentTarget.contains(next));
                syncHold();
              }}
            >
              <span className="popout-shadow notched" aria-hidden="true" />
              <span className="tail-shadow" aria-hidden="true" />
              <span className="tail" aria-hidden="true" />
              <div className="popout-surface notched">
                <div
                  className={`popout-content${bubbleView.swapping ? ' is-swapping' : ''}`}
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <div className="popout-copy" key={bubbleView.seq}>
                    <div className="note-top">
                      {bubbleView.spec.kind === 'nudge' ? (
                        <span className="note-kicker">
                          <span className="kicker-rail" aria-hidden="true" />
                          {bubbleView.spec.kicker ?? 'Focus'}
                        </span>
                      ) : (
                        <span className="note-tag notched notch-4">Mochi</span>
                      )}
                    </div>
                    <p className="note-text">{bubbleView.spec.text}</p>
                    <div className="note-actions">
                      {action ? (
                        <button
                          type="button"
                          className="btn-note btn-note--primary"
                          onClick={() => runBubbleAction(action)}
                        >
                          {action.label}
                        </button>
                      ) : null}
                      {secondaryAction ? (
                        <button
                          type="button"
                          className="btn-note btn-note--ghost"
                          onClick={() => runBubbleAction(secondaryAction)}
                        >
                          {secondaryAction.label}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="note-close"
                        aria-label="Dismiss note"
                        onClick={() => beginLeaving()}
                      >
                        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                          <path
                            d="M1 1l8 8M9 1L1 9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="square"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="agent-slot">
          {tagView ? (
            <div
              className={`agent-tag${tagView.entering ? ' is-entering' : ''}${
                tagView.leaving ? ' is-leaving' : ''
              }${tagView.finishing ? ' is-finishing' : ''}`}
              data-state={tagView.agent.state}
              role="img"
              aria-label={`${tagView.agent.label}, ${tagStampLabel}, ${tagMinutes} minutes`}
            >
              <span className="tag-shadow notched notch-4" aria-hidden="true" />
              <span className="tag-surface notched notch-4">
                <span
                  key={tagView.stampKey}
                  className={`tag-stamp notched notch-4${
                    tagView.swapping ? ' is-swapping' : ''
                  }`}
                >
                  <span className="tag-mark" aria-hidden="true">
                    <span className="mark-pip" />
                    <span className="mark-rail">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="mark-stitch" />
                    <svg className="mark-check" viewBox="0 0 12 8" aria-hidden="true">
                      <path d="M1 4.5 4.2 7.5 11 1" />
                    </svg>
                    <span className="mark-stop" />
                  </span>
                  <span className="stamp-label">{tagStampLabel}</span>
                </span>
                <span className="tag-tool">{tagView.agent.label}</span>
                <span className="tag-sep" aria-hidden="true" />
                <span className="tag-minutes">{tagMinutes} min</span>
                <span className="tag-sweep" aria-hidden="true" />
              </span>
            </div>
          ) : null}
        </div>

        <div className={`pet-stage${hopActive ? ' is-celebrating' : ''}`}>
          <div
            className="pet-interaction"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => endPointer(event, false)}
            onPointerCancel={(event) => endPointer(event, true)}
            onDoubleClick={() => {
              if (window.mochi) void window.mochi.openDen();
            }}
            onContextMenu={(event) => {
              event.preventDefault();
              if (window.mochi) {
                void window.mochi.contextMenu({ x: event.clientX, y: event.clientY });
              }
            }}
          >
            <PetSprite
              behavior={behavior}
              look={pet.look}
              facing={pet.facing}
              poked={poked}
              interactive={interactive}
              settling={settling}
              animationPaused={pet.animationPaused}
              lookAngle={lookAngle}
              emotion={emotionFor(pet)}
              spriteRef={spriteRef}
            />
          </div>
        </div>
      </div>

      <div
        className="sr-only"
        id="agent-live"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {agentLive}
      </div>
    </div>
  );
}
