import type { Pt } from './brush';
import { between, type Rng } from './rng';

/** The course of a river down one mountain, as plain numbers (no drawing), so it can be
 *  checked. Water runs downhill inside the mountain it rises on: it never leaves that
 *  mountain's outline to cross onto another (Juan, 30 November 2026). */

export interface Course {
  /** The middle of the river from source to mouth. */
  mid: Pt[];
  /** Where along it (0..1) the waterfall starts, and how much of it the fall takes. */
  fall: number;
  drop: number;
  half: (v: number) => number;
}

/** The ridge's height at x, read off its points; Infinity outside the mountain. */
export function ridgeAt(top: readonly Pt[], x: number): number {
  for (let i = 1; i < top.length; i++) {
    const [a, b] = [top[i - 1], top[i]];
    if (a && b && x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(1e-6, b[0] - a[0]);
  }
  return Infinity;
}

/** A course from (x0, y0) on the mountain whose ridge is `top` down to the water at y1. It
 *  winds, but at every height it is held inside the mountain's outline at that height. */
export function riverCourse(rng: Rng, top: readonly Pt[], x0: number, y0: number, y1: number, u: number): Course {
  const fall = between(rng, 0.25, 0.45);
  const drop = between(rng, 0.06, 0.12);
  const drift = between(rng, 0.02, 0.09) * u * (rng() < 0.5 ? -1 : 1);
  const swing = between(rng, 0.02, 0.045) * u;
  const phase = between(rng, 0, 6);
  const half = (v: number): number => (0.003 + 0.02 * v * v + (v > 0.88 ? (v - 0.88) * 0.3 : 0)) * u;
  const mid: Pt[] = [];
  for (let j = 0; j <= 40; j++) {
    const v = j / 40;
    // Over [fall, fall + drop] the water falls straight down.
    const run = v < fall ? v : v < fall + drop ? fall : v - drop;
    const y = y0 + (y1 - y0) * v;
    const room = half(v) + 0.012 * u;
    const inside = top.filter((p) => p[1] <= y - 0.01 * u).map((p) => p[0]);
    const [lo, hi] = inside.length ? [Math.min(...inside) + room, Math.max(...inside) - room] : [x0, x0];
    const want = x0 + drift * run + Math.sin(run * 7 + phase) * swing * Math.sqrt(run);
    mid.push([lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, want)), y]);
  }
  return { mid, fall, drop, half };
}

/** Every place a course leaves its mountain: a point above the ridge or beyond its ends. */
export function courseIssues(top: readonly Pt[], mid: readonly Pt[]): string[] {
  const out: string[] = [];
  mid.forEach((p, j) => {
    const ridge = ridgeAt(top, p[0]);
    if (ridge === Infinity) out.push(`point ${j} at x=${p[0].toFixed(1)} is beyond the mountain's ends`);
    else if (p[1] < ridge - 1e-6) out.push(`point ${j} is ${(ridge - p[1]).toFixed(1)} px above the ridge`);
  });
  return out;
}
