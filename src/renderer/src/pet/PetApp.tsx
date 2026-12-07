import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUBBLE_EXIT_MS,
  CLICK_MAX_DURATION,
  AGENT_STATE_LABEL,
  DRAG_THRESHOLD,
  INTERACTIVE_EXIT_DELAY,
  SETTLE_DURATION_MS,
} from '../../../shared/constants';
import {
  BUBBLE_REGION,
  MAX_SPRITE_DRIFT_DIP,
  isInsideHitRegion,
  spriteOffsetDrift,
} from '../../../shared/geometry';
import type { AppSnapshot, Behavior, BubbleAction, BubbleSpec } from '../../../shared/types';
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
  /** A slow tick keeps the chip's minute count honest without extra IPC. */
  const [agentNow, setAgentNow] = useState(() => Date.now());
  const [bubble, setBubble] = useState<BubbleSpec | null>(null);
  const [poked, setPoked] = useState(false);
  const [interactive, setInteractive] = useState(false);
  /** The bubble is fading out rather than vanishing. */
  const [bubbleLeaving, setBubbleLeaving] = useState(false);
  /** The pet is settling after being put down. */
  const [settling, setSettling] = useState(false);
  /** Which way the pet is looking, in degrees (-25 to 25). */
  const [lookAngle, setLookAngle] = useState(0);

  const interactiveRef = useRef(false);
  const exitTimer = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pokeTimer = useRef<number | null>(null);
  const bubbleRef = useRef<BubbleSpec | null>(null);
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

  scaleRef.current = petScale;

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

  bubbleRef.current = bubble;

  const showBubble = useCallback((next: BubbleSpec) => {
    setBubble(next);
  }, []);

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

  /**
   * Close the bubble with a short fade rather than making it vanish.
   */
  const dismissBubble = useCallback(() => {
    setBubbleLeaving(true);
    window.setTimeout(() => {
      setBubble(null);
      setBubbleLeaving(false);
    }, BUBBLE_EXIT_MS);
  }, []);

  useEffect(() => {
    if (!bubble) return;
    const timer = window.setTimeout(() => dismissBubble(), bubble.durationMs);
    return () => window.clearTimeout(timer);
  }, [bubble, dismissBubble]);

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
        const stillInside = isInside(
          pointerRef.current.x,
          pointerRef.current.y,
          behaviorRef.current,
          bubbleRef.current !== null,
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

      const inside = isInside(
        event.clientX / scale,
        event.clientY / scale,
        behaviorRef.current,
        bubbleRef.current !== null,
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
      // pixels, so the measurement is divided back first.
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

  const action = useMemo(() => bubble?.action ?? null, [bubble]);
  const secondaryAction = useMemo(() => bubble?.secondaryAction ?? null, [bubble]);

  const runBubbleAction = (target: BubbleAction | null): void => {
    if (!target) return;
    if (window.mochi) {
      if (target.id === 'start-focus') void window.mochi.focus('start');
      if (target.id === 'resume-focus') void window.mochi.focus('resume');
      if (target.id === 'end-focus') void window.mochi.focus('stop');
    }
    dismissBubble();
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

  return (
    <div
      className={`pet-root${reducedMotion ? ' reduced' : ''}`}
      data-cosmetics={pet.equipped.join(' ')}
    >
      <div
        className="pet-scaled"
        style={{ zoom: petScale }}
      >
        {bubble ? (
          <div
            className={`bubble${bubbleLeaving ? ' bubble-leaving' : ''}`}
            role="status"
            aria-live="polite"
          >
            <p className="bubble-text">{bubble.text}</p>
            <div className="bubble-row">
              {action ? (
                <button
                  type="button"
                  className="bubble-action"
                  onClick={() => runBubbleAction(action)}
                >
                  {action.label}
                </button>
              ) : (
                <span className="bubble-spacer" />
              )}
              {secondaryAction ? (
                <button
                  type="button"
                  className="bubble-action bubble-action-secondary"
                  onClick={() => runBubbleAction(secondaryAction)}
                >
                  {secondaryAction.label}
                </button>
              ) : null}
              <button
                type="button"
                className="bubble-close"
                aria-label="Dismiss"
                onClick={() => dismissBubble()}
              >
                ×
              </button>
            </div>
            <span className="bubble-tail" aria-hidden="true" />
          </div>
        ) : null}

        {agent ? (
          <div className="agent-chip" role="status" aria-live="polite">
            <span className={`agent-chip-dot state-${agent.state}`} aria-hidden="true" />
            <span>
              {agent.label} · {AGENT_STATE_LABEL[agent.state] ?? agent.state}
            </span>
            <span aria-hidden="true">
              · {Math.max(0, Math.round((agentNow - agent.startedMs) / 60_000))} min
            </span>
          </div>
        ) : null}

        <div className="pet-stage">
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
    </div>
  );
}
