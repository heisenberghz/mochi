import type { CaptureRect, Point } from '../shared/types';

export interface CaptureScale {
  /** Physical image pixels per display-independent pixel, each axis. */
  x: number;
  y: number;
}

export interface ImageSize {
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Turn a drag in a selection window into a rectangle in the captured image.
 *
 * The selection is measured in display-independent pixels; the image is in
 * physical pixels. Both ends are clamped first, so dragging past a monitor
 * edge can never ask for pixels the image does not have. A reversed drag is
 * just as valid as a forward one.
 */
export function cropRectFromDrag(
  start: Point,
  end: Point,
  scale: CaptureScale,
  image: ImageSize,
): CaptureRect {
  const width = Math.max(1, Math.round(image.width));
  const height = Math.max(1, Math.round(image.height));
  const sx = clamp(Math.round(start.x * scale.x), 0, width);
  const sy = clamp(Math.round(start.y * scale.y), 0, height);
  const ex = clamp(Math.round(end.x * scale.x), 0, width);
  const ey = clamp(Math.round(end.y * scale.y), 0, height);

  const x = Math.min(sx, ex);
  const y = Math.min(sy, ey);
  return {
    x,
    y,
    width: Math.max(1, Math.min(width - x, Math.abs(ex - sx))),
    height: Math.max(1, Math.min(height - y, Math.abs(ey - sy))),
  };
}

/** Enter takes everything the capture actually contains. */
export function wholeScreenRect(image: ImageSize): CaptureRect {
  return { x: 0, y: 0, width: Math.max(1, Math.round(image.width)), height: Math.max(1, Math.round(image.height)) };
}
