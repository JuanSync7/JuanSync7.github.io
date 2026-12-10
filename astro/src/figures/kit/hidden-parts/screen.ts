// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import { cornersOf, type Mark } from './measure.ts';
import { axisOf, isShown, valueAt, type Track } from './motion.ts';
import type { Tier, V3 } from './pen.ts';

/** How much of the card a scene's motion changes between the two frames the site's figure audit compares,
 *  estimated from the spec before anything is drawn: every moving piece is posed at each frame, seen from the
 *  site's one view and painted with the still parts on a grid the card's size, far to near (a plate covers
 *  what is behind it, outlines by their tier's brightness, signal plates solid), and the two grids are
 *  compared as the audit compares its two pictures (the mean change of a cell). Boxes stand for the solids
 *  and their depth is their centre's, so it is rough; the check asks for a margin. */

/** The site's view of every hidden-line scene: from the front right, 30° above the floor (kit/hiddenview.ts). */
const C = Math.SQRT1_2 * Math.cos(Math.PI / 6);
const DIR: V3 = [C, 0.5, C];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: V3): V3 => v.map((x) => x / Math.hypot(...v)) as V3;
const RIGHT = unit(cross([0, 1, 0], DIR));
const UP = unit(cross(DIR, RIGHT));
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** How bright a line of each tier is over the ground, and a signal fill (the share of full white it changes). */
const INK: Record<Tier, number> = { edge: 0.9, soft: 0.5, faint: 0.22, hot: 0.6 };
const SIGNAL = 0.5;

/** A mover posed at a time: shown or gone, how far it is shifted, its turn about x, y and z, its height's
 *  share, and the share of its lines a reveal has drawn. */
interface Pose {
  shown: boolean;
  shift: V3;
  turn: V3;
  scale: number;
  reveal: number;
}

/** A mover's pose at u seconds into the cycle, as the package's `play` sets it. */
function poseOf(tracks: readonly Track[], yaw: number, u: number): Pose {
  const pose: Pose = { shown: true, shift: [0, 0, 0], turn: [0, 0, 0], scale: 1, reveal: 1 };
  for (const tr of tracks) {
    const v = valueAt(tr.keys, u);
    const shown = isShown(tr, u);
    const axis = axisOf(tr.channel.slice(-1) as 'X' | 'Y' | 'Z', yaw);
    if (tr.channel === 'reveal') pose.reveal = shown ? Math.min(1, Math.max(0, v)) : 0;
    else if (tr.channel === 'scaleY') {
      pose.scale = Math.max(LIMITS.scaleMin, v);
      pose.shown &&= shown && v > LIMITS.scaleMin;
    } else if (tr.channel.startsWith('move')) {
      pose.shift = pose.shift.map((d, i) => d + (axis[i] ?? 0) * v) as V3;
      pose.shown &&= shown;
    } else {
      const i = axis.findIndex((a) => a !== 0);
      pose.turn[i] = (axis[i] ?? 1) * v;
      pose.shown &&= shown;
    }
  }
  return pose;
}

/** Point q of a mover resting about `pivot`, posed (three.js order: scale, then turn x·y·z, then move). */
function posed(q: V3, pivot: V3, p: Pose): V3 {
  let [x, y, z] = [q[0] - pivot[0], (q[1] - pivot[1]) * p.scale, q[2] - pivot[2]];
  const [ax, ay, az] = p.turn;
  [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
  [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
  [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
  return [x + pivot[0] + p.shift[0], y + pivot[1] + p.shift[1], z + pivot[2] + p.shift[2]];
}

/** The convex hull of points on the card (monotone chain), counter-clockwise. */
function hull(pts: [number, number][]): [number, number][] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: number[], a: number[], b: number[]): number =>
    ((a[0] ?? 0) - (o[0] ?? 0)) * ((b[1] ?? 0) - (o[1] ?? 0)) - ((a[1] ?? 0) - (o[1] ?? 0)) * ((b[0] ?? 0) - (o[0] ?? 0)); // prettier-ignore
  const half = (list: [number, number][]): [number, number][] => {
    const out: [number, number][] = [];
    for (const p of list) {
      while (out.length > 1 && turn(out[out.length - 2] ?? p, out[out.length - 1] ?? p, p) <= 0) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return s.length < 3 ? s : [...half(s), ...half([...s].reverse())];
}

class Card {
  readonly ink: Float32Array;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.ink = new Float32Array(w * h);
  }
  /** Inks cell (x, y) with v; a plate (`cover`) paints over what is behind it, a line adds to it. */
  dot(x: number, y: number, v: number, cover = false): void {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return;
    const k = j * this.w + i;
    this.ink[k] = cover ? v : Math.max(this.ink[k] ?? 0, v);
  }
  line(a: [number, number], b: [number, number], v: number): void {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let s = 0; s <= n; s++) this.dot(a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n, v);
  }
  /** Fills the polygon with v. `either`: a polygon wound either way round; without it only one wound
   *  clockwise on the card, which `hull`'s never are (see screenChange). */
  fill(poly: [number, number][], v: number, either = false): void {
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        const c: [number, number] = [x + 0.5, y + 0.5];
        const side = (p: [number, number], i: number): number => { const q = poly[(i + 1) % poly.length] ?? p; return (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]); }; // prettier-ignore
        if (poly.every((p, i) => side(p, i) <= 0) || (either && poly.every((p, i) => side(p, i) >= 0))) this.dot(x, y, v, true); // prettier-ignore
      }
  }
}

/** A mark as the card shows it at one time: its outline on the card (the hull of its posed box's corners),
 *  whether a reveal has drawn its lines, and its depth along the view (larger is nearer). */
export interface Shot {
  m: Mark;
  outline: [number, number][];
  lined: boolean;
  depth: number;
}

/** The card the site's camera frames for the spec's floor and frame: its size and where a world point lands. */
export function cardOf(spec: Spec): { w: number; h: number; onCard: (p: V3) => [number, number] } {
  const [w, h] = LIMITS.card;
  const f = [0, -LIMITS.floorT, 0, spec.floor, LIMITS.height, spec.floor];
  const seen = cornersOf(f).map((p) => [dot(p, RIGHT), dot(p, UP)]);
  const [l, r] = [Math.min(...seen.map((p) => p[0] ?? 0)), Math.max(...seen.map((p) => p[0] ?? 0))];
  const [d, u] = [Math.min(...seen.map((p) => p[1] ?? 0)), Math.max(...seen.map((p) => p[1] ?? 0))];
  const half = Math.max((r - l) / 2, ((u - d) / 2) * (w / h)) * LIMITS.cardMargin;
  const px = w / (2 * half);
  return { w, h, onCard: (p) => [(dot(p, RIGHT) - (l + r) / 2) * px + w / 2, h / 2 - (dot(p, UP) - (d + u) / 2) * px] };
}

/** Every mark shown at time t, posed and put on the card, far to near. `rest` says where each mover turns
 *  about and how its part is turned. */
export function shotsAt(
  spec: Spec,
  marks: readonly Mark[],
  rest: ReadonlyMap<string, { pivot: V3; yaw: number }>,
  t: number,
): Shot[] {
  const { onCard } = cardOf(spec);
  const poses = new Map([...rest].map(([name, at]) => [name, poseOf(spec.motion.tracks.filter((tr) => tr.mover === name), at.yaw, t)])); // prettier-ignore
  const totals = new Map<string, number>();
  for (const m of marks) totals.set(m.mover ?? '', (totals.get(m.mover ?? '') ?? 0) + 1);
  const count = new Map<string, number>();
  const out: Shot[] = [];
  for (const m of marks) {
    const at = m.mover === null ? undefined : rest.get(m.mover);
    const pose = m.mover === null ? undefined : poses.get(m.mover);
    if (pose && !pose.shown) continue;
    const i = count.get(m.mover ?? '') ?? 0;
    count.set(m.mover ?? '', i + 1);
    const pts = cornersOf(m.box).map((q) => (at && pose ? posed(q, at.pivot, pose) : q));
    const mid = pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]);
    const lined = !pose || i < Math.round(pose.reveal * (totals.get(m.mover ?? '') ?? 0));
    out.push({ m, outline: hull(pts.map(onCard)), lined, depth: dot(mid, DIR) });
  }
  return out.sort((a, b) => a.depth - b.depth);
}

/** How many cells the outlines cover together (their union) on the card drawn `scale` times its size, and
 *  how many of them are whole cells inside it (all four neighbours covered too): what still reads at that size
 *  once a pixel's edge is lost, so a thin sliver counts little. */
export function coverOf(
  spec: Spec,
  outlines: readonly [number, number][][],
  scale = 1,
): { cells: number; core: number } {
  const { w, h } = cardOf(spec);
  const card = new Card(Math.round(w * scale), Math.round(h * scale));
  for (const o of outlines)
    card.fill(
      o.map(([x, y]): [number, number] => [x * scale, y * scale]),
      1,
      true,
    );
  const at = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < card.w && j < card.h && (card.ink[j * card.w + i] ?? 0) > 0; // prettier-ignore
  let [cells, core] = [0, 0];
  for (let j = 0; j < card.h; j++)
    for (let i = 0; i < card.w; i++) {
      if (!at(i, j)) continue;
      cells++;
      if (at(i - 1, j) && at(i + 1, j) && at(i, j - 1) && at(i, j + 1)) core++;
    }
  return { cells, core };
}

/** How long the outlines' lines run on the card drawn `scale` times its size, in its pixels: a solid's outline
 *  all round, a line about half its outline's (the hull of a straight line runs along it and back). What an
 *  accent drawn in the hot tier shows of itself is its lines, so this, not its area, is how much of it the eye
 *  can land on. */
export function inkOf(shots: readonly { outline: [number, number][]; solid: boolean }[], scale = 1): number {
  let ink = 0;
  for (const { outline, solid } of shots) {
    let round = 0;
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length] ?? p;
      round += Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    ink += (solid ? round : round / 2) * scale;
  }
  return ink;
}

/** The audit's change between its two frames, estimated: 0 when nothing moves. `marks` are the scene's as
 *  the measuring pen drew it; `rest` says where each mover turns about and how its part is turned. A mark's
 *  outline is drawn, a mover's reveal drawing a share of its marks' outlines. As calibrated in round 1 of the
 *  eval (10 December 2026) a solid's plate paints nothing (`fill` without `either` takes a clockwise outline,
 *  and `hull`'s run the other way), so lines behind a plate count too. Painting the plates lowers the estimate
 *  by up to three times on some scenes, so it waits for `motionMargin` to be set again against the audit. */
export function screenChange(
  spec: Spec,
  marks: readonly Mark[],
  rest: ReadonlyMap<string, { pivot: V3; yaw: number }>,
): number {
  const { w, h } = cardOf(spec);
  const draw = (t: number): Card => {
    const card = new Card(w, h);
    for (const { m, outline, lined } of shotsAt(spec, marks, rest, t)) {
      if (m.solid) card.fill(outline, m.fill === 'signal' ? SIGNAL : 0);
      if (lined) outline.forEach((p, k) => card.line(p, outline[(k + 1) % outline.length] ?? p, INK[m.tier]));
    }
    return card;
  };
  const [a, b] = LIMITS.frozen.map(draw) as [Card, Card];
  let sum = 0;
  for (let i = 0; i < a.ink.length; i++) sum += Math.abs((a.ink[i] ?? 0) - (b.ink[i] ?? 0));
  return sum / a.ink.length;
}
