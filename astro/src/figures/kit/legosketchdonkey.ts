import type { SketchPart } from './legosketch';
import type { Sketch } from './legosketches';

/** Bramble's shape as solids, to plan the LEGO (kit/legodonkey.ts) against: x from the nose, y up
 *  in studs, z across with the centre line at 6, one stud = 0.085 m. A standard donkey's general
 *  proportions, from general knowledge and not a published drawing, with the trunk stretched, the
 *  legs shortened and the ears hung down on purpose. No photograph was found or traced. */
const leg = (x: number, z: number): SketchPart => ({ kind: 'post', x0: x, x1: x + 1.5, y0: 0, y1: 5.6, z0: z, z1: z + 1.5, tone: 'inkSoft' }); // prettier-ignore
const ear = (s: number): SketchPart => ({ kind: 'tube', points: [[9, 16.2, 6 + 1.4 * s], [9.2, 14.8, 6 + 3.4 * s], [9.2, 11.4, 6 + 6.4 * s]], r: 0.6, tone: 'inkSoft' }); // prettier-ignore

export const DONKEY_SKETCHES: Record<string, Sketch> = {
  donkeyref: {
    model: 'donkey',
    title: 'Lop-eared donkey',
    scale: 0.085,
    drawn: '2026-12-22',
    number: 'JS-LEGO-0020',
    revision: 'A',
    doc: 'detail',
    notes: ['A standard donkey, trunk and ears lengthened. No photograph traced.'],
    parts: [
      { kind: 'hull', z: 6, stations: [[7, 6.4, 9.8, 1.6], [9, 5.2, 11.2, 2.5], [17, 4.8, 10.5, 3], [24, 5.4, 11, 2.7], [27, 7.4, 10, 1.5]], tone: 'inkSoft' }, // prettier-ignore
      {
        kind: 'tube',
        points: [
          [11, 9, 6],
          [10, 10.6, 6],
          [9, 12.6, 6],
        ],
        r: 1.7,
        tone: 'inkSoft',
      },
      { kind: 'hull', z: 6, stations: [[2, 11.3, 13.1, 1.3], [5, 11.2, 14.1, 1.5], [8, 11.2, 15.5, 1.9], [10.4, 12, 15, 1.5]], tone: 'inkSoft' }, // prettier-ignore
      ear(1),
      ear(-1),
      ...[9.2, 23.3].flatMap((x) => [leg(x, 3.2), leg(x, 7.3)]),
      {
        kind: 'tube',
        points: [
          [27, 9.8, 6],
          [27.9, 8.2, 6],
          [28, 3, 6],
        ],
        r: 0.4,
        tone: 'inkSoft',
      },
    ],
  },
};
