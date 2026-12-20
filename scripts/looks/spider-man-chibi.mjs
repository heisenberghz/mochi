import { circle, closedEyes, ellipse, group, path, roundedRect, strokePath } from '../lib/vector-art.mjs';
import { renderPetSvg } from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#1F171D',
  spark: '#FAF7F1',
  red: '#E62D32',
  redLight: '#FF5A4F',
  redDark: '#AE1B24',
  web: '#841A24',
  blue: '#2D63C9',
  blueLight: '#5089EA',
  blueDark: '#1E418F',
  lensShade: '#D9D2D8',
};

const OUTLINE = 3.4;

export function buildSpiderManChibi() {
  // A short web strand leaves the reaching glove behind the figure. It is the
  // moving tail group, so it drifts like a thread caught in the air.
  const webThread = 'M 170 142 C 184 132 190 118 186 104 C 184 97 189 94 193 99';
  const tail = [
    strokePath(webThread, PALETTE.ink, 5, { cls: 'tail-outline' }),
    strokePath(webThread, PALETTE.lensShade, 2, { cls: 'tail' }),
  ].join('');

  const farLeft = ellipse(58, 202, 17, 7, PALETTE.blueDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.6,
    opacity: 0.9,
  });
  const farRight = ellipse(142, 202, 17, 7, PALETTE.blueDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.6,
    opacity: 0.9,
  });

  const bodyShapes = [
    // Blue torso and crouched legs.
    path(
      'M 94 122 C 80 130 76 148 82 164 L 130 164 C 136 148 132 130 118 122 Z',
      PALETTE.blue,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path('M 89 128 C 83 136 82 148 85 158 C 90 148 92 137 96 130 Z', PALETTE.blueLight, {
      opacity: 0.4,
    }),
    path('M 126 132 C 131 143 131 155 126 163 C 130 152 129 141 123 132 Z', PALETTE.blueDark, {
      opacity: 0.7,
    }),
    // Left leg, bent out toward the lower left.
    path(
      'M 86 158 C 74 164 62 172 56 182 C 54 188 58 194 66 196 C 78 188 90 178 100 168 Z',
      PALETTE.blue,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 84 164 C 74 170 66 177 61 185', PALETTE.blueLight, 2.2, { opacity: 0.4 }),
    // Right leg, bent wide toward the lower right.
    path(
      'M 112 160 C 126 164 140 172 150 182 C 154 188 150 195 142 197 C 130 190 118 180 108 170 Z',
      PALETTE.blue,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 120 168 C 130 173 140 180 146 187', PALETTE.blueLight, 2.2, { opacity: 0.4 }),
    // Left arm reaching left.
    strokePath('M 85 137 C 74 140 64 142 54 144', PALETTE.ink, 17),
    strokePath('M 85 137 C 74 140 64 142 54 144', PALETTE.blue, 11),
    strokePath('M 83 133 C 73 136 64 138 57 140', PALETTE.blueLight, 2, { opacity: 0.4 }),
    // Right arm reaching right.
    strokePath('M 127 138 C 138 142 148 146 158 148', PALETTE.ink, 17),
    strokePath('M 127 138 C 138 142 148 146 158 148', PALETTE.blue, 11),
    strokePath('M 129 134 C 139 138 148 142 156 144', PALETTE.blueLight, 2, { opacity: 0.4 }),
    // Left web glove and fingers.
    ellipse(36, 146, 19, 11, PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: OUTLINE,
      transform: 'rotate(-8 36 146)',
    }),
    path('M 24 139 C 11 136 5 140 4 145 C 4 149 10 151 20 149 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    path('M 23 145 C 12 146 6 150 7 155 C 9 158 16 157 25 153 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    path('M 28 152 C 20 158 18 164 22 167 C 26 168 32 163 36 156 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    strokePath('M 25 141 C 31 136 41 135 48 139', PALETTE.redLight, 2, { opacity: 0.4 }),
    strokePath('M 32 137 C 36 146 34 153 28 158', PALETTE.web, 1.8),
    strokePath('M 43 136 C 45 144 42 151 36 156', PALETTE.web, 1.8),
    // Right web glove and splayed fingers.
    ellipse(164, 150, 20, 16, PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: OUTLINE,
      transform: 'rotate(12 164 150)',
    }),
    path('M 174 138 C 184 130 192 130 195 134 C 196 138 189 143 180 147 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    path('M 180 147 C 191 145 198 148 198 153 C 197 157 189 158 180 156 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    path('M 178 157 C 187 160 192 166 189 170 C 186 173 178 169 173 162 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    path('M 160 163 C 163 172 168 177 172 175 C 175 172 173 165 169 159 Z', PALETTE.red, {
      stroke: PALETTE.ink,
      strokeWidth: 2.8,
    }),
    strokePath('M 154 141 C 160 136 169 135 175 139', PALETTE.redLight, 2, { opacity: 0.4 }),
    strokePath('M 160 140 C 163 149 162 158 157 165', PALETTE.web, 1.8),
    strokePath('M 171 140 C 175 148 176 156 173 162', PALETTE.web, 1.8),
  ].join('');

  const belly = [
    path(
      'M 96 128 C 104 124 114 124 122 130 C 126 142 125 154 120 162 L 94 162 C 88 152 88 138 96 128 Z',
      PALETTE.red,
      { stroke: PALETTE.ink, strokeWidth: 2.6 },
    ),
    strokePath('M 105 128 C 106 140 106 151 105 161', PALETTE.web, 2),
    strokePath('M 93 140 C 102 137 114 138 123 142', PALETTE.web, 2),
    strokePath('M 93 151 C 102 149 114 150 122 153', PALETTE.web, 1.8),
    // Tiny black spider emblem.
    ellipse(108, 146, 2.6, 4.2, PALETTE.ink),
    strokePath('M 105 143 L 101 140 M 111 143 L 115 140 M 104 146 L 99 146 M 112 146 L 117 146 M 105 149 L 101 153 M 111 149 L 115 153', PALETTE.ink, 1.5),
    strokePath('M 99 154 C 104 157 112 157 118 154', PALETTE.redDark, 2),
  ].join('');

  const body = [bodyShapes, group('body-shade', ''), group('belly', belly)].join('');

  const headShape = [
    ellipse(96, 78, 56, 53, PALETTE.red, { stroke: PALETTE.ink, strokeWidth: 4.4 }),
    path('M 96 31 C 68 31 48 48 43 74 C 54 55 75 43 98 43 Z', PALETTE.redLight, { opacity: 0.35 }),
    path('M 148 70 C 154 92 144 116 122 126 C 136 114 142 94 140 72 Z', PALETTE.redDark, {
      opacity: 0.5,
    }),
    // Black web pattern, drawn inside the mask like the reference.
    strokePath('M 94 30 C 95 50 94 72 92 96 C 91 110 90 120 91 127', PALETTE.ink, 2.4),
    strokePath('M 58 36 C 72 49 84 61 94 72', PALETTE.ink, 2),
    strokePath('M 137 38 C 124 51 112 61 99 72', PALETTE.ink, 2),
    strokePath('M 43 84 C 58 80 76 79 94 84', PALETTE.ink, 2),
    strokePath('M 149 86 C 134 81 116 80 99 84', PALETTE.ink, 2),
    strokePath('M 70 119 C 78 108 86 100 93 94', PALETTE.ink, 2),
    strokePath('M 130 121 C 118 108 108 99 98 94', PALETTE.ink, 2),
    // Curved web rings.
    strokePath('M 70 49 C 82 43 96 43 108 48 C 120 54 128 63 132 74', PALETTE.ink, 2),
    strokePath('M 53 96 C 63 91 76 89 90 91', PALETTE.ink, 1.8),
    strokePath('M 108 91 C 122 89 137 92 146 98', PALETTE.ink, 1.8),
    strokePath('M 74 69 C 81 66 89 66 95 70', PALETTE.ink, 1.6),
    strokePath('M 105 71 C 112 66 121 66 128 70', PALETTE.ink, 1.6),
  ].join('');

  const sidePlates =
    group(
      'ear ear-left',
      path('M 45 76 C 49 88 56 98 66 106 C 56 104 47 98 41 90 C 41 84 42 80 45 76 Z', PALETTE.redDark, {
        opacity: 0.75,
      }) +
        group(
          'inner-ear inner-ear-left',
          path('M 46 82 C 49 90 54 96 60 101 C 54 99 48 94 45 88 Z', PALETTE.redLight, { opacity: 0.35 }),
        ),
    ) +
    group(
      'ear ear-right',
      path('M 147 76 C 143 88 136 98 126 106 C 136 104 145 98 151 90 C 151 84 150 80 147 76 Z', PALETTE.redDark, {
        opacity: 0.75,
      }) +
        group(
          'inner-ear inner-ear-right',
          path('M 146 82 C 143 90 138 96 132 101 C 138 99 144 94 147 88 Z', PALETTE.redLight, { opacity: 0.35 }),
        ),
    );

  const head = [group('head-shape', headShape), group('ears', sidePlates)].join('');

  const eyeLeft = [
    path(
      'M 46 67 C 56 62 74 68 83 82 C 87 90 86 100 82 107 C 68 103 54 90 46 77 C 44 73 44 69 46 67 Z',
      PALETTE.spark,
      { stroke: PALETTE.ink, strokeWidth: 5.4 },
    ),
    path('M 56 90 C 64 97 73 102 82 104 C 78 107 68 104 59 96 Z', PALETTE.lensShade, {
      opacity: 0.75,
    }),
  ].join('');
  const eyeRight = [
    path(
      'M 105 78 C 113 61 133 51 149 55 C 157 59 159 72 155 86 C 149 104 132 118 113 116 C 102 111 99 95 105 78 Z',
      PALETTE.spark,
      { stroke: PALETTE.ink, strokeWidth: 5.4 },
    ),
    path('M 113 108 C 127 108 142 99 152 86 C 151 102 133 117 114 116 Z', PALETTE.lensShade, {
      opacity: 0.75,
    }),
  ].join('');

  const face = [
    group('eye-open eye-left', eyeLeft),
    group('eye-open eye-right', eyeRight),
    closedEyes(PALETTE.ink, 'M 56 82 Q 71 92 84 84', 'M 111 86 Q 128 98 146 86', 3.6),
    group(
      'mouth',
      strokePath('M 92 121 C 94 125 94 128 92 130', PALETTE.web, 2.4),
    ),
    group(
      'whiskers',
      strokePath('M 50 96 C 56 100 62 103 68 105', PALETTE.web, 1.8) +
        strokePath('M 146 98 C 139 102 133 106 127 108', PALETTE.web, 1.8),
    ),
  ].join('');

  const leftBoot = [
    path(
      'M 40 192 C 48 188 62 188 72 194 C 74 201 70 207 62 208 L 34 208 C 32 202 34 196 40 192 Z',
      PALETTE.red,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 42 194 C 50 191 61 191 69 195', PALETTE.redLight, 2, { opacity: 0.4 }),
    strokePath('M 46 193 C 48 199 47 204 44 208', PALETTE.web, 2),
    strokePath('M 57 193 C 59 199 58 204 55 208', PALETTE.web, 2),
    strokePath('M 38 199 C 48 197 58 197 69 199', PALETTE.web, 1.8),
  ].join('');
  const rightBoot = [
    path(
      'M 138 193 C 150 190 164 192 172 198 C 176 203 172 207 164 208 L 136 208 C 133 202 134 197 138 193 Z',
      PALETTE.red,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 141 195 C 151 193 162 195 169 199', PALETTE.redLight, 2, { opacity: 0.4 }),
    strokePath('M 146 195 C 145 200 146 205 149 208', PALETTE.web, 2),
    strokePath('M 158 196 C 157 201 158 205 160 208', PALETTE.web, 2),
    strokePath('M 140 201 C 150 199 160 201 170 204', PALETTE.web, 1.8),
  ].join('');

  const paws = group('paw paw-left', leftBoot) + group('paw paw-right', rightBoot);

  const sleepCurl = [
    group(
      'curl-body',
      ellipse(108, 196, 42, 13, PALETTE.blue, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 80 192 C 92 188 107 188 120 191 C 110 195 92 196 80 192 Z', PALETTE.blueLight, {
          opacity: 0.4,
        }) +
        strokePath('M 98 198 C 106 201 116 201 124 198', PALETTE.red, 2.4) +
        circle(110, 193, 2.6, PALETTE.red),
    ),
    group(
      'curl-head',
      ellipse(62, 190, 21, 15, PALETTE.red, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 48 185 C 52 179 60 177 68 179 C 61 183 55 187 48 185 Z', PALETTE.redLight, {
          opacity: 0.45,
        }) +
        strokePath('M 54 192 Q 62 197 70 192', PALETTE.ink, 2.4) +
        path('M 70 179 C 76 181 79 186 78 191 C 73 189 70 185 70 179 Z', PALETTE.spark),
    ),
    group(
      'curl-tail',
      strokePath('M 136 196 C 150 195 162 189 168 180 C 171 176 176 177 177 181', PALETTE.ink, 5) +
        strokePath('M 136 196 C 150 195 162 189 168 180 C 171 176 176 177 177 181', PALETTE.lensShade, 2),
    ),
  ].join('');

  return {
    fileName: 'spider-man-chibi.svg',
    svg: renderPetSvg({
      name: 'Spider-Man (Chibi)',
      fileName: 'spider-man-chibi.svg',
      palette: PALETTE,
      contactShadow: roundedRect(46, 208, 108, 6, 3, PALETTE.ink, { opacity: 0.2 }),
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
