import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ANCHORS, ART, ART_PALETTE } from './art-anchors';

const here = dirname(fileURLToPath(import.meta.url));
const artDir = join(here, '..', '..', 'assets', 'pet');
const readArt = (file: string): string => readFileSync(join(artDir, file), 'utf8');

const art = readArt('mochi.svg');

/**
 * The class names the stylesheet reaches into. If one of these disappears the
 * animation quietly stops working, so they are checked here rather than found
 * out by wondering why the pet stopped breathing.
 */
const REQUIRED_CLASSES = [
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

/** Every class token in an SVG, not just a substring that happens to match. */
function classTokens(svg: string): Set<string> {
  const tokens = new Set<string>();
  for (const match of svg.matchAll(/class="([^"]+)"/g)) {
    for (const token of (match[1] ?? '').split(/\s+/)) if (token) tokens.add(token);
  }
  return tokens;
}

function expectSharedArtContract(svg: string, label: string): void {
  expect(svg, `${label}: wrong viewBox`).toContain(
    `viewBox="0 0 ${ART.width} ${ART.height}"`,
  );
  const tokens = classTokens(svg);
  for (const className of REQUIRED_CLASSES) {
    expect(tokens.has(className), `${label}: the .${className} class is missing`).toBe(true);
  }
  expect(svg, `${label}: text is forbidden in the artboard`).not.toContain('<text');
  expect(svg, `${label}: gradients are forbidden`).not.toContain('Gradient');
  expect(svg, `${label}: no animation timing belongs in the art`).not.toContain('<animate');
  expect(svg, `${label}: no scripts belong in the art`).not.toContain('<script');

  const shadow = svg.match(/<g class="contact-shadow">([\s\S]*?)<\/g>/)?.[1] ?? '';
  expect(shadow, `${label}: contact shadow is not on the ground`).not.toBe('');
  expect(shadow, `${label}: contact shadow is not on the ground`).toContain(`y="${ART.ground}"`);

  for (const match of svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
    const [x = 0, y = 0, width = 0, height = 0] = match.slice(1).map(Number);
    expect(x, `${label}: rect leaves the left edge`).toBeGreaterThanOrEqual(0);
    expect(y, `${label}: rect leaves the top edge`).toBeGreaterThanOrEqual(0);
    expect(x + width, `${label}: rect leaves the right edge`).toBeLessThanOrEqual(ART.width);
    expect(y + height, `${label}: rect leaves the bottom edge`).toBeLessThanOrEqual(ART.height);
  }
}

interface FreeLookArt {
  file: string;
  required: string[];
  allowed: string[];
}

const FREE_LOOK_ART: FreeLookArt[] = [
  {
    file: 'darth-vader.svg',
    required: ['#34313E', '#E0443C', '#63D77A', '#D0CDD7'],
    allowed: [
      '#08070B',
      '#FFF8EC',
      '#34313E',
      '#6B667C',
      '#23212A',
      '#121117',
      '#06060A',
      '#131117',
      '#332F3D',
      '#555263',
      '#7A758F',
      '#3D3A49',
      '#D0CDD7',
      '#E0443C',
      '#63D77A',
    ],
  },
  {
    file: 'charmander.svg',
    required: ['#F58B3A', '#FFE2AD', '#4D9FE6', '#F26A21', '#FFD54F'],
    allowed: [
      '#3B1D16',
      '#FFF7EA',
      '#F58B3A',
      '#FFB45E',
      '#D96624',
      '#A8471B',
      '#FFE2AD',
      '#FFF2CF',
      '#4D9FE6',
      '#1C5E9E',
      '#F26A21',
      '#FFD54F',
      '#D9451C',
    ],
  },
  {
    file: 'grogu.svg',
    required: ['#86B34A', '#F4A6C0', '#7C5835', '#A8CF62'],
    allowed: [
      '#202718',
      '#FFFDF4',
      '#86B34A',
      '#A8CF62',
      '#5F8F36',
      '#416927',
      '#F4A6C0',
      '#DE7EA3',
      '#7C5835',
      '#9A7044',
      '#5A3C25',
      '#3F2919',
    ],
  },
  {
    file: 'spider-man-pixel.svg',
    required: ['#D62F36', '#245FA8', '#F8F5EF', '#731721'],
    allowed: [
      '#17131A',
      '#F8F5EF',
      '#D62F36',
      '#F1564C',
      '#9E1F2B',
      '#731721',
      '#245FA8',
      '#3B82CF',
      '#173F75',
      '#D6E1EE',
    ],
  },
  {
    file: 'spider-man-chibi.svg',
    required: ['#E62D32', '#2D63C9', '#FAF7F1', '#841A24'],
    allowed: [
      '#1F171D',
      '#FAF7F1',
      '#E62D32',
      '#FF5A4F',
      '#AE1B24',
      '#841A24',
      '#2D63C9',
      '#5089EA',
      '#1E418F',
      '#D9D2D8',
    ],
  },
];

describe('the artwork file', () => {
  it('is the size the artboard says it is', () => {
    expect(art).toContain(`viewBox="0 0 ${ART.width} ${ART.height}"`);
  });

  it('keeps every class the animations hook onto', () => {
    const tokens = classTokens(art);
    for (const className of REQUIRED_CLASSES) {
      expect(tokens.has(className), `the .${className} class is missing`).toBe(true);
    }
  });

  it('is drawn in the colours the design system says', () => {
    for (const [name, colour] of Object.entries(ART_PALETTE)) {
      expect(art, `${name} (${colour}) is not in the artwork`).toContain(colour);
    }
  });

  it('puts the contact shadow on the ground anchor', () => {
    // In the pixel art the shadow is the row of cells that starts at the
    // pet's feet, so its top edge is the ground line itself.
    expect(art).toContain(`y="${ART.ground}"`);
  });

  it('puts the eyes on the face anchor', () => {
    // The toy eyes are two cells wide, opening at either side of the face
    // line: the left eye's cells start at head.x - 28, the right's at
    // head.x + 12.
    expect(art).toContain(`x="${ANCHORS.head.x - 28}"`);
    expect(art).toContain(`x="${ANCHORS.head.x + 12}"`);
  });

  it('holds no text, because the design rules forbid it', () => {
    expect(art).not.toContain('<text');
  });

  it('stays inside the artboard', () => {
    // The furthest right anything reaches, plus the width of the tail's ring.
    const widest = Math.max(...[...art.matchAll(/x="(\d+)"/g)].map((m) => Number(m[1])));
    expect(widest).toBeLessThanOrEqual(ART.width);
  });
});

describe.each(FREE_LOOK_ART)('the generated $file artwork', ({ file, required, allowed }) => {
  const svg = readArt(file);
  const palette = new Set(allowed.map((colour) => colour.toUpperCase()));

  it('follows the shared artboard, class and safety contract', () => {
    expectSharedArtContract(svg, file);
  });

  it('is drawn only in its own flat character palette', () => {
    for (const colour of required) {
      expect(svg.toUpperCase(), `${file}: the signature colour ${colour} is missing`).toContain(colour);
    }
    for (const match of svg.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)) {
      const colour = match[1] ?? '';
      expect(palette.has(colour.toUpperCase()), `${file}: ${colour} is not in this look's palette`).toBe(
        true,
      );
    }
    expect(svg, `${file}: gradients are not allowed`).not.toMatch(/<(linear|radial)Gradient/);
  });

  it('has a closed-eye pose and a curled sleeping pose', () => {
    expect(svg).toMatch(/class="eye-closed"/);
    const body = svg.match(/<g class="curl-body">([\s\S]*?)<\/g>/)?.[1] ?? '';
    const head = svg.match(/<g class="curl-head">([\s\S]*?)<\/g>/)?.[1] ?? '';
    const tail = svg.match(/<g class="curl-tail">([\s\S]*?)<\/g>/)?.[1] ?? '';
    expect(body.length, `${file}: curled body is empty`).toBeGreaterThan(0);
    expect(head.length, `${file}: curled head is empty`).toBeGreaterThan(0);
    expect(tail.length, `${file}: curled tail is empty`).toBeGreaterThan(0);
  });

  it('comes straight from the generator, not from a hand edit', () => {
    const script = join(here, '..', '..', 'scripts', 'build-pixel-looks.mjs');
    const output = execFileSync(process.execPath, [script, '--check'], {
      encoding: 'utf8',
    });
    expect(output).toContain(`up to date: ${file}`);
  });
});
