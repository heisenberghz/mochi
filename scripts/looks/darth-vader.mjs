import {
  Draw,
  closedEyePaths,
  drawShape,
  ellipseCells,
  group,
  mirrorX,
  renderPetSvg,
  spanCells,
} from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#151419',
  spark: '#FFF7EA',
  helmet: '#2C2A34',
  helmetLight: '#4B4857',
  helmetDark: '#1E1D24',
  helmetDeep: '#111016',
  lens: '#0B0A0F',
  cape: '#24222C',
  capeLight: '#37343F',
  armor: '#34323D',
  armorDark: '#24222A',
  silver: '#B8B6C2',
  red: '#D43A32',
  green: '#4FC16B',
};

export function buildDarthVader() {
  const d = new Draw();

  // Ground: a broad, low shadow under the boots.
  d.rect('shadow', 4, 26, 20, 26, PALETTE.ink, { opacity: 0.2 });

  // The cape sits behind everything. It is the moving tail group: a very
  // gentle sway reads as cloth, not as an animal tail.
  const cape = spanCells([
    [13, 4, 6],
    [13, 18, 20],
    [14, 3, 6],
    [14, 18, 21],
    [15, 2, 6],
    [15, 18, 22],
    [16, 2, 6],
    [16, 18, 22],
    [17, 1, 6],
    [17, 18, 23],
    [18, 1, 6],
    [18, 18, 23],
    [19, 1, 7],
    [19, 17, 23],
    [20, 1, 7],
    [20, 17, 23],
    [21, 1, 7],
    [21, 17, 23],
    [22, 2, 7],
    [22, 17, 22],
    [23, 2, 7],
    [23, 17, 22],
    [24, 3, 7],
    [24, 17, 21],
  ]);
  drawShape(d, 'tail', cape, PALETTE.cape, {
    ringFill: PALETTE.ink,
    cls: 'tail',
    ringCls: 'tail-outline',
  });
  d.cells(
    'tail',
    [
      [3, 17],
      [3, 18],
      [4, 19],
      [20, 18],
      [21, 19],
      [2, 20],
    ],
    PALETTE.capeLight,
    { cls: 'tail' },
  );

  // Far boots, dimmer than the near ones so the walk has four feet.
  d.cells('far-left', spanCells([[24, 7, 8], [25, 7, 8]]), PALETTE.armorDark, {
    opacity: 0.9,
  });
  d.cells('far-right', spanCells([[24, 16, 17], [25, 16, 17]]), PALETTE.armorDark, {
    opacity: 0.9,
  });

  // Torso and legs.
  const torso = spanCells([
    [14, 9, 15],
    [15, 7, 17],
    [16, 6, 18],
    [17, 6, 18],
    [18, 7, 17],
    [19, 7, 17],
    [20, 7, 17],
    [21, 8, 16],
    [22, 8, 10],
    [22, 14, 16],
    [23, 8, 10],
    [23, 14, 16],
  ]);
  drawShape(d, 'body', torso, PALETTE.armor, { ringFill: PALETTE.ink });
  for (const [x, y] of torso) {
    if (x >= 15 || y >= 22) d.cell('body', x, y, PALETTE.armorDark);
  }
  d.cells(
    'body',
    [
      [7, 15],
      [8, 15],
      [6, 16],
      [7, 16],
      [8, 16],
      [7, 17],
    ],
    PALETTE.helmetLight,
  );

  // Crossed arms, drawn as two dark bands over the chest.
  const armLeft = spanCells([
    [16, 5, 10],
    [17, 8, 12],
  ]);
  const armRight = mirrorX(armLeft);
  d.cells('body', armLeft, PALETTE.helmetLight);
  d.cells('body', armRight, PALETTE.helmetLight);
  d.cells(
    'body',
    [
      [8, 17],
      [9, 17],
      [10, 17],
      [11, 17],
      [12, 17],
      [13, 17],
      [14, 17],
      [15, 17],
      [16, 17],
    ],
    PALETTE.armorDark,
  );

  // Chest panel and belt. The belly group is hidden with the body when the
  // pet curls up to sleep.
  d.rect('belly', 10, 18, 14, 18, PALETTE.silver);
  d.rect('belly', 10, 19, 14, 19, PALETTE.helmetDeep);
  d.cell('belly', 11, 19, PALETTE.red);
  d.cell('belly', 12, 19, PALETTE.spark);
  d.cell('belly', 13, 19, PALETTE.green);
  d.rect('belly', 8, 21, 16, 21, PALETTE.helmetDeep);
  d.rect('belly', 11, 21, 13, 21, PALETTE.silver);
  d.cells('belly', [[8, 21], [9, 21], [15, 21], [16, 21]], PALETTE.green);

  // Helmet: a wide dome with flared cheek plates and a triangular breathing
  // mask, the three shapes that make Vader readable at this size.
  const helmet = spanCells([
    [1, 10, 14],
    [2, 9, 15],
    [3, 8, 16],
    [4, 7, 17],
    [5, 6, 18],
    [6, 5, 19],
    [7, 5, 19],
    [8, 4, 20],
    [9, 4, 20],
    [10, 3, 21],
    [11, 3, 21],
    [12, 4, 20],
    [13, 5, 19],
    [14, 7, 17],
    [15, 9, 15],
  ]);
  drawShape(d, 'head', helmet, PALETTE.helmet, { ringFill: PALETTE.ink });
  for (const [x, y] of helmet) {
    if (x >= 17 || y >= 13) d.cell('head', x, y, PALETTE.helmetDark);
  }
  d.cells(
    'head',
    [
      [10, 1],
      [9, 2],
      [8, 3],
      [7, 4],
      [6, 5],
      [5, 6],
      [5, 7],
      [4, 8],
      [4, 9],
    ],
    PALETTE.helmetLight,
  );
  d.rect('head', 12, 1, 12, 6, PALETTE.helmetLight);
  d.rect('head', 13, 2, 13, 7, PALETTE.helmetDark);

  // The breathing mask, then its grill bars.
  const mask = spanCells([
    [11, 8, 16],
    [12, 9, 15],
    [13, 10, 14],
    [14, 11, 13],
  ]);
  drawShape(d, 'mouth', mask, PALETTE.helmetDeep, { ringFill: PALETTE.ink });
  d.cells(
    'mouth',
    [
      [10, 12],
      [12, 12],
      [14, 12],
      [10, 13],
      [11, 13],
      [12, 13],
      [13, 13],
      [14, 13],
    ],
    PALETTE.silver,
  );
  d.cells(
    'mouth',
    [
      [11, 11],
      [13, 11],
      [9, 13],
      [15, 13],
    ],
    PALETTE.helmetLight,
  );

  // Flared cheek plates move with the ear-flick hook.
  const earLeft = spanCells([
    [9, 3, 5],
    [10, 3, 5],
    [11, 3, 5],
    [12, 3, 5],
    [13, 4, 5],
  ]);
  const earRight = mirrorX(earLeft);
  drawShape(d, 'ear-l', earLeft, PALETTE.helmetDark, { ringFill: PALETTE.ink });
  drawShape(d, 'ear-r', earRight, PALETTE.helmetDark, { ringFill: PALETTE.ink });
  d.cells('inner-ear-l', [[4, 10], [4, 11]], PALETTE.helmetLight);
  d.cells('inner-ear-r', [[20, 10], [20, 11]], PALETTE.helmetLight);

  // Lenses. The shine is a free-size catch cut into the dark glass.
  const lensLeft = spanCells([
    [7, 8, 10],
    [8, 8, 10],
    [9, 8, 10],
    [10, 9, 9],
  ]);
  const lensRight = mirrorX(lensLeft);
  d.cells('eye-left', lensLeft, PALETTE.lens);
  d.cells('eye-right', lensRight, PALETTE.lens);
  d.px('eye-shine-left', 66, 58, 5, 4, PALETTE.spark);
  d.px('eye-shine-right', 114, 58, 5, 4, PALETTE.spark);
  d.cells(
    'whiskers',
    [
      [7, 11],
      [6, 12],
      [17, 11],
      [18, 12],
    ],
    PALETTE.helmetLight,
  );

  // Boots.
  d.cells('paw-near-left', spanCells([[24, 8, 10], [25, 8, 10]]), PALETTE.armor);
  d.cells('paw-near-right', spanCells([[24, 14, 16], [25, 14, 16]]), PALETTE.armor);
  d.cells(
    'paw-near-left',
    [
      [8, 24],
      [9, 24],
    ],
    PALETTE.helmetLight,
  );
  d.cells(
    'paw-near-right',
    [
      [15, 24],
      [16, 24],
    ],
    PALETTE.helmetLight,
  );

  // Curled sleeping pose: cape wrapped around, helmet tucked in on the left.
  const curlBody = ellipseCells(12.5, 23, 6.2, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.armor, { ringFill: PALETTE.ink });
  const curlHead = ellipseCells(6.5, 22, 2.6, 2.4, 4, 10, 19, 24);
  drawShape(d, 'curl-head', curlHead, PALETTE.helmet, { ringFill: PALETTE.ink });
  d.cells('curl-head', [[5, 21], [6, 21], [7, 21]], PALETTE.helmetLight);
  d.cells('curl-tail', spanCells([[22, 16, 20], [23, 17, 20], [24, 18, 20]]), PALETTE.cape);
  d.cells('curl-tail', [[19, 22], [20, 23]], PALETTE.capeLight);
  d.cells('curl-body', [[13, 23], [14, 23]], PALETTE.red);
  d.cells('curl-body', [[15, 23]], PALETTE.green);

  const body = [
    d.g('body').join(''),
    group('body-shade', ''),
    group('belly', d.g('belly').join('')),
  ].join('');
  const head = [
    group(
      'ears',
      [
        group('ear ear-left', d.g('ear-l').join('') + group('inner-ear inner-ear-left', d.g('inner-ear-l').join(''))),
        group('ear ear-right', d.g('ear-r').join('') + group('inner-ear inner-ear-right', d.g('inner-ear-r').join(''))),
      ].join(''),
    ),
    group('head-shape', d.g('head').join('')),
  ].join('');
  const face = [
    group('eye-open eye-left', d.g('eye-left').join('') + group('eye-bright', d.g('eye-shine-left').join(''))),
    group('eye-open eye-right', d.g('eye-right').join('') + group('eye-bright', d.g('eye-shine-right').join(''))),
    closedEyePaths(PALETTE.silver),
    group('mouth', d.g('mouth').join('')),
    group('whiskers', d.g('whiskers').join('')),
  ].join('');
  const paws = group('paw paw-left', d.g('paw-near-left').join('')) + group('paw paw-right', d.g('paw-near-right').join(''));
  const sleepCurl = [
    group('curl-body', d.g('curl-body').join('')),
    group('curl-head', d.g('curl-head').join('')),
    group('curl-tail', d.g('curl-tail').join('')),
  ].join('');

  return {
    fileName: 'darth-vader.svg',
    svg: renderPetSvg({
      name: 'Darth Vader',
      fileName: 'darth-vader.svg',
      palette: PALETTE,
      contactShadow: d.g('shadow').join(''),
      tail: d.g('tail').join(''),
      farLeft: d.g('far-left').join(''),
      farRight: d.g('far-right').join(''),
      body,
      head,
      face,
      paws,
      sleepCurl,
    }),
  };
}
