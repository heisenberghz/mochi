import { closedEyes, ellipse, fang, group, path, roundedRect, strokePath } from '../lib/vector-art.mjs';
import { renderPetSvg } from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#3B1D16',
  spark: '#FFF7EA',
  orange: '#F58B3A',
  orangeLight: '#FFB45E',
  orangeDark: '#D96624',
  orangeDeep: '#A8471B',
  cream: '#FFE2AD',
  creamLight: '#FFF2CF',
  blue: '#4D9FE6',
  blueDark: '#1C5E9E',
  flame: '#F26A21',
  flameLight: '#FFD54F',
  flameRed: '#D9451C',
};

const OUTLINE = 3.2;

export function buildCharmander() {
  // The tail sweeps out to the left and carries the flame, matching the
  // reference. It is the moving tail group, so the whole curl sways from the
  // hip rather than the artboard's usual right-hand pivot.
  const tail = [
    path(
      'M 78 188 C 54 188 35 174 30 152 C 26 132 32 114 43 101 L 56 108 C 47 121 45 135 49 150 C 54 166 64 176 82 178 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE, cls: 'tail-outline' },
    ),
    strokePath(
      'M 76 183 C 57 181 42 168 37 150 C 34 135 37 121 45 110',
      PALETTE.orangeLight,
      2.4,
      { cls: 'tail', opacity: 0.6 },
    ),
    strokePath(
      'M 80 177 C 66 174 56 164 52 150',
      PALETTE.orangeDark,
      2.4,
      { cls: 'tail', opacity: 0.75 },
    ),
    // Layered flame at the tail tip: red edge, orange body, yellow core.
    path(
      'M 24 103 C 9 95 6 80 13 67 C 15 79 21 84 24 80 C 21 65 27 52 38 44 C 35 59 40 68 41 78 C 48 70 49 60 47 51 C 59 61 60 77 53 88 C 47 97 37 102 24 103 Z',
      PALETTE.flameRed,
      { cls: 'tail' },
    ),
    path(
      'M 25 99 C 14 92 13 81 18 71 C 20 81 25 85 27 80 C 26 69 31 60 38 54 C 36 66 41 74 40 82 C 46 77 47 69 46 62 C 54 71 54 82 48 90 C 43 96 34 99 25 99 Z',
      PALETTE.flame,
      { cls: 'tail' },
    ),
    path(
      'M 27 96 C 20 91 20 83 23 77 C 25 84 29 87 30 83 C 30 77 33 72 37 68 C 36 76 39 81 37 86 C 34 92 31 95 27 96 Z',
      PALETTE.flameLight,
      { cls: 'tail' },
    ),
  ].join('');

  const farLeft = roundedRect(66, 197, 28, 11, 5, PALETTE.orangeDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.4,
    opacity: 0.9,
  });
  const farRight = roundedRect(108, 197, 28, 11, 5, PALETTE.orangeDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.4,
    opacity: 0.9,
  });

  const bodyShapes = [
    path(
      'M 104 118 C 86 118 74 130 70 148 C 64 168 68 186 80 195 L 128 195 C 140 186 144 168 138 148 C 134 130 122 118 104 118 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path('M 104 123 C 89 123 80 134 77 148 C 88 137 99 132 111 132 Z', PALETTE.orangeLight, {
      opacity: 0.35,
    }),
    path('M 136 146 C 140 164 136 182 126 191 C 135 181 136 164 132 149 Z', PALETTE.orangeDark),
    // Raised left arm and the finger-up hand, held clear of the cheek.
    strokePath('M 80 132 C 64 132 52 126 47 116', PALETTE.ink, 16),
    strokePath('M 80 132 C 64 132 52 126 47 116', PALETTE.orange, 10),
    strokePath('M 77 129 C 65 129 56 124 51 118', PALETTE.orangeLight, 2, { opacity: 0.45 }),
    ellipse(44, 111, 9, 9, PALETTE.orange, { stroke: PALETTE.ink, strokeWidth: OUTLINE }),
    path(
      'M 39 111 L 39 91 C 39 87 46 87 46 91 L 46 112 C 46 116 39 116 39 111 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 41 95 L 41 107', PALETTE.orangeLight, 1.8, { opacity: 0.45 }),
    // Hanging right arm with three cream claws.
    strokePath('M 134 135 C 142 146 147 158 148 168', PALETTE.ink, 15),
    strokePath('M 134 135 C 142 146 147 158 148 168', PALETTE.orange, 9),
    ellipse(148, 171, 8, 9, PALETTE.orange, { stroke: PALETTE.ink, strokeWidth: 2.8 }),
    fang(142, 176, 5, 7, PALETTE.creamLight),
    fang(148, 177, 5, 7, PALETTE.creamLight),
    fang(154, 176, 5, 7, PALETTE.creamLight),
  ].join('');

  const belly = [
    ellipse(104, 164, 27, 31, PALETTE.cream),
    ellipse(98, 154, 11, 12, PALETTE.creamLight, { opacity: 0.35 }),
  ].join('');

  const body = [bodyShapes, group('body-shade', ''), group('belly', belly)].join('');

  const headShape = [
    path(
      'M 104 32 C 76 32 56 48 52 74 C 48 96 58 116 78 124 C 88 128 96 130 104 130 C 112 130 120 128 130 124 C 150 116 160 96 156 74 C 152 48 132 32 104 32 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path('M 104 37 C 84 37 68 48 60 66 C 71 55 88 48 104 48 Z', PALETTE.orangeLight, { opacity: 0.32 }),
    path('M 150 80 C 152 96 146 112 132 120 C 140 108 143 94 140 80 Z', PALETTE.orangeDark, {
      opacity: 0.5,
    }),
    ellipse(104, 108, 24, 13, PALETTE.orangeLight, { opacity: 0.22 }),
  ].join('');

  const sideEars =
    group(
      'ear ear-left',
      ellipse(53, 80, 3.5, 8, PALETTE.orangeDark, { opacity: 0.45 }) +
        group('inner-ear inner-ear-left', ellipse(53, 80, 1.5, 4.5, PALETTE.orangeDeep, { opacity: 0.5 })),
    ) +
    group(
      'ear ear-right',
      ellipse(155, 80, 3.5, 8, PALETTE.orangeDark, { opacity: 0.45 }) +
        group('inner-ear inner-ear-right', ellipse(155, 80, 1.5, 4.5, PALETTE.orangeDeep, { opacity: 0.5 })),
    );

  const head = [group('head-shape', headShape), group('ears', sideEars)].join('');

  const eyeLeft = [
    ellipse(82, 80, 12, 20, PALETTE.ink, { transform: 'rotate(7 82 80)' }),
    ellipse(82, 88, 9, 12, PALETTE.blue, { transform: 'rotate(7 82 80)' }),
    path('M 74 94 C 79 99 86 99 90 94 C 88 101 78 101 74 94 Z', PALETTE.blueDark),
    ellipse(78, 73, 3.6, 5.6, PALETTE.spark),
  ].join('');
  const eyeRight = [
    ellipse(126, 80, 12, 20, PALETTE.ink, { transform: 'rotate(-7 126 80)' }),
    ellipse(126, 88, 9, 12, PALETTE.blue, { transform: 'rotate(-7 126 80)' }),
    path('M 118 94 C 122 99 129 99 134 94 C 130 101 120 101 118 94 Z', PALETTE.blueDark),
    ellipse(122, 73, 3.6, 5.6, PALETTE.spark),
  ].join('');

  const face = [
    group('eye-open eye-left', eyeLeft),
    group('eye-open eye-right', eyeRight),
    closedEyes(PALETTE.ink, 'M 70 82 Q 82 90 94 82', 'M 114 82 Q 126 90 138 82'),
    group(
      'mouth',
      strokePath('M 84 105 C 92 115 116 115 124 105', PALETTE.ink, 3) +
        fang(87, 106, 5, 7, PALETTE.creamLight) +
        fang(121, 106, 5, 7, PALETTE.creamLight),
    ),
    group(
      'whiskers',
      strokePath('M 64 99 C 67 97 70 97 73 99', PALETTE.orangeDark, 1.8) +
        strokePath('M 135 99 C 138 97 141 97 144 99', PALETTE.orangeDark, 1.8),
    ),
  ].join('');

  const leftFoot = [
    path(
      'M 64 197 C 63 204 66 208 72 208 L 96 208 C 99 203 99 198 96 195 C 86 193 74 193 64 197 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 70 199 C 78 197 88 197 93 199', PALETTE.orangeLight, 2, { opacity: 0.5 }),
    fang(69, 202, 5, 7, PALETTE.creamLight),
    fang(78, 203, 5, 7, PALETTE.creamLight),
    fang(87, 202, 5, 7, PALETTE.creamLight),
  ].join('');
  const rightFoot = [
    path(
      'M 136 197 C 137 204 134 208 128 208 L 104 208 C 101 203 101 198 104 195 C 114 193 126 193 136 197 Z',
      PALETTE.orange,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 130 199 C 122 197 112 197 107 199', PALETTE.orangeLight, 2, { opacity: 0.5 }),
    fang(113, 202, 5, 7, PALETTE.creamLight),
    fang(122, 203, 5, 7, PALETTE.creamLight),
    fang(131, 202, 5, 7, PALETTE.creamLight),
  ].join('');

  const paws = group('paw paw-left', leftFoot) + group('paw paw-right', rightFoot);

  const sleepCurl = [
    group(
      'curl-body',
      ellipse(110, 196, 43, 13, PALETTE.orange, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        ellipse(104, 197, 25, 7, PALETTE.cream) +
        strokePath('M 84 191 C 94 188 106 188 116 190', PALETTE.orangeLight, 2, { opacity: 0.45 }),
    ),
    group(
      'curl-head',
      ellipse(62, 190, 21, 15, PALETTE.orange, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 48 185 C 52 179 60 177 68 179 C 61 183 55 187 48 185 Z', PALETTE.orangeLight, {
          opacity: 0.5,
        }) +
        strokePath('M 55 192 Q 62 197 69 192', PALETTE.ink, 2.4),
    ),
    group(
      'curl-tail',
      path(
        'M 140 198 C 154 198 165 193 172 185 C 166 180 162 174 160 168 C 156 180 148 189 136 193 Z',
        PALETTE.flame,
        { stroke: PALETTE.ink, strokeWidth: 2.4 },
      ) +
        path('M 150 194 C 157 192 162 187 165 181 C 162 188 157 193 150 194 Z', PALETTE.flameLight),
    ),
  ].join('');

  return {
    fileName: 'charmander.svg',
    svg: renderPetSvg({
      name: 'Charmander',
      fileName: 'charmander.svg',
      palette: PALETTE,
      contactShadow: roundedRect(52, 208, 96, 6, 3, PALETTE.ink, { opacity: 0.2 }),
      tail,
      farLeft,
      farRight,
      body,
      head,
      face,
      paws,
      sleepCurl,
    }),
  };
}
