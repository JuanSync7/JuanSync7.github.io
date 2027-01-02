import { onHinge } from './legopose.ts';
import { piece, type Shape } from './legoswap.ts';

/** Eeyore's tall oblong Winnie-the-Pooh head and steeply drooping 8-stud spoon-shaped ears, hung
 *  from the upright sitting shoulders' 4-stud click hinge (`HEAD_HINGE` at y = 20, tilted down
 *  17 degrees) so every course builds bottom-up on its own grid.
 *
 *  Anatomy & colour diffusion (9-char BOM-safe tokens):
 *  - Low, smooth, bulbous 6-stud rosy-fawn muzzle (`local y = 0..7, z = 4..9`), diffusing from
 *    `worldBark` under-chin (`inv33` 33-degree curve and dark sad mouth crease) up to a smooth
 *    `worldFawn` `curve2 2x2` snout pillow with a central dark stitch and low front-corner nostrils.
 *  - Tall oblong cranium (`local y = 5..12, z = -1..4`) rising 6 plates ABOVE the muzzle so the
 *    forward-facing white-and-black half-lidded eyes (`local y = 6..7, z = 4` at `x = 0` & `3`)
 *    sit prominently on the front face under heavy drooping `worldBlue` eyelids (`y = 8`) and sad
 *    arched `line` eyebrows (`y = 9`).
 *  - Twin 8-stud click-hinged ears (`-1.10 rad`, hung high on the temples `local y = 8`), diffusing
 *    `worldDusk` -> `worldBlue` -> `worldMist` around soft `worldPlum` dusty-pink inner hollows. */

export const HEAD_HINGE: Shape = {
  kind: 'part',
  part: 'hinge',
  x: 7,
  y: 20,
  z: 6,
  w: 4,
  d: 1,
  h: 1,
  dir: 'z+',
  tone: 'worldBlue',
};

const LEFT_EAR_HINGE: Shape = {
  kind: 'part',
  part: 'hinge',
  x: -1,
  y: 8,
  z: 1,
  w: 2,
  d: 1,
  h: 1,
  dir: 'z+',
  tone: 'worldBlue',
};

const RIGHT_EAR_HINGE: Shape = {
  kind: 'part',
  part: 'hinge',
  x: 4,
  y: 8,
  z: 1,
  w: 2,
  d: 1,
  h: 1,
  dir: 'z-',
  tone: 'worldBlue',
};

function ear(id: string, mount: Shape): Shape {
  return {
    kind: 'sub',
    id,
    pose: onHinge(piece(mount), -1.1),
    shapes: [
      { kind: 'part', part: 'hinge', x: 0, y: 0, z: 0, w: 2, d: 1, h: 1, fingers: 1, dir: 'x-', tone: 'worldDusk' },
      // Shaded deep-dusk under-ear spine bonded out to 8 studs (z = 0..8).
      { kind: 'block', x: 0, y: 1, z: 0, w: 2, d: 2, h: 1, tone: 'worldBlue' },
      { kind: 'block', x: 0, y: 0, z: 1, w: 2, d: 3, h: 1, lay: 'z', tone: 'worldDusk' },
      { kind: 'block', x: -1, y: 0, z: 4, w: 4, d: 4, h: 1, tone: 'worldDusk' },
      // Flared 4-stud spoon paddle (z = 2..8) diffusing from dusk tip through blue to mist root.
      { kind: 'wedge', x: -1, y: 1, z: 2, len: 2, wid: 2, dir: 'z-', hand: 'L', tone: 'worldBlue' },
      { kind: 'wedge', x: 1, y: 1, z: 2, len: 2, wid: 2, dir: 'z-', hand: 'R', tone: 'worldBlue' },
      { kind: 'block', x: -1, y: 1, z: 4, w: 1, d: 3, h: 1, lay: 'z', tone: 'worldBlue' },
      { kind: 'block', x: 2, y: 1, z: 4, w: 1, d: 3, h: 1, lay: 'z', tone: 'worldBlue' },
      { kind: 'block', x: 0, y: 1, z: 4, w: 2, d: 4, h: 1, lay: 'z', tone: 'worldBlue' },
      { kind: 'part', part: 'quarter', x: -1, y: 1, z: 7, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldDusk' },
      { kind: 'part', part: 'quarter', x: 2, y: 1, z: 7, w: 1, d: 1, h: 1, dir: 'x+', tone: 'worldDusk' },
      // Rolled outer rims (`worldMist` upper highlight -> `worldBlue` -> `worldDusk`) around `worldPlum` hollow.
      { kind: 'part', part: 'curve2', x: 0, y: 2, z: 0, w: 2, d: 2, h: 2, dir: 'z-', tone: 'worldMist' },
      { kind: 'part', part: 'cheese', x: -1, y: 2, z: 3, w: 1, d: 2, h: 2, dir: 'x-', tone: 'worldMist' },
      { kind: 'part', part: 'cheese', x: 2, y: 2, z: 3, w: 1, d: 2, h: 2, dir: 'x+', tone: 'worldMist' },
      { kind: 'part', part: 'cheese', x: -1, y: 2, z: 5, w: 1, d: 2, h: 2, dir: 'x-', tone: 'worldBlue' },
      { kind: 'part', part: 'cheese', x: 2, y: 2, z: 5, w: 1, d: 2, h: 2, dir: 'x+', tone: 'worldBlue' },
      { kind: 'block', x: 0, y: 2, z: 2, w: 2, d: 4, h: 1, lay: 'z', top: 'tiles', tone: 'worldPlum' },
      { kind: 'part', part: 'halfround', x: 0, y: 2, z: 6, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldPlum' },
      { kind: 'part', part: 'halfround', x: 1, y: 2, z: 6, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldPlum' },
      { kind: 'part', part: 'quarter', x: 0, y: 2, z: 7, w: 1, d: 1, h: 1, dir: 'z+', tone: 'worldBlue' },
      { kind: 'part', part: 'quarter', x: 1, y: 2, z: 7, w: 1, d: 1, h: 1, dir: 'x+', tone: 'worldBlue' },
    ],
  };
}

export const EEYORE_HEAD: Shape = {
  kind: 'sub',
  id: 'head',
  pose: onHinge(piece(HEAD_HINGE), -0.3),
  shapes: [
    // Shaded deep-dusk throat base (y = 0..2, z = 0..5) and gentle 33-degree rosy-bark chin curve.
    { kind: 'part', part: 'hinge', x: 0, y: 0, z: 0, w: 4, d: 1, h: 1, fingers: 1, dir: 'x-', tone: 'worldDusk' },
    { kind: 'block', x: 0, y: 0, z: 1, w: 4, d: 4, h: 1, tone: 'worldDusk' },
    { kind: 'block', x: 0, y: 1, z: 0, w: 4, d: 5, h: 1, tone: 'worldDusk' },
    { kind: 'part', part: 'inv33', x: 0, y: 0, z: 5, w: 3, d: 2, h: 3, dir: 'z+', tone: 'worldBark' },
    { kind: 'part', part: 'inv33', x: 2, y: 0, z: 5, w: 3, d: 2, h: 3, dir: 'z+', tone: 'worldBark' },
    { kind: 'block', x: 0, y: 3, z: 4, w: 4, d: 4, h: 1, tone: 'worldBark' },
    // Low, bulbous, pillowy 6-stud rosy-fawn muzzle (y = 4..8, z = 5..8): smooth rounded top with
    // low recessed side-front nostrils (y = 4, z = 7) so nothing sticks up on top of the snout!
    { kind: 'ramp', x: -1, y: 4, z: 5, profile: 'inv45', wid: 2, dir: 'x-', tone: 'worldBark' },
    { kind: 'ramp', x: 3, y: 4, z: 5, profile: 'inv45', wid: 2, dir: 'x+', tone: 'worldBark' },
    { kind: 'block', x: 0, y: 4, z: 4, w: 4, d: 1, h: 1, tone: 'worldBlue' },
    { kind: 'block', x: 1, y: 4, z: 5, w: 2, d: 2, h: 3, tone: 'worldFawn' },
    { kind: 'block', x: 1, y: 4, z: 7, w: 2, d: 1, h: 1, tone: 'worldBark' },
    { kind: 'part', part: 'plate', x: 0, y: 4, z: 7, w: 1, d: 1, h: 1, tone: 'line' },
    { kind: 'part', part: 'plate', x: 3, y: 4, z: 7, w: 1, d: 1, h: 1, tone: 'line' },
    { kind: 'part', part: 'curve2', x: 0, y: 5, z: 7, w: 2, d: 2, h: 2, dir: 'z+', tone: 'worldFawn' },
    { kind: 'part', part: 'curve2', x: 2, y: 5, z: 7, w: 2, d: 2, h: 2, dir: 'z+', tone: 'worldFawn' },
    { kind: 'block', x: 1, y: 7, z: 5, w: 2, d: 2, h: 1, top: 'grille', tone: 'line2' },
    { kind: 'part', part: 'curve2', x: -1, y: 7, z: 5, w: 2, d: 2, h: 2, dir: 'x-', tone: 'worldFawn' },
    { kind: 'part', part: 'curve2', x: 3, y: 7, z: 5, w: 2, d: 2, h: 2, dir: 'x+', tone: 'worldFawn' },

    // Tall oblong skull, rounded occiput (`z = -1`), & cheeks (y = 2..11), rising 6 plates above snout!
    { kind: 'ramp', x: -1, y: 2, z: 1, profile: 'inv45', wid: 3, dir: 'x-', tone: 'worldDusk' },
    { kind: 'ramp', x: 3, y: 2, z: 1, profile: 'inv45', wid: 3, dir: 'x+', tone: 'worldDusk' },
    { kind: 'block', x: 1, y: 2, z: 0, w: 2, d: 4, h: 3, tone: 'worldBlue' },
    { kind: 'block', x: 0, y: 2, z: 0, w: 1, d: 1, h: 3, tone: 'worldDusk' },
    { kind: 'block', x: 3, y: 2, z: 0, w: 1, d: 1, h: 3, tone: 'worldDusk' },
    { kind: 'ramp', x: 0, y: 5, z: -1, profile: 'inv45', wid: 4, dir: 'z-', tone: 'worldDusk' },
    { kind: 'part', part: 'cheese', x: 0, y: 8, z: -1, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldMist' },
    { kind: 'part', part: 'cheese', x: 3, y: 8, z: -1, w: 1, d: 1, h: 2, dir: 'x+', tone: 'worldMist' },
    { kind: 'block', x: 1, y: 8, z: -1, w: 2, d: 1, h: 2, tone: 'line' },
    { kind: 'part', part: 'cheese', x: 1, y: 10, z: -1, w: 1, d: 1, h: 2, dir: 'z-', tone: 'ground2' },
    { kind: 'part', part: 'cheese', x: 2, y: 10, z: -1, w: 1, d: 1, h: 2, dir: 'z-', tone: 'line' },
    { kind: 'block', x: 0, y: 2, z: 4, w: 4, d: 1, h: 1, tone: 'worldBlue' },
    { kind: 'block', x: -1, y: 5, z: 1, w: 6, d: 3, h: 2, tone: 'worldBlue' },
    { kind: 'block', x: 0, y: 5, z: 4, w: 4, d: 1, h: 1, tone: 'worldBlue' },

    // Prominent forward-facing soulful eyes at y = 6..8, z = 4 (high above the snout!):
    // white `inkStrong` sclera, `ground2` pupils, heavy `worldBlue` drooping eyelids, & black stitch.
    { kind: 'block', x: 1, y: 6, z: 4, w: 2, d: 1, h: 2, tone: 'worldBlue' },
    { kind: 'part', part: 'plate', x: 0, y: 6, z: 4, w: 1, d: 1, h: 1, tone: 'inkStrong' },
    { kind: 'part', part: 'plate', x: 3, y: 6, z: 4, w: 1, d: 1, h: 1, tone: 'inkStrong' },
    { kind: 'part', part: 'plate', x: 0, y: 7, z: 4, w: 1, d: 1, h: 1, tone: 'ground2' },
    { kind: 'part', part: 'plate', x: 3, y: 7, z: 4, w: 1, d: 1, h: 1, tone: 'ground2' },
    { kind: 'block', x: -1, y: 7, z: 1, w: 6, d: 2, h: 1, tone: 'worldBlue' },
    { kind: 'block', x: 0, y: 7, z: 3, w: 4, d: 1, h: 1, tone: 'worldBlue' },
    { kind: 'part', part: 'cheese', x: -1, y: 7, z: 3, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldBlue' },
    { kind: 'part', part: 'cheese', x: 4, y: 7, z: 3, w: 1, d: 1, h: 2, dir: 'x+', tone: 'worldBlue' },

    // High temple ear click hinges (y = 8, z = 1..3), locked from above by y = 9 temple caps.
    LEFT_EAR_HINGE,
    RIGHT_EAR_HINGE,
    ear('ear-left', LEFT_EAR_HINGE),
    ear('ear-right', RIGHT_EAR_HINGE),
    { kind: 'block', x: -1, y: 9, z: 1, w: 2, d: 2, h: 1, top: 'tiles', tone: 'worldMist' },
    { kind: 'block', x: 3, y: 9, z: 1, w: 2, d: 2, h: 1, top: 'tiles', tone: 'worldMist' },

    // Heavy drooping eyelids (`y = 8, z = 4`), sad arched `line` eyebrows, domed `worldMist` cranium,
    // forehead black stitch seam (`grille`), and shaggy multi-tone black yarn forelock (`y = 10..12`).
    { kind: 'block', x: 0, y: 8, z: 0, w: 4, d: 4, h: 1, tone: 'worldMist' },
    { kind: 'part', part: 'cheese', x: 0, y: 8, z: 4, w: 1, d: 1, h: 2, dir: 'z+', tone: 'worldBlue' },
    { kind: 'part', part: 'cheese', x: 3, y: 8, z: 4, w: 1, d: 1, h: 2, dir: 'z+', tone: 'worldBlue' },
    { kind: 'block', x: 1, y: 8, z: 4, w: 2, d: 1, h: 1, top: 'grille', tone: 'line' },
    { kind: 'block', x: 1, y: 9, z: 1, w: 2, d: 3, h: 1, tone: 'worldMist' },
    { kind: 'block', x: 0, y: 9, z: 0, w: 4, d: 1, h: 1, tone: 'worldMist' },
    { kind: 'part', part: 'plate', x: 0, y: 9, z: 3, w: 1, d: 1, h: 1, tone: 'line' },
    { kind: 'part', part: 'plate', x: 3, y: 9, z: 3, w: 1, d: 1, h: 1, tone: 'line' },
    { kind: 'part', part: 'cheese', x: 0, y: 10, z: 3, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldMist' },
    { kind: 'part', part: 'cheese', x: 3, y: 10, z: 3, w: 1, d: 1, h: 2, dir: 'x+', tone: 'worldMist' },
    { kind: 'part', part: 'cheese', x: 0, y: 10, z: 0, w: 1, d: 1, h: 2, dir: 'x-', tone: 'worldMist' },
    { kind: 'part', part: 'cheese', x: 3, y: 10, z: 0, w: 1, d: 1, h: 2, dir: 'x+', tone: 'worldMist' },
    { kind: 'block', x: 1, y: 10, z: 0, w: 2, d: 3, h: 1, tone: 'line' },
    { kind: 'ramp', x: 1, y: 10, z: 3, profile: 'cheese', wid: 2, dir: 'z+', tone: 'ground2' },
    { kind: 'part', part: 'cheese', x: 1, y: 11, z: 0, w: 1, d: 1, h: 2, dir: 'x-', tone: 'ground2' },
    { kind: 'part', part: 'cheese', x: 2, y: 11, z: 0, w: 1, d: 1, h: 2, dir: 'x+', tone: 'line3' },
    { kind: 'part', part: 'cheese', x: 1, y: 11, z: 1, w: 1, d: 1, h: 2, dir: 'z+', tone: 'line' },
    { kind: 'part', part: 'cheese', x: 2, y: 11, z: 1, w: 1, d: 1, h: 2, dir: 'x+', tone: 'ground2' },
    { kind: 'part', part: 'cheese', x: 1, y: 11, z: 2, w: 1, d: 2, h: 2, dir: 'z+', tone: 'ground2' },
  ],
};
