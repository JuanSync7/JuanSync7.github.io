import type { Sketch, V3 } from '../drawing/monoline';
import { door, HAIR, parapet, ribbon, roofUnit, shutter, windows } from './plantdetail';

/** The parts of the plant, as solids in metres on the ground plane (y up). Every building is set
 *  square to the site's two axes, so in the isometric view its walls run along the same two
 *  directions as every other wall. A part is named, so the build can check none stands in another. */

export { CORE, reactor } from './plantcore';

/** The operations building, where the plant is run: a ground floor of offices with a door under a
 *  canopy, an upper floor glazed all along the two faces the viewer sees (the control room's view
 *  of the site), a parapet round the roof with its units and a dish, and the beacon's mast. */
export function controlRoom(k: Sketch, [x, , z]: V3): V3 {
  k.object('control', () => {
    const [gx, gz, gh] = [3.2, 2.6, 3.1];
    const [ux, uz, uh] = [2.7, 2.2, 5.7];
    k.box(x - gx, 0, z - gz, x + gx, gh, z + gz);
    k.box(x - gx - 0.1, gh, z - gz - 0.1, x + gx + 0.1, gh + 0.18, z + gz + 0.1);
    k.box(x - ux, gh + 0.18, z - uz, x + ux, uh, z + uz);
    windows(k, { x: x + gx }, z - gz + 0.4, z + gz - 0.4, 1.1);
    windows(k, { z: z + gz }, x - gx + 0.4, x + 0.4, 1.1);
    door(k, { z: z + gz }, x + 1.8, 1.2, 2.2);
    k.box(x + 0.9, 2.45, z + gz, x + 2.7, 2.6, z + gz + 0.9);
    ribbon(k, { x: x + ux }, z - uz + 0.3, z + uz - 0.3, gh + 0.8, uh - 0.6);
    ribbon(k, { z: z + uz }, x - ux + 0.3, x + ux - 0.3, gh + 0.8, uh - 0.6);
    parapet(k, x - ux, z - uz, x + ux, z + uz, uh);
    roofUnit(k, x + 1.3, uh, z - 0.9);
    roofUnit(k, x + 1.3, uh, z + 0.5, 0.8, 0.8, 0.5);
    // The dish, a shallow bowl on a short post, looking up.
    k.cyl(x - 0.2, uh, z + 1.1, 0.08, 0.6, { tier: 'soft', n: 8 });
    k.lathe(x - 0.2, uh + 0.6, z + 1.1, [
      [0.08, 0],
      [0.45, 0.12],
      [0.72, 0.32],
    ]);
    k.cyl(x - 1.4, uh, z, 0.1, 8.7 - uh - 0.3, { tier: 'soft', n: 8 });
    k.line(
      [
        [x - 2.2, 7.8, z],
        [x - 0.6, 7.8, z],
      ],
      'soft',
    );
  });
  return [x - 1.4, 8.7, z];
}

/** The deck the fuel store holds: a card's width and length, and the height of the stack. */
export const DECK = { w: 4.4, l: 6.16, h: 1.4, top: 4.2 } as const;

/** The fuel store, in the middle of the site: a block whose roof is a cradle, four corner posts
 *  and a kerb round a tray, holding the stack of cards everyone draws from. */
export function fuelStore(k: Sketch, [x, , z]: V3): void {
  const [hw, hl, roof] = [DECK.w / 2 + 1.3, DECK.l / 2 + 1.3, DECK.top - DECK.h];
  k.object('store', () => {
    k.box(x - hw, 0, z - hl, x + hw, roof, z + hl);
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      k.box(
        x + sx * hw - (sx > 0 ? 0.6 : 0),
        roof,
        z + sz * hl - (sz > 0 ? 0.6 : 0),
        x + sx * hw + (sx > 0 ? 0 : 0.6),
        roof + 1.5,
        z + sz * hl + (sz > 0 ? 0 : 0.6),
      );
    }
    k.rect('y', roof + 0.01, x - hw + 0.6, z - hl + 0.6, x + hw - 0.6, z + hl - 0.6, 'soft');
    k.box(x - DECK.w / 2, roof, z - DECK.l / 2, x + DECK.w / 2, DECK.top, z + DECK.l / 2);
    // The edges of the cards in the stack, on the two sides that show.
    for (let y = roof + 0.2; y < DECK.top - 0.05; y += 0.2) {
      k.line(
        [
          [x + DECK.w / 2 + 0.01, y, z - DECK.l / 2],
          [x + DECK.w / 2 + 0.01, y, z + DECK.l / 2],
        ],
        'faint',
      );
      k.line(
        [
          [x - DECK.w / 2, y, z + DECK.l / 2 + 0.01],
          [x + DECK.w / 2, y, z + DECK.l / 2 + 0.01],
        ],
        'faint',
      );
    }
    // A loading bay on the front with its shutter, and a vent grille on the side.
    shutter(k, { z: z + hl }, x - 0.6, 2.2, 2);
    door(k, { z: z + hl }, x + hw - 1, 0.8, 1.9);
    for (let y = 0.6; y < 1.7; y += 0.22)
      k.line(
        [
          [x + hw + HAIR, y, z - 1.6],
          [x + hw + HAIR, y, z + 1.6],
        ],
        'faint',
      );
    k.rect('x', x + hw + HAIR, 0.5, z - 1.7, 1.75, z + 1.7, 'soft');
  });
}

export { coolingPond, coolingTower, office, silos } from './plantyard';
export { switchyard } from './plantswitch';
