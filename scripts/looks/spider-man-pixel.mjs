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

  // The web line is the moving tail group. It trails from the raised glove
  // and sways a little, like a thread caught in the air.
  const webLine = spanCells([
    [1, 23, 23],
    [2, 23, 24],
    [3, 22, 23],
    [4, 22, 22],
    [5, 21, 22],
    [6, 21, 21],
    [7, 20, 21],
    [8, 20, 20],
    [9, 20, 20],
    [10, 20, 20],
    [11, 19, 20],
    [12, 19, 20],
    [13, 19, 20],
    [14, 19, 20],
  ]);
  d.cells('tail', webLine, PALETTE.ink, { cls: 'tail tail-outline' });
  d.cells('tail', [[22, 2], [23, 1], [20, 6], [21, 7]], PALETTE.web, { cls: 'tail' });

  // Far boots, dimmed behind the body.
  d.cells('far-left', spanCells([[24, 8, 9], [25, 8, 9]]), PALETTE.blueDark, {
    opacity: 0.9,
  });
  d.cells('far-right', spanCells([[24, 15, 16], [25, 15, 16]]), PALETTE.blueDark, {
    opacity: 0.9,
  });

  // Torso: blue sides, a red chest and waist, with the small black spider.
  const bodySet = spanCells([
    [13, 9, 15],
    [14, 8, 16],
    [15, 7, 17],
    [16, 7, 17],
    [17, 7, 17],
    [18, 8, 16],
    [19, 8, 16],
    [20, 8, 16],
    [21, 9, 10],
    [21, 14, 15],
    [22, 9, 10],
    [22, 14, 15],
    [23, 8, 10],
    [23, 14, 16],
  ]);
  drawShape(d, 'body', bodySet, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells(
    'body',
    [
      [10, 14],
      [11, 14],
      [12, 14],
      [13, 14],
      [14, 14],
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
      [10, 19],
      [11, 19],
      [12, 19],
      [13, 19],
      [14, 19],
      [10, 20],
      [11, 20],
      [12, 20],
      [13, 20],
      [14, 20],
    ],
    PALETTE.red,
  );
  d.cells(
    'body',
    [
      [15, 15],
      [15, 16],
      [15, 17],
      [15, 18],
      [15, 19],
      [15, 20],
      [9, 15],
      [9, 16],
      [9, 17],
      [9, 18],
    ],
    PALETTE.blueDark,
  );
  d.cells(
    'body',
    [
      [8, 14],
      [9, 14],
      [15, 14],
      [16, 14],
      [10, 13],
      [14, 13],
    ],
    PALETTE.blueLight,
  );
  d.cells(
    'body',
    [
      [12, 16],
      [11, 17],
      [13, 17],
      [12, 18],
    ],
    PALETTE.ink,
  );
  d.rect('belly', 10, 20, 14, 20, PALETTE.redDark);
  d.cells('belly', [[9, 21], [10, 21], [14, 21], [15, 21]], PALETTE.blue);

  // Left arm reaching out, right arm raised to the web line.
  const leftArm = spanCells([
    [14, 5, 7],
    [15, 3, 6],
    [16, 2, 5],
    [17, 2, 4],
  ]);
  drawShape(d, 'body', leftArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[2, 16], [3, 16], [4, 17], [5, 17]], PALETTE.red);
  d.cells('body', [[3, 15], [4, 15]], PALETTE.redLight);
  const rightArm = spanCells([
    [13, 17, 19],
    [14, 18, 20],
    [15, 18, 20],
  ]);
  drawShape(d, 'body', rightArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[19, 12], [20, 12], [20, 13], [19, 13]], PALETTE.red);
  d.cells('body', [[20, 12]], PALETTE.redLight);

  // Head and mask.
  const headSet = spanCells([
    [2, 10, 15],
    [3, 8, 17],
    [4, 7, 18],
    [5, 6, 19],
    [6, 6, 19],
    [7, 6, 19],
    [8, 6, 19],
    [9, 6, 19],
    [10, 6, 19],
    [11, 7, 18],
    [12, 8, 17],
    [13, 9, 16],
  ]);
  drawShape(d, 'head', headSet, PALETTE.red, { ringFill: PALETTE.ink });
  for (const [x, y] of headSet) {
    if (x >= 17 || y >= 11) d.cell('head', x, y, PALETTE.redDark);
  }
  d.cells(
    'head',
    [
      [10, 2],
      [9, 3],
      [8, 4],
      [7, 5],
      [7, 6],
      [6, 7],
      [6, 8],
    ],
    PALETTE.redLight,
  );

  // Pixel webbing: a centre seam and short strands between the eyes.
  d.rect('head', 12, 2, 12, 5, PALETTE.web);
  d.cells(
    'head',
    [
      [9, 4],
      [10, 5],
      [8, 6],
      [9, 7],
      [15, 4],
      [14, 5],
      [16, 6],
      [15, 7],
      [7, 9],
      [8, 10],
      [17, 9],
      [16, 10],
      [6, 11],
      [18, 11],
    ],
    PALETTE.web,
  );

  // White angular lenses, rimmed in ink.
  const lensLeft = spanCells([
    [7, 8, 10],
    [8, 8, 10],
    [9, 9, 9],
  ]);
  const lensRight = mirrorX(lensLeft);
  d.cells('eye-left', lensLeft, PALETTE.spark);
  d.cells('eye-right', lensRight, PALETTE.spark);
  d.cells('eye-left', [[8, 7], [10, 7], [8, 8], [10, 8], [8, 9]], PALETTE.ink);
  d.cells('eye-right', [[16, 7], [14, 7], [16, 8], [14, 8], [16, 9]], PALETTE.ink);
  d.px('eye-shine-left', 70, 62, 3, 3, PALETTE.lensShade);
  d.px('eye-shine-right', 118, 62, 3, 3, PALETTE.lensShade);

  // Mask seams and chin.
  d.cells('mouth', [[11, 12], [12, 12], [13, 12]], PALETTE.web);
  d.cells('whiskers', [[7, 10], [6, 11], [17, 10], [18, 11]], PALETTE.web);

  // Small side mask plates ride with the ear-flick hook. They sit inside the
  // mask silhouette so they read as shading, not as ears.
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

  // Boots.
  d.cells('paw-near-left', spanCells([[24, 7, 9], [25, 7, 9]]), PALETTE.red);
  d.cells('paw-near-right', spanCells([[24, 15, 17], [25, 15, 17]]), PALETTE.red);
  d.cells('paw-near-left', [[7, 24], [8, 24]], PALETTE.redLight);
  d.cells('paw-near-right', [[16, 24], [17, 24]], PALETTE.redLight);
  d.cells('paw-near-left', [[9, 25]], PALETTE.ink);
  d.cells('paw-near-right', [[15, 25]], PALETTE.ink);

  // Curled sleep: mask tucked left, red/blue body, web thread wound close.
  const curlBody = ellipseCells(12.5, 23, 6.2, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('curl-body', [[11, 23], [12, 23], [13, 23], [14, 23]], PALETTE.red);
  const curlHead = ellipseCells(6.5, 22, 2.7, 2.4, 4, 10, 19, 24);
  drawShape(d, 'curl-head', curlHead, PALETTE.red, { ringFill: PALETTE.ink });
  d.cells('curl-head', [[5, 21], [6, 21], [7, 21]], PALETTE.redLight);
  d.cells('curl-head', [[6, 22], [7, 22]], PALETTE.spark);
  d.cells('curl-tail', spanCells([[22, 16, 20], [23, 17, 20]]), PALETTE.ink);
  d.cells('curl-tail', [[22, 19]], PALETTE.web);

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
