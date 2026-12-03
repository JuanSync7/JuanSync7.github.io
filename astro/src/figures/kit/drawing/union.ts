// One source: the experience vault's Playbooks/drawing/kernel. A project's copy is synced from it, never edited.
import { Box3, Vector3 } from 'three';
import { A, B, C, count, covered, cross, distTo, inside, meet, onSurface, Q, tri, type Solid } from './solids';

export { solidOf, type Solid } from './solids';

/** Draws the parts of one object as the one solid they make (R-DRW-23): their union.
 *
 *  A thing is often modelled as blocks that stand in each other, a wing run into the main range,
 *  a tower rising through a roof, two blocks of an L, because blocks are easy to place. Drawn part
 *  by part, the blocks show: an edge of one carries on across the other's roof where the two are
 *  flush, and where a wing meets a wall there is no line at all. An object marked `union`
 *  (`Sketch.object(name, draw, { union: true })`) is drawn as a draughtsman draws the building:
 *
 *  - every line of a part is cut where it runs inside a sibling part or along its surface;
 *  - a seam is drawn where the surfaces of two parts meet at a crease (a wing meeting a wall, a
 *    tower leaving a roof), and none where they run on as one plane (two flush roofs, the end
 *    of one block against the end of the next);
 *  - nothing else changes: the plates stay as they are, the depth buffer hides what is behind.
 *
 *  `unionLeaks` is the check: the lines of a drawn union that still lie inside or along a sibling. */

const coveredBy = (p: Vector3, others: Solid[], eps: number): boolean => others.some((o) => covered(p, o, eps));

/** The pieces of segment ab that no solid of `others` covers, as segment ends. */
export function clip(
  a: Vector3,
  b: Vector3,
  others: Solid[],
  eps: number,
  out: number[],
  hidden: (p: Vector3) => boolean = (p) => coveredBy(p, others, eps),
  reach = eps,
): void {
  const len = a.distanceTo(b);
  if (len < eps) return;
  // Only a solid whose box the segment's own box meets can hide any of it.
  SEG.setFromPoints([a, b]).expandByScalar(reach);
  const near = others.filter((o) => o.box.intersectsBox(SEG));
  if (!near.length) return void out.push(a.x, a.y, a.z, b.x, b.y, b.z);
  // Cut where it crosses a face, and at eight even steps for where it runs along one.
  const ts = new Set<number>([0, 1]);
  for (let k = 1; k < 8; k++) ts.add(k / 8);
  const d = Q.subVectors(b, a).clone();
  for (const o of near)
    for (let i = 0; i < count(o); i++) {
      tri(o, i);
      const t = cross(a, d);
      if (t > 0 && t < 1) ts.add(t);
    }
  const at = (t: number): Vector3 => new Vector3().lerpVectors(a, b, t);
  const cut = [...ts].sort((x, y) => x - y);
  const free = cut.slice(1).map((t, i) => !hidden(at(((cut[i] ?? 0) + t) / 2)));
  // Where a run along a face ends between two steps, find the end by halving.
  for (let i = 1; i < free.length; i++) {
    if (free[i] === free[i - 1]) continue;
    let [lo, hi] = [((cut[i - 1] ?? 0) + (cut[i] ?? 0)) / 2, ((cut[i] ?? 0) + (cut[i + 1] ?? 1)) / 2];
    for (let k = 0; k < 16; k++) {
      const mid = (lo + hi) / 2;
      if (!hidden(at(mid)) === free[i - 1]) lo = mid;
      else hi = mid;
    }
    cut[i] = (lo + hi) / 2;
  }
  let start = -1;
  for (let i = 0; i <= free.length; i++) {
    if (i < free.length && free[i]) {
      if (start < 0) start = cut[i] ?? 0;
    } else if (start >= 0) {
      const [p, q] = [at(start), at(cut[i] ?? 1)];
      if (p.distanceTo(q) > eps) out.push(p.x, p.y, p.z, q.x, q.y, q.z);
      start = -1;
    }
  }
}

const SEG = new Box3();

/** Whether triangle j of `tris` can touch box `b`: a quick cull before `meet`. */
function overlaps(b: Box3, tris: Float32Array, j: number): boolean {
  for (let ax = 0; ax < 3; ax++) {
    const [v0, v1, v2] = [tris[j * 9 + ax] ?? 0, tris[j * 9 + 3 + ax] ?? 0, tris[j * 9 + 6 + ax] ?? 0];
    const [lo, hi] = ax === 0 ? [b.min.x, b.max.x] : ax === 1 ? [b.min.y, b.max.y] : [b.min.z, b.max.z];
    if (Math.max(v0, v1, v2) < lo || Math.min(v0, v1, v2) > hi) return false;
  }
  return true;
}

/** Whether the face with normal n, beside the seam at m running along dir, is still part of the
 *  union's surface there: a step off the seam across that face lands on its own solid and on no
 *  sibling. */
function shows(m: Vector3, dir: Vector3, n: Vector3, own: Solid, rest: Solid[], step: number, eps: number): boolean {
  const across = new Vector3().crossVectors(n, dir).normalize();
  return [-1, 1].some((sg) => {
    const q = m.clone().addScaledVector(across, sg * step);
    return onSurface(q, own, step * 0.5) && !coveredBy(q, rest, eps);
  });
}

/** The lines of a union: each part's lines (`edges[i]`, segment ends) cut by its siblings, and
 *  the seams where two parts meet at a crease. */
export function unite(solids: Solid[], edges: number[][]): { kept: number[][]; seams: number[] } {
  const all = new Box3();
  solids.forEach((s) => all.union(s.box));
  const size = all.getSize(new Vector3()).length() || 1;
  const [eps, step] = [size * 2e-5, size * 2e-3];
  const kept = edges.map((e, i) => {
    const out: number[] = [];
    const others = solids.filter((_, j) => j !== i);
    for (let k = 0; k + 5 < e.length; k += 6)
      clip(new Vector3(e[k], e[k + 1], e[k + 2]), new Vector3(e[k + 3], e[k + 4], e[k + 5]), others, eps, out);
    return out;
  });
  const seams: number[] = [];
  for (let i = 0; i < solids.length; i++)
    for (let j = i + 1; j < solids.length; j++) {
      const [s, o] = [solids[i], solids[j]];
      if (!s || !o || !s.box.intersectsBox(o.box)) continue;
      const rest = solids.filter((_, k) => k !== i && k !== j);
      const restI = solids.filter((_, k) => k !== i);
      const restJ = solids.filter((_, k) => k !== j);
      const tb = new Box3();
      for (let a = 0; a < count(s); a++) {
        tri(s, a);
        tb.setFromPoints([A, B, C]);
        if (!tb.intersectsBox(o.box)) continue;
        for (let b = 0; b < count(o); b++) {
          if (!overlaps(tb, o.tris, b)) continue;
          const hit = meet(s, a, o, b);
          if (!hit) continue;
          const pieces: number[] = [];
          clip(hit.a, hit.b, rest, eps, pieces);
          const dir = new Vector3().subVectors(hit.b, hit.a).normalize();
          for (let k = 0; k + 5 < pieces.length; k += 6) {
            const m = new Vector3(
              ((pieces[k] ?? 0) + (pieces[k + 3] ?? 0)) / 2,
              ((pieces[k + 1] ?? 0) + (pieces[k + 4] ?? 0)) / 2,
              ((pieces[k + 2] ?? 0) + (pieces[k + 5] ?? 0)) / 2,
            );
            if (shows(m, dir, hit.na, s, restI, step, eps) && shows(m, dir, hit.nb, o, restJ, step, eps))
              seams.push(...pieces.slice(k, k + 6));
          }
        }
      }
    }
  return { kept, seams };
}

/** A union's detail lines (a window, a parapet line, drawn a hair proud of a face), cut where they
 *  run inside one of its parts, or where they sit as near a second part's surface as the nearest
 *  one's: on a surface two parts share, as a parapet over two flush roofs. */
export function detail(lines: number[], solids: Solid[]): number[] {
  const all = new Box3();
  solids.forEach((s) => all.union(s.box));
  const size = all.getSize(new Vector3()).length() || 1;
  const [eps, cap] = [size * 2e-5, size * 0.05];
  const hidden = (p: Vector3): boolean => {
    if (solids.some((s) => inside(p, s))) return true;
    const [d1 = Infinity, d2 = Infinity] = solids.map((s) => distTo(p, s, cap)).sort((x, y) => x - y);
    return d2 <= d1 * 2 + eps;
  };
  const out: number[] = [];
  for (let k = 0; k + 5 < lines.length; k += 6)
    clip(
      new Vector3(lines[k], lines[k + 1], lines[k + 2]),
      new Vector3(lines[k + 3], lines[k + 4], lines[k + 5]),
      solids,
      eps,
      out,
      hidden,
      cap,
    );
  return out;
}

/** The check: segments of a union's drawn lines (segment ends) whose middle lies inside or along
 *  one of `solids` other than the part they were drawn for. `owner[k]` is the part segment k
 *  belongs to, or -1 for a seam (which lies on two parts by nature, and is held by `unite`). */
export function unionLeaks(solids: Solid[], lines: number[], owner: number[]): number {
  const all = new Box3();
  solids.forEach((s) => all.union(s.box));
  const eps = (all.getSize(new Vector3()).length() || 1) * 1e-5;
  let n = 0;
  for (let k = 0; k * 6 + 5 < lines.length; k++) {
    const who = owner[k] ?? -1;
    if (who < 0) continue;
    const m = new Vector3(
      ((lines[k * 6] ?? 0) + (lines[k * 6 + 3] ?? 0)) / 2,
      ((lines[k * 6 + 1] ?? 0) + (lines[k * 6 + 4] ?? 0)) / 2,
      ((lines[k * 6 + 2] ?? 0) + (lines[k * 6 + 5] ?? 0)) / 2,
    );
    if (solids.some((s, i) => i !== who && covered(m, s, eps))) n++;
  }
  return n;
}
