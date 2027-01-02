import { Matrix4, Quaternion, Vector3 } from 'three';
import { apply, type Pose, type V3 } from './legopose';
import { PLATE, turn, type Piece } from './legoset';

/** Sub-assembly staging on the display apron: computes an upright studs-up build pad right beside
 *  each sub-assembly's target joint, and interpolates a smooth parabolic lift-and-rotate arc onto
 *  its parent hinge or bracket as `dock` goes from 0 to 1. */

export const poseMatrix = (q: Pose): Matrix4 =>
  new Matrix4().set(...(q.r.slice(0, 3) as V3), q.o[0], ...(q.r.slice(3, 6) as V3), q.o[1], ...(q.r.slice(6, 9) as V3), q.o[2], 0, 0, 0, 1); // prettier-ignore

export interface SubStage {
  s0: Vector3;
  q0: Quaternion;
  s1: Vector3;
  q1: Quaternion;
  arc: number;
  cur: Matrix4;
  dock: number;
}

export function buildStages(pieces: Piece[]): Map<string, SubStage> {
  let [mx0, mx1, mz0, mz1] = [Infinity, -Infinity, Infinity, -Infinity];
  pieces.forEach((p) => {
    if (p.sub || p.kind === 'wheel' || p.kind === 'axle') return;
    for (const [u, v] of [
      [0, 0],
      [p.w, p.d],
    ] as const) {
      const [x, z] = turn(p, u, v);
      mx0 = Math.min(mx0, x);
      mx1 = Math.max(mx1, x);
      mz0 = Math.min(mz0, z);
      mz1 = Math.max(mz1, z);
    }
  });
  if (!Number.isFinite(mx0)) [mx0, mx1, mz0, mz1] = [0, 8, 0, 8];
  const [mcx, mcz] = [(mx0 + mx1) / 2, (mz0 + mz1) / 2];
  const bySub = new Map<string, Piece[]>();
  pieces.forEach((p) => p.sub && p.pose && bySub.set(p.sub, [...(bySub.get(p.sub) ?? []), p]));
  const out = new Map<string, SubStage>();
  const clamp = (v: number, lo: number, hi: number): number =>
    lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
  for (const [sub, list] of bySub) {
    const q = list[0]?.pose;
    if (!q) continue;
    let [lx0, lx1, ly0, lz0, lz1] = [Infinity, -Infinity, Infinity, Infinity, -Infinity];
    for (const p of list) {
      ly0 = Math.min(ly0, p.y * PLATE);
      for (const [u, v] of [
        [0, 0],
        [p.w, p.d],
      ] as const) {
        const [x, z] = turn(p, u, v);
        lx0 = Math.min(lx0, x);
        lx1 = Math.max(lx1, x);
        lz0 = Math.min(lz0, z);
        lz1 = Math.max(lz1, z);
      }
    }
    const [lcx, lcz] = [(lx0 + lx1) / 2, (lz0 + lz1) / 2];
    const [wx, wy, wz] = apply(q, [lcx, ly0, lcz]);
    const yaw = Math.round(Math.atan2(-(q.r[6] ?? 0), q.r[0] ?? 1) / (Math.PI / 2)) * (Math.PI / 2);
    const odd = Math.abs(Math.sin(yaw)) > 0.5;
    const [hw, hd] = [odd ? (lz1 - lz0) / 2 : (lx1 - lx0) / 2, odd ? (lx1 - lx0) / 2 : (lz1 - lz0) / 2];
    const alongX =
      Math.abs(wx - mcx) / Math.max(1, (mx1 - mx0) / 2) >= Math.abs(wz - mcz) / Math.max(1, (mz1 - mz0) / 2);
    const sx = alongX ? (wx < mcx ? mx0 - hw - 1.4 : mx1 + hw + 1.4) : clamp(wx, mx0 + hw, mx1 - hw);
    const sz = alongX ? clamp(wz, mz0 + hd, mz1 - hd) : wz < mcz ? mz0 - hd - 1.4 : mz1 + hd + 1.4;
    const q0 = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);
    const off = new Vector3(lcx, ly0, lcz).applyQuaternion(q0);
    const s0 = new Vector3(sx - off.x, -off.y, sz - off.z);
    const tMat = poseMatrix(q);
    const q1 = new Quaternion().setFromRotationMatrix(tMat);
    const s1 = new Vector3(q.o[0], q.o[1], q.o[2]);
    out.set(sub, { s0, q0, s1, q1, arc: Math.max(2.4, wy * 0.45 + 1.4), cur: tMat.clone(), dock: 1 });
  }
  return out;
}
