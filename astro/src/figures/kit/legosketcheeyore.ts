import type { SketchPart } from './legosketch';
import type { Sketch } from './legosketches';

/** Reference sketches and ISO general-arrangement drawing set for seated Winnie-the-Pooh Eeyore,
 *  in the LEGO model's frame and stud units (1 stud = 0.016 m = 16 mm; x from snout near 0 to
 *  curled tail tuft at 25, y up from the stand in studs = plates * 0.4, z across with symmetry
 *  plane at z = 8).
 *
 *  Sources (R-DRW-2, no photograph traced):
 *  - Seated crown height 178 mm (11.1 studs = 27.8 plates) and seated body width 160 mm (10 studs,
 *    235 mm across the flared drooping ears), scaled to the standard 7-inch (178 mm) seated plush
 *    specification; limb, head, ear and tail proportions distributed to classic Pooh character
 *    anatomy (upright pear-shaped torso, oblong head with wider bulbous muzzle, long spoon-shaped
 *    ears from high temples, outstretched hind legs beside planted forelegs, and pinned tail bow). */

const STUD = 0.016;
const SOURCE = 'Proportions from the 178 mm (7 in) seated plush specification. No photograph traced.';
const base = { model: 'eeyore', scale: STUD, drawn: '2026-12-25', revision: 'A', notes: [SOURCE] };

type Station = [number, number, number, number];
type Vec3 = [number, number, number];
type SketchTone = NonNullable<SketchPart['tone']>;
const hull = (z: number, stations: Station[], tone: SketchTone, explode?: Vec3): SketchPart => ({
  kind: 'hull',
  z,
  stations,
  tone,
  ...(explode ? { explode } : {}),
});

// prettier-ignore
const TORSO_HULL = hull(8, [[6.4, 2.4, 7.8, 2.0], [7.8, 1.3, 9.6, 2.6], [9.6, 0.0, 9.2, 3.6], [12.4, 0.0, 7.8, 4.7], [15.4, 0.0, 6.2, 4.9], [17.6, 0.3, 4.8, 4.0], [18.8, 0.9, 3.4, 2.6]], 'worldBlue');

const NECK_MANE: SketchPart = {
  kind: 'plate',
  outline: [[6.8, 9.4], [7.2, 10.7], [9.5, 10.8], [11.6, 10.0], [11.8, 9.0], [8.5, 9.2]], // prettier-ignore
  z: 8,
  t: 0.75,
  tone: 'line',
  explode: [0, 1.2, 0],
};

export const EEYORE_SKETCHES: Record<string, Sketch> = {
  eeyorega: {
    ...base,
    title: 'Eeyore, seated plush general arrangement',
    number: 'JS-LEGO-0020',
    doc: 'ga',
    of: [
      { id: 'eeyorehead', qty: 1 },
      { id: 'eeyoreear', qty: 2, mirror: 8 },
      { id: 'eeyoreforeleg', qty: 2, mirror: 8 },
      { id: 'eeyorehindleg', qty: 2, mirror: 8 },
      { id: 'eeyorebody', qty: 1 },
      { id: 'eeyoretail', qty: 1 },
    ],
    notes: ['Seated crown height 178 mm (11.1 studs) and overall length with ribbon tail 464 mm (29 studs).', SOURCE],
    parts: [],
  },
  eeyorebody: {
    ...base,
    title: 'Seated pear-shaped torso and mane',
    callout: [14.0, 7.6, 8],
    number: 'JS-LEGO-0021',
    doc: 'detail',
    cut: 8,
    parts: [TORSO_HULL, NECK_MANE],
  },
  eeyorehead: {
    ...base,
    title: 'Oblong drooping head and bulbous muzzle',
    callout: [1.5, 9.6, 8],
    number: 'JS-LEGO-0022',
    doc: 'assembly',
    cut: 8,
    parts: [
      // prettier-ignore
      hull(8, [[1.8, 7.4, 11.2, 1.9], [3.2, 7.2, 11.5, 2.7], [5.0, 7.6, 11.3, 2.8], [6.5, 8.0, 10.6, 2.1]], 'worldMist', [-2.2, 0.8, 0]),
      // prettier-ignore
      hull(8, [[-0.8, 6.4, 8.4, 1.7], [0.4, 5.9, 9.0, 2.8], [1.8, 6.1, 9.1, 2.9], [2.8, 6.8, 8.9, 2.1]], 'worldFawn', [-3.4, 0.4, 0]),
      {
        kind: 'plate',
        outline: [[2.2, 10.9], [3.0, 11.5], [5.6, 11.5], [6.2, 10.6]], // prettier-ignore
        z: 8,
        t: 0.75,
        tone: 'line',
        explode: [-2.2, 1.8, 0],
      },
      { ...TORSO_HULL, context: true },
    ],
  },
  eeyoreear: {
    ...base,
    title: 'Spoon-shaped drooping ear',
    callout: [3.6, 7.8, 2.2],
    number: 'JS-LEGO-0023',
    doc: 'detail',
    parts: [
      hull(
        2.6,
        [
          [2.6, 4.0, 10.0, 0.65],
          [3.8, 3.4, 10.4, 1.65],
          [5.1, 3.6, 10.0, 1.55],
          [6.1, 4.6, 9.3, 0.75],
        ],
        'worldPlum',
        [0, 0, -2.6],
      ),
    ],
  },
  eeyoreforeleg: {
    ...base,
    title: 'Planted upright foreleg and hoof',
    callout: [5.4, 5.2, 5.0],
    number: 'JS-LEGO-0024',
    doc: 'detail',
    parts: [
      hull(
        5.0,
        [
          [4.1, 0.0, 1.1, 0.95],
          [5.1, 0.0, 6.8, 1.0],
          [6.6, 0.0, 7.6, 1.25],
          [8.1, 0.0, 7.4, 1.1],
        ],
        'worldBlue',
        [-1.8, 0, -1.0],
      ),
    ],
  },
  eeyorehindleg: {
    ...base,
    title: 'Outstretched hind leg and upturned hoof',
    callout: [9.2, 1.8, 2.0],
    number: 'JS-LEGO-0025',
    doc: 'detail',
    parts: [
      hull(
        2.0,
        [
          [4.0, 0.0, 2.0, 0.98],
          [5.6, 0.0, 2.3, 0.98],
          [8.8, 0.0, 2.5, 1.05],
          [12.8, 0.0, 3.1, 1.35],
        ],
        'worldDusk',
        [-1.6, 0, -2.2],
      ),
    ],
  },
  eeyoretail: {
    ...base,
    title: 'Pinned tail, butterfly ribbon bow, streamers and brush',
    callout: [23.2, 1.9, 8],
    number: 'JS-LEGO-0026',
    doc: 'assembly',
    cut: 8,
    parts: [
      { kind: 'post', x0: 17.3, x1: 18.1, y0: 3.8, y1: 4.5, z0: 7.5, z1: 8.5, tone: 'line', explode: [1.4, 0.9, 0] },
      {
        kind: 'tube',
        points: [[18.0, 3.0, 8], [20.2, 2.4, 8], [22.6, 1.8, 8], [26.8, 0.7, 8]], // prettier-ignore
        r: 0.65,
        tone: 'worldBlue',
        explode: [2.2, 0.3, 0],
      },
      // prettier-ignore
      hull(8, [[21.6, 1.1, 2.7, 3.8], [23.0, 1.0, 2.9, 4.0], [24.2, 0.8, 2.3, 2.8]], 'worldRose', [3.2, 1.1, 0]),
      // prettier-ignore
      hull(8, [[24.2, 0.6, 1.7, 3.8], [26.6, 0.3, 1.3, 3.2]], 'worldPlum', [3.8, 0.7, 0]),
      // prettier-ignore
      hull(8, [[25.0, 0.4, 1.6, 1.0], [28.0, 0.2, 1.2, 1.05]], 'line', [4.8, 0.2, 0]),
    ],
  },
};
