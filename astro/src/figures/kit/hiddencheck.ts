import type { Layer } from './drawing/monodraw';
import type { Lines, V3 } from './drawing/monoline';
import { ON } from './hiddencull';
import { toView, type DepthField } from './hiddendepth';
import { cameraAt, DIR, cornersOf, type Frame } from './hiddenview';

/** The checks of a hidden-line scene (the hidden-line playbook's rules), each on the numbers the
 *  build ships. Each returns what it found, as lines a person can act on; none means it passed. */

export const LIMITS = {
  /** How far past its frame a point may stand before the camera cuts it (metres). */
  frameTol: 0.005,
  /** Room the camera keeps in front of and behind a frame, inside its near and far planes. */
  depthRoom: 0.5,
  /** A detail line hidden by less than this is sunk into the face it was meant to sit on. */
  sunk: 0.004,
  /** The depth buffer's margin, as a share of a pixel's worth of a plate's slope. */
  margin: 1.25,
  /** Findings listed per check before the rest are counted. */
  show: 4,
} as const;

const fmt = (p: number[]): string => `(${p.map((x) => x.toFixed(3)).join(', ')})`;
const list = (what: string, hits: string[]): string[] =>
  hits.length
    ? [
        `${what}: ${hits.length}, e.g. ${hits.slice(0, LIMITS.show).join('; ')}${hits.length > LIMITS.show ? '; …' : ''}`,
      ]
    : [];

/** Every point of a layer, moved by `at`. */
export function* pointsOf(layer: Layer, at: V3 = [0, 0, 0]): Generator<V3> {
  for (const a of [...Object.values(layer.fill), ...Object.values(layer.line)]) {
    if (!a) continue;
    for (let i = 0; i + 2 < a.length; i += 3)
      yield [(a[i] ?? 0) + at[0], (a[i + 1] ?? 0) + at[1], (a[i + 2] ?? 0) + at[2]];
  }
}

const inside = (p: V3, f: Frame, tol: number): boolean =>
  p[0] >= f[0] - tol &&
  p[0] <= f[3] + tol &&
  p[1] >= f[1] - tol &&
  p[1] <= f[4] + tol &&
  p[2] >= f[2] - tol &&
  p[2] <= f[5] + tol;

/** Nothing is cut by the camera: every point stands inside the frame the camera fills, and the
 *  frame sits between the camera's near and far planes. */
export function frameIssues(frame: Frame, layers: { name: string; points: Iterable<V3> }[], dist?: number): string[] {
  const hits: string[] = [];
  for (const { name, points } of layers)
    for (const p of points)
      if (!inside(p, frame, LIMITS.frameTol)) {
        hits.push(`${name} at ${fmt(p)}`);
        break;
      }
  const c = [(frame[0] + frame[3]) / 2, (frame[1] + frame[4]) / 2, (frame[2] + frame[5]) / 2];
  const deep = Math.max(
    ...cornersOf(frame).map((p) =>
      Math.abs(DIR.dot(p) - (DIR.x * (c[0] ?? 0) + DIR.y * (c[1] ?? 0) + DIR.z * (c[2] ?? 0))),
    ),
  );
  const view = cameraAt(dist);
  const room = Math.min(view.dist - view.near, view.far - view.dist) - LIMITS.depthRoom;
  return [
    ...list('parts outside the frame the camera fills (cut at the edge of the picture)', hits),
    ...(deep > room
      ? [
          `the frame is ${deep.toFixed(1)} deep, past the camera's ${room.toFixed(1)}: it is cut by the near or far plane`,
        ]
      : []),
  ];
}

/** A point along a segment, and the segment's direction there (a unit vector). */
export interface Sample {
  p: V3;
  dir: V3;
}

/** Points along segments `segs`, more of them on a long segment, none at its very ends (where it
 *  meets the next part). */
export function* samplesOf(segs: Float32Array, at: V3, step: number): Generator<Sample> {
  for (let i = 0; i + 5 < segs.length; i += 6) {
    const a: V3 = [(segs[i] ?? 0) + at[0], (segs[i + 1] ?? 0) + at[1], (segs[i + 2] ?? 0) + at[2]];
    const b: V3 = [(segs[i + 3] ?? 0) + at[0], (segs[i + 4] ?? 0) + at[1], (segs[i + 5] ?? 0) + at[2]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
    const dir: V3 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len];
    for (const t of len >= 4 * step ? [0.25, 0.5, 0.75] : [0.5])
      yield { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], dir };
  }
}

const moved = (p: V3, dir: V3, by: number): V3 => [p[0] + dir[0] * by, p[1] + dir[1] * by, p[2] + dir[2] * by];

/** How far behind the nearest plate `p` is: 0 or less when it is seen. */
export function hiddenBy(field: DepthField, p: V3): { gap: number; slope: number } {
  const [u, v, d] = toView(...p);
  const f = field.front(u, v);
  return { gap: f.depth - d, slope: f.slope };
}

/** The screen cells (one device pixel at the scene's smallest size) that a seen line already
 *  inks: a line leaking into one of them adds nothing a reader can see. */
export function inked(lines: { layer: Layer; at: V3 }[], fields: DepthField[], px: number): Set<string> {
  const out = new Set<string>();
  for (const { layer, at } of lines)
    for (const segs of Object.values(layer.line)) {
      if (!segs) continue;
      for (let i = 0; i + 5 < segs.length; i += 6) {
        const a: V3 = [(segs[i] ?? 0) + at[0], (segs[i + 1] ?? 0) + at[1], (segs[i + 2] ?? 0) + at[2]];
        const b: V3 = [(segs[i + 3] ?? 0) + at[0], (segs[i + 4] ?? 0) + at[1], (segs[i + 5] ?? 0) + at[2]];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (px / 2)));
        for (let j = 0; j <= n; j++) {
          const p: V3 = [
            a[0] + ((b[0] - a[0]) * j) / n,
            a[1] + ((b[1] - a[1]) * j) / n,
            a[2] + ((b[2] - a[2]) * j) / n,
          ];
          if (fields.every((f) => hiddenBy(f, p).gap <= ON)) out.add(cellOf(p, px));
        }
      }
    }
  return out;
}

export const cellOf = (p: V3, px: number): string => {
  const [u, v] = toView(...p);
  return `${Math.floor(u / px)},${Math.floor(v / px)}`;
};

/** Every hidden line is hidden: no line stands behind a plate by less than the depth buffer's
 *  margin there (about a pixel's worth of the plate's slope at the scene's smallest size), where
 *  the GPU would draw it through the plate, unless a seen line already inks that pixel. `px` is
 *  the world size of a device pixel at that size. */
export function leakIssues(
  what: string,
  lines: { layer: Layer; at: V3 }[],
  field: DepthField,
  px: number,
  step: number,
  ink: Set<string>,
): string[] {
  const hits: string[] = [];
  const leaks = (q: V3): boolean => {
    const { gap, slope } = hiddenBy(field, q);
    return gap > ON && gap < slope * px * LIMITS.margin + ON && !ink.has(cellOf(q, px));
  };
  for (const { layer, at } of lines)
    for (const segs of Object.values(layer.line)) {
      if (!segs) continue;
      // A stretch shorter than a device pixel at the largest size cannot be seen: a leak counts
      // only when the line leaks a step to either side as well.
      for (const { p, dir } of samplesOf(segs, at, step))
        if (leaks(p) && leaks(moved(p, dir, -step)) && leaks(moved(p, dir, step)))
          hits.push(`${fmt(p)} ${(hiddenBy(field, p).gap * 1000).toFixed(1)} mm behind`);
    }
  return list(`${what} lines that would show through a plate`, hits);
}

/** A detail line sits on or a hair proud of its face, never just under it, where it is hidden. */
export function sunkIssues(lines: Lines[], field: DepthField, step: number): string[] {
  const hits: string[] = [];
  for (const l of lines)
    for (const { p } of samplesOf(Float32Array.from(l.pts), [0, 0, 0], step)) {
      const { gap } = hiddenBy(field, p);
      if (gap > ON && gap < LIMITS.sunk) {
        hits.push(`${l.tier} line at ${fmt(p)}, ${(gap * 1000).toFixed(1)} mm under`);
        break;
      }
    }
  return list('detail lines sunk into their face (lift them a hair proud)', hits);
}
