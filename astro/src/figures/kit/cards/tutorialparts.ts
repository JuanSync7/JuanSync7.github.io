import { hatch, pathOf, type Mark, type Move, type Poly, type Pt } from './geometry';

/** The pieces the rulebook's drawings are made of, on a sheet 100 wide and 56 tall: a reactor
 *  with fluid in it, a card, an arrow, a clock and a blast. Words and numbers are not drawn:
 *  each drawing lists them as labels and the page sets them as text. */

/** A word or number set over a drawing, centred on a point of the sheet. */
export interface Label {
  at: Pt;
  text: string;
  /** In the signal colour. */
  hot?: boolean;
  /** A boxed reading, as a gauge shows it. */
  boxed?: boolean;
  /** Printed on a mark (a card's rank on its card): it sits on that mark's paper, not on open sheet. */
  on?: boolean;
  /** How it moves when the drawing plays: a card's rank slides with its card, a word comes in late. */
  move?: Move;
}

/** The same marks or labels, moving as one when the drawing plays. */
export function moving<T extends { move?: Move }>(items: readonly T[], move: Move): T[] {
  return items.map((m) => ({ ...m, move }));
}

const r1 = (n: number): number => Math.round(n * 10) / 10;
/** An ellipse as a closed outline: a circle on the ground, seen from the plant's angle. */
const oval = (cx: number, cy: number, rx: number, n = 28): Poly =>
  Array.from(
    { length: n },
    (_, i): Pt => [cx + rx * Math.cos((i * 2 * Math.PI) / n), cy + (rx / 2) * Math.sin((i * 2 * Math.PI) / n)],
  );
/** The front half of that outline, left to right. */
const front = (cx: number, cy: number, rx: number, n = 14): Poly =>
  Array.from(
    { length: n + 1 },
    (_, i): Pt => [cx - rx * Math.cos((i * Math.PI) / n), cy + (rx / 2) * Math.sin((i * Math.PI) / n)],
  );

/** A reactor standing on (cx, base): a glass vessel on a foot, with fluid up to `level` (0 to 1).
 *  `hot` draws its outline in the signal colour: the reactor a step is about. Given `from`, the
 *  fluid stood there before the step's card, and rises to `level` when the drawing plays. */
/** A reactor's foot ring stands this far under its base (its ring's centre and half its depth). */
const FOOT_RING = { drop: 1.2, rx: 9.2 };
/** The ground line under reactors standing at `base`: clear of their foot rings, never through them. */
export const groundUnder = (base: number): number => base + FOOT_RING.drop + FOOT_RING.rx / 2 + 1.2;

export function reactor(cx: number, base: number, level: number, hot = false, from?: number): Mark[] {
  const [rx, tall] = [7, 13];
  const top = base - tall;
  const marks: Mark[] = [
    { d: pathOf(oval(cx, base + FOOT_RING.drop, FOOT_RING.rx)), role: 'line', accent: hot },
    { d: pathOf([...front(cx, base, rx), ...[...front(cx, top, rx)].reverse()]), role: 'glass', accent: hot },
    { d: pathOf(oval(cx, top, rx)), role: 'line', accent: hot },
  ];
  if (level > 0) {
    const y = base - tall * Math.min(1, level);
    const body: Poly = [...front(cx, base, rx - 0.6), ...[...front(cx, y, rx - 0.6)].reverse()];
    const fill = Math.min(1, level);
    const was = from === undefined ? undefined : Math.min(fill, Math.max(0, from));
    marks.push(
      {
        d: pathOf(body),
        role: 'solid',
        accent: true,
        ...(was !== undefined && { move: { kind: 'grow', from: was / fill } }),
      },
      {
        d: pathOf(oval(cx, y, rx - 0.6)),
        role: 'panel',
        accent: true,
        ...(was !== undefined && { move: { kind: 'rise', by: [0, r1(tall * (fill - was))] } }),
      },
    );
  }
  return marks;
}

/** A playing card standing upright, its middle at (cx, cy). Its rank is a label. */
export function card(cx: number, cy: number, hot = false): Mark[] {
  const [w, h, r] = [8, 11.2, 1];
  const [x, y] = [cx - w / 2, cy - h / 2];
  const d = `M${r1(x + r)} ${r1(y)}H${r1(x + w - r)}Q${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + r)}V${r1(y + h - r)}Q${r1(x + w)} ${r1(y + h)} ${r1(x + w - r)} ${r1(y + h)}H${r1(x + r)}Q${r1(x)} ${r1(y + h)} ${r1(x)} ${r1(y + h - r)}V${r1(y + r)}Q${r1(x)} ${r1(y)} ${r1(x + r)} ${r1(y)}Z`;
  return [{ d, role: 'panel', accent: hot }];
}

/** An arrow from one point to another, bowed a little so two arrows never lie on each other. */
export function arrow(from: Pt, to: Pt, hot = false, bow = 0.18): Mark[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const mid: Pt = [(from[0] + to[0]) / 2 - dy * bow, (from[1] + to[1]) / 2 + dx * bow];
  const a = Math.atan2(to[1] - mid[1], to[0] - mid[0]);
  const barb = (turn: number): Pt => [to[0] - 2.6 * Math.cos(a + turn), to[1] - 2.6 * Math.sin(a + turn)];
  return [
    {
      d: `M${r1(from[0])} ${r1(from[1])}Q${r1(mid[0])} ${r1(mid[1])} ${r1(to[0])} ${r1(to[1])}`,
      role: 'frame',
      accent: hot,
    },
    { d: pathOf([barb(0.5), to, barb(-0.5)], false), role: 'frame', accent: hot },
  ];
}

/** A clock with `left` of its time still to run (0 to 1): the part that has gone is hatched. */
export function clock(cx: number, cy: number, r: number, left: number, hot = false): Mark[] {
  const ring: Poly = Array.from(
    { length: 32 },
    (_, i): Pt => [cx + r * Math.cos((i * Math.PI) / 16), cy + r * Math.sin((i * Math.PI) / 16)],
  );
  const end = -Math.PI / 2 + 2 * Math.PI * (1 - left);
  const steps = Math.max(2, Math.round(24 * (1 - left)));
  const gone: Poly = [
    [cx, cy],
    ...Array.from(
      { length: steps + 1 },
      (_, i): Pt => [
        cx + r * Math.cos(-Math.PI / 2 + ((end + Math.PI / 2) * i) / steps),
        cy + r * Math.sin(-Math.PI / 2 + ((end + Math.PI / 2) * i) / steps),
      ],
    ),
  ];
  return [
    { d: pathOf(ring), role: 'line', accent: hot },
    { d: hatch(gone, 45, 1.1), role: 'hatch', accent: hot },
    {
      d: pathOf(
        [
          [cx, cy],
          [cx + r * 0.8 * Math.cos(end), cy + r * 0.8 * Math.sin(end)],
        ],
        false,
      ),
      role: 'frame',
      accent: hot,
    },
    {
      d: pathOf(
        [
          [cx - 1.4, cy - r - 1.6],
          [cx + 1.4, cy - r - 1.6],
        ],
        false,
      ),
      role: 'frame',
      accent: hot,
    },
  ];
}

/** A blast: a jagged star with rays, its middle at (cx, cy). */
export function blast(cx: number, cy: number, r: number): Mark[] {
  const point = (deg: number, d: number): Pt => [
    cx + d * Math.cos((deg * Math.PI) / 180),
    cy + d * Math.sin((deg * Math.PI) / 180),
  ];
  const star: Poly = Array.from({ length: 20 }, (_, i) => point(i * 18, i % 2 ? r * 0.55 : r));
  const rays = Array.from({ length: 10 }, (_, i) =>
    pathOf([point(i * 36 + 9, r * 1.15), point(i * 36 + 9, r * 1.4)], false),
  ).join('');
  return [
    { d: pathOf(star), role: 'solid', accent: true },
    { d: rays, role: 'frame', accent: true },
  ];
}

/** The ground line a row of reactors stands on. */
export const ground = (y: number, from = 4, to = 96): Mark => ({
  d: pathOf(
    [
      [from, y],
      [to, y],
    ],
    false,
  ),
  role: 'hatch',
});
