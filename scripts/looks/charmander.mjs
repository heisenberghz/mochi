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
  ink: '#3B1D16',
  spark: '#FFF7EA',
  orange: '#F58B3A',
  orangeLight: '#FFB35C',
  orangeDark: '#D96624',
  orangeDeep: '#A9471B',
  cream: '#FFE0A8',
  creamLight: '#FFF0C9',
  blue: '#4C9FE0',
  blueDark: '#1C5E9E',
  flame: '#F26A21',
  flameLight: '#FFD24A',
  flameRed: '#D9451C',
};

export function buildCharmander() {
  const d = new Draw();

  d.rect('shadow', 5, 26, 19, 26, PALETTE.ink, { opacity: 0.2 });

  // Tail and flame, behind the body. The whole group sways together.
  const tail = spanCells([
    [22, 15, 17],
    [21, 16, 18],
    [20, 17, 19],
    [19, 18, 20],
    [18, 18, 20],
    [17, 19, 21],
    [16, 19, 21],
    [15, 19, 20],
    [14, 20, 21],
  ]);
  const flame = spanCells([
    [13, 19, 21],
    [12, 19, 22],
    [11, 20, 23],
    [10, 20, 23],
    [9, 21, 23],
    [8, 21, 23],
    [7, 22, 23],
    [6, 22, 22],
  ]);
  const flameCore = spanCells([
    [12, 20, 21],
    [11, 21, 22],
    [10, 21, 22],
    [9, 21, 22],
    [8, 22, 22],
  ]);
  const tailAll = union(tail, flame);
  d.cells('tail', tail, PALETTE.orange, { cls: 'tail' });
  d.cells('tail', flame, PALETTE.flame, { cls: 'tail' });
  d.cells('tail', flameCore, PALETTE.flameLight, { cls: 'tail' });
  d.cells('tail', outlineCells(tailAll), PALETTE.ink, { cls: 'tail-outline' });
  d.cells(
    'tail',
    [
      [18, 19],
      [19, 18],
      [20, 17],
      [20, 16],
    ],
    PALETTE.orangeLight,
    { cls: 'tail' },
  );
  d.cells('tail', [[20, 11], [22, 11]], PALETTE.flameRed, { cls: 'tail' });

  // Far feet.
  d.cells('far-left', spanCells([[24, 8, 9], [25, 8, 9]]), PALETTE.orangeDark, {
    opacity: 0.9,
  });
  d.cells('far-right', spanCells([[24, 15, 16], [25, 15, 16]]), PALETTE.orangeDark, {
    opacity: 0.9,
  });

  // Body and legs.
  const bodySet = spanCells([
    [13, 9, 15],
    [14, 8, 16],
    [15, 7, 17],
    [16, 7, 17],
    [17, 7, 17],
    [18, 7, 17],
    [19, 7, 17],
    [20, 7, 17],
    [21, 8, 16],
    [22, 8, 16],
    [23, 9, 10],
    [23, 14, 15],
  ]);
  drawShape(d, 'body', bodySet, PALETTE.orange, { ringFill: PALETTE.ink });
  for (const [x, y] of bodySet) {
    if (x >= 15 || y >= 22) d.cell('body', x, y, PALETTE.orangeDark);
  }
  d.cells(
    'body',
    [
      [8, 14],
      [7, 15],
      [7, 16],
      [8, 17],
    ],
    PALETTE.orangeLight,
  );
  d.rect('belly', 9, 15, 15, 15, PALETTE.cream);
  for (const [x, y] of ellipseCells(12, 19, 3.5, 4.1, 9, 15, 15, 23)) {
    d.cell('belly', x, y, PALETTE.cream);
  }
  d.cells(
    'belly',
    [
      [11, 15],
      [12, 15],
      [10, 16],
      [11, 16],
      [12, 16],
    ],
    PALETTE.creamLight,
  );

  // Raised left arm and the hanging right arm.
  const raisedArm = spanCells([
    [10, 5, 5],
    [11, 5, 5],
    [12, 4, 6],
    [13, 4, 6],
    [14, 4, 6],
    [15, 5, 7],
    [16, 6, 8],
  ]);
  drawShape(d, 'body', raisedArm, PALETTE.orange, { ringFill: PALETTE.ink });
  d.cells('body', [[5, 10], [5, 11], [5, 12], [5, 13], [4, 13]], PALETTE.orangeLight);
  d.cells('body', [[6, 14], [6, 15]], PALETTE.orangeDark);
  const hangingArm = spanCells([
    [17, 17, 19],
    [18, 18, 19],
    [19, 18, 19],
    [20, 17, 18],
  ]);
  drawShape(d, 'body', hangingArm, PALETTE.orange, { ringFill: PALETTE.ink });
  d.cells('body', [[18, 18], [19, 19]], PALETTE.orangeDark);

  // Head.
  const headSet = spanCells([
    [2, 11, 14],
    [3, 10, 15],
    [4, 8, 17],
    [5, 7, 18],
    [6, 6, 19],
    [7, 6, 19],
    [8, 6, 19],
    [9, 6, 19],
    [10, 6, 19],
    [11, 7, 18],
    [12, 8, 17],
    [13, 9, 16],
  ]);
  drawShape(d, 'head', headSet, PALETTE.orange, { ringFill: PALETTE.ink });
  for (const [x, y] of headSet) {
    if (x >= 16 || y >= 11) d.cell('head', x, y, PALETTE.orangeDark);
  }
  d.cells(
    'head',
    [
      [11, 2],
      [10, 3],
      [9, 3],
      [8, 4],
      [7, 5],
      [7, 6],
      [6, 7],
      [6, 8],
    ],
    PALETTE.orangeLight,
  );

  // Small ear nubs.
  const earLeft = spanCells([
    [4, 7, 8],
    [5, 7, 8],
    [6, 8, 8],
  ]);
  const earRight = mirrorX(earLeft);
  drawShape(d, 'ear-l', earLeft, PALETTE.orange, { ringFill: PALETTE.ink });
  drawShape(d, 'ear-r', earRight, PALETTE.orange, { ringFill: PALETTE.ink });
  d.cells('inner-ear-l', [[8, 5]], PALETTE.orangeDeep);
  d.cells('inner-ear-r', [[16, 5]], PALETTE.orangeDeep);

  // Big blue eyes with a white catch.
  const eyeLeft = spanCells([
    [8, 9, 10],
    [9, 9, 10],
    [10, 9, 10],
  ]);
  const eyeRight = mirrorX(eyeLeft);
  d.cells('eye-left', eyeLeft, PALETTE.ink);
  d.cells('eye-right', eyeRight, PALETTE.ink);
  d.cells('eye-left', spanCells([[10, 9, 10]]), PALETTE.blue);
  d.cells('eye-right', spanCells([[10, 14, 15]]), PALETTE.blue);
  d.cells('eye-left', [[9, 10]], PALETTE.blueDark);
  d.cells('eye-right', [[15, 10]], PALETTE.blueDark);
  d.px('eye-shine-left', 74, 66, 5, 6, PALETTE.spark);
  d.px('eye-shine-right', 114, 66, 5, 6, PALETTE.spark);
  d.px('eye-shine-left', 81, 77, 3, 3, PALETTE.spark);
  d.px('eye-shine-right', 121, 77, 3, 3, PALETTE.spark);

  // Snout, smile and tiny fang.
  d.cells('mouth', [[11, 12], [13, 12], [12, 13]], PALETTE.ink);
  d.cells('mouth', [[12, 12]], PALETTE.orangeDark);
  d.cells('mouth', [[10, 12]], PALETTE.creamLight);
  d.cells('whiskers', [[7, 11], [8, 11], [16, 11], [17, 11]], PALETTE.orangeDark);

  // Feet and cream claws.
  d.cells('paw-near-left', spanCells([[24, 7, 9], [25, 7, 9]]), PALETTE.orange);
  d.cells('paw-near-right', spanCells([[24, 14, 16], [25, 14, 16]]), PALETTE.orange);
  d.cells('paw-near-left', [[7, 25], [8, 25], [9, 25]], PALETTE.cream);
  d.cells('paw-near-right', [[14, 25], [15, 25], [16, 25]], PALETTE.cream);
  d.cells('paw-near-left', [[7, 24], [8, 24]], PALETTE.orangeLight);
  d.cells('paw-near-right', [[15, 24], [16, 24]], PALETTE.orangeLight);

  // Curled sleep: a warm orange oval, head tucked left, flame wrapped close.
  const curlBody = ellipseCells(12.5, 23, 6.1, 2.5, 5, 19, 20, 25);
  drawShape(d, 'curl-body', curlBody, PALETTE.orange, { ringFill: PALETTE.ink });
  d.cells('curl-body', [[11, 23], [12, 23], [13, 23], [14, 23]], PALETTE.cream);
  const curlHead = ellipseCells(6.5, 22, 2.7, 2.4, 4, 10, 19, 24);
  drawShape(d, 'curl-head', curlHead, PALETTE.orange, { ringFill: PALETTE.ink });
  d.cells('curl-head', [[5, 21], [6, 21]], PALETTE.orangeLight);
  d.cells('curl-head', [[6, 22], [7, 22]], PALETTE.ink);
  d.cells('curl-tail', spanCells([[22, 16, 20], [23, 17, 20]]), PALETTE.flame);
  d.cells('curl-tail', [[22, 19], [23, 19]], PALETTE.flameLight);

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
    fileName: 'charmander.svg',
    svg: renderPetSvg({
      name: 'Charmander',
      fileName: 'charmander.svg',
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
