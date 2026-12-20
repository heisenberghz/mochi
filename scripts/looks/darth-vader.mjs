import { closedEyes, circle, ellipse, group, path, roundedRect, strokePath } from '../lib/vector-art.mjs';
import { renderPetSvg } from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#08070B',
  spark: '#FFF8EC',
  helmet: '#34313E',
  helmetLight: '#6B667C',
  helmetDark: '#23212A',
  helmetDeep: '#121117',
  lens: '#06060A',
  cape: '#131117',
  capeLight: '#332F3D',
  armor: '#555263',
  armorLight: '#7A758F',
  armorDark: '#3D3A49',
  silver: '#D0CDD7',
  red: '#E0443C',
  green: '#63D77A',
};

const OUTLINE = 3.2;

export function buildDarthVader() {
  // The cape is the moving tail. It sits behind everything, so its dark folds
  // give the small figure a strong silhouette without swallowing the armour.
  const cape = [
    path(
      'M 100 106 C 74 106 54 120 42 144 C 30 168 25 188 20 204 C 44 210 70 208 92 204 L 108 204 C 130 208 156 210 180 204 C 175 188 170 168 158 144 C 146 120 126 106 100 106 Z',
      PALETTE.cape,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE, cls: 'tail-outline' },
    ),
    path(
      'M 100 112 C 80 112 64 124 54 144 C 46 160 40 178 36 194 C 48 196 60 196 72 194 C 62 178 62 158 72 140 Z',
      PALETTE.capeLight,
      { opacity: 0.45, cls: 'tail' },
    ),
    path(
      'M 100 112 C 120 112 136 124 146 144 C 154 160 160 178 164 194 C 152 196 140 196 128 194 C 138 178 138 158 128 140 Z',
      PALETTE.capeLight,
      { opacity: 0.25, cls: 'tail' },
    ),
  ].join('');

  const farLeft = roundedRect(60, 188, 30, 20, 8, PALETTE.armorDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.6,
    opacity: 0.95,
  });
  const farRight = roundedRect(110, 188, 30, 20, 8, PALETTE.armorDark, {
    stroke: PALETTE.ink,
    strokeWidth: 2.6,
    opacity: 0.95,
  });

  const bodyShapes = [
    // Legs.
    path(
      'M 70 158 C 64 172 64 188 68 199 L 96 199 C 99 184 99 170 94 158 Z',
      PALETTE.armor,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path(
      'M 130 158 C 136 172 136 188 132 199 L 104 199 C 101 184 101 170 106 158 Z',
      PALETTE.armor,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    // Torso.
    path(
      'M 68 128 C 57 140 58 158 67 169 L 133 169 C 142 158 143 140 132 128 Z',
      PALETTE.armor,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path('M 68 132 C 61 142 61 153 66 163 C 74 158 78 148 78 138 Z', PALETTE.armorLight),
    path('M 132 132 C 139 142 139 153 134 163 C 126 158 122 148 122 138 Z', PALETTE.armorDark),
    // A dark belt of shadow where the legs meet.
    path('M 93 164 L 107 164 L 109 183 L 91 183 Z', PALETTE.armorDark),
  ].join('');

  const arms = [
    // Left arm crosses toward the right hip.
    strokePath('M 68 139 C 80 155 96 163 113 161', PALETTE.ink, 17),
    strokePath('M 68 139 C 80 155 96 163 113 161', PALETTE.armorDark, 11),
    strokePath('M 70 139 C 80 150 90 156 100 158', PALETTE.armorLight, 2.4, { opacity: 0.85 }),
    // Right arm crosses over it, toward the left hip.
    strokePath('M 132 139 C 120 155 104 163 87 161', PALETTE.ink, 17),
    strokePath('M 132 139 C 120 155 104 163 87 161', PALETTE.armor, 11),
    strokePath('M 130 139 C 120 150 110 156 100 158', PALETTE.armorLight, 2.4, { opacity: 0.8 }),
    // The black gloves meet in the middle.
    ellipse(100, 161, 9, 7, PALETTE.helmetDeep, { stroke: PALETTE.ink, strokeWidth: 2.4 }),
    strokePath('M 95 158 C 98 156 102 156 105 158', PALETTE.armorLight, 1.8, { opacity: 0.7 }),
  ].join('');

  const belly = [
    roundedRect(80, 164, 40, 16, 3.5, PALETTE.helmetDeep, {
      stroke: PALETTE.ink,
      strokeWidth: 2.4,
    }),
    strokePath('M 85 169 L 96 169', PALETTE.silver, 2),
    strokePath('M 85 173 L 96 173', PALETTE.silver, 2),
    circle(105, 171, 3.2, PALETTE.red),
    circle(113, 171, 3.2, PALETTE.spark),
    circle(121, 171, 3.2, PALETTE.green),
    roundedRect(61, 183, 78, 9, 3.5, PALETTE.helmetDeep, {
      stroke: PALETTE.ink,
      strokeWidth: 2.4,
    }),
    roundedRect(88, 181, 24, 12, 3, PALETTE.silver, {
      stroke: PALETTE.ink,
      strokeWidth: 2.2,
    }),
    strokePath('M 92 187 L 108 187', PALETTE.armorDark, 1.6),
    circle(124, 187, 2.6, PALETTE.green),
    circle(131, 187, 2.6, PALETTE.green),
    circle(70, 187, 2, PALETTE.silver),
    circle(76, 187, 2, PALETTE.silver),
  ].join('');

  const body = [
    bodyShapes,
    group('body-shade', ''),
    group('belly', belly),
    arms,
  ].join('');

  // The helmet is a tall dome with a wide, flared skirt. The mask and grill are
  // drawn into the head shape so the face layers stay light and readable.
  const helmet = [
    path(
      'M 100 8 C 74 8 56 22 51 48 C 47 68 44 84 38 98 C 31 112 24 118 22 126 C 36 134 58 136 78 134 C 88 136 94 138 100 138 C 106 138 112 136 122 134 C 142 136 164 134 178 126 C 176 118 169 112 162 98 C 156 84 153 68 149 48 C 144 22 126 8 100 8 Z',
      PALETTE.helmet,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path(
      'M 100 13 C 82 13 68 23 62 40 C 58 52 54 66 49 78 C 61 68 80 60 99 58 Z',
      PALETTE.helmetLight,
      { opacity: 0.38 },
    ),
    path(
      'M 100 13 C 120 13 134 23 140 40 C 144 52 148 66 153 78 C 141 68 122 60 103 58 Z',
      PALETTE.helmetDark,
      { opacity: 0.7 },
    ),
    path(
      'M 93 8 C 93 25 94 43 96 61 L 104 61 C 106 43 107 25 107 8 Z',
      PALETTE.helmetLight,
      { stroke: PALETTE.ink, strokeWidth: 1.8, opacity: 0.85 },
    ),
    strokePath('M 46 64 C 62 55 82 54 96 61 L 100 58 L 104 61 C 118 54 138 55 154 64', PALETTE.ink, 4),
    // Mask, nose cap and silver tusks.
    path(
      'M 100 76 L 128 121 C 119 129 109 133 100 133 C 91 133 81 129 72 121 Z',
      PALETTE.helmetDeep,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    path(
      'M 91 76 C 91 71 109 71 109 76 L 105 91 C 103 95 97 95 95 91 Z',
      PALETTE.silver,
      { stroke: PALETTE.ink, strokeWidth: 2.2 },
    ),
    // Cheek planes catch a little light.
    path('M 45 96 C 53 108 63 120 77 128 C 63 128 47 125 34 119 C 37 111 41 103 45 96 Z', PALETTE.helmetDark),
    path('M 155 96 C 147 108 137 120 123 128 C 137 128 153 125 166 119 C 163 111 159 103 155 96 Z', PALETTE.helmetDark),
  ].join('');

  const sidePlates =
    group(
      'ear ear-left',
      path(
        'M 34 109 C 38 113 41 118 42 123 C 36 123 31 120 28 116 C 30 113 32 111 34 109 Z',
        PALETTE.helmetDeep,
        { stroke: PALETTE.ink, strokeWidth: 2 },
      ) + group('inner-ear inner-ear-left', strokePath('M 32 114 L 38 118', PALETTE.helmetLight, 1.8)),
    ) +
    group(
      'ear ear-right',
      path(
        'M 166 109 C 162 113 159 118 158 123 C 164 123 169 120 172 116 C 170 113 168 111 166 109 Z',
        PALETTE.helmetDeep,
        { stroke: PALETTE.ink, strokeWidth: 2 },
      ) + group('inner-ear inner-ear-right', strokePath('M 168 114 L 162 118', PALETTE.helmetLight, 1.8)),
    );

  const head = [group('head-shape', helmet), group('ears', sidePlates)].join('');

  const eyeLeft = path(
    'M 52 65 C 61 58 79 58 89 65 C 94 70 94 79 89 84 C 79 90 62 90 54 84 C 50 78 50 70 52 65 Z',
    PALETTE.lens,
    { stroke: PALETTE.ink, strokeWidth: OUTLINE },
  );
  const eyeRight = path(
    'M 148 65 C 139 58 121 58 111 65 C 106 70 106 79 111 84 C 121 90 138 90 146 84 C 150 78 150 70 148 65 Z',
    PALETTE.lens,
    { stroke: PALETTE.ink, strokeWidth: OUTLINE },
  );

  const face = [
    group(
      'eye-open eye-left',
      eyeLeft +
        strokePath('M 57 66 C 65 61 78 61 86 66', PALETTE.helmetLight, 1.6, { opacity: 0.5 }) +
        group(
          'eye-bright',
          ellipse(61, 68, 4, 2.4, PALETTE.spark, { opacity: 0.9 }) +
            ellipse(81, 82, 1.8, 1.4, PALETTE.spark, { opacity: 0.65 }),
        ),
    ),
    group(
      'eye-open eye-right',
      eyeRight +
        strokePath('M 143 66 C 135 61 122 61 114 66', PALETTE.helmetLight, 1.6, { opacity: 0.5 }) +
        group(
          'eye-bright',
          ellipse(139, 68, 4, 2.4, PALETTE.spark, { opacity: 0.9 }) +
            ellipse(119, 82, 1.8, 1.4, PALETTE.spark, { opacity: 0.65 }),
        ),
    ),
    closedEyes(
      PALETTE.silver,
      'M 57 74 C 64 79 77 79 85 74',
      'M 143 74 C 136 79 123 79 115 74',
    ),
    group(
      'mouth',
      strokePath('M 88 96 L 88 117', PALETTE.silver, 2.2) +
        strokePath('M 94 96 L 94 120', PALETTE.silver, 2.2) +
        strokePath('M 100 98 L 100 123', PALETTE.silver, 2.2) +
        strokePath('M 106 96 L 106 120', PALETTE.silver, 2.2) +
        strokePath('M 112 96 L 112 117', PALETTE.silver, 2.2) +
        strokePath('M 84 105 L 116 105', PALETTE.silver, 1.8) +
        strokePath('M 86 112 L 114 112', PALETTE.silver, 1.8) +
        circle(70, 126, 3.4, PALETTE.silver, { stroke: PALETTE.ink, strokeWidth: 1.6 }) +
        circle(130, 126, 3.4, PALETTE.silver, { stroke: PALETTE.ink, strokeWidth: 1.6 }),
    ),
    group(
      'whiskers',
      strokePath('M 86 88 C 90 85 94 85 97 88', PALETTE.helmetLight, 1.8) +
        strokePath('M 103 88 C 106 85 110 85 114 88', PALETTE.helmetLight, 1.8),
    ),
  ].join('');

  const leftBoot = [
    path(
      'M 58 192 C 57 202 60 207 66 208 L 96 208 C 99 201 99 194 96 190 C 84 187 70 187 58 192 Z',
      PALETTE.armor,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 64 195 C 73 192 86 192 93 195', PALETTE.armorLight, 2.4),
    path('M 91 197 C 95 198 98 201 98 205 L 91 205 Z', PALETTE.silver),
  ].join('');
  const rightBoot = [
    path(
      'M 142 192 C 143 202 140 207 134 208 L 104 208 C 101 201 101 194 104 190 C 116 187 130 187 142 192 Z',
      PALETTE.armor,
      { stroke: PALETTE.ink, strokeWidth: OUTLINE },
    ),
    strokePath('M 136 195 C 127 192 114 192 107 195', PALETTE.armorLight, 2.4),
    path('M 109 197 C 105 198 102 201 102 205 L 109 205 Z', PALETTE.silver),
  ].join('');

  const paws = group('paw paw-left', leftBoot) + group('paw paw-right', rightBoot);

  const sleepCurl = [
    group(
      'curl-body',
      ellipse(108, 196, 43, 13, PALETTE.armor, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 72 192 C 84 187 99 187 112 190 C 104 194 86 195 72 192 Z', PALETTE.armorLight) +
        circle(112, 193, 2.6, PALETTE.red) +
        circle(119, 193, 2.6, PALETTE.spark) +
        circle(126, 193, 2.6, PALETTE.green),
    ),
    group(
      'curl-head',
      ellipse(62, 189, 20, 16, PALETTE.helmet, { stroke: PALETTE.ink, strokeWidth: OUTLINE }) +
        path('M 47 184 C 51 178 59 175 67 177 C 61 182 55 186 47 184 Z', PALETTE.helmetLight) +
        ellipse(58, 190, 5, 4, PALETTE.lens) +
        strokePath('M 70 195 L 70 202', PALETTE.silver, 2) +
        strokePath('M 75 194 L 75 202', PALETTE.silver, 2),
    ),
    group(
      'curl-tail',
      path(
        'M 142 198 C 160 198 175 194 183 185 C 177 183 171 181 166 178 C 159 187 150 193 138 194 Z',
        PALETTE.cape,
        { stroke: PALETTE.ink, strokeWidth: 2.6 },
      ) + strokePath('M 146 196 C 158 196 169 191 176 184', PALETTE.capeLight, 2),
    ),
  ].join('');

  return {
    fileName: 'darth-vader.svg',
    svg: renderPetSvg({
      name: 'Darth Vader',
      fileName: 'darth-vader.svg',
      palette: PALETTE,
      contactShadow: roundedRect(50, 208, 100, 6, 3, PALETTE.ink, { opacity: 0.2 }),
      tail: cape,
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
