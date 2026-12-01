import type { Layer } from './drawing/monodraw';
import type { V3 } from './drawing/monoline';
import { DIR, RIGHT, UP } from './hiddenview';

/** The depth of a hidden-line scene's plates as seen along the view: for any point on screen, how
 *  near the nearest plate is and how steeply it turns away. What the GPU's depth buffer does with
 *  a pushed-back plate, worked out exactly here, so the build can hide lines and the checks can
 *  measure them (kit/hiddencull.ts, kit/hiddencheck.ts). Depth grows toward the viewer. */

/** Where a world point lands: [right, up, depth]. */
export const toView = (x: number, y: number, z: number): V3 => [
  x * RIGHT.x + y * RIGHT.y + z * RIGHT.z,
  x * UP.x + y * UP.y + z * UP.z,
  x * DIR.x + y * DIR.y + z * DIR.z,
];

export interface Front {
  /** The nearest plate's depth here, or -Infinity where no plate covers the point. */
  depth: number;
  /** How fast that plate's depth changes across the screen: depth per unit of screen. */
  slope: number;
}

export interface DepthField {
  front(u: number, v: number): Front;
  triangles: number;
}

const CELLS = 384;

/** The plates of `layers` (each moved by its offset) as a depth field. */
export function depthField(layers: { layer: Layer; at: V3 }[]): DepthField {
  const t: number[] = [];
  for (const { layer, at } of layers)
    for (const fill of ['ground', 'signal'] as const) {
      const a = layer.fill[fill];
      if (!a) continue;
      for (let i = 0; i + 2 < a.length; i += 3)
        t.push(...toView((a[i] ?? 0) + at[0], (a[i + 1] ?? 0) + at[1], (a[i + 2] ?? 0) + at[2]));
    }
  const tri = Float64Array.from(t);
  const n = tri.length / 9;
  let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < tri.length; i += 3) {
    const [u, v] = [tri[i] ?? 0, tri[i + 1] ?? 0];
    [u0, u1, v0, v1] = [Math.min(u0, u), Math.max(u1, u), Math.min(v0, v), Math.max(v1, v)];
  }
  const [cw, ch] = [(u1 - u0) / CELLS || 1, (v1 - v0) / CELLS || 1];
  const grid: number[][] = Array.from({ length: CELLS * CELLS }, () => []);
  const slope = new Float64Array(n);
  const det = new Float64Array(n);
  const cell = (x: number, lo: number, size: number): number =>
    Math.min(CELLS - 1, Math.max(0, Math.floor((x - lo) / size)));
  for (let k = 0; k < n; k++) {
    const o = k * 9;
    const [au, av, ad, bu, bv, bd, cu, cv, cd] = Array.from(tri.subarray(o, o + 9));
    const D = ((bu ?? 0) - (au ?? 0)) * ((cv ?? 0) - (av ?? 0)) - ((cu ?? 0) - (au ?? 0)) * ((bv ?? 0) - (av ?? 0));
    det[k] = D;
    // A plate seen edge-on covers no point on screen: it hides nothing.
    if (Math.abs(D) < 1e-14) continue;
    const [eu, ev, ed, fu, fv, fd] = [
      (bu ?? 0) - (au ?? 0),
      (bv ?? 0) - (av ?? 0),
      (bd ?? 0) - (ad ?? 0),
      (cu ?? 0) - (au ?? 0),
      (cv ?? 0) - (av ?? 0),
      (cd ?? 0) - (ad ?? 0),
    ];
    slope[k] = Math.max(Math.abs((ed * fv - fd * ev) / D), Math.abs((eu * fd - fu * ed) / D));
    const us = [au ?? 0, bu ?? 0, cu ?? 0];
    const vs = [av ?? 0, bv ?? 0, cv ?? 0];
    for (let i = cell(Math.min(...us), u0, cw); i <= cell(Math.max(...us), u0, cw); i++)
      for (let j = cell(Math.min(...vs), v0, ch); j <= cell(Math.max(...vs), v0, ch); j++) grid[i * CELLS + j]?.push(k);
  }
  const front = (u: number, v: number): Front => {
    const out: Front = { depth: -Infinity, slope: 0 };
    if (u < u0 || u > u1 || v < v0 || v > v1) return out;
    for (const k of grid[cell(u, u0, cw) * CELLS + cell(v, v0, ch)] ?? []) {
      const D = det[k] ?? 0;
      if (Math.abs(D) < 1e-14) continue;
      const o = k * 9;
      const [au, av, ad] = [tri[o] ?? 0, tri[o + 1] ?? 0, tri[o + 2] ?? 0];
      const [eu, ev, ed] = [(tri[o + 3] ?? 0) - au, (tri[o + 4] ?? 0) - av, (tri[o + 5] ?? 0) - ad];
      const [fu, fv, fd] = [(tri[o + 6] ?? 0) - au, (tri[o + 7] ?? 0) - av, (tri[o + 8] ?? 0) - ad];
      const l1 = ((u - au) * fv - fu * (v - av)) / D;
      const l2 = (eu * (v - av) - (u - au) * ev) / D;
      if (l1 < -1e-9 || l2 < -1e-9 || l1 + l2 > 1 + 1e-9) continue;
      const d = ad + l1 * ed + l2 * fd;
      if (d > out.depth) [out.depth, out.slope] = [d, slope[k] ?? 0];
    }
    return out;
  };
  return { front, triangles: n };
}
