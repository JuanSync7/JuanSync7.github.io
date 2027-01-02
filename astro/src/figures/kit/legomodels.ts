import { cityQueue, cityShapes } from './legocity.ts';
import { EEYORE, eeyoreQueue } from './legoeeyore.ts';
import { F1 } from './legoformula.ts';
import { RIG } from './legorig.ts';
import type { Piece } from './legoset.ts';
import type { Shape } from './legoswap.ts';
import { mulberry32 } from './rng.ts';

/** Every LEGO model, by id: `npm run lego:check` swaps and checks each, `npm run lego:sheet`
 *  draws each stage of one. A new model is a shape list in its own kit file, added here. */
export const LEGO_MODELS: Record<string, Shape[]> = {
  f1: F1,
  eeyore: EEYORE,
  city: cityShapes(mulberry32(7311)),
  rig: RIG,
};
/** Models built by several builders at once name how pieces are shared out (see `build`). */
export const LEGO_QUEUES: Record<string, (p: Piece) => string | null> = {
  city: cityQueue,
  eeyore: eeyoreQueue,
};
/** Display stands a figure puts a model on, LEGO too: real parts are fitted for these as well. */
export const LEGO_STANDS: Record<string, Shape[]> = {
  f1: [{ kind: 'block', x: -1, y: -2, z: -1, w: 42, d: 16, h: 2, top: 'tiles', tone: 'line2' }],
  eeyore: [
    // Stagger-bonded 36 x 20 LEGO plinth (seams offset by 1 stud in both x and z so the base holds
    // rigidly as one real assembly), sized so Eeyore's head, ears, and ribbon-bow tail each assemble
    // upright on the tiled apron before arcing onto their hinges, beside a 4 x 4 meadow thistle.
    { kind: 'block', x: -5, y: -3, z: -2, w: 36, d: 20, h: 1, tone: 'line2', root: true },
    { kind: 'block', x: -4, y: -2, z: -1, w: 34, d: 18, h: 1, lay: 'z', tone: 'line2' },
    { kind: 'block', x: -5, y: -2, z: -2, w: 36, d: 1, h: 1, tone: 'line2' },
    { kind: 'block', x: -5, y: -2, z: 17, w: 36, d: 1, h: 1, tone: 'line2' },
    { kind: 'block', x: -5, y: -2, z: -1, w: 1, d: 18, h: 1, lay: 'z', tone: 'line2' },
    { kind: 'block', x: 30, y: -2, z: -1, w: 1, d: 18, h: 1, lay: 'z', tone: 'line2' },
    { kind: 'block', x: -1, y: -1, z: -2, w: 32, d: 20, h: 1, top: 'tiles', tone: 'line2' },
    { kind: 'block', x: -5, y: -1, z: -2, w: 4, d: 16, h: 1, top: 'tiles', tone: 'line2' },
    { kind: 'block', x: -5, y: -1, z: 14, w: 4, d: 4, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'tile', x: -5, y: 0, z: 14, w: 4, d: 1, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'tile', x: -5, y: 0, z: 17, w: 4, d: 1, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'cheese', x: -4, y: 0, z: 15, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldLeaf' },
    { kind: 'part', part: 'cheese', x: -2, y: 0, z: 16, w: 1, d: 1, h: 2, dir: 'x+', tone: 'worldLeaf' },
    { kind: 'part', part: 'cone', x: -3, y: 0, z: 15, w: 1, d: 1, h: 3, tone: 'worldLeaf' },
    { kind: 'round', x: -3, y: 3, z: 15, size: 1, h: 1, tone: 'worldPlum' },
    { kind: 'part', part: 'roundtile', x: -3, y: 4, z: 15, w: 1, d: 1, h: 1, tone: 'signal' },
    { kind: 'part', part: 'tile', x: -5, y: 0, z: 15, w: 1, d: 2, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'tile', x: -3, y: 0, z: 16, w: 1, d: 1, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'tile', x: -4, y: 0, z: 16, w: 1, d: 1, h: 1, tone: 'worldMoss' },
    { kind: 'part', part: 'tile', x: -2, y: 0, z: 15, w: 1, d: 1, h: 1, tone: 'worldMoss' },
  ],
};
