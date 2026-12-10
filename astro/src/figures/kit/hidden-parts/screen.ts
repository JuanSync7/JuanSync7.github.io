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
  fill(poly: [number, number][], v: number): void {
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        const c: [number, number] = [x + 0.5, y + 0.5];
        if (poly.every((p, i) => { const q = poly[(i + 1) % poly.length] ?? p; return (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]) <= 0; })) this.dot(x, y, v, true); // prettier-ignore
      }
  }
}

/** The audit's change between its two frames, estimated: 0 when nothing moves. `marks` are the scene's as
 *  the measuring pen drew it; `rest` says where each mover turns about and how its part is turned. */
export function screenChange(
  spec: Spec,
  marks: readonly Mark[],
  rest: ReadonlyMap<string, { pivot: V3; yaw: number }>,
): number {
  const [w, h] = LIMITS.card;
  const f = [0, -LIMITS.floorT, 0, spec.floor, LIMITS.height, spec.floor];
  const seen = cornersOf(f).map((p) => [dot(p, RIGHT), dot(p, UP)]);
  const [l, r] = [Math.min(...seen.map((p) => p[0] ?? 0)), Math.max(...seen.map((p) => p[0] ?? 0))];
  const [d, u] = [Math.min(...seen.map((p) => p[1] ?? 0)), Math.max(...seen.map((p) => p[1] ?? 0))];
  const half = Math.max((r - l) / 2, ((u - d) / 2) * (w / h)) * LIMITS.cardMargin;
  const px = w / (2 * half);
  const onCard = (p: V3): [number, number] => [(dot(p, RIGHT) - (l + r) / 2) * px + w / 2, h / 2 - (dot(p, UP) - (d + u) / 2) * px]; // prettier-ignore
  // Every mark posed at time t, then painted far to near: a solid's plate covers what is behind it in the
  // ground (or the signal), then its outline; a line only its outline. A mover's reveal draws a share of its
  // marks' outlines.
  const draw = (t: number): Card => {
    const card = new Card(w, h);
    const poses = new Map([...rest].map(([name, at]) => [name, poseOf(spec.motion.tracks.filter((tr) => tr.mover === name), at.yaw, t)])); // prettier-ignore
    const count = new Map<string, number>();
    const items: { m: Mark; pts: V3[]; lined: boolean }[] = [];
    for (const m of marks) {
      const at = m.mover === null ? undefined : rest.get(m.mover);
      const pose = m.mover === null ? undefined : poses.get(m.mover);
      if (pose && !pose.shown) continue;
      const i = count.get(m.mover ?? '') ?? 0;
      count.set(m.mover ?? '', i + 1);
      const total = marks.filter((x) => x.mover === m.mover).length;
      const pts = cornersOf(m.box).map((q) => (at && pose ? posed(q, at.pivot, pose) : q));
      items.push({ m, pts, lined: !pose || i < Math.round(pose.reveal * total) });
    }
    const depth = (pts: V3[]): number => dot(pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]), DIR); // prettier-ignore
    items.sort((a, b) => depth(a.pts) - depth(b.pts));
    for (const { m, pts, lined } of items) {
      const outline = hull(pts.map(onCard));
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
