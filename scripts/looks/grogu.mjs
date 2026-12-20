import { closedEyes, ellipse, group, path, roundedRect, strokePath } from '../lib/vector-art.mjs';
import { renderPetSvg } from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#202718',
  spark: '#FFFDF4',
  green: '#86B34A',
  greenLight: '#A8CF62',
  greenDark: '#5F8F36',
  greenDeep: '#416927',
  pink: '#F4A6C0',
  pinkDark: '#DE7EA3',
  robe: '#7C5835',
  robeLight: '#9A7044',
  robeDark: '#5A3C25',
  robeDeep: '#3F2919',
};

const OUTLINE = 3.2;

export function buildGrogu() {
  // The robe hem behind the right side is the moving tail. A soft fold there
  // lets the little robe sway without moving the whole body.
  const tail = [
    path(
      'M 130 164 C 149 170 161 184 166 198 C 157 203 145 203 134 200 C 138 188 137 176 130 164 Z',
      PALETTE.robeDark,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE, cls: 'tail-outline' },
    ),
    strokePath('M 139 174 C 150 181 157 190 160 199', PALETTE.robeLight, 2, {
      cls: 'tail',
      opacity: 0.35,
    }),
  ].join('');

  const farLeft = roundedRect(67, 198, 29, 10, 5, PALETTE.robeDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.4,
    opacity: 0.9,
  });
  const farRight = roundedRect(104, 198, 29, 10, 5, PALETTE.robeDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.4,
    opacity: 0.9,
  });

  const bodyShapes = [
    path(
      'M 100 112 C 80 112 66 124 62 144 C 56 168 58 188 64 201 L 136 201 C 142 188 144 168 138 144 C 134 124 120 112 100 112 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path('M 100 117 C 83 117 72 128 68 144 C 79 133 90 129 101 129 Z', PALETTE.robeLight, {
      opacity: 0.35,
    }),
    path('M 136 144 C 140 165 138 186 130 198 C 137 185 136 164 132 147 Z', PALETTE.robeDark, {
      opacity: 0.7,
    }),
    path('M 64 198 C 84 203 116 203 136 198 L 136 202 L 64 202 Z', PALETTE.robeDeep),
    // Left sleeve and the small resting hand with three green fingertips.
    path(
      'M 66 132 C 58 138 53 147 52 155 C 54 159 60 161 65 160 C 69 153 72 145 74 137 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    ellipse(57, 159, 9, 5.5, PALETTE.robeLight, {
      stroke: PALETTE.ink,
      strokeWidth: 2.4,
      opacity: 0.65,
    }),
    ellipse(49, 165, 2.8, 4.2, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.2 }),
    ellipse(54, 169, 2.8, 4.2, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.2 }),
    ellipse(60, 168, 2.8, 4.2, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.2 }),
    ellipse(55, 164, 8, 6.5, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.6 }),
    ellipse(52, 162, 2.6, 2, PALETTE.greenLight, { opacity: 0.45 }),
    // Right sleeve, raised with two clear green fingers.
    path(
      'M 134 132 C 142 135 148 140 150 146 C 148 152 143 155 138 154 C 135 147 133 140 131 135 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    ellipse(147, 150, 9, 5.5, PALETTE.robeLight, {
      stroke: PALETTE.ink,
      strokeWidth: 2.4,
      opacity: 0.65,
    }),
    roundedRect(145, 112, 6, 22, 3, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.4 }),
    roundedRect(154, 108, 6, 24, 3, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.4 }),
    ellipse(153, 131, 9, 10, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: 2.8 }),
    strokePath('M 148 128 C 150 124 153 122 156 123', PALETTE.greenLight, 1.8, { opacity: 0.45 }),
    // Collar: two broad folds that meet in a soft V.
    path(
      'M 78 116 C 84 112 96 111 100 120 C 94 126 86 130 76 130 C 74 124 75 119 78 116 Z',
      PALETTE.robeLight,
      { stroke: PALETTE.ink, strokeWidth: 2.6, opacity: 0.65 },
    ),
    path(
      'M 122 116 C 116 112 104 111 100 120 C 106 126 114 130 124 130 C 126 124 125 119 122 116 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: 2.6 },
    ),
    strokePath('M 100 124 C 98 142 98 170 100 200', PALETTE.robeDeep, 2.6),
    strokePath('M 84 140 C 88 151 88 165 86 178', PALETTE.robeDeep, 2.2, { opacity: 0.7 }),
    strokePath('M 118 142 C 115 154 116 168 118 181', PALETTE.robeDeep, 2.2, { opacity: 0.6 }),
  ].join('');

  const body = [bodyShapes, group('body-shade', ''), group('belly', '')].join('');

  const headShape = [
    path(
      'M 100 30 C 76 30 60 40 54 60 C 50 72 54 90 62 102 C 72 114 86 120 100 120 C 114 120 128 114 138 102 C 146 90 150 72 146 60 C 140 40 124 30 100 30 Z',
      PALETTE.green,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    ellipse(81, 53, 24, 11, PALETTE.greenLight, {
      opacity: 0.32,
      transform: 'rotate(-24 81 53)',
    }),
    path('M 144 64 C 148 82 142 101 128 112 C 137 101 139 86 136 68 Z', PALETTE.greenDark, {
      opacity: 0.55,
    }),
    strokePath('M 92 53 C 96 50 99 49 100 49', PALETTE.greenDark, 1.8, { opacity: 0.7 }),
    strokePath('M 100 49 L 100 56', PALETTE.greenDark, 1.8, { opacity: 0.7 }),
    strokePath('M 108 53 C 104 50 101 49 100 49', PALETTE.greenDark, 1.8, { opacity: 0.7 }),
  ].join('');

  const ears =
    group(
      'ear ear-left',
      path(
        'M 66 56 C 46 54 24 58 8 66 C 4 68 4 74 8 78 C 24 90 44 98 66 96 C 62 82 62 68 66 56 Z',
        PALETTE.green,
        { stroke: PALETTE.ink, strokeWidth: OUTLINE },
      ) +
        group(
          'inner-ear inner-ear-left',
          path(
            'M 62 62 C 46 61 28 64 14 71 C 12 72 12 74 14 76 C 28 84 44 90 62 89 C 59 80 59 71 62 62 Z',
            PALETTE.pink,
          ) +
            path('M 22 68 C 17 70 14 72 14 74 C 17 75 21 77 25 78 Z', PALETTE.pinkDark),
        ),
    ) +
    group(
      'ear ear-right',
      path(
        'M 134 56 C 154 54 176 58 192 66 C 196 68 196 74 192 78 C 176 90 156 98 134 96 C 138 82 138 68 134 56 Z',
        PALETTE.green,
        { stroke: PALETTE.ink, strokeWidth: OUTLINE },
      ) +
        group(
          'inner-ear inner-ear-right',
          path(
            'M 138 62 C 154 61 172 64 186 71 C 188 72 188 74 186 76 C 172 84 156 90 138 89 C 141 80 141 71 138 62 Z',
            PALETTE.pink,
          ) +
            path('M 178 68 C 183 70 186 72 186 74 C 183 75 179 77 175 78 Z', PALETTE.pinkDark),
        ),
    );

  const head = [group('ears', ears), group('head-shape', headShape)].join('');

  const eyeLeft = [
    ellipse(80, 76, 12, 14, PALETTE.ink),
    ellipse(76, 72, 3.4, 3.8, PALETTE.spark),
    ellipse(85, 82, 1.3, 1.3, PALETTE.spark, { opacity: 0.55 }),
  ].join('');
  const eyeRight = [
    ellipse(120, 76, 12, 14, PALETTE.ink),
    ellipse(116, 72, 3.4, 3.8, PALETTE.spark),
    ellipse(125, 82, 1.3, 1.3, PALETTE.spark, { opacity: 0.55 }),
  ].join('');

  const face = [
    group('eye-open eye-left', eyeLeft),
    group('eye-open eye-right', eyeRight),
    closedEyes(PALETTE.ink, 'M 69 78 Q 80 86 91 78', 'M 109 78 Q 120 86 131 78'),
    group(
      'mouth',
      strokePath('M 100 88 C 98 90 98 92 100 93', PALETTE.ink, 2.2) +
        strokePath('M 92 97 Q 100 103 108 97', PALETTE.ink, 2.6),
    ),
    group(
      'whiskers',
      strokePath('M 66 91 C 69 89 72 89 75 91', PALETTE.greenLight, 1.8) +
        strokePath('M 125 91 C 128 89 131 89 134 91', PALETTE.greenLight, 1.8),
    ),
  ].join('');

  const leftFoot = [
    path(
      'M 66 198 C 65 204 68 208 74 208 L 96 208 C 99 204 99 200 96 197 C 86 195 74 195 66 198 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 72 200 C 79 198 88 198 93 200', PALETTE.robeLight, 2, { opacity: 0.45 }),
  ].join('');
  const rightFoot = [
    path(
      'M 134 198 C 135 204 132 208 126 208 L 104 208 C 101 204 101 200 104 197 C 114 195 126 195 134 198 Z',
      PALETTE.robe,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 128 200 C 121 198 112 198 107 200', PALETTE.robeLight, 2, { opacity: 0.45 }),
  ].join('');

  const paws = group('paw paw-left', leftFoot) + group('paw paw-right', rightFoot);

  const sleepCurl = [
    group(
      'curl-body',
      ellipse(110, 196, 43, 13, PALETTE.robe, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 74 192 C 86 187 102 187 115 190 C 106 194 88 195 74 192 Z', PALETTE.robeLight, {
          opacity: 0.4,
        }) +
        strokePath('M 96 198 C 104 201 116 201 124 198', PALETTE.robeDeep, 2),
    ),
    group(
      'curl-head',
      ellipse(62, 190, 21, 15, PALETTE.green, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 48 185 C 52 179 60 177 68 179 C 61 183 55 187 48 185 Z', PALETTE.greenLight, {
          opacity: 0.45,
        }) +
        strokePath('M 54 192 Q 62 197 70 192', PALETTE.ink, 2.4) +
        path('M 47 183 C 41 182 36 184 35 187 C 39 190 45 191 50 189 Z', PALETTE.pink),
    ),
    group(
      'curl-tail',
      path(
        'M 140 198 C 156 198 168 193 176 184 C 169 182 164 179 160 175 C 155 185 147 192 136 194 Z',
        PALETTE.robeDark,
        { stroke: PALETTE.ink, strokeWidth: 2.4 },
      ) + path('M 158 193 C 165 190 170 186 173 182 C 169 188 164 192 158 193 Z', PALETTE.pink),
    ),
  ].join('');

  return {
    fileName: 'grogu.svg',
    svg: renderPetSvg({
      name: 'Grogu',
      fileName: 'grogu.svg',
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
