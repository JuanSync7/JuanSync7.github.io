import { onHinge } from './legopose.ts';
import { piece, type Shape } from './legoswap.ts';

/** Eeyore's detachable nailed-on donkey tail and sculpted 3D butterfly pink ribbon bow (~82 pieces),
 *  hung on `TAIL_HINGE` (`x = 17, y = 7, z = 7`) and built upright on its rear display-base pad
 *  before lifting and pinning onto his rump.
 *
 *  Anatomy & colour differentiation:
 *  - Slender 4-stud braided periwinkle tail cord (`z = 0..4`, `worldDusk` -> `worldBlue` ->
 *    `worldMist` with `ovaltile` rounding and `grille` plush seam) so the donkey tail clearly
 *    extends out of his rump before entering the ribbon.
 *  - 8-stud-wide tied butterfly ribbon bow (`x = -3..5, z = 3..6`): twin puffy `worldRose` outer
 *    loops (`curve2`, `oval 1x2`, `ovaltile 1x2`, `wedge 2x3`) with recessed `worldPlum` fabric
 *    dimples pinching into a narrow 2-stud central knot crowned by `pyramid 1x1` facets.
 *  - Twin diagonal trailing ribbon streamers (`z = 6..9` at `x = -3..-1` and `x = 3..5`, `wedge 2x3`
 *    wings + `ovaltile` + notched `halfround` swallowtail tips) flanking the black hair brush.
 *  - Shaggy black yarn hair tuft (`z = 6..10, x = 0..2`, `ground2`/`line2`/`line` `pyramid` &
 *    `cheese` bristles) emerging between the two ribbon streamers. */

export const TAIL_HINGE: Shape = {
  kind: 'part',
  part: 'hinge',
  x: 17,
  y: 7,
  z: 7,
  w: 2,
  d: 1,
  h: 1,
  dir: 'z-',
  tone: 'worldDusk',
};

export const EEYORE_TAIL: Shape = {
  kind: 'sub',
  id: 'tail',
  pose: onHinge(piece(TAIL_HINGE), -0.26),
  shapes: [
    // Braided grey-blue donkey tail cord (z = 0..6, x = 0..2).
    { kind: 'part', part: 'hinge', x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, fingers: 1, dir: 'x-', tone: 'worldDusk' },
    { kind: 'block', x: 0, y: 0, z: 1, w: 2, d: 3, h: 1, lay: 'z', tone: 'worldDusk' },
    { kind: 'part', part: 'plate', x: 0, y: 1, z: 0, w: 8, d: 2, h: 1, dir: 'z+', tone: 'worldBlue' },
    { kind: 'part', part: 'ovaltile', x: 0, y: 2, z: 0, w: 2, d: 1, h: 1, tone: 'worldMist' },
    { kind: 'ramp', x: 0, y: 2, z: 1, profile: 'cheese', wid: 2, dir: 'x-', tone: 'worldBlue' },
    { kind: 'ramp', x: 1, y: 2, z: 1, profile: 'cheese', wid: 2, dir: 'x+', tone: 'worldMist' },
    { kind: 'part', part: 'grille', x: 0, y: 2, z: 3, w: 2, d: 1, h: 1, tone: 'line' },

    // Central ribbon under-strap (y = 0..1, z = 4..7) & cinched 3D knot (x = 0..2, z = 4..6, y = 2..4).
    { kind: 'block', x: -2, y: 0, z: 4, w: 6, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'part', part: 'plate', x: -2, y: 0, z: 6, w: 6, d: 1, h: 1, tone: 'worldPlum' },
    { kind: 'block', x: -3, y: 1, z: 4, w: 3, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'block', x: 2, y: 1, z: 4, w: 3, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'part', part: 'plate', x: -1, y: 2, z: 4, w: 4, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'part', part: 'oval', x: 0, y: 3, z: 4, w: 2, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'oval', x: 0, y: 3, z: 5, w: 2, d: 1, h: 1, tone: 'worldPlum' },
    { kind: 'part', part: 'pyramid', x: 0, y: 4, z: 4, w: 1, d: 1, h: 2, tone: 'signal' },
    { kind: 'part', part: 'pyramid', x: 1, y: 4, z: 4, w: 1, d: 1, h: 2, tone: 'worldRose' },
    { kind: 'part', part: 'roundtile', x: 0, y: 4, z: 5, w: 1, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'roundtile', x: 1, y: 4, z: 5, w: 1, d: 1, h: 1, tone: 'worldPlum' },

    // Left puffy butterfly bow loop (x = -3..0, z = 3..6): `wedge 2x3` flare + arched `worldRose` wing + `worldPlum` crease!
    { kind: 'wedge', x: -3, y: 2, z: 3, len: 2, wid: 2, dir: 'x+', hand: 'L', tone: 'worldRose' },
    { kind: 'block', x: -3, y: 2, z: 5, w: 2, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'curve2', x: -3, y: 3, z: 4, w: 2, d: 1, h: 2, dir: 'x-', tone: 'worldRose' },
    { kind: 'part', part: 'ovaltile', x: -3, y: 3, z: 5, w: 2, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'cheese', x: -1, y: 3, z: 4, w: 1, d: 2, h: 2, dir: 'x+', tone: 'worldPlum' },

    // Right puffy butterfly bow loop (x = 2..5, z = 3..6): mirror of left loop.
    { kind: 'wedge', x: 3, y: 2, z: 3, len: 2, wid: 2, dir: 'x-', hand: 'R', tone: 'worldRose' },
    { kind: 'block', x: 3, y: 2, z: 5, w: 2, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'curve2', x: 3, y: 3, z: 4, w: 2, d: 1, h: 2, dir: 'x+', tone: 'worldRose' },
    { kind: 'part', part: 'ovaltile', x: 3, y: 3, z: 5, w: 2, d: 1, h: 1, tone: 'worldRose' },
    { kind: 'part', part: 'cheese', x: 2, y: 3, z: 4, w: 1, d: 2, h: 2, dir: 'x-', tone: 'worldPlum' },

    // Twin diagonal trailing ribbon streamers (z = 6..9) splaying behind the bow (`wedge 2x3` + `ovaltile` + `halfround`)!
    { kind: 'block', x: -3, y: 1, z: 6, w: 2, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'block', x: 3, y: 1, z: 6, w: 2, d: 2, h: 1, tone: 'worldPlum' },
    { kind: 'wedge', x: -3, y: 2, z: 6, len: 3, wid: 2, dir: 'z+', hand: 'L', tone: 'worldRose' },
    { kind: 'wedge', x: 3, y: 2, z: 6, len: 3, wid: 2, dir: 'z+', hand: 'R', tone: 'worldRose' },
    { kind: 'part', part: 'ovaltile', x: -3, y: 3, z: 6, w: 2, d: 1, h: 1, dir: 'z+', tone: 'worldRose' },
    { kind: 'part', part: 'ovaltile', x: 4, y: 3, z: 6, w: 2, d: 1, h: 1, dir: 'z+', tone: 'worldRose' },
    { kind: 'part', part: 'halfround', x: -3, y: 3, z: 8, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldRose' },
    { kind: 'part', part: 'halfround', x: 4, y: 3, z: 8, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldRose' },

    // Shaggy black yarn donkey-tail brush (x = 0..2, z = 6..10) emerging between the two pink streamers!
    { kind: 'part', part: 'plate', x: 0, y: 1, z: 8, w: 2, d: 2, h: 1, tone: 'ground2' },
    { kind: 'block', x: 0, y: 0, z: 7, w: 2, d: 3, h: 1, lay: 'z', tone: 'line' },
    { kind: 'part', part: 'cheese', x: 0, y: 2, z: 6, w: 1, d: 1, h: 2, dir: 'x-', tone: 'line' },
    { kind: 'part', part: 'cheese', x: 1, y: 2, z: 6, w: 1, d: 1, h: 2, dir: 'x+', tone: 'ground2' },
    { kind: 'part', part: 'pyramid', x: 0, y: 2, z: 7, w: 1, d: 1, h: 2, tone: 'ground2' },
    { kind: 'part', part: 'pyramid', x: 1, y: 2, z: 7, w: 1, d: 1, h: 2, tone: 'line3' },
    { kind: 'part', part: 'cheese', x: 0, y: 2, z: 8, w: 1, d: 1, h: 2, dir: 'z+', tone: 'ground2' },
    { kind: 'part', part: 'cheese', x: 1, y: 2, z: 8, w: 1, d: 1, h: 2, dir: 'z+', tone: 'line' },
    { kind: 'part', part: 'halfround', x: 0, y: 2, z: 9, w: 1, d: 1, h: 1, dir: 'z+', tone: 'ground2' },
    { kind: 'part', part: 'halfround', x: 1, y: 2, z: 9, w: 1, d: 1, h: 1, dir: 'z+', tone: 'line' },
  ],
};
