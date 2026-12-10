// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { LIMITS } from './limits.ts';
import type { Channel } from './part.ts';
import type { V3 } from './pen.ts';

/** A scene's one motion, as keyframes: each track drives one channel of one mover, eased between its keys,
 *  over a cycle that loops. Outside its `shown` window a mover is gone (hidden, or undrawn for a reveal),
 *  which is how a loop resets cleanly. */

export interface Track {
  /** `<instance>.<mover>`, or `<instance>` for a carried part. */
  mover: string;
  channel: Channel;
  /** [seconds into the cycle, value]: metres for move, radians for turn, a share (0..1) for scale and reveal. */
  keys: [number, number][];
  /** Seconds into the cycle when the mover is there at all; outside it is gone. */
  shown?: [number, number];
}

export interface Motion {
  cycle: number;
  /** What the motion shows the thing doing, in one sentence. */
  says: string;
  tracks: Track[];
}

/** What a host's moving group must let the motion set (a three.js Group does). */
export interface MoverLike {
  visible: boolean;
  position: { set(x: number, y: number, z: number): unknown };
  rotation: { x: number; y: number; z: number };
  scale: { y: number };
}

/** Where each mover stands at rest and how its part is turned (radians). */
export type Rest = ReadonlyMap<string, { pivot: V3; yaw: number }>;

/** Smoothstep of x between a and b. */
export function ease(a: number, b: number, x: number): number {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

/** A track's value at u seconds into the cycle: its first key's value, plus each step eased in its time. */
export function valueAt(keys: readonly [number, number][], u: number): number {
  let v = keys[0]?.[1] ?? 0;
  for (let i = 1; i < keys.length; i++) {
    const [a, b] = [keys[i - 1], keys[i]];
    if (a && b && b[1] !== a[1]) v += (b[1] - a[1]) * ease(a[0], b[0], u);
  }
  return v;
}

export const isShown = (tr: Track, u: number): boolean => !tr.shown || (u >= tr.shown[0] && u <= tr.shown[1]);

/** The world axis a part's own axis points along when the part is turned by yaw (a quarter turn at a time). */
export function axisOf(axis: 'X' | 'Y' | 'Z', yaw: number): V3 {
  if (axis === 'Y') return [0, 1, 0];
  const [c, s] = [Math.round(Math.cos(yaw)), Math.round(Math.sin(yaw))];
  return axis === 'X' ? [c, 0, -s] : [s, 0, c];
}

/** Sets every mover a motion drives for time t (seconds). */
export function play<M extends MoverLike>(
  moving: ReadonlyMap<string, M>,
  motion: Motion,
  rest: Rest,
  t: number,
  reveal: (g: M, share: number) => void,
): void {
  const u = t % motion.cycle;
  const shift = new Map<string, V3>();
  // A mover is there only while every one of its tracks shows it.
  const there = new Map<string, boolean>();
  const keep = (name: string, yes: boolean): void => void there.set(name, (there.get(name) ?? true) && yes);
  for (const tr of motion.tracks) {
    const g = moving.get(tr.mover);
    const at = rest.get(tr.mover);
    if (!g || !at) continue;
    const v = valueAt(tr.keys, u);
    const shown = isShown(tr, u);
    const kind = tr.channel.slice(0, -1);
    const axis = axisOf(tr.channel.slice(-1) as 'X' | 'Y' | 'Z', at.yaw);
    if (tr.channel === 'reveal') reveal(g, shown ? v : 0);
    else if (tr.channel === 'scaleY') {
      g.scale.y = Math.max(LIMITS.scaleMin, v);
      keep(tr.mover, shown && v > LIMITS.scaleMin);
    } else if (kind === 'move') {
      const d = shift.get(tr.mover) ?? [0, 0, 0];
      shift.set(tr.mover, [d[0] + axis[0] * v, d[1] + axis[1] * v, d[2] + axis[2] * v]);
      keep(tr.mover, shown);
    } else {
      // A turn about the part's own axis is a turn about the world axis it points along.
      const i = axis.findIndex((a) => a !== 0);
      const turned = (axis[i] ?? 1) * v;
      if (i === 0) g.rotation.x = turned;
      else if (i === 1) g.rotation.y = turned;
      else g.rotation.z = turned;
      keep(tr.mover, shown);
    }
  }
  for (const [name, yes] of there) {
    const g = moving.get(name);
    if (g) g.visible = yes;
  }
  for (const [name, d] of shift) {
    const p = rest.get(name)?.pivot ?? [0, 0, 0];
    moving.get(name)?.position.set(p[0] + d[0], p[1] + d[1], p[2] + d[2]);
  }
}
