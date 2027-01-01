import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen } from '../pen.ts';

/** A model row of three terraced houses: the two end houses do not touch, and a covered passage set down
 *  through the middle one joins them. */

/** The row's half length, the party walls' x (±), half the depth, the base, the eaves and the ridge. */
const [HX, PX, HZ, B, EAVE, RIDGE] = [0.88, 0.3, 0.24, 0.03, 0.56, 0.8];
/** The passage: where it sits, how high it is held before that, its half depth and its height. */
const [SEAT, UP, PZ, PH] = [0.27, 0.42, 0.085, 0.14];
/** The tag that stands on the passage: its half width, height and half thickness. */
const [TX, TH, TZ] = [0.12, 0.13, 0.018];

/** An end house: its walls, its roof with the ridge along the row, its chimney, and its door and windows. */
const house = (k: Pen, s: 1 | -1): void => {
  const [x0, x1] = s < 0 ? [-HX, -PX] : [PX, HX];
  const mid = (x0 + x1) / 2;
  k.box(x0, B, -HZ, x1, EAVE, HZ);
  k.at([0, 0, 0], Math.PI / 2, () => k.slab([[-HZ, EAVE], [HZ, EAVE], [0, RIDGE]], x0, x1)); // prettier-ignore
  k.box(mid - 0.05, RIDGE - 0.004, -0.04, mid + 0.05, 0.92, 0.04);
  k.box(mid - 0.065, 0.92, -0.052, mid + 0.065, 0.945, 0.052);
  k.rect('z', HZ + 0.001, mid - 0.18, B, mid - 0.04, 0.3, 'edge');
  k.rect('z', HZ + 0.001, mid + 0.05, 0.13, mid + 0.19, 0.27, 'soft');
  for (const x of [mid - 0.18, mid + 0.05]) k.rect('z', HZ + 0.001, x, 0.37, x + 0.14, 0.49, 'soft');
};

export const terracedRow = definePart({
  id: 'terraced-row',
  name: 'Model terrace with a passage through the middle house',
  depicts:
    'A model row of three terraced houses 1.76 m long on a plinth: two end houses with pitched roofs, chimneys, doors and windows, the middle one roofless with its front cut down to a sill, a hatch marked in the shared wall, a ledge on each side, and a covered passage with an upright tag on it. The passage is set down onto the ledges and joins the two end houses',
  labels: ['terraced house', 'terrace', 'row of houses', 'shared wall', 'neighbour', 'pass through', 'feedthrough', 'hatch', 'abutment', 'blocks edge to edge', 'through the middle', 'model house'], // prettier-ignore
  category: 'flow',
  stands: 'floor',
  front: 'z',
  from: '2027-01-01-abut',
  box: () => [-HX, 0, -HZ, HX, SEAT + UP + PH + TH, HZ],
  foot: () => [-HX, -HZ, HX, HZ],
  movers: () => {
    const set = act('stack', 'moveY', [-UP, 0], 'the two ledges it is set onto');
    return [
      { name: 'passage', pivot: [0, SEAT + UP, 0], does: [set], means: `the covered passage: moveY 0 held above the middle house, -${UP} seated on the two ledges` }, // prettier-ignore
      { name: 'tag', pivot: [0, SEAT + UP, 0], does: [rides({ ...set, by: 'the passage it stands on' }, 'passage')], means: 'the tag standing on the passage: moves with it (the same moveY)' }, // prettier-ignore
    ];
  },
  hot: ['tag'],
  hotFill: { tag: 'solid' },
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-HX, 0, -HZ, HX, B, HZ);
      for (const s of [-1, 1] as const) house(k, s);
      // The middle house: its back wall with a window, and its front cut down to a sill with a doorway.
      k.box(-PX, B, -HZ, PX, EAVE, -HZ + 0.03);
      k.rect('z', -HZ + 0.031, -0.08, 0.36, 0.08, 0.49, 'soft');
      k.box(-PX, B, HZ - 0.03, -0.07, 0.11, HZ);
      k.box(0.07, B, HZ - 0.03, PX, 0.11, HZ);
      // A ledge on each shared wall, and the hatch marked above the one that is seen.
      for (const s of [-1, 1]) k.box(Math.min(s * PX, s * (PX - 0.035)), SEAT - 0.03, -PZ, Math.max(s * PX, s * (PX - 0.035)), SEAT, PZ); // prettier-ignore
      k.rect('x', -PX + 0.001, SEAT - 0.04, -PZ - 0.035, SEAT + PH + 0.04, PZ + 0.035, 'soft');
    });
    const y0 = SEAT + UP;
    k.moving('passage', [0, y0, 0], () => {
      k.box(-PX, 0, -PZ, PX, PH, PZ);
      for (const x of [-0.17, 0.17]) k.rect('z', PZ + 0.001, x - 0.06, 0.04, x + 0.06, PH - 0.04, 'soft');
    });
    k.moving('tag', [0, y0, 0], () => {
      const ink = o.hot === 'tag' ? { fill: 'signal' as const, tier: toneOf(o, 'tag') } : {};
      // Left of the middle, clear of the right-hand roof once seated.
      k.box(-TX - 0.07, PH, -TZ, TX - 0.07, PH + TH, TZ, ink);
    });
  },
});
