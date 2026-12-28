/** Where a player's name tag stands at a round table: on the side of their seat that faces out
 *  of the table, so tags never crowd the middle and each is read beside its own seat. A seat at the
 *  back has its tag over it, one at the front under it, one at either end beside it, outward.
 *  For any table-sort game. Pure, in the drawing's units, so the check and the page share it. */

export type Pt = readonly [number, number];
export type Side = 'top' | 'right' | 'bottom' | 'left' | Corner;
/** For seats in a line across the drawing: the corner their tag leans to, away from the table. */
export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Sides are cut at 30° above and below the table's long axis: within them a seat is at an end. */
const END = 0.5;

/** The side that faces out, for a seat whose floor stands at `floor` on a table centred at
 *  `centre`. `squash` is how much the drawing flattens the table's depth (0.5 for isometric). */
export function sideOf(floor: Pt, centre: Pt, squash = 0.5): Side {
  const dx = floor[0] - centre[0];
  const dy = (floor[1] - centre[1]) / squash;
  const s = dy / Math.hypot(dx, dy || 1e-9);
  if (s < -END) return 'top';
  if (s > END) return 'bottom';
  return dx < 0 ? 'left' : 'right';
}

export interface SeatTag {
  side: Side;
  /** The point the tag is set against: its foot over the seat, its head under it, its inner edge
   *  beside it. */
  at: Pt;
  /** For a tag beside a seat, the widest it may be and stay on the drawing (its words wrap to fit). */
  room?: number;
}

/** The drawing is this wide, and a tag keeps this far from its edge. */
const WIDE = 100;
const EDGE = 1;

/** Every seat's tag. `top` is the point over a seat's vessel, `floor` where it stands; `reach` is
 *  how far a side tag stands from the seat's middle, `drop` how far under its floor a front tag
 *  stands when nothing else is there. */
export function seatTags(seats: readonly { floor: Pt; tag: Pt }[], reach: number, drop: number): SeatTag[] {
  const n = Math.max(1, seats.length);
  const centre: Pt = [seats.reduce((s, p) => s + p.floor[0], 0) / n, seats.reduce((s, p) => s + p.floor[1], 0) / n];
  return seats.map((spot) => {
    const side = sideOf(spot.floor, centre);
    const mid = (spot.tag[1] + spot.floor[1]) / 2;
    const at: Pt =
      side === 'top'
        ? spot.tag
        : side === 'bottom'
          ? [spot.floor[0], spot.floor[1] + drop]
          : [spot.floor[0] + (side === 'left' ? -reach : reach), mid];
    if (side === 'left') return { side, at, room: at[0] - EDGE };
    if (side === 'right') return { side, at, room: WIDE - EDGE - at[0] };
    return { side, at };
  });
}

/** The corner that faces out for a line of seats: from the table's middle toward the line. */
export function cornerOf(line: readonly Pt[], inner: Pt): Corner {
  const mid = (i: 0 | 1): number => line.reduce((s, p) => s + p[i], 0) / Math.max(1, line.length);
  return `${mid(1) < inner[1] ? 'top' : 'bottom'}-${mid(0) < inner[0] ? 'left' : 'right'}`;
}

/** Every tag of a line of seats that runs along one side of an isometric site. Neighbours in such a
 *  line stand one step across and half a step up or down, so tags set straight over or under them
 *  would run into each other. Each leans out of the table instead: a back line's hang from their
 *  masts, a front line's from their feet, and each clears the next by the half step. `lean` is how
 *  far a tag reaches back over its own silo. */
export function lineTags(line: readonly { floor: Pt; tag: Pt }[], inner: Pt, foot: number, lean: number): SeatTag[] {
  const side = cornerOf(line.map((p) => p.floor), inner);
  const left = side.endsWith('left');
  return line.map((p) => {
    const x = p.floor[0] + (left ? lean : -lean);
    const at: Pt = side.startsWith('top') ? [x, p.tag[1]] : [x, p.floor[1] + foot / 2];
    return { side, at, room: left ? x - EDGE : WIDE - EDGE - x };
  });
}
