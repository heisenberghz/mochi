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

export function buildSpiderManChibi() {
  const d = new Draw();

  d.rect('shadow', 4, 26, 20, 26, PALETTE.ink, { opacity: 0.2 });

  // A short web strand behind the raised glove. It is the swaying tail group.
  const webLine = spanCells([
    [2, 22, 22],
    [3, 22, 23],
    [4, 21, 22],
    [5, 21, 21],
    [6, 20, 21],
    [7, 20, 20],
    [8, 20, 20],
    [9, 19, 20],
    [10, 19, 19],
    [11, 19, 19],
    [12, 19, 19],
  ]);
  d.cells('tail', webLine, PALETTE.ink, { cls: 'tail tail-outline' });
  d.cells('tail', [[21, 3], [20, 6], [22, 2]], PALETTE.web, { cls: 'tail' });

  // Far boots.
  d.cells('far-left', spanCells([[24, 9, 10], [25, 9, 10]]), PALETTE.blueDark, {
    opacity: 0.9,
  });
  d.cells('far-right', spanCells([[24, 14, 15], [25, 14, 15]]), PALETTE.blueDark, {
    opacity: 0.9,
  });

  // Small body with a wide, bent-legged stance.
  const bodySet = spanCells([
    [13, 9, 15],
    [14, 8, 16],
    [15, 8, 16],
    [16, 8, 16],
    [17, 9, 15],
    [18, 9, 15],
    [19, 9, 15],
    [20, 7, 10],
    [20, 14, 17],
    [21, 6, 10],
    [21, 14, 18],
    [22, 6, 10],
    [22, 14, 18],
    [23, 7, 10],
    [23, 14, 17],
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
    ],
    PALETTE.red,
  );
  d.cells(
    'body',
    [
      [12, 15],
      [11, 16],
      [13, 16],
      [12, 17],
    ],
    PALETTE.ink,
  );
  d.cells(
    'body',
    [
      [9, 21],
      [8, 22],
      [16, 21],
      [17, 22],
    ],
    PALETTE.blueLight,
  );
  d.rect('belly', 10, 19, 14, 19, PALETTE.redDark);

  // Arms flung out to either side, gloves red.
  const leftArm = spanCells([
    [14, 5, 7],
    [15, 3, 6],
    [16, 2, 5],
  ]);
  drawShape(d, 'body', leftArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[2, 15], [3, 16], [4, 16]], PALETTE.red);
  d.cells('body', [[3, 15]], PALETTE.redLight);
  const rightArm = spanCells([
    [13, 17, 19],
    [14, 18, 20],
    [15, 18, 20],
  ]);
  drawShape(d, 'body', rightArm, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('body', [[20, 13], [21, 13], [20, 14]], PALETTE.red);
  d.cells('body', [[21, 13]], PALETTE.redLight);

  // The oversized head.
  const headSet = spanCells([
    [1, 9, 15],
    [2, 7, 17],
    [3, 6, 18],
    [4, 5, 19],
    [5, 4, 20],
    [6, 4, 20],
    [7, 4, 20],
    [8, 4, 20],
    [9, 4, 20],
    [10, 5, 19],
    [11, 5, 19],
    [12, 6, 18],
    [13, 7, 17],
    [14, 9, 15],
  ]);
  drawShape(d, 'head', headSet, PALETTE.red, { ringFill: PALETTE.ink });
  for (const [x, y] of headSet) {
    if (x >= 18 || y >= 12) d.cell('head', x, y, PALETTE.redDark);
  }
  d.cells(
    'head',
    [
      [9, 1],
      [8, 2],
      [7, 2],
      [6, 3],
      [5, 4],
      [5, 5],
      [4, 6],
      [4, 7],
    ],
    PALETTE.redLight,
  );

  // A bigger web pattern across the round mask.
  d.rect('head', 12, 1, 12, 5, PALETTE.web);
  d.cells(
    'head',
    [
      [9, 2],
      [15, 2],
      [8, 3],
      [10, 3],
      [10, 4],
      [6, 6],
      [8, 5],
      [16, 3],
      [14, 3],
      [14, 4],
      [18, 6],
      [16, 5],
      [5, 8],
      [6, 10],
      [7, 12],
      [19, 8],
      [18, 10],
      [17, 12],
      [5, 11],
      [19, 11],
      [12, 13],
    ],
    PALETTE.web,
  );

  // Huge white eyes with thick black rims.
  const eyeLeft = spanCells([
    [6, 8, 10],
    [7, 7, 10],
    [8, 7, 10],
    [9, 8, 10],
    [10, 9, 10],
  ]);
  const eyeRight = mirrorX(eyeLeft);
  d.cells('eye-left', eyeLeft, PALETTE.spark);
  d.cells('eye-right', eyeRight, PALETTE.spark);
  d.cells(
    'eye-left',
    [
      [8, 6],
      [9, 6],
      [10, 6],
      [7, 7],
      [7, 8],
      [7, 9],
      [8, 9],
      [8, 10],
      [8, 11],
      [9, 11],
      [10, 11],
    ],
    PALETTE.ink,
  );
  d.cells(
    'eye-right',
    [
      [16, 6],
      [15, 6],
      [14, 6],
      [17, 7],
      [17, 8],
      [17, 9],
      [16, 9],
      [16, 10],
      [16, 11],
      [15, 11],
      [14, 11],
    ],
    PALETTE.ink,
  );
  d.px('eye-shine-left', 64, 58, 5, 5, PALETTE.lensShade);
  d.px('eye-shine-right', 118, 58, 5, 5, PALETTE.lensShade);

  // Chin seam and cheek webs.
  d.cells('mouth', [[11, 12], [12, 12], [13, 12]], PALETTE.web);
  d.cells('whiskers', [[5, 9], [6, 10], [19, 9], [18, 10]], PALETTE.web);

  // Side mask plates sit inside the mask silhouette so they read as shading,
  // not as ears.
  const earLeft = spanCells([
    [7, 4, 5],
    [8, 4, 5],
    [9, 4, 5],
    [10, 5, 5],
  ]);
  const earRight = mirrorX(earLeft);
  d.cells('ear-l', earLeft, PALETTE.redDark);
  d.cells('ear-r', earRight, PALETTE.redDark);
  d.cells('inner-ear-l', [[4, 8], [4, 9]], PALETTE.redLight);
  d.cells('inner-ear-r', [[20, 8], [20, 9]], PALETTE.redLight);

  // Red boots.
  d.cells('paw-near-left', spanCells([[24, 6, 9], [25, 6, 9]]), PALETTE.red);
  d.cells('paw-near-right', spanCells([[24, 15, 18], [25, 15, 18]]), PALETTE.red);
  d.cells('paw-near-left', [[6, 24], [7, 24]], PALETTE.redLight);
  d.cells('paw-near-right', [[17, 24], [18, 24]], PALETTE.redLight);
  d.cells('paw-near-left', [[9, 25]], PALETTE.ink);
  d.cells('paw-near-right', [[15, 25]], PALETTE.ink);

  // Curled sleep: oversized mask tucked left, blue body, web wound close.
  const curlBody = ellipseCells(12.5, 23, 6.2, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.blue, { ringFill: PALETTE.ink });
  d.cells('curl-body', [[11, 23], [12, 23], [13, 23], [14, 23]], PALETTE.red);
  const curlHead = ellipseCells(6.5, 22, 2.8, 2.5, 4, 10, 19, 24);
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
    closedEyePaths(PALETTE.ink, [64, 72, 88], [112, 72, 136]),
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
    fileName: 'spider-man-chibi.svg',
    svg: renderPetSvg({
      name: 'Spider-Man (Chibi)',
      fileName: 'spider-man-chibi.svg',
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
