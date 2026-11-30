import { pathOf, type Mark, type Poly, type Pt } from './geometry';

/** A reactor core, drawn on a 100 by 100 sheet in isometric view: a vessel on its foot, with
 *  seven fuel rods standing in its open top. The hotter the core, the more rods glow. */
export const CORE_SIZE = 100;
export const RODS = 7;

const FLAT = Math.tan(Math.PI / 6);
const CX = 50;
const TOP = 40;
const FLOOR = 74;
const WALL = 36;

/** Part of a level circle: 0 degrees is its right edge, 90 the edge nearest you. */
function ring(y: number, r: number, from = 0, to = 360, steps = 24, x = CX): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [x + r * Math.cos(t), y + r * FLAT * Math.sin(t)] as const;
  });
}

/** An upright drum: its sides, the front of its floor, and its open top. */
function drum(x: number, top: number, floor: number, r: number): Poly {
  return [[x + r, top], [x + r, floor], ...ring(floor, r, 0, 180, 12, x), [x - r, top]];
}

/** Where the rods stand in the top of the vessel: six round the rim of the well and one in the
 *  middle, listed in the order they light (the middle one last, at 21). */
const SEATS: readonly Pt[] = [
  ...[30, 150, 270, 90, 210, 330].map((deg) => ring(TOP, 18, deg, deg, 1)[0] ?? ([CX, TOP] as const)),
  [CX, TOP],
];

function rod([x, y]: Pt, lit: boolean): Mark[] {
  const [r, h] = [4.6, lit ? 17 : 7];
  return [
    { d: pathOf(drum(x, y - h, y, r)), role: 'line', accent: lit },
    { d: pathOf(ring(y - h, r, 0, 360, 12, x)), role: lit ? 'solid' : 'line', accent: lit },
  ];
}

/** How many rods glow for a core's total: one for every three points, all seven at 21. */
export const rodsLit = (total: number): number => Math.max(0, Math.min(RODS, Math.floor(total / 3)));

export function reactorArt(total: number): Mark[] {
  const lit = rodsLit(total);
  const hot = lit >= RODS - 1;
  const marks: Mark[] = [
    { d: pathOf(drum(CX, FLOOR - 1, FLOOR + 6, WALL + 6)), role: 'line' },
    { d: pathOf(ring(FLOOR - 1, WALL + 6)), role: 'line' },
    { d: pathOf(drum(CX, TOP, FLOOR, WALL)), role: 'line', accent: hot },
  ];
  // Pen strokes bent round the vessel's shaded side.
  for (let y = TOP + 3; y < FLOOR; y += 2.6)
    marks.push({ d: pathOf(ring(y, WALL, 6, 72, 8), false), role: 'hatch', accent: hot });
  marks.push(
    { d: pathOf(ring(TOP, WALL)), role: 'line', accent: hot },
    { d: pathOf(ring(TOP, WALL - 7)), role: 'frame' },
  );
  // Rods at the back are drawn first, so the near ones stand in front of them.
  const order = SEATS.map((at, i) => ({ at, on: i < lit })).sort((a, b) => a.at[1] - b.at[1]);
  for (const { at, on } of order) marks.push(...rod(at, on));
  return marks;
}

/** The blast when a core goes: a jagged burst with rays thrown out of it. */
export function burstArt(): Mark[] {
  const point = (deg: number, r: number): Pt => [
    50 + r * Math.cos((deg * Math.PI) / 180),
    50 + r * Math.sin((deg * Math.PI) / 180),
  ];
  const star: Poly = Array.from({ length: 24 }, (_, i) => point(i * 15, i % 2 ? 22 : 38 + (i % 4) * 2));
  const rays = Array.from({ length: 12 }, (_, i) => pathOf([point(i * 30 + 7, 42), point(i * 30 + 7, 49)], false)).join(
    '',
  );
  return [
    { d: pathOf(star), role: 'solid', accent: true },
    {
      d: pathOf(star.map(([x, y]) => [50 + (x - 50) * 0.55, 50 + (y - 50) * 0.55] as const)),
      role: 'line',
      accent: true,
    },
    { d: rays, role: 'hatch', accent: true },
  ];
}
