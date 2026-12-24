// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { LIMITS } from './limits.ts';
import type { Action, Channel } from './part.ts';
import type { V3 } from './pen.ts';

/** A scene's one motion, as keyframes: each track has one mover do one of the actions it declares (actions.ts),
 *  eased between its keys, over a cycle that loops seamlessly (the owner, 11 December 2026: "it should not
 *  suddenly restart meaning the animation loop at start at end need to be side by side frames"). A track's value
 *  at the cycle's end is its value at its start (a whole number of periods on, for a spin), so the frame
 *  before the wrap and the frame after it are neighbours; nothing is popped in or out (motioncheck.ts, `loop`). */

export interface Track {
  /** `<instance>.<mover>`, or `<instance>` for a carried part. */
  mover: string;
  /** What it does: an action its mover declares. */
  action: Action;
  /** Which channel, when the mover declares the action on more than one (a pen that slides along x and z). */
  channel?: Channel;
  /** [seconds into the cycle, value]: metres for a move, radians for a turn, a share (0..1) for fill and the
   *  drawn actions. Before the first key the value is the first key's, after the last the last's. */
  keys: [number, number][];
  /** `smooth` (the default): eased between keys, at rest at every key, so a loop whose last value is its first
   *  meets itself with no jump in place or speed. `steady`: one constant rate the whole cycle, keys at 0 and at
   *  the cycle, for a reel that turns on (its rate at the wrap is the rate everywhere). */
  ease?: 'smooth' | 'steady';
}

export interface Motion {
  cycle: number;
  /** What the motion shows the thing doing, in one sentence. */
  says: string;
  /** The action the scene is about, the one a reader would name it by (one of its tracks does it). The days
   *  are held to different leads (variety.ts, code `lead`). */
  lead: Action;
  tracks: Track[];
}

/** A track as it is played: the channel its action drives, resolved from the mover's declaration (compose.ts
 *  `tracksOf`). */
export interface Played {
  mover: string;
  action: Action;
  channel: Channel;
  keys: readonly (readonly [number, number])[];
  ease: 'smooth' | 'steady';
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

/** Keys for an out-and-back loop: the keys given (the story, told in the cycle's first half), then the same keys
 *  run backwards to the cycle's end, so the motion plays, rests and rewinds to where it began. */
export function thereAndBack(keys: readonly (readonly [number, number])[], cycle: number): [number, number][] {
  const out = keys.map(([t, v]): [number, number] => [t, v]);
  return [...out, ...[...out].reverse().map(([t, v]): [number, number] => [cycle - t, v])];
}

/** The story's keys, held, then brought back by the same action in its own time: from `at` the last value
 *  returns to the first over `over` seconds (the press lifts, the drawer shuts, the screen clears). Unlike
 *  `thereAndBack` it does not run the story backwards (R-SC-35). */
export function thenBack(keys: readonly (readonly [number, number])[], at: number, over: number): [number, number][] {
  const out = keys.map(([t, v]): [number, number] => [t, v]);
  const [first, last] = [out[0]?.[1] ?? 0, out[out.length - 1]?.[1] ?? 0];
  return [...out, [at, last], [at + over, first]];
}

/** Smoothstep of x between a and b. */
export function ease(a: number, b: number, x: number): number {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

/** A track's value at u seconds into the cycle: its first key's value, plus each step eased (or, `steady`,
 *  straight) in its time. */
export function valueAt(
  keys: readonly (readonly [number, number])[],
  u: number,
  how: 'smooth' | 'steady' = 'smooth',
): number {
  let v = keys[0]?.[1] ?? 0;
  for (let i = 1; i < keys.length; i++) {
    const [a, b] = [keys[i - 1], keys[i]];
    if (!a || !b || b[1] === a[1]) continue;
    const f = how === 'steady' ? Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0] || 1))) : ease(a[0], b[0], u);
    v += (b[1] - a[1]) * f;
  }
  return v;
}

/** The world axis a part's own axis points along when the part is turned by yaw (a quarter turn at a time). */
export function axisOf(axis: 'X' | 'Y' | 'Z', yaw: number): V3 {
  if (axis === 'Y') return [0, 1, 0];
  const [c, s] = [Math.round(Math.cos(yaw)), Math.round(Math.sin(yaw))];
  return axis === 'X' ? [c, 0, -s] : [s, 0, c];
}

/** Sets every mover a motion drives for time t (seconds). A mover is hidden only while a fill holds it at
 *  nothing (`scaleMin`): a level of zero has no height to draw. */
export function play<M extends MoverLike>(
  moving: ReadonlyMap<string, M>,
  motion: { cycle: number; tracks: readonly Played[] },
  rest: Rest,
  t: number,
  reveal: (g: M, share: number) => void,
): void {
  const u = ((t % motion.cycle) + motion.cycle) % motion.cycle;
  const shift = new Map<string, V3>();
  const there = new Map<string, boolean>();
  for (const tr of motion.tracks) {
    const g = moving.get(tr.mover);
    const at = rest.get(tr.mover);
    if (!g || !at) continue;
    const v = valueAt(tr.keys, u, tr.ease);
    const kind = tr.channel.slice(0, -1);
    const axis = axisOf(tr.channel.slice(-1) as 'X' | 'Y' | 'Z', at.yaw);
    if (tr.channel === 'reveal') reveal(g, Math.min(1, Math.max(0, v)));
    else if (tr.channel === 'scaleY') {
      g.scale.y = Math.max(LIMITS.scaleMin, v);
      there.set(tr.mover, (there.get(tr.mover) ?? true) && v > LIMITS.scaleMin);
    } else if (kind === 'move') {
      const d = shift.get(tr.mover) ?? [0, 0, 0];
      shift.set(tr.mover, [d[0] + axis[0] * v, d[1] + axis[1] * v, d[2] + axis[2] * v]);
    } else {
      // A turn about the part's own axis is a turn about the world axis it points along.
      const i = axis.findIndex((a) => a !== 0);
      const turned = (axis[i] ?? 1) * v;
      if (i === 0) g.rotation.x = turned;
      else if (i === 1) g.rotation.y = turned;
      else g.rotation.z = turned;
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
