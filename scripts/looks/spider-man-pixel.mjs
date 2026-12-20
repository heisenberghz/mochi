import {
  Draw,
  closedEyePaths,
  drawShape,
  ellipseCells,
  group,
  mirrorX,
  outlineCells,
  renderPetSvg,
  spanCells,
  union,
} from '../lib/pixel-art.mjs';

const PALETTE = {
  ink: '#17131A',
  spark: '#F8F5EF',
  red: '#D62F36',
  redLight: '#F1564C',
  redDark: '#9E1F2B',
  web: '#731721',
  blue: '#245FA8',
  blueLight: '#3B82CF',
  blueDark: '#173F75',
  lensShade: '#D6E1EE',
};

export function buildSpiderManPixel() {
  const d = new Draw();

  d.rect('shadow', 4, 26, 20, 26, PALETTE.ink, { opacity: 0.2 });

  // A hand-drawn web strand climbs from the raised glove. It is the moving
  // tail group, so it sways gently. A pale core inside a dark edge keeps the
  // thread readable on both light and dark backgrounds.
  for (const [x, y, w, h] of [
    [169, 68, 6, 18],
    [171, 62, 6, 8],
    [174, 38, 6, 26],
    [169, 32, 8, 8],
    [169, 26, 6, 10],
    [172, 20, 6, 8],
    [172, 8, 6, 14],
    [166, 10, 8, 6],
  ]) {
    d.px('tail', x, y, w, h, PALETTE.ink, { cls: 'tail tail-outline' });
  }
  for (const [x, y, w, h] of [
    [171, 68, 2, 18],
    [173, 62, 2, 8],
    [176, 38, 2, 26],
    [171, 32, 4, 2],
    [171, 26, 2, 10],
    [174, 20, 2, 8],
    [174, 8, 2, 14],
    [166, 12, 8, 2],
  ]) {
    d.px('tail', x, y, w, h, PALETTE.spark, { cls: 'tail' });
  }

  // Far boots tucked behind the wide stance.
  d.cells('far-left', spanCells([[24, 9, 10], [25, 9, 10]]), PALETTE.blueDark, {
    opacity: 0.85,
  });
  d.cells('far-right', spanCells([[24, 14, 15], [25, 14, 15]]), PALETTE.blueDark, {
    opacity: 0.85,
  });

  // Crouched body: chest, waist and two wide bent legs in blue, with the red
  // chest panel, black spider and belt laid over the top.
  const bodySet = union(
    spanCells([
      [13, 9, 15],
      [14, 8, 16],
      [15, 8, 16],
      [16, 8, 16],
      [17, 9, 15],
      [18, 9, 15],
      [19, 8, 16],
    ]),
    spanCells([
      [20, 7, 10],
      [21, 6, 10],
      [22, 5, 9],
    ]),
    spanCells([
      [20, 14, 17],
      [21, 14, 18],
      [22, 15, 19],
    ]),
  );
  drawShape(d, 'body', bodySet, PALETTE.blue, { ringFill: PALETTE.ink });
  for (const [x, y] of bodySet) {
    if (x >= 16 || (y >= 21 && x >= 16)) d.cell('body', x, y, PALETTE.blueDark);
  }
  d.cells(
    'body',
    [
      [8, 14],
      [8, 15],
      [6, 21],
      [7, 20],
      [8, 20],
      [5, 22],
      [15, 21],
      [16, 20],
    ],
    PALETTE.blueLight,
  );
  d.cells(
    'body',
    [
      [11, 14],
      [12, 14],
      [13, 14],
      [10, 15],
      [11, 15],
      [12, 15],
      [13, 15],
      [14, 15],
      [10, 16],
      [11, 16],
      [12, 16],
      [13, 16],
      [14, 16],
      [10, 17],
      [11, 17],
      [12, 17],
      [13, 17],
      [14, 17],
      [10, 18],
      [11, 18],
      [12, 18],
      [13, 18],
      [14, 18],
    ],
    PALETTE.red,
  );
  d.cells(
    'body',
    [
      [14, 16],
      [14, 17],
      [14, 18],
      [10, 18],
      [11, 18],
      [12, 18],
      [13, 18],
    ],
    PALETTE.redDark,
  );
  d.cells('body', [[10, 15], [10, 16], [11, 14]], PALETTE.redLight);
  // The chest spider, drawn at art-pixel detail so its eight legs stay clear.
  d.px('body', 97, 122, 6, 14, PALETTE.ink);
  for (const [x, y, w, h] of [
    [89, 120, 8, 2],
    [89, 118, 2, 6],
    [103, 120, 8, 2],
    [109, 118, 2, 6],
    [85, 127, 12, 2],
    [85, 127, 2, 6],
    [103, 127, 12, 2],
    [113, 127, 2, 6],
    [89, 135, 8, 2],
    [89, 131, 2, 6],
    [103, 135, 8, 2],
    [109, 131, 2, 6],
  ]) {
    d.px('body', x, y, w, h, PALETTE.ink);
  }
  d.rect('belly', 9, 19, 15, 19, PALETTE.redDark);
  d.cells('belly', [[12, 19]], PALETTE.red);

  // Left arm angled down and out into a large web glove.
  const leftArm = spanCells([
    [14, 6, 8],
    [15, 4, 7],
    [16, 3, 6],
    [17, 3, 5],
  ]);
  drawShape(d, 'body', leftArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[6, 14], [5, 15], [4, 15], [3, 16]], PALETTE.blueLight);
  d.cells('body', [[7, 15], [6, 16], [5, 17]], PALETTE.blueDark);
  const leftGlove = spanCells([
    [17, 2, 4],
    [18, 1, 5],
    [19, 1, 5],
    [20, 2, 4],
  ]);
  drawShape(d, 'body', leftGlove, PALETTE.red, { ringFill: PALETTE.ink });
  d.cells('body', [[2, 17], [3, 17], [1, 18], [2, 18]], PALETTE.redLight);
  d.cells('body', [[5, 18], [5, 19], [4, 20], [3, 20]], PALETTE.redDark);
  d.cells('body', [[3, 19], [2, 19], [4, 18]], PALETTE.web);

  // Right arm curled up to the raised glove that holds the web strand.
  const rightArm = spanCells([
    [14, 17, 19],
    [15, 17, 19],
    [16, 16, 18],
  ]);
  drawShape(d, 'body', rightArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[17, 14], [18, 14], [18, 15]], PALETTE.blueLight);
  d.cells('body', [[19, 15], [18, 16]], PALETTE.blueDark);
  const rightGlove = spanCells([
    [11, 20, 21],
    [12, 19, 22],
    [13, 19, 22],
    [14, 19, 21],
  ]);
  drawShape(d, 'body', rightGlove, PALETTE.red, { ringFill: PALETTE.ink });
  d.cells('body', [[19, 12], [20, 11], [20, 12], [19, 13]], PALETTE.redLight);
  d.cells('body', [[22, 12], [22, 13], [21, 14]], PALETTE.redDark);
  d.cells('body', [[21, 12], [20, 13]], PALETTE.web);

  // Big round web mask, with a clean radial web pattern.
  const headSet = spanCells([
    [2, 9, 15],
    [3, 7, 17],
    [4, 6, 18],
    [5, 5, 19],
    [6, 5, 19],
    [7, 4, 20],
    [8, 4, 20],
    [9, 4, 20],
    [10, 5, 19],
    [11, 6, 18],
    [12, 8, 16],
    [13, 10, 14],
  ]);
  drawShape(d, 'head', headSet, PALETTE.red, { ringFill: PALETTE.ink });
  for (const [x, y] of headSet) {
    if (x >= 18 || y >= 12) d.cell('head', x, y, PALETTE.redDark);
  }
  d.cells(
    'head',
    [
      [10, 2],
      [9, 3],
      [8, 3],
      [7, 4],
      [6, 5],
      [5, 6],
      [5, 7],
      [4, 8],
      [4, 9],
    ],
    PALETTE.redLight,
  );
  d.cells(
    'head',
    [
      [12, 2],
      [12, 3],
      [12, 4],
      [12, 5],
      [12, 6],
      [12, 7],
      [9, 4],
      [10, 4],
      [11, 4],
      [13, 4],
      [14, 4],
      [15, 4],
      [8, 5],
      [9, 5],
      [10, 5],
      [14, 5],
      [15, 5],
      [16, 5],
      [12, 8],
      [12, 9],
      [9, 11],
      [10, 10],
      [14, 10],
      [15, 11],
      [8, 12],
      [9, 12],
      [15, 12],
      [16, 12],
      [7, 11],
      [8, 11],
      [16, 11],
      [17, 11],
      [7, 12],
      [17, 12],
      [4, 8],
      [5, 8],
      [19, 8],
      [20, 8],
      [4, 9],
      [20, 9],
    ],
    PALETTE.web,
  );

  // Narrow angular white lenses, rimmed in ink, with a soft lower shade.
  const eyeLeft = spanCells([
    [7, 6, 9],
    [8, 6, 10],
    [9, 8, 11],
    [10, 10, 11],
  ]);
  const eyeRight = mirrorX(eyeLeft);
  drawShape(d, 'eye-left', eyeLeft, PALETTE.spark, { ringFill: PALETTE.ink });
  drawShape(d, 'eye-right', eyeRight, PALETTE.spark, { ringFill: PALETTE.ink });
  d.px('eye-shine-left', 80, 80, 16, 6, PALETTE.lensShade);
  d.px('eye-shine-right', 104, 80, 16, 6, PALETTE.lensShade);

  // Chin seam and jaw web.
  d.cells('mouth', [[11, 12], [12, 12], [13, 12]], PALETTE.web);
  d.cells('whiskers', [[7, 10], [6, 10], [18, 10], [19, 10]], PALETTE.web);

  // Side mask plates ride with the ear-flick hook inside the silhouette.
  const earLeft = spanCells([
    [8, 6, 7],
    [9, 6, 7],
    [10, 6, 7],
  ]);
  const earRight = mirrorX(earLeft);
  d.cells('ear-l', earLeft, PALETTE.redDark);
  d.cells('ear-r', earRight, PALETTE.redDark);
  d.cells('inner-ear-l', [[6, 9]], PALETTE.redLight);
  d.cells('inner-ear-r', [[18, 9]], PALETTE.redLight);

  // Chunky web boots, outlined except at the ground line.
  const drawBoot = (groupName, cells) => {
    const ring = outlineCells(cells).filter(([, y]) => y <= 25);
    d.cells(groupName, ring, PALETTE.ink);
    d.cells(groupName, cells, PALETTE.red);
  };
  const leftBoot = spanCells([
    [23, 5, 9],
    [24, 4, 9],
    [25, 4, 8],
  ]);
  const rightBoot = spanCells([
    [23, 15, 19],
    [24, 15, 20],
    [25, 16, 20],
  ]);
  drawBoot('paw-near-left', leftBoot);
  drawBoot('paw-near-right', rightBoot);
  d.cells('paw-near-left', [[5, 23], [6, 23], [4, 24]], PALETTE.redLight);
  d.cells('paw-near-right', [[17, 23], [18, 23], [20, 24]], PALETTE.redLight);
  d.cells('paw-near-left', [[9, 23], [9, 24], [8, 25]], PALETTE.redDark);
  d.cells('paw-near-right', [[20, 25], [16, 25]], PALETTE.redDark);
  d.cells('paw-near-left', [[7, 23], [7, 24], [6, 24]], PALETTE.web);
  d.cells('paw-near-right', [[17, 23], [17, 24], [18, 24]], PALETTE.web);

  // Curled sleep: mask tucked left, red/blue body, web thread wound close.
  const curlBody = ellipseCells(12.5, 23, 6.2, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('curl-body', [[11, 23], [12, 23], [13, 23], [14, 23]], PALETTE.red);
  d.cells('curl-body', [[12, 23]], PALETTE.ink);
  const curlHead = ellipseCells(6.5, 22, 2.7, 2.4, 4, 10, 19, 24);
  drawShape(d, 'curl-head', curlHead, PALETTE.red, { ringFill: PALETTE.ink });
  d.cells('curl-head', [[5, 21], [6, 21], [7, 21]], PALETTE.redLight);
  d.cells('curl-head', [[6, 22], [7, 22]], PALETTE.spark);
  d.cells('curl-tail', spanCells([[22, 16, 20], [23, 17, 20]]), PALETTE.ink);
  d.cells('curl-tail', [[22, 19]], PALETTE.spark);

  const body = [
    d.g('body').join(''),
    group('body-shade', ''),
    group('belly', d.g('belly').join('')),
  ].join('');
  const head = [
    group(
      'ears',
      group('ear ear-left', d.g('ear-l').join('') + group('inner-ear inner-ear-left', d.g('inner-ear-l').join(''))) +
        group('ear ear-right', d.g('ear-r').join('') + group('inner-ear inner-ear-right', d.g('inner-ear-r').join(''))),
    ),
    group('head-shape', d.g('head').join('')),
  ].join('');
  const face = [
    group('eye-open eye-left', d.g('eye-left').join('') + group('eye-bright', d.g('eye-shine-left').join(''))),
    group('eye-open eye-right', d.g('eye-right').join('') + group('eye-bright', d.g('eye-shine-right').join(''))),
    closedEyePaths(PALETTE.ink),
    group('mouth', d.g('mouth').join('')),
    group('whiskers', d.g('whiskers').join('')),
  ].join('');
  const paws =
    group('paw paw-left', d.g('paw-near-left').join('')) +
    group('paw paw-right', d.g('paw-near-right').join(''));
  const sleepCurl = [
    group('curl-body', d.g('curl-body').join('')),
    group('curl-head', d.g('curl-head').join('')),
    group('curl-tail', d.g('curl-tail').join('')),
  ].join('');

  return {
    fileName: 'spider-man-pixel.svg',
    svg: renderPetSvg({
      name: 'Spider-Man (Pixel)',
      fileName: 'spider-man-pixel.svg',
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
