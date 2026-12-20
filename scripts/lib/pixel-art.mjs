/**
 * Shared tools for the generated pet looks.
 *
 * Every look is drawn on the same 25 by 27 cell grid (8 art pixels a cell) and
 * wrapped in the same class hooks, so the one stylesheet can animate them all.
 * The look scripts only supply cells; this file owns the output shape, the
 * safety checks and the shared Zzz/sparkle effects.
 */

export const CELL = 8;
export const GRID = { columns: 25, rows: 27 };
export const ART = { width: 200, height: 220, ground: 208, shadow: 212, centreX: 100 };

/** The class hooks `pet.css` reaches into. A missing one silently stops motion. */
export const REQUIRED_CLASSES = [
  'pet-svg',
  'contact-shadow',
  'facing',
  'character',
  'tail-group',
  'tail-outline',
  'tail',
  'body',
  'belly',
  'head',
  'ears',
  'ear-left',
  'ear-right',
  'inner-ear-left',
  'inner-ear-right',
  'head-shape',
  'face',
  'eye-open',
  'eye-left',
  'eye-right',
  'eye-closed',
  'mouth',
  'whiskers',
  'paws',
  'paw-left',
  'paw-right',
  'paw-far-left',
  'paw-far-right',
  'sleep-curl',
  'curl-body',
  'curl-head',
  'curl-tail',
  'zzz',
  'zzz-letter',
  'zzz-one',
  'zzz-two',
  'zzz-three',
  'sparkles',
  'sparkle-one',
  'sparkle-two',
  'sparkle-three',
  'sparkle-four',
  'sparkle-five',
];

/** One output element per call; class and opacity are opt-in. */
export class Draw {
  constructor() {
    this.out = [];
  }

  cell(group, x, y, fill, { opacity = 1, cls = '' } = {}) {
    const clsAttr = cls ? ` class="${cls}"` : '';
    const opAttr = opacity === 1 ? '' : ` opacity="${opacity}"`;
    this.out.push({
      group,
      text: `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" fill="${fill}"${opAttr}${clsAttr}/>`,
    });
    return this;
  }

  rect(group, x0, y0, x1, y1, fill, options = {}) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) this.cell(group, x, y, fill, options);
    }
    return this;
  }

  cells(group, cells, fill, options = {}) {
    for (const [x, y] of cells) this.cell(group, x, y, fill, options);
    return this;
  }

  /** A free-size rect in art pixels, for eye catches and tiny details. */
  px(group, x, y, w, h, fill, { opacity = 1, cls = '' } = {}) {
    const clsAttr = cls ? ` class="${cls}"` : '';
    const opAttr = opacity === 1 ? '' : ` opacity="${opacity}"`;
    this.out.push({
      group,
      text: `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${opAttr}${clsAttr}/>`,
    });
    return this;
  }

  /** All elements for one exact group, in drawing order. */
  g(group) {
    return this.out.filter((entry) => entry.group === group).map((entry) => entry.text);
  }

  /** Elements for every group whose name starts with the prefix. */
  gp(prefix) {
    return this.out.filter((entry) => entry.group.startsWith(prefix)).map((entry) => entry.text);
  }
}

export const group = (cls, inner = '') => `<g class="${cls}">${inner}</g>`;

const key = (x, y) => `${x},${y}`;

/** Cells whose centres fall inside an ellipse, clipped to the artboard. */
export function ellipseCells(cx, cy, rx, ry, x0 = 0, x1 = 24, y0 = 0, y1 = 26) {
  const cells = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) cells.push([x, y]);
    }
  }
  return cells;
}

/** Cells from compact row spans: [y, x0, x1]. */
export function spanCells(spans) {
  const cells = [];
  for (const [y, x0, x1] of spans) {
    for (let x = x0; x <= x1; x++) cells.push([x, y]);
  }
  return cells;
}

/** Cells from little character maps. `legend` maps each mark to a fill/class. */
export function mapCells(rows, legend, { x = 0, y = 0 } = {}) {
  const cells = [];
  rows.forEach((row, dy) => {
    [...row].forEach((mark, dx) => {
      if (mark === '.' || mark === ' ') return;
      const entry = legend[mark];
      if (!entry) throw new Error(`No legend entry for "${mark}" at ${x + dx},${y + dy}`);
      cells.push({ x: x + dx, y: y + dy, ...entry });
    });
  });
  return cells;
}

/** Mirror a cell set across the artboard's centre. */
export function mirrorX(cells) {
  return cells.map(([x, y]) => [24 - x, y]);
}

export function union(...sets) {
  const seen = new Set();
  const out = [];
  for (const set of sets) {
    for (const [x, y] of set) {
      const k = key(x, y);
      if (!seen.has(k)) {
        seen.add(k);
        out.push([x, y]);
      }
    }
  }
  return out;
}

export function subtract(cells, blocked) {
  const blockedKeys = new Set(blocked.map(([x, y]) => key(x, y)));
  return cells.filter(([x, y]) => !blockedKeys.has(key(x, y)));
}

/**
 * Empty cells that touch the outside of a shape. `blocked` is anything the
 * ring must not draw over, such as a head that the ears weld onto.
 */
export function outlineCells(shape, blocked = []) {
  const filled = new Set(shape.map(([x, y]) => key(x, y)));
  const blockedKeys = new Set(blocked.map(([x, y]) => key(x, y)));
  const seen = new Set();
  const out = [];
  for (const [x, y] of shape) {
    for (const [nx, ny] of [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]) {
      const k = key(nx, ny);
      if (
        nx >= 0 &&
        nx < GRID.columns &&
        ny >= 0 &&
        ny < GRID.rows &&
        !filled.has(k) &&
        !blockedKeys.has(k) &&
        !seen.has(k)
      ) {
        seen.add(k);
        out.push([nx, ny]);
      }
    }
  }
  return out;
}

export function drawCells(draw, groupName, cells, fill, options = {}) {
  draw.cells(groupName, cells, fill, options);
}

/** Draw a filled shape and its one-cell ink ring. */
export function drawShape(
  draw,
  fillGroup,
  cells,
  fill,
  { ringGroup = fillGroup, ringFill, blocked = [], cls = '', ringCls = '' } = {},
) {
  draw.cells(fillGroup, cells, fill, { cls });
  if (ringFill) draw.cells(ringGroup, outlineCells(cells, blocked), ringFill, { cls: ringCls });
}

/** The closed-eye strokes sit at the same face line in every look. */
export function closedEyePaths(ink, left = [72, 78, 88], right = [112, 78, 128]) {
  const [lx, ly, lx2] = left;
  const [rx, ry, rx2] = right;
  return `<g class="eye-closed">
    <path d="M ${lx} ${ly} Q ${(lx + lx2) / 2} ${ly + 6} ${lx2} ${ly}" stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M ${rx} ${ry} Q ${(rx + rx2) / 2} ${ry + 6} ${rx2} ${ry}" stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="none"/>
  </g>`;
}

function zPath(ox, oy, s) {
  const u = 4 * s;
  return `M ${ox} ${oy} h ${u * 2.5} l -${u * 1.75} ${u * 2} h ${u * 1.75} v ${u * 1.2} h -${u * 2.5} l ${u * 1.75} -${u * 2} h -${u * 1.75} Z`;
}

function effects(ink, spark) {
  return {
    zzz: `<g class="zzz">
  <path class="zzz-letter zzz-one" d="${zPath(146, 62, 0.75)}" fill="${ink}"/>
  <path class="zzz-letter zzz-two" d="${zPath(158, 44, 0.95)}" fill="${ink}"/>
  <path class="zzz-letter zzz-three" d="${zPath(172, 22, 1.15)}" fill="${ink}"/>
</g>`,
    sparkles: `<g class="sparkles">
  <rect class="sparkle sparkle-one" x="45" y="73" width="6" height="6" fill="${spark}"/>
  <rect class="sparkle sparkle-two" x="153" y="81" width="5" height="5" fill="${spark}"/>
  <rect class="sparkle sparkle-three" x="39" y="124" width="4" height="4" fill="${spark}"/>
  <rect class="sparkle sparkle-four" x="159" y="132" width="6" height="6" fill="${spark}"/>
  <path class="sparkle sparkle-five" d="M 100 24 l 5 6 6 5 -6 5 -5 6 -5 -6 -6 -5 6 -5 Z" fill="${spark}" transform="scale(0.55 0.55) translate(80 45)"/>
</g>`,
  };
}

function validateSvg(svg, palette, name) {
  for (const className of REQUIRED_CLASSES) {
    if (!svg.includes(className)) throw new Error(`${name}: missing .${className}`);
  }
  if (!svg.includes(`viewBox="0 0 ${ART.width} ${ART.height}"`)) {
    throw new Error(`${name}: wrong artboard size`);
  }
  if (svg.includes('<text') || svg.includes('Gradient')) {
    throw new Error(`${name}: text and gradients are not allowed in the art`);
  }

  const allowed = new Set(Object.values(palette).map((colour) => colour.toLowerCase()));
  for (const match of svg.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)) {
    if (!allowed.has(match[1].toLowerCase())) {
      throw new Error(`${name}: ${match[1]} is not in this look's palette`);
    }
  }

  for (const match of svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
    const [x, y, width, height] = match.slice(1).map(Number);
    if (x < 0 || y < 0 || x + width > ART.width || y + height > ART.height) {
      throw new Error(`${name}: a rect leaves the artboard at ${x},${y} ${width}x${height}`);
    }
  }
}

/**
 * Wrap a look's groups in the standard sprite shape. The look supplies the
 * drawn cells; the effects, class contract and safety checks stay shared.
 */
export function renderPetSvg({
  name,
  fileName,
  palette,
  contactShadow,
  tail,
  farLeft,
  farRight,
  body,
  head,
  face,
  paws,
  sleepCurl,
}) {
  const { zzz, sparkles } = effects(palette.ink, palette.spark);
  const svg = `<!--
  ${name}, a free pet look: the pixel sprite.
  This file is GENERATED by scripts/build-pixel-looks.mjs — the cells are
  computed from the look's own grid, so the drawing and the class hooks cannot
  drift apart. To change a line: edit the look script, not this file, then run:
    node scripts/build-pixel-looks.mjs
-->
<svg xmlns="http://www.w3.org/2000/svg" class="pet-svg" viewBox="0 0 ${ART.width} ${ART.height}" width="${ART.width}" height="${ART.height}" shape-rendering="crispEdges">
<g class="facing"><g class="character">
<g class="contact-shadow">${contactShadow}</g>
<g class="tail-group">${tail}</g>
<g class="paw paw-far-left">${farLeft}</g>
<g class="paw paw-far-right">${farRight}</g>
<g class="body">${body}</g>
<g class="head">${head}</g>
<g class="face">${face}</g>
<g class="paws">${paws}</g>
<g class="sleep-curl">${sleepCurl}</g>
</g></g>
${zzz}
${sparkles}
</svg>
`;

  validateSvg(svg, palette, fileName);
  return svg;
}
