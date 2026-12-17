// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { partOf } from './catalogue.ts';
import { LIMITS } from './limits.ts';
import { boxOf, cornersOf, type Aabb } from './measure.ts';
import { play, type Motion, type MoverLike, type Played, type Rest, type Track } from './motion.ts';
import { paramsOf, type Does, type Part, type Params } from './part.ts';
import type { Pen, Tier, V3 } from './pen.ts';
import { carried, nameIn, placed, toWorld } from './place.ts';

/** A scene as data: parts of the library placed on a square floor, cables between their ports, the one hot
 *  thing and the one motion. `buildSpec` draws it with a host's pen, `moveSpec` moves it, and
 *  `checkSpec` (coherence.ts) says, before anything is drawn, what about it does not hold together. */

export interface Placement {
  /** The instance's name in the scene: kebab-case, unique. */
  id: string;
  /** The catalogue id of the part. */
  part: string;
  /** Where the centre of its footprint stands: world x and z, metres. */
  at: [number, number];
  /** A quarter turn at a time, degrees. */
  yaw?: 0 | 90 | 180 | 270;
  /** `<instance>.<top>`: it stands on that part's top. A host is listed before what stands on it. */
  on?: string;
  /** `<instance>.<bay>`: it stands on the floor in that part's bay (under a desk), inside its box. */
  in?: string;
  params?: Record<string, number>;
  /** The whole part moves as one mover, named after the instance (a parcel carried along). */
  carried?: boolean;
  /** What of the source it stands for, in a few words. */
  means: string;
  /** `host`: it only carries other parts (a bench, a table) and stands for no concept itself; it must carry
   *  at least one part that does, and may be neither hot nor the signature. */
  role?: 'host';
}

export interface Link {
  /** The cable's own object name: unique in the scene. */
  name: string;
  /** `<instance>.<anchor>` at each end. */
  from: string;
  to: string;
  /** The corners between the two ends, world metres: each run between corners is straight along one axis. */
  via: V3[];
  r?: number;
  tier?: Tier;
}

export interface Concept {
  /** A word or two from the source. */
  concept: string;
  /** Why the source is about it, in one line. */
  why: string;
  /** The instances that stand for it. */
  parts: string[];
}

export interface Spec {
  /** The scene's id: `<day>-<slug>`, as its file is named. */
  id: string;
  day: string;
  /** What the scene is drawn from (a repo, a prompt, a text), in one line. */
  source: string;
  concepts: Concept[];
  /** The floor's side, metres. */
  floor: number;
  parts: Placement[];
  /** Cables, only where the source has a connection; none when left out. */
  links?: Link[];
  /** `<instance>.<piece>` (or `<instance>` for a carried part): the one thing in the signal. */
  hot: string;
  /** The part that shows the source's own distinctive object, not the furniture every scene shares (R-SC-11):
   *  a placed instance, and the noun of `source` it depicts (the part's labels hold it). Asked of scenes from
   *  `varietyFrom` on; no scene of the last `varietyWindow` may have placed its part. */
  signature?: { part: string; noun: string };
  /** The origin of a run: the one scene drawn before any other scene had drawn a part, so there was nothing to
   *  reuse (R-SC-6). It is exempt from `reuseMin`, and only while it places no part first drawn for another
   *  dated scene (one it took would show it was not drawn first); at most one scene of a run carries it
   *  (`originIssues`, variety.ts). The radar's origin is garmr, drawn before the back days it is dated after. */
  origin?: true;
  motion: Motion;
}

/** A cable as the host draws it. */
export interface Run {
  name: string;
  pts: V3[];
  r: number;
  tier: Tier;
  /** A plug body at each end: true at a port, false at a tie. */
  plugs: [boolean, boolean];
}

export interface Placed {
  inst: Placement;
  part: Part;
  params: Params;
  /** Its origin in the world. */
  at: V3;
  /** Radians. */
  yaw: number;
  /** Its declared box in the world. */
  box: Aabb;
}

const rad = (deg: number): number => (deg * Math.PI) / 180;
/** `a.b.c` → ['a', 'b.c']; `a` → ['a', 'body']. */
export const splitRef = (ref: string): [string, string] => {
  const i = ref.indexOf('.');
  return i < 0 ? [ref, 'body'] : [ref.slice(0, i), ref.slice(i + 1)];
};

export const worldBox = (at: V3, yaw: number, b: Aabb | readonly number[]): Aabb =>
  boxOf(cornersOf(b).map((p) => toWorld(at, yaw, p)));

/** Every placement resolved to its part, params, origin and box, and what could not be. */
export function layout(spec: Spec): { placed: Map<string, Placed>; problems: string[] } {
  const placedMap = new Map<string, Placed>();
  const problems: string[] = [];
  for (const inst of spec.parts) {
    const part = partOf(inst.part);
    if (!part) {
      problems.push(`${inst.id}: no part '${inst.part}' in the catalogue (search it, or add the part first)`);
      continue;
    }
    const params = paramsOf(part, inst.params);
    const yaw = rad(inst.yaw ?? 0);
    let y = 0;
    for (const [ref, kind] of [
      [inst.on, 'top'],
      [inst.in, 'bay'],
    ] as const) {
      if (ref === undefined) continue;
      const [hostId, name] = splitRef(ref);
      const host = placedMap.get(hostId);
      const holds = host && (kind === 'top' ? host.part.tops(host.params)[name] : host.part.bays(host.params)[name]);
      if (!host || !holds) {
        problems.push(`${inst.id}: '${ref}' is no ${kind} of a part listed before it`);
        continue;
      }
      y = host.at[1] + (kind === 'top' ? host.part.tops(host.params)[name]?.y ?? 0 : host.part.bays(host.params)[name]?.[1] ?? 0); // prettier-ignore
    }
    const at: V3 = [inst.at[0], y, inst.at[1]];
    placedMap.set(inst.id, { inst, part, params, at, yaw, box: worldBox(at, yaw, part.box(params)) });
  }
  return { placed: placedMap, problems };
}

/** Where every mover of the scene rests, by its name in the scene. */
export function restOf(placedMap: ReadonlyMap<string, Placed>): Rest {
  const rest = new Map<string, { pivot: V3; yaw: number }>();
  for (const [id, p] of placedMap) {
    if (p.inst.carried) rest.set(id, { pivot: p.at, yaw: p.yaw });
    else for (const m of p.part.movers(p.params)) rest.set(nameIn(id, m.name), { pivot: toWorld(p.at, p.yaw, m.pivot), yaw: p.yaw }); // prettier-ignore
  }
  return rest;
}

/** How track tr's mover does the action the track names, as its part declares it; or, in words, why it cannot. */
export function doesOf(placedMap: ReadonlyMap<string, Placed>, tr: Track): Does | string {
  const [id, piece] = splitRef(tr.mover);
  const p = placedMap.get(id);
  const all = p?.inst.carried && piece === 'body' ? p.part.carried : p?.part.movers(p.params).find((m) => nameIn(id, m.name) === tr.mover)?.does; // prettier-ignore
  if (!all) return `no mover of that name (a part's mover is <instance>.<mover>; a carried part is <instance>)`;
  const fit = all.filter((d) => d.action === tr.action && (tr.channel === undefined || d.channel === tr.channel));
  if (fit.length > 1) return `it can ${tr.action} along ${fit.map((d) => d.channel).join(' and ')}: name the channel`;
  return fit[0] ?? `it does not ${tr.action}${tr.channel ? ` on ${tr.channel}` : ''}; it can ${all.map((d) => `${d.action} (${d.channel})`).join(', ') || 'do nothing'}`; // prettier-ignore
}

/** The scene's tracks as they are played, each on the channel its mover declares; a track the checks refuse
 *  (code `action`) is left out. */
export function tracksOf(spec: Spec, placedMap: ReadonlyMap<string, Placed>): Played[] {
  return spec.motion.tracks.flatMap((tr) => {
    const d = doesOf(placedMap, tr);
    return typeof d === 'string' ? [] : [{ mover: tr.mover, action: tr.action, channel: d.channel, keys: tr.keys, ease: tr.ease ?? 'smooth' }]; // prettier-ignore
  });
}

/** The world point and kind of anchor `ref` (`<instance>.<anchor>`), or null. */
export function anchorOf(placedMap: ReadonlyMap<string, Placed>, ref: string): { at: V3; kind: 'port' | 'tie' } | null {
  const [id, name] = splitRef(ref);
  const p = placedMap.get(id);
  const a = p?.part.anchors(p.params)[name];
  return p && a ? { at: toWorld(p.at, p.yaw, a.at), kind: a.kind } : null;
}

/** The box the camera frames: the floor and the frame's height above it. */
export const frameOf = (spec: Spec): [number, number, number, number, number, number] => [
  0,
  -LIMITS.floorT,
  0,
  spec.floor,
  LIMITS.height,
  spec.floor,
];

/** Draws the scene: the floor, every part where it stands, then the cables through the host. */
export function buildSpec(k: Pen, spec: Spec, host: { cable(run: Run): void }): void {
  const { placed: placedMap } = layout(spec);
  const [hotId, hotPiece] = splitRef(spec.hot);
  k.object('floor', () => k.box(0, -LIMITS.floorT, 0, spec.floor, 0, spec.floor, { tier: 'soft' }));
  for (const [id, p] of placedMap) {
    const o = { hot: id === hotId ? hotPiece : null };
    if (p.inst.carried) carried(k, id, p.at, p.yaw, (pen) => p.part.build(pen, p.params, o));
    else p.part.build(placed(k, id, p.at, p.yaw), p.params, o);
  }
  for (const l of spec.links ?? []) {
    const [a, b] = [anchorOf(placedMap, l.from), anchorOf(placedMap, l.to)];
    if (!a || !b) continue;
    host.cable({ name: l.name, pts: [a.at, ...l.via, b.at], r: l.r ?? LIMITS.cableR, tier: l.tier ?? 'faint', plugs: [a.kind === 'port', b.kind === 'port'] }); // prettier-ignore
  }
}

/** Moves the scene to time t (seconds): `moving` is the host's movers by name, `reveal` draws a share of one. */
export function moveSpec<M extends MoverLike>(
  moving: ReadonlyMap<string, M>,
  spec: Spec,
  t: number,
  reveal: (g: M, share: number) => void,
): void {
  let ready = readied.get(spec);
  if (!ready) {
    const { placed: placedMap } = layout(spec);
    ready = { rest: restOf(placedMap), tracks: tracksOf(spec, placedMap) };
    readied.set(spec, ready);
  }
  play(moving, { cycle: spec.motion.cycle, tracks: ready.tracks }, ready.rest, t, reveal);
}

/** Each scene's movers at rest and its tracks resolved, worked out on its first frame: a scene is data that
 *  never changes. */
const readied = new WeakMap<Spec, { rest: Rest; tracks: Played[] }>();
