import type { LookId } from '../../../shared/constants';
import charmanderArt from '../../../../assets/pet/charmander.svg?raw';
import darthVaderArt from '../../../../assets/pet/darth-vader.svg?raw';
import groguArt from '../../../../assets/pet/grogu.svg?raw';
import mochiArt from '../../../../assets/pet/mochi.svg?raw';
import spiderManChibiArt from '../../../../assets/pet/spider-man-chibi.svg?raw';
import spiderManPixelArt from '../../../../assets/pet/spider-man-pixel.svg?raw';

/**
 * The generated artwork for each look.
 *
 * Classic Mochi comes from `scripts/build-pixel-mochi.mjs`; the five free
 * looks come from `scripts/build-pixel-looks.mjs`. Every file is generated —
 * edit the script that draws it, never the SVG.
 */
const LOOK_ART: Readonly<Record<LookId, string>> = {
  mochi: mochiArt,
  'darth-vader': darthVaderArt,
  charmander: charmanderArt,
  grogu: groguArt,
  'spider-man-pixel': spiderManPixelArt,
  'spider-man-chibi': spiderManChibiArt,
};

export function artForLook(look: LookId): string {
  return LOOK_ART[look] ?? mochiArt;
}
