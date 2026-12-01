// One source: the experience vault's Playbooks/drawing/kernel. A project's copy is synced from it, never edited.
import { Box3, Vector3, type BufferGeometry } from 'three';
import { posOf } from './clash';

/** A part as its triangles, for the tests `union.ts` makes of it: whether a point is on its
 *  surface or inside it, where a ray crosses it, and where two of its triangles meet another's. */

/** A part as triangles in the scene's frame, with its box. */
export interface Solid {
  tris: Float32Array;
  box: Box3;
}

export function solidOf(geo: BufferGeometry): Solid {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const tris = Float32Array.from(posOf(g).array);
  if (g !== geo) g.dispose();
  return { tris, box: new Box3().setFromArray(tris) };
}

/** The triangle `tri` last loaded, and scratch vectors. */
export const [A, B, C, P, Q, E1, E2, H, S, T] = Array.from({ length: 10 }, () => new Vector3());
export const tri = (s: Solid, i: number): void => {
  A.fromArray(s.tris, i * 9);
  B.fromArray(s.tris, i * 9 + 3);
  C.fromArray(s.tris, i * 9 + 6);
};
export const count = (s: Solid): number => s.tris.length / 9;

/** Where the ray from o along d crosses triangle ABC (as last loaded), or -1. */
export function cross(o: Vector3, d: Vector3): number {
  E1.subVectors(B, A);
  E2.subVectors(C, A);
  H.crossVectors(d, E2);
  const a = E1.dot(H);
  if (Math.abs(a) < 1e-14) return -1;
  S.subVectors(o, A);
  const u = S.dot(H) / a;
  if (u < 0 || u > 1) return -1;
  T.crossVectors(S, E1);
  const v = d.dot(T) / a;
  if (v < 0 || u + v > 1) return -1;
  return E2.dot(T) / a;
}

/** The distance from p to triangle ABC (as last loaded). */
function toTri(p: Vector3): number {
  // Ericson, Real-Time Collision Detection 5.1.5.
  const ab = E1.subVectors(B, A);
  const ac = E2.subVectors(C, A);
  const ap = S.subVectors(p, A);
  const d1 = ab.dot(ap);
  const d2 = ac.dot(ap);
  if (d1 <= 0 && d2 <= 0) return p.distanceTo(A);
  const bp = T.subVectors(p, B);
  const d3 = ab.dot(bp);
  const d4 = ac.dot(bp);
  if (d3 >= 0 && d4 <= d3) return p.distanceTo(B);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return p.distanceTo(H.copy(A).addScaledVector(ab, d1 / (d1 - d3)));
  const cp = P.subVectors(p, C);
  const d5 = ab.dot(cp);
  const d6 = ac.dot(cp);
  if (d6 >= 0 && d5 <= d6) return p.distanceTo(C);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return p.distanceTo(H.copy(A).addScaledVector(ac, d2 / (d2 - d6)));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0)
    return p.distanceTo(H.copy(B).addScaledVector(Q.subVectors(C, B), (d4 - d3) / (d4 - d3 + (d5 - d6))));
  const den = 1 / (va + vb + vc);
  return p.distanceTo(
    H.copy(A)
      .addScaledVector(ab, vb * den)
      .addScaledVector(ac, vc * den),
  );
}

/** A ray direction no axis-aligned model lines up with, so a ray never runs along a face. */
const RAY = new Vector3(0.5773, 0.5774, 0.5776).normalize();

/** Whether p is on s's surface (within eps). */
export function onSurface(p: Vector3, s: Solid, eps: number): boolean {
  if (s.box.distanceToPoint(p) > eps) return false;
  for (let i = 0; i < count(s); i++) {
    tri(s, i);
    if (toTri(p) <= eps) return true;
  }
  return false;
}

/** How far p is from s's surface, or Infinity when s's box is further than `cap`. */
export function distTo(p: Vector3, s: Solid, cap: number): number {
  if (s.box.distanceToPoint(p) > cap) return Infinity;
  let d = Infinity;
  for (let i = 0; i < count(s); i++) {
    tri(s, i);
    d = Math.min(d, toTri(p));
  }
  return d;
}

/** Whether p is inside s or on its surface: the ray from p crosses it an odd number of times. */
export function covered(p: Vector3, s: Solid, eps: number): boolean {
  if (s.box.distanceToPoint(p) > eps) return false;
  return onSurface(p, s, eps) || inside(p, s);
}

/** Whether p is inside s: the ray from p crosses it an odd number of times. */
export function inside(p: Vector3, s: Solid): boolean {
  if (!s.box.containsPoint(p)) return false;
  let n = 0;
  for (let i = 0; i < count(s); i++) {
    tri(s, i);
    if (cross(p, RAY) > 0) n++;
  }
  return n % 2 === 1;
}

/** The segment where triangles ta of s and tb of o cross, with each one's normal, or null. */
export function meet(
  s: Solid,
  i: number,
  o: Solid,
  j: number,
): { a: Vector3; b: Vector3; na: Vector3; nb: Vector3 } | null {
  tri(s, i);
  const [a0, a1, a2] = [A.clone(), B.clone(), C.clone()];
  tri(o, j);
  const [b0, b1, b2] = [A.clone(), B.clone(), C.clone()];
  const na = new Vector3().subVectors(a1, a0).cross(new Vector3().subVectors(a2, a0)).normalize();
  const nb = new Vector3().subVectors(b1, b0).cross(new Vector3().subVectors(b2, b0)).normalize();
  if (!Number.isFinite(na.x) || !Number.isFinite(nb.x) || Math.abs(na.dot(nb)) > 1 - 1e-9) return null;
  // Each triangle's piece on the other's plane, then where the two pieces overlap along the line.
  const piece = (t: Vector3[], n: Vector3, p0: Vector3): Vector3[] => {
    const s0 = t.map((v) => n.dot(new Vector3().subVectors(v, p0)));
    const pts: Vector3[] = [];
    for (let k = 0; k < 3; k++) {
      const [u, w] = [s0[k] ?? 0, s0[(k + 1) % 3] ?? 0];
      const [pu, pw] = [t[k] ?? p0, t[(k + 1) % 3] ?? p0];
      if (u === 0) pts.push(pu.clone());
      if ((u < 0 && w > 0) || (u > 0 && w < 0)) pts.push(new Vector3().lerpVectors(pu, pw, u / (u - w)));
    }
    return pts.length >= 2 ? pts : [];
  };
  const pa = piece([a0, a1, a2], nb, b0);
  const pb = piece([b0, b1, b2], na, a0);
  if (!pa.length || !pb.length) return null;
  const dir = new Vector3().crossVectors(na, nb).normalize();
  const span = (ps: Vector3[]): [number, number] => {
    const t = ps.map((p) => p.dot(dir));
    return [Math.min(...t), Math.max(...t)];
  };
  const [[s0, s1], [t0, t1]] = [span(pa), span(pb)];
  const [lo, hi] = [Math.max(s0, t0), Math.min(s1, t1)];
  if (hi - lo <= 0) return null;
  const base = pa[0] ?? a0;
  const at = (t: number): Vector3 => base.clone().addScaledVector(dir, t - base.dot(dir));
  return { a: at(lo), b: at(hi), na, nb };
}
