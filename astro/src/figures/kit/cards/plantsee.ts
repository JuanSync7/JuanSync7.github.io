import { Vector3 } from 'three';

/** How the plant is seen: the one isometric direction, and which stretches of a line no solid
 *  stands in front of. */

/** A 2:1 isometric from the front right, 30° above the ground (as the lab room). */
export const DIR = new Vector3(
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
  Math.sin(Math.PI / 6),
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
);
const RIGHT = new Vector3(1, 0, -1).normalize();
const UP = new Vector3().crossVectors(DIR, RIGHT).normalize();
/** A point on the picture plane, and how near the viewer it is. */
export const see = (x: number, y: number, z: number): [number, number, number] => [
  x * RIGHT.x + z * RIGHT.z,
  -(x * UP.x + y * UP.y + z * UP.z),
  x * DIR.x + y * DIR.y + z * DIR.z,
];

const CELL = 1.5;
const STEP = 0.2;
const NEAR = 0.06;

/** Every plate triangle, binned by where it falls on the picture, so a point is tested against
 *  the few that could cover it. */
export function binPlates(tris: Float32Array): Map<string, number[][]> {
  const bins = new Map<string, number[][]>();
  for (let i = 0; i + 8 < tris.length; i += 9) {
    const t = [
      see(tris[i] ?? 0, tris[i + 1] ?? 0, tris[i + 2] ?? 0),
      see(tris[i + 3] ?? 0, tris[i + 4] ?? 0, tris[i + 5] ?? 0),
      see(tris[i + 6] ?? 0, tris[i + 7] ?? 0, tris[i + 8] ?? 0),
    ].flat();
    const xs = [t[0] ?? 0, t[3] ?? 0, t[6] ?? 0];
    const ys = [t[1] ?? 0, t[4] ?? 0, t[7] ?? 0];
    for (let cx = Math.floor(Math.min(...xs) / CELL); cx <= Math.floor(Math.max(...xs) / CELL); cx++)
      for (let cy = Math.floor(Math.min(...ys) / CELL); cy <= Math.floor(Math.max(...ys) / CELL); cy++) {
        const key = `${cx},${cy}`;
        const bin = bins.get(key);
        if (bin) bin.push(t);
        else bins.set(key, [t]);
      }
  }
  return bins;
}

/** Whether a solid stands between the viewer and a point. */
export function hidden(bins: Map<string, number[][]>, x: number, y: number, depth: number): boolean {
  for (const t of bins.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`) ?? []) {
    const [ax, ay, ad, bx, by, bd, cx, cy, cd] = t as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-9) continue;
    const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den;
    const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den;
    if (u < 0 || v < 0 || u + v > 1) continue;
    if (u * ad + v * bd + (1 - u - v) * cd > depth + NEAR) return true;
  }
  return false;
}

/** The stretches of a line from a to b (both as `see` gives them) that nothing stands in front
 *  of, each as [x, y, x, y] on the picture. `lift` moves the line toward the viewer first: the
 *  middle of a pipe is behind the pipe's own skin. */
export function seen(bins: Map<string, number[][]>, a: readonly number[], b: readonly number[], lift = 0): number[][] {
  const [ax, ay, ad, bx, by, bd] = [a[0] ?? 0, a[1] ?? 0, (a[2] ?? 0) + lift, b[0] ?? 0, b[1] ?? 0, (b[2] ?? 0) + lift];
  const out: number[][] = [];
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
  let from: number | null = null;
  for (let s = 0; s <= n; s++) {
    const t = (s + 0.5) / (n + 1);
    const clear = !hidden(bins, ax + (bx - ax) * t, ay + (by - ay) * t, ad + (bd - ad) * t);
    if (clear && from === null) from = s / (n + 1);
    if ((!clear || s === n) && from !== null) {
      const to = clear ? 1 : s / (n + 1);
      out.push([ax + (bx - ax) * from, ay + (by - ay) * from, ax + (bx - ax) * to, ay + (by - ay) * to]);
      from = null;
    }
  }
  return out;
}
