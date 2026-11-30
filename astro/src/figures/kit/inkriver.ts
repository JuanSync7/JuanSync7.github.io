import type { Pt } from './brush';
import { Ink, root, sample, type Mark } from './inkpath';
import { riverCourse } from './inkcourse';
import type { Rng } from './rng';

/** A river in an ink landscape, from a saddle high between two summits down to the lake: a
 *  narrow stream winding down the gully, a waterfall where it drops off a ledge, then a river
 *  widening and opening at its mouth. Its banks are brush strokes, the paper between them is
 *  water, and its current is dashed hairlines that run downstream (the mark's `flow`). */

/** `(x0, y0)` is where it rises on the mountain whose ridge is `top`, and `y1` the water it
 *  runs into; `u` is the frame's height. Its course is `riverCourse`, held inside the mountain. */
export function river(k: Ink, rng: Rng, top: readonly Pt[], x0: number, y0: number, y1: number, u: number): Mark {
  const { mid, fall, drop, half } = riverCourse(rng, top, x0, y0, y1, u);
  const at = (v: number): Pt => mid[Math.round(v * 40)] ?? [x0, y1];
  const side = (sd: number): Pt[] => mid.map((p, i): Pt => [p[0] + sd * half(i / 40), p[1]]);
  const [left, right] = [side(-1), side(1)];
  k.cover([...left, ...[...right].reverse()]);
  k.stroke(left, 0.006 * u, root, 0.35);
  k.stroke(right, 0.005 * u, root, 0.35, 4);
  // The ledge the fall leaves, and a splash where it lands.
  const lip = at(fall);
  const foot = at(fall + drop);
  k.stroke(
    [
      [lip[0] - half(fall) * 3, lip[1]],
      [lip[0] + half(fall) * 3, lip[1] + 0.002 * u],
    ],
    0.005 * u,
  );
  for (let s = -2; s <= 2; s++)
    k.line([
      [foot[0] + s * half(fall) * 0.9, foot[1] - 0.004 * u],
      [foot[0] + s * half(fall) * 2.2, foot[1] + 0.004 * u],
    ]);
  // The current: a few lines down the river, each keeping its own share of the width.
  for (const share of [-0.3, 0.3]) k.line(sample(40, (v) => [at(v)[0] + share * half(v), at(v)[1]]));
  // At the mouth the river spreads into the lake in widening ripples.
  const mouth = mid[mid.length - 1] ?? [x0, y1];
  for (let r = 1; r <= 3; r++) {
    const w = half(1) * (1 + r * 0.8);
    k.line([
      [mouth[0] - w, y1 + r * 0.006 * u],
      [mouth[0] + w, y1 + r * 0.006 * u],
    ]);
  }
  const m = k.done('river', 0.55, x0, (y0 + y1) / 2, Math.max(0.04 * u, (y1 - y0) / 2));
  m.flow = true;
  return m;
}
