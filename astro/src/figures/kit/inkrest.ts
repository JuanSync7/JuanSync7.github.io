import { roof } from './inkbuild';
import { even, rect, type Ink } from './inkpath';

/** What stands on the near bank of an ink landscape, brushed like the rest of it: a small
 *  wayside shrine, and, rarely, a great rest house (an open pavilion) by the water. */

/** A wayside shrine `s` wide on ground y: a stone plinth, a small house on two posts with an
 *  offering in its doorway, and one roof swept up at the corners. Returns its height. */
export function shrine(k: Ink, x: number, y: number, s: number): number {
  const up = (v: number): number => y - v * s;
  k.cover(rect(x - 0.44 * s, up(0.2), x + 0.44 * s, y));
  for (const [v, w] of [
    [0.2, 0.06],
    [0.02, 0.05],
  ] as const)
    k.stroke(
      [
        [x - 0.46 * s, up(v)],
        [x + 0.46 * s, up(v)],
      ],
      w * s,
      even,
      0.3,
      v,
    );
  k.cover(rect(x - 0.3 * s, up(0.62), x + 0.3 * s, up(0.2)));
  for (const sd of [-1, 1])
    k.stroke(
      [
        [x + sd * 0.28 * s, up(0.2)],
        [x + sd * 0.28 * s, up(0.62)],
      ],
      0.06 * s,
      even,
      0.3,
      sd,
    );
  k.dab(x, up(0.27), 0.06 * s, 0.045 * s);
  k.stroke(
    [
      [x - 0.3 * s, up(0.62)],
      [x + 0.3 * s, up(0.62)],
    ],
    0.04 * s,
    even,
  );
  roof(k, x, up(0.62), 0.56 * s, 0.24 * s, s);
  k.dab(x, up(0.9), 0.035 * s, 0.045 * s);
  return 0.95 * s;
}

/** A rest house `s` wide on ground y: an open pavilion on a low stone platform, six columns
 *  with a rail between the outer ones, and two roofs, the upper a small lantern over the
 *  lower. It is open, so the lake shows between its columns. Returns its height. */
export function restHouse(k: Ink, x: number, y: number, s: number): number {
  const up = (v: number): number => y - v * s;
  const span = (v: number, half: number, w: number, seed: number): void =>
    k.stroke(
      [
        [x - half * s, up(v)],
        [x, up(v) + 0.002 * s],
        [x + half * s, up(v)],
      ],
      w * s,
      even,
      0.3,
      seed,
    );
  k.cover(rect(x - 0.52 * s, up(0.06), x + 0.52 * s, y + 0.01 * s));
  span(0.06, 0.53, 0.02, 1);
  span(0, 0.5, 0.014, 2);
  for (let t = 1; t < 3; t++)
    k.line([
      [x - 0.07 * s, up(0.02 * t)],
      [x + 0.07 * s, up(0.02 * t)],
    ]);
  const cols = [-0.46, -0.28, -0.1, 0.1, 0.28, 0.46];
  cols.forEach((c, j) =>
    k.stroke(
      [
        [x + c * s, up(0.06)],
        [x + c * s, up(0.36)],
      ],
      0.022 * s,
      even,
      0.25,
      j,
    ),
  );
  // A rail between the outer columns; the middle bay is the way in.
  for (const sd of [-1, 1]) {
    k.stroke(
      [
        [x + sd * 0.46 * s, up(0.13)],
        [x + sd * 0.1 * s, up(0.13)],
      ],
      0.012 * s,
      even,
      0.3,
      sd,
    );
    for (let b = 1; b < 6; b++)
      k.line([
        [x + sd * (0.1 + 0.06 * b) * s, up(0.06)],
        [x + sd * (0.1 + 0.06 * b) * s, up(0.13)],
      ]);
  }
  span(0.36, 0.48, 0.02, 3);
  roof(k, x, up(0.36), 0.64 * s, 0.14 * s, 0.6 * s);
  k.cover(rect(x - 0.2 * s, up(0.56), x + 0.2 * s, up(0.5)));
  for (const c of [-0.2, -0.07, 0.07, 0.2])
    k.line([
      [x + c * s, up(0.5)],
      [x + c * s, up(0.56)],
    ]);
  roof(k, x, up(0.56), 0.34 * s, 0.12 * s, 0.6 * s);
  k.line([
    [x, up(0.68)],
    [x, up(0.76)],
  ]);
  k.dab(x, up(0.72), 0.018 * s, 0.022 * s);
  return 0.76 * s;
}
