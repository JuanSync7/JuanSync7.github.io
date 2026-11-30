import { hatch, pathOf, type Mark, type Poly, type Pt } from './geometry';
import { block, pipe, ring, SCENERY } from './plant';

/** The plant is drawn on a 100 by 100 sheet, seen from above with its buildings standing in
 *  isometric view, and you at the bottom edge. */
export const TABLE = { centre: 50, apothem: 36, seat: 45, pit: 27, mid: 14.5, main: 21, plateMin: 9 } as const;

export interface TableLayout {
  sides: number;
  marks: Mark[];
  /** Where each seat's name plate and reactor stand, and the middle of its stretch of fence,
   *  in play order from the bottom, clockwise. */
  seats: { plate: Pt; pit: Pt; mark: Pt }[];
  /** The fuel store, where the draw pile is kept, and the two shared reactors. */
  deck: Pt;
  middle: [Pt, Pt];
  /** The control room, where a spent core is drained to. */
  control: Pt;
}

/** The site has a side per player; with four or fewer it doubles its sides, so two sit at a
 *  square, three at a hexagon and four at an octagon, with an empty side between them. */
export function tableSides(players: number): { sides: number; step: number } {
  return players >= 5 ? { sides: players, step: 1 } : { sides: Math.max(2, players) * 2, step: 2 };
}

const C = TABLE.centre;
const at = (deg: number, radius: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [C + radius * Math.cos(a), C + radius * Math.sin(a)];
};

const CONTROL: Pt = [C, 40];
const STORE: Pt = [C, 60];

/** The control room: a block with a lit window strip, a mast and a beacon on its roof. */
function controlRoom(): Mark[] {
  const [x, y] = CONTROL;
  const window: Poly = [
    [x - 4.4, y - 1.2],
    [x - 0.6, y + 1],
    [x - 0.6, y - 0.4],
    [x - 4.4, y - 2.6],
  ];
  return [
    ...block(x, y + 2.5, 7, 7, 4.5),
    { d: pathOf(window), role: 'frame' },
    {
      d:
        pathOf(
          [
            [x + 1.5, y - 3.6],
            [x + 1.5, y - 8],
          ],
          false,
        ) +
        pathOf(
          [
            [x + 0.3, y - 6.4],
            [x + 2.7, y - 6.4],
          ],
          false,
        ),
      role: 'hatch',
    },
    { d: pathOf(ring(x + 1.5, y - 8.4, 0.9, 0, 360, 8)), role: 'solid' },
  ];
}

/** The fuel store: a shed with a pitched roof, open at the front, where the draw pile stands. */
function fuelStore(): Mark[] {
  const [x, y] = STORE;
  const wall: Poly = [
    [x - 6, y - 5.5],
    [x + 6, y - 5.5],
    [x + 6, y + 6.5],
    [x - 6, y + 6.5],
  ];
  const roof: Poly = [
    [x - 7, y - 5.5],
    [x, y - 9.5],
    [x + 7, y - 5.5],
  ];
  return [
    { d: pathOf(wall), role: 'line' },
    { d: pathOf(roof), role: 'line' },
    { d: hatch(roof, 0, 0.8), role: 'hatch' },
  ];
}

/** Everything is plumbed together: a ring main round the middle, a feed from every reactor to
 *  it, and lines from it to the shared reactors, the control room and the fuel store. */
function pipework(seatDegs: readonly number[]): Mark[] {
  const main = Array.from({ length: 48 }, (_, i) => at(i * 7.5, TABLE.main));
  const inner = main.map(([x, y]): Pt => [C + (x - C) * 0.94, C + (y - C) * 0.94]);
  const marks: Mark[] = [{ d: pathOf(main) + pathOf(inner), role: 'hatch' }];
  for (const deg of seatDegs) marks.push(...pipe(at(deg, TABLE.pit - 5), at(deg, TABLE.main)));
  marks.push(
    ...pipe([C - TABLE.main, C], [C - TABLE.mid - 5.5, C]),
    ...pipe([C + TABLE.main, C], [C + TABLE.mid + 5.5, C]),
  );
  marks.push(...pipe([C, C - TABLE.main], [C, CONTROL[1] - 5]), ...pipe([C, C + TABLE.main], [C, STORE[1] + 6.5]));
  return marks;
}

/** Scenery stands in the gaps between seats: a group where a whole side is empty, one small
 *  piece where two players sit side by side. */
function scenery(seatDegs: readonly number[], turn: number, step: number): Mark[] {
  const marks: Mark[] = [];
  seatDegs.forEach((deg, i) => {
    const mid = deg + (turn * step) / 2;
    const make = SCENERY[i % SCENERY.length] ?? SCENERY[0];
    const next = SCENERY[(i + 1) % SCENERY.length] ?? SCENERY[0];
    if (step > 1) {
      const [bx, by] = at(mid, 30);
      marks.push(...make(bx - 3.5, by + 1, 3), ...next(bx + 4, by + 2.5, 2.4));
    } else {
      const [sx, sy] = at(mid, 33.5);
      marks.push(...make(sx, sy + 1.5, 1.9));
    }
  });
  return marks;
}

export function tableLayout(players: number): TableLayout {
  const { sides, step } = tableSides(players);
  const turn = 360 / sides;
  const radius = TABLE.apothem / Math.cos(Math.PI / sides);
  const fence: Poly = Array.from({ length: sides }, (_, i) => at(90 + turn * (i - 0.5), radius));
  const seatDegs = Array.from({ length: players }, (_, k) => 90 + turn * step * k);
  const marks: Mark[] = [
    { d: pathOf(fence), role: 'panel' },
    { d: pathOf(fence.map(([x, y]): Pt => [C + (x - C) * 0.97, C + (y - C) * 0.97])), role: 'frame' },
    ...pipework(seatDegs),
    ...scenery(seatDegs, turn, step),
    ...fuelStore(),
    ...controlRoom(),
  ];
  const seats = seatDegs.map((deg) => {
    const [px, py] = at(deg, TABLE.seat);
    // A name plate at the far left or right stays on the sheet.
    const plate: Pt = [Math.min(100 - TABLE.plateMin, Math.max(TABLE.plateMin, px)), py];
    return { plate, pit: at(deg, TABLE.pit), mark: at(deg, TABLE.apothem) };
  });
  return {
    sides,
    marks,
    seats,
    deck: [STORE[0], STORE[1] + 0.5],
    middle: [
      [C - TABLE.mid, C],
      [C + TABLE.mid, C],
    ],
    control: CONTROL,
  };
}
