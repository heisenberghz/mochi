import type { LookId } from '../../../shared/constants';
import mochiArt from '../../../../assets/pet/mochi.svg?raw';

/**
 * The artwork for each look.
 *
 * Stage 2 only has classic Mochi's generated SVG, so the other looks point at
 * it as a safe fallback until stage 3 adds their own generated files.
 */
const LOOK_ART: Readonly<Record<LookId, string>> = {
  mochi: mochiArt,
  'darth-vader': mochiArt,
  charmander: mochiArt,
  grogu: mochiArt,
  'spider-man-pixel': mochiArt,
  'spider-man-chibi': mochiArt,
};

export function artForLook(look: LookId): string {
  return LOOK_ART[look] ?? mochiArt;
}
