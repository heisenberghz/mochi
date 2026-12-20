/**
 * Build the five free pet looks.
 *
 * Run from the repo root:
 *   node scripts/build-pixel-looks.mjs
 *
 * Add --check to compare the checked-in files with what the look scripts would
 * draw, without writing anything. The tests use that mode so a hand-edited
 * SVG cannot slip through.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCharmander } from './looks/charmander.mjs';
import { buildDarthVader } from './looks/darth-vader.mjs';
import { buildGrogu } from './looks/grogu.mjs';
import { buildSpiderManChibi } from './looks/spider-man-chibi.mjs';
import { buildSpiderManPixel } from './looks/spider-man-pixel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSET_DIR = join(HERE, '..', 'assets', 'pet');
const CHECK = process.argv.includes('--check');

const LOOKS = [
  buildDarthVader,
  buildCharmander,
  buildGrogu,
  buildSpiderManPixel,
  buildSpiderManChibi,
];

let failed = false;

for (const build of LOOKS) {
  const { fileName, svg } = build();
  const target = join(ASSET_DIR, fileName);

  if (CHECK) {
    const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
    if (current !== svg) {
      console.error(`out of date: assets/pet/${fileName}`);
      failed = true;
    } else {
      console.log('up to date:', fileName);
    }
  } else {
    writeFileSync(target, svg);
    console.log('wrote', target);
  }
}

if (failed) {
  console.error('Run node scripts/build-pixel-looks.mjs to regenerate the art.');
  process.exitCode = 1;
}
