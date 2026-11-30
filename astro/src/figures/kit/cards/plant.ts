import { hatch, pathOf, type Mark, type Poly, type Pt } from './geometry';

/** The buildings and plant of a nuclear site, drawn small in isometric pen and ink on the game's
 *  100 by 100 sheet. Each maker takes the point its base stands on and a size. */

const FLAT = Math.tan(Math.PI / 6);
const COS = Math.cos(Math.PI / 6);

/** Part of a level circle: 0 degrees is its right edge, 90 the edge nearest you. */
export function ring(x: number, y: number, r: number, from = 0, to = 360, steps = 16): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [x + r * Math.cos(t), y + r * FLAT * Math.sin(t)] as const;
  });
}

/** An upright drum standing on a point: its sides and the front of its floor. */
export function drum(x: number, y: number, r: number, h: number): Poly {
  return [[x + r, y - h], [x + r, y], ...ring(x, y, r, 0, 180, 10), [x - r, y - h]];
}

function tank(x: number, y: number, r: number, h: number): Mark[] {
  return [
    { d: pathOf(drum(x, y, r, h)), role: 'line' },
    { d: pathOf(ring(x, y - h / 2, r, 10, 80, 5), false), role: 'hatch' },
    { d: pathOf(ring(x, y - h, r)), role: 'line' },
  ];
}

/** A box standing on its base's middle: `w` runs toward the front right, `d` toward the front
 *  left. Its right face is in shade. */
export function block(x: number, y: number, w: number, d: number, h: number): Mark[] {
  const a: Pt = [(COS * w) / 2, w / 4];
  const b: Pt = [(-COS * d) / 2, d / 4];
  const front: Pt = [x + a[0] + b[0], y + a[1] + b[1]];
  const right: Pt = [x + a[0] - b[0], y + a[1] - b[1]];
  const left: Pt = [x - a[0] + b[0], y - a[1] + b[1]];
  const back: Pt = [x - a[0] - b[0], y - a[1] - b[1]];
  const up = ([px, py]: Pt): Pt => [px, py - h];
  const shade: Poly = [front, right, up(right), up(front)];
  return [
    { d: pathOf([left, front, up(front), up(left)]), role: 'line' },
    { d: pathOf(shade), role: 'line' },
    { d: hatch(shade, -30, 0.7), role: 'hatch' },
    { d: pathOf([up(left), up(front), up(right), up(back)]), role: 'line' },
  ];
}

/** A cooling tower: wide at the foot, pinched at the waist, open at the top. */
export function tower(x: number, y: number, s: number): Mark[] {
  const shape: readonly Pt[] = [
    [0, 1],
    [0.35, 0.78],
    [0.7, 0.62],
    [1, 0.7],
  ];
  const h = s * 2.3;
  const right = shape.map(([t, r]): Pt => [x + r * s, y - t * h]);
  const left = shape.map(([t, r]): Pt => [x - r * s, y - t * h]).reverse();
  const marks: Mark[] = [{ d: pathOf([...right, ...left, ...ring(x, y, s, 180, 0, 10)]), role: 'line' }];
  for (const [t, r] of [
    [0.2, 0.88],
    [0.4, 0.75],
    [0.6, 0.65],
    [0.8, 0.64],
  ] as const)
    marks.push({ d: pathOf(ring(x, y - t * h, r * s, 8, 76, 5), false), role: 'hatch' });
  marks.push({ d: pathOf(ring(x, y - h, 0.7 * s)), role: 'line' });
  // Steam, in three loose puffs.
  for (const [dx, dy, r] of [
    [0.1, 0.35, 0.42],
    [0.45, 0.8, 0.34],
    [0.2, 1.2, 0.26],
  ] as const)
    marks.push({ d: pathOf(ring(x + dx * s, y - h - dy * s, r * s, 0, 360, 10)), role: 'frame' });
  return marks;
}

/** A silo: a tall drum under a domed cap, with its hoops. */
export function silo(x: number, y: number, s: number): Mark[] {
  const [r, h] = [s * 0.55, s * 2.4];
  const cap: Poly = [
    ...ring(x, y - h, r, 180, 360, 8).map(([px, py]): Pt => [px, y - h - (y - h - py) * 2.2]),
    ...ring(x, y - h, r, 0, 180, 8),
  ];
  return [
    ...tank(x, y, r, h),
    { d: pathOf(cap), role: 'line' },
    { d: pathOf(ring(x, y - h * 0.33, r, 0, 180, 8), false), role: 'frame' },
    { d: pathOf(ring(x, y - h * 0.66, r, 0, 180, 8), false), role: 'frame' },
  ];
}

/** A chimney stack with its bands and a trail of smoke. */
export function chimney(x: number, y: number, s: number): Mark[] {
  const [foot, top, h] = [s * 0.32, s * 0.2, s * 3.6];
  const marks: Mark[] = [
    {
      d: pathOf([[x + foot, y], ...ring(x, y, foot, 0, 180, 6), [x - foot, y], [x - top, y - h], [x + top, y - h]]),
      role: 'line',
    },
    { d: pathOf(ring(x, y - h, top, 0, 360, 8)), role: 'line' },
  ];
  for (const t of [0.3, 0.6, 0.85])
    marks.push({ d: pathOf(ring(x, y - h * t, foot - (foot - top) * t, 0, 180, 6), false), role: 'frame' });
  for (const [dx, dy, r] of [
    [0.25, 0.3, 0.3],
    [0.7, 0.7, 0.24],
  ] as const)
    marks.push({ d: pathOf(ring(x + dx * s, y - h - dy * s, r * s, 0, 360, 8)), role: 'frame' });
  return marks;
}

/** A fan house: a low block with a fan lying in its roof. */
export function fan(x: number, y: number, s: number): Mark[] {
  const h = s * 0.8;
  const hub: Pt = [x, y - h];
  const blades = [20, 80, 140, 200, 260, 320]
    .map((deg) => pathOf([hub, ring(x, y - h, s * 0.5, deg, deg, 1)[0] ?? hub], false))
    .join('');
  return [
    ...block(x, y, s * 1.7, s * 1.7, h),
    { d: pathOf(ring(x, y - h, s * 0.55, 0, 360, 12)), role: 'line' },
    { d: blades, role: 'hatch' },
  ];
}

/** The waste plant: a long low shed with two tanks beside it. */
export function waste(x: number, y: number, s: number): Mark[] {
  return [
    ...block(x - s * 0.4, y - s * 0.2, s * 2, s * 1.3, s * 0.9),
    ...tank(x + s * 1.05, y + s * 0.5, s * 0.42, s * 0.9),
    ...tank(x + s * 0.3, y + s * 0.95, s * 0.42, s * 0.9),
  ];
}

/** An office block, with its floors ruled across the lit face. */
export function office(x: number, y: number, s: number): Mark[] {
  const h = s * 2;
  const floors = [0.3, 0.55, 0.8]
    .map((t) =>
      pathOf(
        [
          [x - COS * s * 0.75, y - h * t],
          [x - COS * s * 0.05, y + s * 0.4 - h * t],
        ],
        false,
      ),
    )
    .join('');
  return [...block(x, y, s * 1.4, s * 1.6, h), { d: floors, role: 'frame' }];
}

/** The scenery that fills a gap between two seats, in turn. A wide gap takes a group. */
export const SCENERY = [tower, silo, fan, chimney, waste, office] as const;

/** Two parallel lines with a flange every so often: a pipe between two points. */
export function pipe(from: Pt, to: Pt): Mark[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const len = Math.hypot(dx, dy);
  if (len < 1) return [];
  const [ux, uy] = [dx / len, dy / len];
  const side = (o: number): Poly => [
    [from[0] - uy * o, from[1] + ux * o],
    [to[0] - uy * o, to[1] + ux * o],
  ];
  let flanges = '';
  for (let at = 1.5; at < len - 1; at += 4)
    flanges += pathOf(
      [
        [from[0] + ux * at - uy * 1.1, from[1] + uy * at + ux * 1.1],
        [from[0] + ux * at + uy * 1.1, from[1] + uy * at - ux * 1.1],
      ],
      false,
    );
  return [
    { d: pathOf(side(0.6), false) + pathOf(side(-0.6), false), role: 'hatch' },
    { d: flanges, role: 'hatch' },
  ];
}
