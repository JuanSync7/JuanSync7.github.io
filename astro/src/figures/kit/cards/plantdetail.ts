import type { Sketch, V3 } from '../drawing/monoline';

/** The details the plant's buildings are made real with, drawn on the faces the viewer sees (+x and
 *  +z) a hair proud of the wall (R-HL-9): doors with their frames, rows of windows with mullions,
 *  ladders, handrails, roof parapets and the units on a roof. All of it is lines or small solids in
 *  the hidden-line pen, so a building reads by its identity (R-INK-8), never by shading. */

/** A hair: how far a detail stands proud of its face. */
export const HAIR = 0.012;

/** A face of a building the viewer sees: the wall at x = `at` (facing +x), or at z = `at` (+z). */
export type Face = { x: number } | { z: number };

/** A rectangle on a face, from (u0, y0) to (u1, y1), u running along the face (z on an x face,
 *  x on a z face). */
function onFace(
  k: Sketch,
  f: Face,
  u0: number,
  y0: number,
  u1: number,
  y1: number,
  tier: 'edge' | 'soft' | 'faint',
): void {
  if ('x' in f) k.rect('x', f.x + HAIR, y0, u0, y1, u1, tier);
  else k.rect('z', f.z + HAIR, u0, y0, u1, y1, tier);
}

/** A line on a face, from (u0, y0) to (u1, y1). */
function lineOn(
  k: Sketch,
  f: Face,
  u0: number,
  y0: number,
  u1: number,
  y1: number,
  tier: 'edge' | 'soft' | 'faint',
): void {
  const p = (u: number, y: number): V3 => ('x' in f ? [f.x + HAIR, y, u] : [u, y, f.z + HAIR]);
  k.line([p(u0, y0), p(u1, y1)], tier);
}

/** A door: its leaf, the frame round it and the handle's bar, `w` wide and `h` tall, its middle at u. */
export function door(k: Sketch, f: Face, u: number, w = 1, h = 2.1): void {
  onFace(k, f, u - w / 2 - 0.12, 0, u + w / 2 + 0.12, h + 0.12, 'soft');
  onFace(k, f, u - w / 2, 0, u + w / 2, h, 'soft');
  lineOn(k, f, u + w / 2 - 0.18, h * 0.45, u + w / 2 - 0.18, h * 0.55, 'soft');
}

/** A roll-up door: its opening and the slats of the shutter. */
export function shutter(k: Sketch, f: Face, u: number, w: number, h: number): void {
  onFace(k, f, u - w / 2, 0, u + w / 2, h, 'soft');
  for (let y = 0.35; y < h - 0.1; y += 0.35) lineOn(k, f, u - w / 2, y, u + w / 2, y, 'faint');
}

/** A row of windows along a face, each `w` wide and `h` tall, from u0 to u1 at sill height y, with
 *  a mullion down the middle of each. */
export function windows(k: Sketch, f: Face, u0: number, u1: number, y: number, w = 0.8, h = 0.9, gap = 0.45): void {
  const n = Math.max(1, Math.floor((u1 - u0 + gap) / (w + gap)));
  const start = u0 + (u1 - u0 - (n * w + (n - 1) * gap)) / 2;
  for (let i = 0; i < n; i++) {
    const a = start + i * (w + gap);
    onFace(k, f, a, y, a + w, y + h, 'soft');
    lineOn(k, f, a + w / 2, y, a + w / 2, y + h, 'faint');
  }
}

/** A band of glass the length of a face (a control room's view), with its frames. */
export function ribbon(k: Sketch, f: Face, u0: number, u1: number, y0: number, y1: number, pane = 1.1): void {
  onFace(k, f, u0, y0, u1, y1, 'soft');
  for (let u = u0 + pane; u < u1 - 0.2; u += pane) lineOn(k, f, u, y0, u, y1, 'faint');
}

/** A ladder up a wall or a tank, from `from` to `to` (its two rails `wide` apart along `across`),
 *  with a rung every 0.3 m. */
export function ladder(k: Sketch, from: V3, to: V3, across: V3, wide = 0.45): void {
  const half: V3 = [(across[0] * wide) / 2, 0, (across[2] * wide) / 2];
  const at = (p: V3, s: number): V3 => [p[0] + half[0] * s, p[1], p[2] + half[2] * s];
  k.line([at(from, -1), at(to, -1)], 'soft');
  k.line([at(from, 1), at(to, 1)], 'soft');
  const rise = to[1] - from[1];
  for (let y = 0.3; y < rise; y += 0.3) {
    const t = y / rise;
    const p: V3 = [from[0] + (to[0] - from[0]) * t, from[1] + y, from[2] + (to[2] - from[2]) * t];
    k.line([at(p, -1), at(p, 1)], 'faint');
  }
}

/** A handrail along points at a height above them: its top rail and a post at every point. */
export function rail(k: Sketch, pts: V3[], h = 0.9): void {
  k.line(
    pts.map(([x, y, z]): V3 => [x, y + h, z]),
    'faint',
  );
  for (const [x, y, z] of pts)
    k.line(
      [
        [x, y, z],
        [x, y + h, z],
      ],
      'faint',
    );
}

/** A parapet round a flat roof from (x0, z0) to (x1, z1) at height y: a low wall, inside it a step. */
export function parapet(
  k: Sketch,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  y: number,
  t = 0.18,
  h = 0.35,
): void {
  k.box(x0, y, z0, x1, y + h, z0 + t);
  k.box(x0, y, z1 - t, x1, y + h, z1);
  k.box(x0, y, z0 + t, x0 + t, y + h, z1 - t);
  k.box(x1 - t, y, z0 + t, x1, y + h, z1 - t);
}

/** A unit on a roof: a box with its fan's ring on top. */
export function roofUnit(k: Sketch, x: number, y: number, z: number, w = 0.9, d = 0.9, h = 0.6): void {
  k.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2);
  k.circle([x, y + h + HAIR, z], Math.min(w, d) * 0.34, 'y', 'soft', 14);
}

/** A rail of points round a rectangle's edge at height y, inset from it, a post every `step`. */
export function edgePoints(x0: number, z0: number, x1: number, z1: number, y: number, step = 1.2): V3[] {
  const out: V3[] = [];
  const side = (a: V3, b: V3) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step));
    for (let i = 0; i < n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, y, a[2] + ((b[2] - a[2]) * i) / n]);
  };
  side([x0, y, z0], [x1, y, z0]);
  side([x1, y, z0], [x1, y, z1]);
  side([x1, y, z1], [x0, y, z1]);
  side([x0, y, z1], [x0, y, z0]);
  out.push([x0, y, z0]);
  return out;
}
