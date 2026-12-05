import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaptureFrame, CaptureRect, Point } from '../../../shared/types';
import './capture.css';

interface Drag {
  start: Point;
  current: Point;
}

/** The frozen screen, a dimmer, and the one bright rectangle you drag out. */
export function CaptureApp() {
  const [frame, setFrame] = useState<CaptureFrame | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const frameRef = useRef<CaptureFrame | null>(null);
  frameRef.current = frame;

  useEffect(() => {
    const api = window.mochi;
    if (!api) return;
    return api.onCaptureFrame(setFrame);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const api = window.mochi;
      const current = frameRef.current;
      if (!api || !current) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        void api.captureCancel();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        void api.captureCommit(current.displayId, {
          x: 0,
          y: 0,
          width: current.width,
          height: current.height,
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateDrag = useCallback((next: Drag | null): void => {
    dragRef.current = next;
    setDrag(next);
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    updateDrag({ start: point, current: point });
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    const active = dragRef.current;
    if (!active) return;
    updateDrag({ start: active.start, current: { x: event.clientX, y: event.clientY } });
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    const active = dragRef.current;
    if (!active) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // A cancelled pointer has nothing left to release.
    }
    updateDrag(null);

    const api = window.mochi;
    const current = frameRef.current;
    if (!api || !current) return;
    const width = Math.abs(event.clientX - active.start.x);
    const height = Math.abs(event.clientY - active.start.y);
    // A stray click is not a selection. Enter and Escape still work.
    if (width < 3 || height < 3) return;
    const rect: CaptureRect = {
      x: Math.min(active.start.x, event.clientX),
      y: Math.min(active.start.y, event.clientY),
      width,
      height,
    };
    void api.captureCommit(current.displayId, rect);
  };

  const selection =
    drag === null
      ? null
      : {
          x: Math.min(drag.start.x, drag.current.x),
          y: Math.min(drag.start.y, drag.current.y),
          width: Math.abs(drag.current.x - drag.start.x),
          height: Math.abs(drag.current.y - drag.start.y),
        };

  const litClip =
    frame !== null && selection !== null
      ? `inset(${selection.y}px ${frame.width - selection.x - selection.width}px ${
          frame.height - selection.y - selection.height
        }px ${selection.x}px)`
      : undefined;

  return (
    <div
      className="capture-root"
      role="dialog"
      aria-label="Select a region to copy"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => updateDrag(null)}
    >
      {frame ? (
        <>
          <img className="capture-image" src={frame.dataUrl} alt="" draggable={false} />
          <div className="capture-dim" aria-hidden="true" />
          {selection && litClip ? (
            <div className="capture-lit" style={{ clipPath: litClip }} aria-hidden="true">
              <img className="capture-image" src={frame.dataUrl} alt="" draggable={false} />
            </div>
          ) : null}
          {selection ? (
            <div
              className="capture-box"
              aria-hidden="true"
              style={{
                left: selection.x,
                top: selection.y,
                width: selection.width,
                height: selection.height,
              }}
            />
          ) : null}
          <p className="capture-hint" role="status">
            Drag to select · Enter for the whole screen · Esc to cancel
          </p>
        </>
      ) : (
        <p className="capture-hint" role="status">
          Getting the screen…
        </p>
      )}
    </div>
  );
}
