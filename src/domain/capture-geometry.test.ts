import { describe, expect, it } from 'vitest';
import { cropRectFromDrag, wholeScreenRect } from './capture-geometry';

const IMAGE = { width: 1920, height: 1080 };
const SCALE = { x: 1, y: 1 };

describe('cropRectFromDrag', () => {
  it('turns a forward drag into a rectangle', () => {
    expect(cropRectFromDrag({ x: 100, y: 200 }, { x: 400, y: 500 }, SCALE, IMAGE)).toEqual({
      x: 100,
      y: 200,
      width: 300,
      height: 300,
    });
  });

  it('accepts a drag made backwards', () => {
    expect(cropRectFromDrag({ x: 400, y: 500 }, { x: 100, y: 200 }, SCALE, IMAGE)).toEqual({
      x: 100,
      y: 200,
      width: 300,
      height: 300,
    });
  });

  it('converts 150% text scaling into physical pixels', () => {
    const scale = { x: 1.5, y: 1.5 };
    expect(cropRectFromDrag({ x: 100, y: 100 }, { x: 200, y: 200 }, scale, IMAGE)).toEqual({
      x: 150,
      y: 150,
      width: 150,
      height: 150,
    });
  });

  it('clamps a drag that runs past the screen edge', () => {
    expect(cropRectFromDrag({ x: -50, y: -50 }, { x: 5000, y: 5000 }, SCALE, IMAGE)).toEqual({
      x: 0,
      y: 0,
      width: 1920,
      height: 1080,
    });
  });

  it('never returns a zero-sized crop', () => {
    expect(cropRectFromDrag({ x: 10, y: 10 }, { x: 10, y: 10 }, SCALE, IMAGE)).toEqual({
      x: 10,
      y: 10,
      width: 1,
      height: 1,
    });
  });

  it('tolerates a missing or broken scale', () => {
    const scale = { x: Number.NaN, y: Number.NaN };
    const result = cropRectFromDrag({ x: 10, y: 10 }, { x: 20, y: 20 }, scale, IMAGE);
    expect(result.width).toBe(1);
    expect(result.height).toBe(1);
  });
});

describe('wholeScreenRect', () => {
  it('covers the entire captured image', () => {
    expect(wholeScreenRect(IMAGE)).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
  });
});
