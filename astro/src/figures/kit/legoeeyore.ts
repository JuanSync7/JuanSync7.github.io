import { EEYORE_HEAD, HEAD_HINGE } from './legoeeyorehead.ts';
import { EEYORE_TAIL, TAIL_HINGE } from './legoeeyoretail.ts';
import { both } from './legomirror.ts';
import type { Pose } from './legopose.ts';
import type { Piece } from './legoset.ts';
import type { Shape } from './legoswap.ts';

/** Eeyore in his classic Winnie-the-Pooh slumped sitting pose (~590 catalogue pieces), sculpted on
 *  the stud grid (x from upturned hind hooves & drooping snout near 0 to the draped ribbon-bow tail
 *  at 28, z across with symmetry plane at 8, y rising 26 plates from the smooth tiled stand),
 *  checked against the `eeyorega` general-arrangement drawing (`JS-LEGO-0020`) and a smooth 3D SDF
 *  pear-torso blockout.
 *
 *  Anatomical structure & colour diffusion (9-char BOM-safe tokens):
 *  - Plump pear-shaped plush seated rump & rounded hips (`y = 0..12`, undercut at the bottom rear
 *    with `inv45 2x2` so the bottom curves softly like a stuffed toy, and tapered along the sides
 *    with `wedge 2x3` & `curve4 2x4` / `curve3 2x3` broad curved slopes), diffusing vertically
 *    `worldDusk` (#455678) -> `worldBlue` (#5b6f96) -> `worldMist` (#7386ab).
 *  - Continuous dark plush dorsal stitch (`grille 1x2`) running down his curved spine to a raised
 *    silver-and-iron button tack (`round 2x2` collar + centred `roundtile 1x1` nail head) directly
 *    above `EEYORE_TAIL` (`kit/legoeeyoretail.ts`).
 *  - Outstretched chubby hind drumsticks (`z = 1..3` & `13..15`) splaying forward to upturned oval
 *    hoof soles (`oval 1x2`, `roundtile 2x2`), framing tall planted upright front legs (`z = 4..6`
 *    & `10..12`) around a rounded lavender-grey stitched plush belly (`worldIris` / `worldHaze`). */

const W = 16;
const sym = (list: Shape[]): Shape[] => list.flatMap((s) => both(s, W));
const HALF_Z: Pose = { r: [1, 0, 0, 0, 1, 0, 0, 0, 1], o: [0, 0, 0.5] };

export const EEYORE: Shape[] = [
  // Rounded plush seated rump base (x = 9..17, z = 3..13, y = 0..3) with soft `inv45 2x2` rear undercut!
  { kind: 'block', x: 9, y: 0, z: 3, w: 8, d: 10, h: 1, tone: 'worldDusk', root: true },
  { kind: 'block', x: 9, y: 1, z: 3, w: 8, d: 10, h: 1, lay: 'z', tone: 'worldDusk' },
  { kind: 'block', x: 9, y: 2, z: 3, w: 8, d: 10, h: 1, tone: 'worldDusk' },
  { kind: 'part', part: 'inv45', x: 17, y: 0, z: 5, w: 2, d: 2, h: 3, dir: 'x+', tone: 'worldDusk' },
  { kind: 'part', part: 'inv45', x: 17, y: 0, z: 7, w: 2, d: 2, h: 3, dir: 'x+', tone: 'worldDusk' },
  { kind: 'part', part: 'inv45', x: 17, y: 0, z: 9, w: 2, d: 2, h: 3, dir: 'x+', tone: 'worldDusk' },

  ...sym([
    // Chubby splayed hind drumstick (x = 4..14, z = 1..3) with sculpted upturned dark hoof sole!
    { kind: 'block', x: 5, y: 0, z: 1, w: 8, d: 2, h: 1, tone: 'worldDusk' },
    { kind: 'block', x: 5, y: 1, z: 1, w: 8, d: 2, h: 1, lay: 'z', tone: 'worldDusk' },
    { kind: 'block', x: 4, y: 2, z: 1, w: 10, d: 2, h: 1, tone: 'worldDusk' },
    { kind: 'block', x: 4, y: 0, z: 1, w: 1, d: 2, h: 2, tone: 'line4' },
    { kind: 'block', x: 4, y: 3, z: 1, w: 2, d: 2, h: 1, lay: 'z', tone: 'line4' },
    { kind: 'part', part: 'oval', x: 4, y: 4, z: 1, w: 2, d: 1, h: 1, dir: 'z+', tone: 'line4' },
    { kind: 'part', part: 'ovaltile', x: 4, y: 5, z: 1, w: 2, d: 1, h: 1, dir: 'z+', tone: 'worldStone' },
    { kind: 'ramp', x: 5, y: 4, z: 1, profile: 'cheese', wid: 2, dir: 'x-', tone: 'worldBlue' },
    { kind: 'block', x: 6, y: 3, z: 1, w: 3, d: 2, h: 2, tone: 'worldBlue' },
    { kind: 'part', part: 'roundtile', x: 7, y: 5, z: 1, w: 2, d: 2, h: 1, tone: 'worldMist' },
    // Pear-hip flare bridging drumstick (`z = 1..4`) smoothly into the wide lower haunches (`y = 3..8`).
    { kind: 'block', x: 9, y: 3, z: 1, w: 5, d: 3, h: 1, lay: 'z', tone: 'worldDusk' },
    { kind: 'wedge', x: 14, y: 3, z: 1, len: 3, wid: 2, dir: 'x+', hand: 'L', tone: 'worldDusk' },
    { kind: 'block', x: 9, y: 4, z: 1, w: 6, d: 2, h: 1, tone: 'worldBlue' },
    { kind: 'block', x: 9, y: 5, z: 1, w: 5, d: 2, h: 1, lay: 'z', tone: 'worldBlue' },
    { kind: 'part', part: 'curve2', x: 14, y: 5, z: 2, w: 2, d: 1, h: 2, dir: 'x+', tone: 'worldDusk' },
    { kind: 'ramp', x: 9, y: 6, z: 1, profile: 'curve2', wid: 4, dir: 'z-', tone: 'worldMist' },
    { kind: 'ramp', x: 13, y: 6, z: 2, profile: 'cheese', wid: 1, dir: 'z-', tone: 'worldBlue' },

    // Tall planted upright front leg (z = 4..6, x = 4..8, y = 0..20) with rounded oval paw & knee!
    { kind: 'block', x: 4, y: 0, z: 4, w: 4, d: 2, h: 1, tone: 'line4' },
    { kind: 'part', part: 'halfround', x: 4, y: 1, z: 4, w: 1, d: 1, h: 1, dir: 'x-', tone: 'worldStone' },
    { kind: 'part', part: 'halfround', x: 4, y: 1, z: 5, w: 1, d: 1, h: 1, dir: 'x-', tone: 'worldStone' },
    { kind: 'block', x: 5, y: 1, z: 4, w: 3, d: 2, h: 1, tone: 'worldStone' },
    { kind: 'block', x: 5, y: 2, z: 4, w: 3, d: 2, h: 4, tone: 'worldDusk' },
    { kind: 'block', x: 5, y: 6, z: 4, w: 3, d: 2, h: 1, tone: 'worldDusk' },
    { kind: 'block', x: 5, y: 7, z: 4, w: 3, d: 2, h: 6, tone: 'worldBlue' },
    { kind: 'ramp', x: 5, y: 13, z: 3, profile: 'inv45', wid: 3, dir: 'z-', tone: 'worldBlue' },
    { kind: 'block', x: 5, y: 13, z: 5, w: 3, d: 1, h: 3, tone: 'worldBlue' },
    { kind: 'block', x: 6, y: 16, z: 4, w: 3, d: 2, h: 2, tone: 'worldMist' },
    { kind: 'ramp', x: 6, y: 18, z: 4, profile: 'curve2', wid: 2, dir: 'x-', tone: 'worldMist' },
  ]),

  // Lower pelvis & plump rounded lavender-grey plush belly (`worldHaze` -> `worldIris`, y = 3..18)
  // rising upright with a continuous central vertical stitch seam (`grille`)!
  { kind: 'part', part: 'inv33', x: 7, y: 3, z: 6, w: 3, d: 2, h: 3, dir: 'x-', tone: 'worldHaze' },
  { kind: 'part', part: 'inv33', x: 7, y: 3, z: 8, w: 3, d: 2, h: 3, dir: 'x-', tone: 'worldHaze' },
  { kind: 'block', x: 10, y: 3, z: 4, w: 7, d: 8, h: 1, tone: 'worldDusk' },
  { kind: 'block', x: 10, y: 4, z: 4, w: 7, d: 8, h: 1, lay: 'z', tone: 'worldDusk' },
  { kind: 'block', x: 17, y: 3, z: 5, w: 2, d: 6, h: 1, tone: 'worldDusk' },
  { kind: 'block', x: 17, y: 4, z: 4, w: 2, d: 8, h: 1, lay: 'z', tone: 'worldDusk' },
  { kind: 'block', x: 10, y: 5, z: 3, w: 9, d: 10, h: 1, lay: 'z', tone: 'worldDusk' },
  ...sym([
    { kind: 'block', x: 9, y: 3, z: 4, w: 1, d: 2, h: 3, tone: 'worldDusk' },
    { kind: 'part', part: 'plate', x: 9, y: 4, z: 3, w: 6, d: 1, h: 1, tone: 'worldDusk' },
    { kind: 'part', part: 'plate', x: 15, y: 4, z: 3, w: 3, d: 1, h: 1, tone: 'worldDusk' },
    { kind: 'block', x: 9, y: 5, z: 3, w: 1, d: 1, h: 1, tone: 'worldDusk' },
    { kind: 'wedge', x: 17, y: 3, z: 3, len: 2, wid: 2, dir: 'x+', hand: 'L', tone: 'worldDusk' },
  ]),

  // Wide pear-shaped lower torso & plump stitched belly (y = 6..12), tapering smoothly inward!
  { kind: 'block', x: 8, y: 6, z: 6, w: 2, d: 4, h: 6, tone: 'worldIris' },
  { kind: 'ramp', x: 6, y: 6, z: 6, profile: 'inv45', wid: 4, dir: 'x-', tone: 'worldIris' },
  { kind: 'block', x: 6, y: 9, z: 6, w: 2, d: 1, h: 3, tone: 'worldIris' },
  { kind: 'block', x: 6, y: 9, z: 9, w: 2, d: 1, h: 3, tone: 'worldIris' },
  { kind: 'block', x: 7, y: 9, z: 7, w: 1, d: 2, h: 3, tone: 'worldIris' },
  { kind: 'block', x: 6, y: 9, z: 7, w: 1, d: 2, h: 3, tone: 'worldHaze' },
  ...sym([
    { kind: 'block', x: 8, y: 6, z: 4, w: 2, d: 2, h: 2, tone: 'worldHaze' },
    { kind: 'block', x: 8, y: 8, z: 4, w: 2, d: 2, h: 2, lay: 'z', tone: 'worldHaze' },
    { kind: 'block', x: 8, y: 10, z: 4, w: 2, d: 2, h: 2, tone: 'worldHaze' },
    { kind: 'block', x: 10, y: 6, z: 3, w: 6, d: 3, h: 1, tone: 'worldBlue' },
    { kind: 'block', x: 10, y: 7, z: 3, w: 6, d: 3, h: 1, lay: 'z', tone: 'worldBlue' },
    { kind: 'block', x: 10, y: 8, z: 3, w: 6, d: 3, h: 1, tone: 'worldBlue' },
    { kind: 'wedge', x: 16, y: 6, z: 3, len: 3, wid: 2, dir: 'x+', hand: 'L', tone: 'worldDusk' },
    { kind: 'part', part: 'slope45', x: 16, y: 7, z: 4, w: 2, d: 2, h: 3, dir: 'x+', tone: 'worldBlue' },
    { kind: 'ramp', x: 10, y: 9, z: 3, profile: 'curve2', wid: 6, dir: 'z-', tone: 'worldBlue' },
    { kind: 'block', x: 10, y: 9, z: 5, w: 6, d: 1, h: 3, tone: 'worldBlue' },
    { kind: 'block', x: 17, y: 6, z: 5, w: 1, d: 1, h: 1, tone: 'worldDusk' },
  ]),
  { kind: 'block', x: 10, y: 6, z: 6, w: 8, d: 4, h: 1, tone: 'worldDusk' },
  { kind: 'block', x: 10, y: 7, z: 6, w: 7, d: 4, h: 5, tone: 'worldBlue' },
  TAIL_HINGE,
  EEYORE_TAIL,
  // Prominent rump nail-pin button washer (`jumper` iron collar + half-stud centred silver tack!).
  { kind: 'block', x: 17, y: 8, z: 7, w: 1, d: 2, h: 2, tone: 'worldBlue' },
  { kind: 'part', part: 'jumper', x: 17, y: 10, z: 7, w: 1, d: 2, h: 1, tone: 'line4' },
  {
    kind: 'sub',
    id: 'tail-pin',
    pose: HALF_Z,
    shapes: [{ kind: 'part', part: 'roundtile', x: 17, y: 11, z: 7, w: 1, d: 1, h: 1, tone: 'inkStrong' }],
  },

  // Tapered pear mid-torso (`y = 12..19`): narrows smoothly in both x and z using `curve4` & `curve3 2x3`!
  { kind: 'block', x: 7, y: 12, z: 6, w: 2, d: 4, h: 6, tone: 'worldIris' },
  { kind: 'block', x: 6, y: 12, z: 7, w: 1, d: 2, h: 5, top: 'grille', tone: 'worldHaze' },
  ...sym([
    { kind: 'part', part: 'cheese', x: 6, y: 12, z: 6, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldIris' },
    { kind: 'block', x: 8, y: 12, z: 4, w: 1, d: 2, h: 4, tone: 'worldHaze' },
    { kind: 'block', x: 9, y: 12, z: 4, w: 4, d: 2, h: 3, tone: 'worldBlue' },
    { kind: 'part', part: 'slope33', x: 13, y: 12, z: 4, w: 3, d: 2, h: 3, dir: 'x+', tone: 'worldBlue' },
    { kind: 'ramp', x: 9, y: 15, z: 4, profile: 'curve2', wid: 4, dir: 'z-', tone: 'worldMist' },
  ]),
  { kind: 'block', x: 9, y: 12, z: 6, w: 5, d: 4, h: 1, tone: 'worldBlue' },
  { kind: 'block', x: 9, y: 13, z: 6, w: 5, d: 4, h: 1, lay: 'z', tone: 'worldBlue' },
  { kind: 'block', x: 9, y: 14, z: 6, w: 5, d: 4, h: 1, tone: 'worldBlue' },
  ...sym([{ kind: 'part', part: 'curve4', x: 14, y: 12, z: 6, w: 4, d: 1, h: 3, dir: 'x+', tone: 'worldBlue' }]),
  { kind: 'part', part: 'curve3', x: 14, y: 12, z: 7, w: 3, d: 2, h: 3, dir: 'x+', tone: 'worldBlue' },
  { kind: 'block', x: 9, y: 15, z: 6, w: 4, d: 4, h: 1, tone: 'worldBlue' },
  { kind: 'block', x: 9, y: 16, z: 6, w: 4, d: 4, h: 1, lay: 'z', tone: 'worldBlue' },
  { kind: 'block', x: 9, y: 17, z: 6, w: 4, d: 4, h: 1, tone: 'worldMist' },
  ...sym([{ kind: 'part', part: 'curve3', x: 13, y: 15, z: 5, w: 3, d: 2, h: 3, dir: 'x+', tone: 'worldMist' }]),
  // Continuous dark plush dorsal stitch seam running down the middle of his curved lower back!
  { kind: 'part', part: 'grille', x: 13, y: 15, z: 7, w: 2, d: 1, h: 1, dir: 'z+', tone: 'line2' },
  { kind: 'block', x: 8, y: 18, z: 5, w: 5, d: 6, h: 1, lay: 'z', tone: 'worldMist' },
  { kind: 'part', part: 'grille', x: 12, y: 19, z: 7, w: 2, d: 1, h: 1, dir: 'z+', tone: 'line2' },
  ...sym([{ kind: 'ramp', x: 12, y: 19, z: 5, profile: 'curve2', wid: 2, dir: 'x+', tone: 'worldMist' }]),

  // Narrow slumped upper shoulders & neck crest (y = 18..26): `HEAD_HINGE` at y = 20, `worldMist`
  // highlight diffusion, and shaggy multi-tone black yarn mane (`pyramid 1x1` & `cheese` tufts)!
  { kind: 'block', x: 7, y: 18, z: 6, w: 1, d: 4, h: 1, tone: 'worldIris' },
  { kind: 'block', x: 7, y: 19, z: 6, w: 1, d: 4, h: 1, tone: 'worldHaze' },
  HEAD_HINGE,
  EEYORE_HEAD,
  ...sym([{ kind: 'ramp', x: 8, y: 19, z: 5, profile: 'curve2', wid: 3, dir: 'z-', tone: 'worldMist' }]),
  ...sym([{ kind: 'ramp', x: 11, y: 19, z: 5, profile: 'cheese', wid: 1, dir: 'z-', tone: 'worldMist' }]),
  { kind: 'block', x: 8, y: 19, z: 7, w: 4, d: 2, h: 1, tone: 'worldMist' },
  { kind: 'block', x: 8, y: 20, z: 7, w: 4, d: 2, h: 1, lay: 'z', tone: 'worldMist' },
  { kind: 'block', x: 7, y: 21, z: 6, w: 1, d: 4, h: 2, tone: 'worldMist' },
  { kind: 'block', x: 8, y: 21, z: 7, w: 4, d: 2, h: 1, tone: 'worldMist' },
  { kind: 'block', x: 8, y: 22, z: 7, w: 4, d: 2, h: 1, lay: 'z', tone: 'worldMist' },
  ...sym([{ kind: 'part', part: 'ovaltile', x: 7, y: 23, z: 6, w: 2, d: 1, h: 1, tone: 'worldMist' }]),
  { kind: 'part', part: 'grille', x: 11, y: 23, z: 7, w: 2, d: 1, h: 1, dir: 'z+', tone: 'line2' },
  { kind: 'block', x: 7, y: 23, z: 7, w: 4, d: 2, h: 1, tone: 'line' },
  { kind: 'block', x: 8, y: 24, z: 7, w: 3, d: 2, h: 1, tone: 'ground2' },
  { kind: 'part', part: 'cheese', x: 7, y: 24, z: 7, w: 1, d: 2, h: 2, dir: 'x-', tone: 'ground2' },
  { kind: 'part', part: 'pyramid', x: 8, y: 25, z: 7, w: 1, d: 1, h: 2, tone: 'ground2' },
  { kind: 'part', part: 'pyramid', x: 8, y: 25, z: 8, w: 1, d: 1, h: 2, tone: 'line3' },
  { kind: 'part', part: 'pyramid', x: 9, y: 25, z: 7, w: 1, d: 1, h: 2, tone: 'line' },
  { kind: 'part', part: 'pyramid', x: 9, y: 25, z: 8, w: 1, d: 1, h: 2, tone: 'ground2' },
  { kind: 'part', part: 'cheese', x: 10, y: 25, z: 7, w: 1, d: 2, h: 2, dir: 'x+', tone: 'line' },
];

export const eeyoreQueue = (_p: Piece): string => 'eeyore';
