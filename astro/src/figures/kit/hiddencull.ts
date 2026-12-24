import type { Baked, Layer } from './drawing/monodraw';
import type { Tier } from './drawing/monoline';
import { depthField, toView, type DepthField } from './hiddendepth';

/** Hides, at the site's build, every stretch of line that a plate hides. The GPU hides a line by
 *  depth, but the pen pushes every plate back by about a pixel's worth of its own slope so a part's
 *  outline is never lost in its face, and a line that close behind a face shows through it (the
 *  back edges of a thin board drawn across its top). So the stretches that a still plate hides are
 *  removed from the still lines here; only moving parts are left to the depth buffer. */

/** A line within this depth of the nearest plate is on that plate, and drawn (metres). */
export const ON = 2e-4;

/** Is the point (x, y, z) seen, or hidden by a plate of `field`? */
export function seen(field: DepthField, x: number, y: number, z: number): boolean {
  const [u, v, d] = toView(x, y, z);
  return field.front(u, v).depth - d <= ON;
}

/** `segs` (x, y, z, x, y, z per segment) with every stretch hidden by `field` removed, judged at
 *  points no more than `step` apart. Returns the kept segments and the length removed. */
export function cullSegments(segs: Float32Array, field: DepthField, step: number): { kept: number[]; cut: number } {
  const kept: number[] = [];
  let cut = 0;
  for (let i = 0; i + 5 < segs.length; i += 6) {
    const a = [segs[i] ?? 0, segs[i + 1] ?? 0, segs[i + 2] ?? 0];
    const b = [segs[i + 3] ?? 0, segs[i + 4] ?? 0, segs[i + 5] ?? 0];
    const len = Math.hypot((b[0] ?? 0) - (a[0] ?? 0), (b[1] ?? 0) - (a[1] ?? 0), (b[2] ?? 0) - (a[2] ?? 0));
    const n = Math.max(1, Math.ceil(len / step));
    const at = (t: number): number[] => a.map((p, k) => p + ((b[k] ?? 0) - p) * t);
    const vis: boolean[] = [];
    for (let s = 0; s < n; s++) {
      const [x, y, z] = at((s + 0.5) / n);
      vis.push(seen(field, x ?? 0, y ?? 0, z ?? 0));
    }
    if (vis.every(Boolean)) {
      kept.push(...a, ...b);
      continue;
    }
    // Each run of seen points becomes a segment, cut where the line crosses behind a plate (found
    // by halving the gap between a seen point and a hidden one).
    const edge = (lo: number, hi: number, loSeen: boolean): number => {
      for (let k = 0; k < 12; k++) {
        const mid = (lo + hi) / 2;
        const [x, y, z] = at(mid);
        if (seen(field, x ?? 0, y ?? 0, z ?? 0) === loSeen) lo = mid;
        else hi = mid;
      }
      return loSeen ? lo : hi;
    };
    let s = 0;
    while (s < n) {
      if (!vis[s]) {
        cut += len / n;
        s++;
        continue;
      }
      let e = s;
      while (e + 1 < n && vis[e + 1]) e++;
      const t0 = s === 0 ? 0 : edge((s + 0.5) / n, (s - 0.5) / n, true);
      const t1 = e === n - 1 ? 1 : edge((e + 0.5) / n, (e + 1.5) / n, true);
      kept.push(...at(t0), ...at(t1));
      s = e + 1;
    }
  }
  return { kept, cut };
}

/** The layer's lines with what `field` hides removed. */
export function cullLayer(layer: Layer, field: DepthField, step: number): { layer: Layer; cut: number } {
  const line: Layer['line'] = {};
  let cut = 0;
  for (const [tier, segs] of Object.entries(layer.line) as [Tier, Float32Array | undefined][]) {
    if (!segs) continue;
    const r = cullSegments(segs, field, step);
    cut += r.cut;
    if (r.kept.length) line[tier] = Float32Array.from(r.kept);
  }
  return { layer: { fill: layer.fill, line }, cut };
}

/** A baked scene with its still lines culled against its still plates. Moving parts keep all their
 *  lines: what hides them changes as they move, so the depth buffer judges them. */
export function cullBaked(b: Baked, step: number): { baked: Baked; cut: number; field: DepthField } {
  const field = depthField([{ layer: b.root, at: [0, 0, 0] }]);
  const r = cullLayer(b.root, field, step);
  return { baked: { root: r.layer, lives: b.lives }, cut: r.cut, field };
}
