import { hatch, pathOf, type Mark, type Poly, type Pt } from './geometry';

/** The table is drawn on a 100 by 100 sheet, seen from above, with you at the bottom edge. */
export const TABLE = { centre: 50, apothem: 33, skirt: 2.6, seat: 44, pit: 24, mid: 10.5, plateMin: 9 } as const;

export interface TableLayout {
  sides: number;
  marks: Mark[];
  /** Where each seat's name plate and pit stand, and the middle of its table edge, in play order from the bottom, clockwise. */
  seats: { plate: Pt; pit: Pt; mark: Pt }[];
  /** The draw pile and the two shared pits. */
  deck: Pt;
  middle: [Pt, Pt];
}

/** A table has a side per player; with four or fewer it doubles its sides, so two sit at a
 *  square, three at a hexagon and four at an octagon, with an empty side between them. */
export function tableSides(players: number): { sides: number; step: number } {
  return players >= 5 ? { sides: players, step: 1 } : { sides: Math.max(2, players) * 2, step: 2 };
}

const at = (deg: number, radius: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [TABLE.centre + radius * Math.cos(a), TABLE.centre + radius * Math.sin(a)];
};

export function tableLayout(players: number): TableLayout {
  const { sides, step } = tableSides(players);
  const turn = 360 / sides;
  const radius = TABLE.apothem / Math.cos(Math.PI / sides);
  const top: Poly = Array.from({ length: sides }, (_, i) => at(90 + turn * (i - 0.5), radius));
  const inner: Poly = top.map(
    ([x, y]) => [TABLE.centre + (x - TABLE.centre) * 0.93, TABLE.centre + (y - TABLE.centre) * 0.93] as const,
  );
  const marks: Mark[] = [];
  // The table's thickness shows under every edge that faces the viewer, hatched in shade.
  for (let i = 0; i < sides; i++) {
    const p = top[i];
    const q = top[(i + 1) % sides];
    if (!p || !q || Math.sin(((90 + turn * i) * Math.PI) / 180) <= 0.05) continue;
    const face: Poly = [p, q, [q[0], q[1] + TABLE.skirt], [p[0], p[1] + TABLE.skirt]];
    marks.push({ d: pathOf(face), role: 'line' }, { d: hatch(face, 90, 1.5), role: 'hatch' });
  }
  marks.push({ d: pathOf(top), role: 'line' }, { d: pathOf(inner), role: 'frame' });
  // The middle of the table is ruled off: the draw pile, with a shared pit on either side.
  const [wx, wy] = [TABLE.mid + 6, 9.5];
  const c = TABLE.centre;
  marks.push({
    d: pathOf([
      [c - wx, c - wy],
      [c + wx, c - wy],
      [c + wx, c + wy + 2],
      [c - wx, c + wy + 2],
    ]),
    role: 'frame',
  });
  const seats = Array.from({ length: players }, (_, k) => {
    const deg = 90 + turn * step * k;
    const [px, py] = at(deg, TABLE.seat);
    // A name plate at the far left or right stays on the sheet.
    const plate: Pt = [Math.min(100 - TABLE.plateMin, Math.max(TABLE.plateMin, px)), py];
    return { plate, pit: at(deg, TABLE.pit), mark: at(deg, TABLE.apothem) };
  });
  return {
    sides,
    marks,
    seats,
    deck: [TABLE.centre, TABLE.centre],
    middle: [
      [TABLE.centre - TABLE.mid, TABLE.centre],
      [TABLE.centre + TABLE.mid, TABLE.centre],
    ],
  };
}
