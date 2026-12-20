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

export function buildGrogu() {
  const d = new Draw();

  d.rect('shadow', 5, 26, 19, 26, PALETTE.ink, { opacity: 0.2 });

  // A robe hem behind the body gives the tail hook a small, natural sway.
  const tail = spanCells([
    [18, 17, 19],
    [19, 17, 20],
    [20, 17, 20],
    [21, 17, 20],
    [22, 17, 20],
    [23, 18, 19],
  ]);
  drawShape(d, 'tail', tail, PALETTE.robeDark, {
    ringFill: PALETTE.ink,
    cls: 'tail',
    ringCls: 'tail-outline',
  });
  d.cells('tail', [[18, 19], [19, 20], [20, 21]], PALETTE.robeLight, { cls: 'tail' });

  // Far feet behind the robe.
  d.cells('far-left', spanCells([[24, 9, 10], [25, 9, 10]]), PALETTE.robeDark, {
    opacity: 0.9,
  });
  d.cells('far-right', spanCells([[24, 14, 15], [25, 14, 15]]), PALETTE.robeDark, {
    opacity: 0.9,
  });

  // Robe body.
  const bodySet = spanCells([
    [14, 9, 15],
    [15, 8, 16],
    [16, 7, 17],
    [17, 7, 17],
    [18, 7, 17],
    [19, 7, 17],
    [20, 8, 16],
    [21, 8, 16],
    [22, 8, 16],
    [23, 8, 16],
  ]);
  drawShape(d, 'body', bodySet, PALETTE.robe, { ringFill: PALETTE.ink });
  for (const [x, y] of bodySet) {
    if (x >= 15 || y >= 22) d.cell('body', x, y, PALETTE.robeDark);
  }
  d.cells(
    'body',
    [
      [8, 15],
      [7, 16],
      [7, 17],
      [8, 18],
      [8, 19],
    ],
    PALETTE.robeLight,
  );
  d.rect('body', 8, 23, 16, 23, PALETTE.robeDeep);

  // The high collar and the front seam.
  d.cells(
    'belly',
    [
      [9, 14],
      [10, 14],
      [11, 14],
      [12, 14],
      [13, 14],
      [14, 14],
      [15, 14],
      [8, 15],
      [9, 15],
      [10, 15],
      [11, 15],
      [13, 15],
      [14, 15],
      [15, 15],
      [16, 15],
      [10, 16],
      [11, 16],
      [13, 16],
      [14, 16],
      [11, 17],
      [13, 17],
      [12, 18],
      [12, 19],
      [12, 20],
      [12, 21],
      [12, 22],
    ],
    PALETTE.robeLight,
  );
  d.cells(
    'belly',
    [
      [9, 14],
      [10, 15],
      [11, 16],
      [12, 17],
      [12, 18],
      [12, 19],
      [12, 20],
      [12, 21],
      [12, 22],
    ],
    PALETTE.robeDeep,
  );

  // Raised right hand and the small left hand.
  const raisedArm = spanCells([
    [14, 18, 20],
    [15, 18, 20],
    [16, 17, 19],
  ]);
  drawShape(d, 'body', raisedArm, PALETTE.robe, { ringFill: PALETTE.ink });
  d.cells('body', [[20, 14], [21, 13], [21, 14]], PALETTE.green);
  d.cells('body', [[19, 14], [20, 15]], PALETTE.greenLight);
  d.cells('body', [[6, 20], [6, 21], [7, 21]], PALETTE.green);
  d.cells('body', [[6, 20]], PALETTE.greenLight);
  d.cells('body', [[5, 21], [6, 22]], PALETTE.robeDark);

  // Head: a wide green dome.
  const headSet = spanCells([
    [3, 10, 15],
    [4, 8, 17],
    [5, 7, 18],
    [6, 7, 18],
    [7, 7, 18],
    [8, 7, 18],
    [9, 7, 18],
    [10, 7, 18],
    [11, 8, 17],
    [12, 8, 17],
    [13, 9, 16],
    [14, 10, 15],
  ]);
  drawShape(d, 'head', headSet, PALETTE.green, { ringFill: PALETTE.ink });
  for (const [x, y] of headSet) {
    if (x >= 16 || y >= 12) d.cell('head', x, y, PALETTE.greenDark);
  }
  d.cells(
    'head',
    [
      [10, 3],
      [9, 4],
      [8, 4],
      [7, 5],
      [7, 6],
      [7, 7],
    ],
    PALETTE.greenLight,
  );

  // Huge pointed ears. The pink inner panel is nested in the moving ear.
  const earLeft = spanCells([
    [6, 4, 6],
    [7, 2, 6],
    [8, 1, 6],
    [9, 1, 6],
    [10, 2, 6],
    [11, 3, 6],
    [12, 5, 6],
  ]);
  const earRight = mirrorX(earLeft);
  drawShape(d, 'ear-l', earLeft, PALETTE.green, { ringFill: PALETTE.ink });
  drawShape(d, 'ear-r', earRight, PALETTE.green, { ringFill: PALETTE.ink });
  d.cells('inner-ear-l', spanCells([[8, 2, 5], [9, 2, 5], [10, 3, 5], [11, 4, 5]]), PALETTE.pink);
  d.cells('inner-ear-r', spanCells([[8, 19, 22], [9, 19, 22], [10, 19, 21], [11, 19, 20]]), PALETTE.pink);
  d.cells('inner-ear-l', [[2, 8], [2, 9]], PALETTE.pinkDark);
  d.cells('inner-ear-r', [[22, 8], [22, 9]], PALETTE.pinkDark);

  // Big dark eyes with two catches each.
  const eyeLeft = spanCells([
    [8, 8, 10],
    [9, 8, 10],
    [10, 9, 9],
  ]);
  const eyeRight = mirrorX(eyeLeft);
  d.cells('eye-left', eyeLeft, PALETTE.ink);
  d.cells('eye-right', eyeRight, PALETTE.ink);
  d.px('eye-shine-left', 66, 66, 6, 5, PALETTE.spark);
  d.px('eye-shine-right', 114, 66, 6, 5, PALETTE.spark);
  d.px('eye-shine-left', 74, 76, 3, 3, PALETTE.spark);
  d.px('eye-shine-right', 122, 76, 3, 3, PALETTE.spark);

  // Tiny nose and mouth, plus the three forehead creases.
  d.cells('mouth', [[12, 11], [11, 12], [13, 12]], PALETTE.ink);
  d.cells('mouth', [[12, 12]], PALETTE.greenDark);
  d.cells('whiskers', [[11, 6], [12, 6], [13, 6], [11, 7], [13, 7]], PALETTE.greenDark);

  // Robe-covered feet.
  d.cells('paw-near-left', spanCells([[24, 7, 9], [25, 7, 9]]), PALETTE.robe);
  d.cells('paw-near-right', spanCells([[24, 15, 17], [25, 15, 17]]), PALETTE.robe);
  d.cells('paw-near-left', [[7, 25], [8, 25]], PALETTE.robeLight);
  d.cells('paw-near-right', [[16, 25], [17, 25]], PALETTE.robeLight);

  // Curled sleep: robe oval, green head tucked at the left, one ear showing.
  const curlBody = ellipseCells(12.5, 23, 6.2, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.robe, { ringFill: PALETTE.ink });
  d.cells('curl-body', [[11, 23], [12, 23], [13, 23], [14, 23]], PALETTE.robeLight);
  const curlHead = ellipseCells(6.5, 22, 2.7, 2.4, 4, 10, 19, 24);
  drawShape(d, 'curl-head', curlHead, PALETTE.green, { ringFill: PALETTE.ink });
  d.cells('curl-head', [[5, 21], [6, 21], [7, 21]], PALETTE.greenLight);
  d.cells('curl-head', [[6, 22], [7, 22]], PALETTE.ink);
  d.cells('curl-tail', spanCells([[22, 16, 20], [23, 17, 20]]), PALETTE.robeDark);
  d.cells('curl-tail', [[22, 19], [23, 19]], PALETTE.pink);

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
    fileName: 'grogu.svg',
    svg: renderPetSvg({
      name: 'Grogu',
      fileName: 'grogu.svg',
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
