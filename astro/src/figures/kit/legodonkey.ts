import type { NightKey } from '../../styles/tokens/palette.ts';
import { both } from './legomirror.ts';
import { onSide } from './legopose.ts';
import { piece, type Dir, type Shape } from './legoswap.ts';

/** Bramble, a sleepy lop-eared pack donkey as a LEGO model: an original character of this site.
 *  Designed as shapes on the stud grid (x along the donkey from the nose at 2, z across it with the
 *  centre line at 6, y in plates from the ground). Everything off the centre line is mirrored.
 *
 *  Planned from a standard donkey at one stud = 0.085 m, then stretched on purpose: the trunk is 20
 *  studs long (16 in life), the legs a brick shorter, the neck one course, and the ears flop
 *  6 studs out and down. The trunk is 6 studs wide so each leg is a 2 x 2 column that stands.
 *
 *  Its own marks: a pale coat, a dark muzzle, ear tips and socks, the donkey's cross (dorsal stripe
 *  and shoulder bars), a heavy brow over each eye, and two panniers of carrots.
 *
 *  The trunk is the root. Legs hang from it, the head rests on the neck's top studs, and each ear is
 *  a chain of slopes hung from the skull's top. A pannier hangs on two straps: one plate each, half on the basket,
 *  half on the trunk. Eyes and nostrils are round tiles on brackets, so they face the way they look. */

const W = 12;
const COAT: NightKey = 'ink2';
const POINT: NightKey = 'inkFaint';
const DARK: NightKey = 'line3';
const sym = (list: Shape[]): Shape[] => list.flatMap((s) => both(s, W));
const box = (x: number, y: number, z: number, w: number, h: number, d: number, tone: NightKey, top?: 'tiles'): Shape => ({ kind: 'block', x, y, z, w, d, h, tone, ...(top ? { top } : {}) }); // prettier-ignore
const ramp = (profile: 'slope45' | 'inv45' | 'curve2' | 'curve3' | 'cheese', x: number, y: number, z: number, wid: number, dir: Dir, tone: NightKey): Shape => ({ kind: 'ramp', profile, x, y, z, wid, dir, tone }); // prettier-ignore

/** The crest falling behind one neck course, the mane down its middle. */
const crest = (x: number, y: number): Shape[] => [
  ramp('slope45', x, y, 4, 1, 'x+', COAT),
  ramp('slope45', x, y, 5, 2, 'x+', DARK),
  ramp('slope45', x, y, 7, 1, 'x+', COAT),
];
const EYE: Shape = { kind: 'part', part: 'bracket', x: 6, y: 32, z: 4, w: 2, d: 1, h: 1, flange: 1, tone: COAT };
const NOSE: Shape = { kind: 'part', part: 'bracket', x: 2, y: 29, z: 5, w: 2, d: 1, h: 1, dir: 'z-', flange: 1, tone: POINT }; // prettier-ignore
const dot = (x: number, tone: NightKey): Shape => ({ kind: 'part', part: 'roundtile', x, y: 0, z: 0, w: 1, d: 1, h: 1, tone }); // prettier-ignore

const TRUNK: Shape[] = [
  { kind: 'block', x: 7, y: 15, z: 3, w: 20, d: 6, h: 10, tone: COAT, root: true },
  box(9, 12, 3, 16, 3, 6, COAT),
  ramp('inv45', 7, 12, 3, 6, 'x-', COAT),
  ramp('inv45', 25, 12, 3, 6, 'x+', COAT),
  ...sym([
    // Legs: a dark hoof, a sock, the coat, and a haunch a stud longer behind.
    ...[9, 23].flatMap((x) => [box(x, 0, 3, 2, 3, 2, DARK), box(x, 3, 3, 2, 3, 2, POINT), box(x, 6, 3, 2, 3, 2, COAT)]),
    box(9, 9, 3, 2, 3, 2, COAT),
    box(22, 9, 3, 3, 3, 2, COAT),
    // Shoulders, with the dark bar of the cross; the back's rounded edge either side of the load.
    ramp('cheese', 7, 25, 3, 2, 'z-', COAT),
    ramp('cheese', 9, 25, 3, 2, 'z-', DARK),
    ramp('cheese', 11, 25, 3, 2, 'z-', COAT),
    ramp('curve2', 13, 25, 3, 2, 'z-', COAT),
    ramp('curve2', 20, 25, 3, 7, 'z-', COAT),
  ]),
  // The dorsal stripe runs on into the tail's root, which reaches out past the rump.
  box(13, 25, 5, 2, 2, 2, DARK, 'tiles'),
  box(20, 25, 5, 5, 1, 2, DARK),
  box(25, 25, 5, 3, 1, 2, DARK),
  box(20, 26, 5, 8, 1, 2, DARK, 'tiles'),
  box(27, 13, 5, 1, 12, 2, COAT),
  { kind: 'round', x: 27, y: 7, z: 5, size: 2, h: 6, tone: DARK },
];

const HEAD: Shape[] = [
  // Neck: one low course on the shoulders, so the head hangs at the height of the back.
  box(7, 25, 4, 4, 3, 4, COAT),
  ...crest(11, 25),
  // Jaw, then the muzzle and the skull on it; the nape closes the crest behind.
  box(2, 28, 4, 9, 1, 4, POINT),
  ramp('cheese', 11, 28, 4, 1, 'x+', COAT),
  ramp('cheese', 11, 28, 5, 2, 'x+', DARK),
  ramp('cheese', 11, 28, 7, 1, 'x+', COAT),
  ramp('cheese', 10, 29, 4, 1, 'x+', COAT),
  ramp('cheese', 10, 29, 5, 2, 'x+', DARK),
  ramp('cheese', 10, 29, 7, 1, 'x+', COAT),
  NOSE,
  { kind: 'sub', id: 'nostrils', pose: onSide(piece(NOSE)), shapes: [dot(0, 'ground'), dot(1, 'ground')] },
  ...sym([box(2, 29, 4, 1, 1, 1, POINT)]),
  box(3, 29, 4, 2, 1, 4, POINT),
  box(2, 30, 4, 3, 2, 4, POINT),
  ramp('curve3', 2, 32, 5, 2, 'x-', POINT),
  ...sym([ramp('curve2', 2, 32, 4, 1, 'x-', POINT), ramp('cheese', 4, 32, 4, 1, 'z-', POINT)]),
  box(5, 29, 4, 5, 3, 4, COAT),
  ...sym([
    EYE,
    { kind: 'sub', id: 'eye', pose: onSide(piece(EYE)), shapes: [dot(0, 'ground'), dot(1, COAT)] },
    box(5, 32, 4, 1, 1, 1, COAT),
    box(8, 32, 4, 2, 1, 1, COAT),
  ]),
  box(5, 32, 5, 5, 1, 2, COAT),
  box(5, 33, 4, 5, 2, 4, COAT),
  // The brow: one plate across the skull that hangs a stud over each eye.
  box(5, 35, 4, 1, 1, 4, COAT),
  { kind: 'block', x: 6, y: 35, z: 3, w: 2, d: 6, h: 1, lay: 'z', tone: COAT },
  box(8, 35, 4, 2, 1, 4, COAT),
  ...sym([box(6, 36, 3, 2, 1, 1, COAT, 'tiles')]),
  ramp('curve3', 5, 36, 5, 2, 'x-', COAT),
  ...sym([ramp('curve2', 5, 36, 4, 1, 'x-', COAT), ramp('cheese', 7, 36, 4, 1, 'z-', COAT)]),
  box(8, 36, 4, 2, 3, 4, COAT),
  // The mane's end stands up between the ears.
  box(8, 39, 5, 2, 3, 2, DARK),
  ramp('cheese', 8, 42, 5, 2, 'x-', DARK),
  ramp('cheese', 9, 42, 5, 2, 'x+', DARK),
  // Ears: slopes hung one under the other, each a stud further out.
  ...sym([
    ramp('cheese', 8, 42, 4, 2, 'z-', COAT),
    ramp('slope45', 8, 39, 3, 2, 'z-', COAT),
    ramp('slope45', 8, 36, 2, 2, 'z-', COAT),
    ramp('slope45', 8, 33, 1, 2, 'z-', COAT),
    ramp('slope45', 8, 30, 0, 2, 'z-', COAT),
    ramp('slope45', 8, 27, -1, 2, 'z-', DARK),
  ]),
];

const LOAD: Shape[] = [
  ...sym([
    // A pannier in woven bands, on two straps over its ends; carrots in the open middle.
    box(15, 16, 1, 5, 3, 2, 'line4'),
    box(15, 19, 1, 5, 1, 2, 'ink2'),
    box(15, 20, 1, 5, 3, 2, 'line4'),
    box(15, 23, 1, 5, 2, 2, 'ink2'),
    ...[15, 19].flatMap((x): Shape[] => [
      { kind: 'part', part: 'plate', x, y: 25, z: 1, w: 1, d: 4, h: 1, tone: DARK },
      { kind: 'part', part: 'tile', x, y: 26, z: 1, w: 1, d: 2, h: 1, tone: DARK },
    ]),
    ...[16, 17, 18].flatMap((x, k): Shape[] => [
      { kind: 'part', part: 'cone', x, y: 25, z: 1 + (k % 2), w: 1, d: 1, h: 3, tone: 'signal' },
      { kind: 'part', part: 'round', x, y: 25, z: 2 - (k % 2), w: 1, d: 1, h: 1, tone: 'signal' },
    ]),
  ]),
  // The blanket, laid across the back over the straps' inner ends.
  box(16, 25, 3, 3, 1, 6, 'line4'),
  box(15, 25, 5, 1, 1, 2, 'line4'),
  box(19, 25, 5, 1, 1, 2, 'line4'),
  box(15, 26, 3, 5, 1, 6, 'line4', 'tiles'),
];

export const DONKEY: Shape[] = [...TRUNK, ...HEAD, ...LOAD];
/** Its stand: plates bonded under tiles, so the hooves stand on smooth tops. */
export const DONKEY_STAND: Shape[] = [
  { kind: 'block', x: -1, y: -2, z: -1, w: 32, d: 14, h: 2, top: 'tiles', tone: 'line2' },
];
