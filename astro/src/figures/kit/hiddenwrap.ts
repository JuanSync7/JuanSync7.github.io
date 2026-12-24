import { Group, Matrix4, Vector3 } from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import type { Baked, Drawing, Layer } from './drawing/monodraw';
import { LIMITS } from './hidden-parts/index.ts';
import { RIGHT, UP } from './hiddenview';

/** The frame check on a loop's wrap (the owner, 11 December 2026: "it should not suddenly restart meaning the
 *  animation loop at start at end need to be side by side frames"). The scene is posed as its own `move` poses
 *  it, `wrapStep` seconds before its cycle ends and `wrapStep` after it starts, and each moving part's lines
 *  are put on the phone card (`phoneCard` px across the frame). Between the two no line endpoint may move more
 *  than `wrapMove` px, at most `wrapDrawn` px of line may appear or go, and no part may come or go. A part's
 *  endpoints are compared as a set, each to the nearest of the other frame, so a wheel that has turned a whole
 *  tooth reads as the same drawing. The limits are the parts library's (kit/hidden-parts/limits.ts). */

export interface Wrap {
  /** Each moving part that changed across the wrap: how far its lines moved (phone px), how much line
   *  appeared or went (phone px), and whether it was drawn on one side only. */
  parts: { name: string; move: number; drawn: number; popped: boolean }[];
}

interface Pose {
  m: Matrix4;
  shown: boolean;
  /** The share of its lines a reveal has drawn. */
  share: number;
}

/** How many lines the probe a pose reads a reveal from is told it holds. */
const PROBE_LINES = 1000;

/** Every moving part as `move` poses it at t: a group to place, with a probe line set the pen's `reveal` cuts. */
function poseAt(move: (d: Drawing, t: number) => void, baked: Baked, t: number): Map<string, Pose> {
  const root = new Group();
  const moving = new Map<string, Group>();
  const probes = new Map<string, LineSegmentsGeometry>();
  for (const l of baked.lives) {
    const g = new Group();
    g.position.set(...l.pivot);
    const geo = new LineSegmentsGeometry().setPositions(new Float32Array(PROBE_LINES * 6));
    g.add(new LineSegments2(geo));
    root.add(g);
    moving.set(l.name, g);
    probes.set(l.name, geo);
  }
  move({ root, moving, fit: () => undefined, spots: () => { throw new Error('a looped scene draws no signal spots'); } }, t); // prettier-ignore
  root.updateMatrixWorld(true);
  const out = new Map<string, Pose>();
  for (const [name, g] of moving) {
    const n = probes.get(name)?.instanceCount ?? PROBE_LINES;
    out.set(name, { m: g.matrixWorld.clone(), shown: g.visible, share: Math.min(1, n / PROBE_LINES) });
  }
  return out;
}

/** The first `count` segments of each tier of a layer, posed and put on the card: [x, y] per endpoint. */
function onCard(
  layer: Layer,
  pose: Pose,
  px: number,
  from: (n: number) => number,
  to: (n: number) => number,
): number[][] {
  const v = new Vector3();
  const out: number[][] = [];
  for (const a of Object.values(layer.line)) {
    if (!a) continue;
    const n = a.length / 6;
    for (let i = from(n) * 2; i < to(n) * 2; i++) {
      v.set(a[i * 3] ?? 0, a[i * 3 + 1] ?? 0, a[i * 3 + 2] ?? 0).applyMatrix4(pose.m);
      out.push([v.dot(RIGHT) * px, v.dot(UP) * px]);
    }
  }
  return out;
}

/** The farthest any point of `a` is from the nearest point of `b`. */
function farthest(a: number[][], b: number[][]): number {
  let worst = 0;
  for (const p of a) {
    let near = Infinity;
    for (const q of b) near = Math.min(near, Math.hypot((p[0] ?? 0) - (q[0] ?? 0), (p[1] ?? 0) - (q[1] ?? 0)));
    worst = Math.max(worst, near);
  }
  return worst;
}

/** What changes across the wrap of a loop `cycle` seconds long, drawn `span` world units across. */
export function wrapOf(move: (d: Drawing, t: number) => void, baked: Baked, cycle: number, span: number): Wrap {
  const px = LIMITS.phoneCard / span;
  const [before, after] = [poseAt(move, baked, cycle - LIMITS.wrapStep), poseAt(move, baked, LIMITS.wrapStep)];
  const parts: Wrap['parts'] = [];
  for (const l of baked.lives) {
    const [a, b] = [before.get(l.name), after.get(l.name)];
    if (!a || !b) continue;
    const drawnAt = (p: Pose): number => (p.shown ? p.share : 0);
    const [less, more] = drawnAt(a) <= drawnAt(b) ? [a, b] : [b, a];
    const cut = (p: Pose) => (n: number) => Math.round(drawnAt(p) * n);
    const [pa, pb] = [onCard(l.layer, a, px, () => 0, cut(less)), onCard(l.layer, b, px, () => 0, cut(less))];
    const extra = onCard(l.layer, more, px, cut(less), cut(more));
    let drawn = 0;
    for (let i = 0; i + 1 < extra.length; i += 2) drawn += Math.hypot((extra[i]?.[0] ?? 0) - (extra[i + 1]?.[0] ?? 0), (extra[i]?.[1] ?? 0) - (extra[i + 1]?.[1] ?? 0)); // prettier-ignore
    const part = {
      name: l.name,
      move: Math.max(farthest(pa, pb), farthest(pb, pa)),
      drawn,
      popped: a.shown !== b.shown,
    };
    if (part.move > 0 || part.drawn > 0 || part.popped) parts.push(part);
  }
  return { parts };
}

/** Every way the loop does not close (code `wrap`); none when the two frames sit side by side. */
export function wrapIssues(w: Wrap, cycle: number): string[] {
  const [t0, t1] = [(cycle - LIMITS.wrapStep).toFixed(3), LIMITS.wrapStep.toFixed(3)];
  const out: string[] = [];
  for (const p of w.parts) {
    if (p.popped) out.push(`[wrap] ${p.name} is drawn on one side of the wrap only (${t0} s against ${t1} s): nothing is popped in or out of a loop`); // prettier-ignore
    if (p.move > LIMITS.wrapMove) out.push(`[wrap] ${p.name} jumps ${p.move.toFixed(1)} px across the wrap (${t0} s against ${t1} s; at most ${LIMITS.wrapMove} px on the ${LIMITS.phoneCard} px card): close its track, the last key’s value the first’s, or a whole period on`); // prettier-ignore
    if (p.drawn > LIMITS.wrapDrawn) out.push(`[wrap] ${p.drawn.toFixed(1)} px of ${p.name}’s lines appear or go across the wrap (at most ${LIMITS.wrapDrawn} px): draw them out as they were drawn in`); // prettier-ignore
  }
  return out;
}
