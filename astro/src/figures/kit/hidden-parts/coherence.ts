// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { anchorOf, buildSpec, layout, splitRef, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import { boundsOf, MeasurePen, type Aabb, type Mark } from './measure.ts';
import { axisOf } from './motion.ts';
import { motionIssues } from './motioncheck.ts';
import { fmt, inside, within } from './spans.ts';
import type { V3 } from './pen.ts';

/** Whether a scene holds together, decided from its data before it is drawn: every finding starts with a
 *  code in brackets (the playbook's table says what to do for each) and names the instance, cable or track. */

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SCENE_ID = /^\d{4}-\d{2}-\d{2}(-[a-z0-9]+)+$/;

/** How far boxes a and b stand in each other along each axis (negative: apart). */
const depth = (a: Aabb, b: Aabb): number[] => [0, 1, 2].map((i) => Math.min(a[i + 3] ?? 0, b[i + 3] ?? 0) - Math.max(a[i] ?? 0, b[i] ?? 0)); // prettier-ignore

/** Does the straight run a→b pass through the inside of box b0 (its faces excluded)? */
function through(a: V3, b: V3, box: Aabb): boolean {
  const t = LIMITS.overlapTol;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 3; i++) {
    const [p, d, mn, mx] = [a[i] ?? 0, (b[i] ?? 0) - (a[i] ?? 0), (box[i] ?? 0) + t, (box[i + 3] ?? 0) - t];
    if (Math.abs(d) < 1e-12) {
      if (p <= mn || p >= mx) return false;
    } else {
      const [t0, t1] = [(mn - p) / d, (mx - p) / d].sort((x, y) => x - y) as [number, number];
      [lo, hi] = [Math.max(lo, t0), Math.min(hi, t1)];
      if (lo >= hi) return false;
    }
  }
  return true;
}

function placementIssues(spec: Spec, placedMap: Map<string, Placed>, say: (c: string, m: string) => void): void {
  const ids = new Set<string>();
  const frame: Aabb = [0, -LIMITS.floorT, 0, spec.floor, LIMITS.height, spec.floor];
  for (const inst of spec.parts) {
    if (!KEBAB.test(inst.id) || inst.id === 'floor' || ids.has(inst.id)) say('name', `'${inst.id}' is not a unique kebab-case instance name`); // prettier-ignore
    ids.add(inst.id);
    if (!inst.means.trim()) say('concept', `${inst.id}: say what of the source it stands for (means)`);
    const p = placedMap.get(inst.id);
    if (!p) continue;
    for (const [k, v] of Object.entries(inst.params ?? {})) {
      const d = p.part.params[k];
      if (!d) say('param', `${inst.id}: ${p.part.id} has no param '${k}'`);
      else if (!(v >= d.min && v <= d.max))
        say('param', `${inst.id}: ${k} ${v} is outside ${d.min}..${d.max} (${d.means})`);
    }
    if (![0, 90, 180, 270].includes(inst.yaw ?? 0))
      say('yaw', `${inst.id}: turn a quarter at a time (0, 90, 180, 270)`);
    const face = p.part.front === 'any' ? null : axisOf(p.part.front === 'x' ? 'X' : 'Z', p.yaw);
    if (face && !(face[0] === 1 || face[2] === 1)) say('front', `${inst.id}: its ${p.part.front} face (its detail) looks away from the view; turn it so it faces +x or +z`); // prettier-ignore
    const on = inst.on ?? inst.in;
    if (on === undefined && p.part.stands === 'top') say('support', `${inst.id}: a ${p.part.id} stands on a top: give it 'on'`); // prettier-ignore
    if (inst.on && p.part.stands === 'floor') say('support', `${inst.id}: a ${p.part.id} stands on the floor, not on a top`); // prettier-ignore
    if (on !== undefined) {
      const [hostId, name] = splitRef(on);
      const host = placedMap.get(hostId);
      const area = host && inst.on ? host.part.tops(host.params)[name]?.area : undefined;
      const room = host && inst.in ? host.part.bays(host.params)[name] : undefined;
      const foot = p.part.foot(p.params);
      if (host && area) {
        const [hostArea, guest] = [flat(host, area), flat(p, foot)];
        if (!within(guest, hostArea, LIMITS.overlapTol)) say('support', `${inst.id}: its foot ${fmt(guest)} overhangs ${on} ${fmt(hostArea)}`); // prettier-ignore
      }
      if (host && room) {
        const bay = boxOfRoom(host, room);
        if (!within(p.box, bay, LIMITS.overlapTol)) say('support', `${inst.id}: it does not fit in ${on} ${fmt(bay)}`);
      }
    }
    if (!within(p.box, frame, LIMITS.overlapTol)) say('frame', `${inst.id}: ${fmt(p.box)} stands outside the floor or above ${LIMITS.height} m`); // prettier-ignore
    if (inst.carried && (!p.part.carried.length || p.part.movers(p.params).length)) say('carried', `${inst.id}: a ${p.part.id} cannot be carried whole`); // prettier-ignore
  }
  const list = [...placedMap.values()];
  const hosted = (a: Placed, b: Placed): boolean =>
    [a.inst.on, a.inst.in].some((r) => r && splitRef(r)[0] === b.inst.id);
  list.forEach((a, i) =>
    list.slice(i + 1).forEach((b) => {
      if (hosted(a, b) || hosted(b, a)) return;
      if (depth(a.box, b.box).every((d) => d > LIMITS.overlapTol)) say('overlap', `${a.inst.id} and ${b.inst.id} stand in each other: move one, or stand it on/in the other`); // prettier-ignore
    }),
  );
}

const toW = (p: Placed, q: V3): V3 => {
  const [c, s] = [Math.cos(p.yaw), Math.sin(p.yaw)];
  return [p.at[0] + q[0] * c + q[2] * s, p.at[1] + q[1], p.at[2] - q[0] * s + q[2] * c];
};
/** An area (x0, z0, x1, z1) of a part's frame as a flat box in the world. */
const flat = (p: Placed, a: readonly number[]): Aabb => {
  const b = boxOfRoom(p, [a[0] ?? 0, 0, a[1] ?? 0, a[2] ?? 0, 0, a[3] ?? 0]);
  return [b[0], 0, b[2], b[3], 0, b[5]];
};
const boxOfRoom = (p: Placed, room: readonly number[]): Aabb => {
  const [a, b] = [
    toW(p, [room[0] ?? 0, room[1] ?? 0, room[2] ?? 0]),
    toW(p, [room[3] ?? 0, room[4] ?? 0, room[5] ?? 0]),
  ];
  return [Math.min(a[0], b[0]), a[1], Math.min(a[2], b[2]), Math.max(a[0], b[0]), b[1], Math.max(a[2], b[2])];
};

/** Cables: anchors that exist, each run along one axis, none through a still solid (a run may pass under a
 *  desk between its legs, so it is tested against what is drawn, not against the parts' boxes). */
function linkIssues(
  spec: Spec,
  placedMap: Map<string, Placed>,
  solids: readonly Mark[],
  say: (c: string, m: string) => void,
): void {
  // prettier-ignore
  const names = new Set<string>(['floor', ...spec.parts.map((p) => p.id)]);
  for (const l of spec.links) {
    if (!KEBAB.test(l.name) || names.has(l.name)) say('name', `cable '${l.name}' is not a unique kebab-case name`);
    names.add(l.name);
    const [a, b] = [anchorOf(placedMap, l.from), anchorOf(placedMap, l.to)];
    if (!a || !b) {
      say('link', `${l.name}: ${!a ? l.from : l.to} is no anchor of a placed part (see the part's anchors)`);
      continue;
    }
    const pts = [a.at, ...l.via, b.at];
    pts.slice(1).forEach((q, i) => {
      const p = pts[i] ?? q;
      const moved = [0, 1, 2].filter((j) => Math.abs((q[j] ?? 0) - (p[j] ?? 0)) > LIMITS.axisTol).length;
      if (moved > 1) say('link', `${l.name}: the run ${fmt(p)} → ${fmt(q)} is diagonal; add a corner so each run follows one axis`); // prettier-ignore
      const hit = solids.find((m) => through(p, q, m.box));
      if (hit) say('link', `${l.name}: the run ${fmt(p)} → ${fmt(q)} passes through ${hit.obj}; route round it`); // prettier-ignore
      if ((q[1] ?? 0) < 0) say('link', `${l.name}: a corner is under the floor`);
    });
  }
}

/** Every way the scene does not hold together; none means it does. */
export function checkSpec(spec: Spec): string[] {
  const out: string[] = [];
  const say = (code: string, msg: string): void => void out.push(`[${code}] ${msg}`);
  if (!SCENE_ID.test(spec.id) || !spec.id.startsWith(`${spec.day}-`)) say('spec', `id '${spec.id}' is not <day>-<slug> for day ${spec.day}`); // prettier-ignore
  if (!spec.source.trim()) say('spec', 'say what the scene is drawn from (source)');
  if (!inside(spec.floor, LIMITS.floorSides)) say('spec', `the floor ${spec.floor} m is outside ${LIMITS.floorSides.join('..')} m`); // prettier-ignore
  if (!inside(spec.parts.length, LIMITS.parts)) say('spec', `${spec.parts.length} parts; a scene places ${LIMITS.parts.join(' to ')}`); // prettier-ignore
  if (!inside(spec.concepts.length, LIMITS.concepts)) say('concept', `${spec.concepts.length} concepts; pick ${LIMITS.concepts.join(' to ')} from the source`); // prettier-ignore
  const named = new Set(spec.concepts.flatMap((c) => c.parts));
  for (const c of spec.concepts) {
    if (!c.concept.trim() || !c.why.trim() || !c.parts.length) say('concept', `'${c.concept}': give it a why and the parts that stand for it`); // prettier-ignore
    for (const id of c.parts) if (!spec.parts.some((p) => p.id === id)) say('concept', `'${c.concept}' names ${id}, which is not placed`); // prettier-ignore
  }
  for (const p of spec.parts) if (!named.has(p.id)) say('concept', `${p.id} stands for no concept; name it in one or leave it out`); // prettier-ignore
  const { placed: placedMap, problems } = layout(spec);
  for (const m of problems) say('place', m);
  placementIssues(spec, placedMap, say);
  const pen = new MeasurePen();
  buildSpec(pen, spec, { cable: () => undefined });
  linkIssues(
    spec,
    placedMap,
    pen.marks.filter((m) => m.solid && m.mover === null && m.obj !== 'floor'),
    say,
  );
  const measured = new Map<string, Aabb>();
  for (const m of new Set(pen.marks.map((x) => x.mover).filter((x): x is string => x !== null)))
    measured.set(m, boundsOf(pen.marks.filter((x) => x.mover === m)));
  motionIssues(spec, placedMap, measured, say);
  const [hotId] = splitRef(spec.hot);
  const strays = new Set(pen.marks.filter((m) => (m.tier === 'hot' || m.fill === 'signal') && m.obj !== hotId && !m.obj.startsWith(`${hotId}.`)).map((m) => m.obj)); // prettier-ignore
  if (strays.size) say('hot', `only ${spec.hot} is in the signal, but ${[...strays].join(', ')} ${strays.size > 1 ? 'are' : 'is'} too`); // prettier-ignore
  const reuse = reuseOf(spec);
  if (spec.day >= LIMITS.reuseFrom && reuse.reused.length < LIMITS.reuseMin) say('reuse', `${reuse.reused.length} parts drawn for other scenes; reuse at least ${LIMITS.reuseMin} from the catalogue before adding new ones`); // prettier-ignore
  return out;
}

/** Which parts the scene reuses from the catalogue (first drawn for another scene) and which are its own. */
export function reuseOf(spec: Spec): { instances: number; reused: string[]; own: string[]; ratio: number } {
  const { placed: placedMap } = layout(spec);
  const ps = [...placedMap.values()];
  const reused = [...new Set(ps.filter((p) => p.part.from !== spec.id).map((p) => p.part.id))].sort();
  const own = [...new Set(ps.filter((p) => p.part.from === spec.id).map((p) => p.part.id))].sort();
  const n = ps.filter((p) => p.part.from !== spec.id).length;
  return { instances: ps.length, reused, own, ratio: ps.length ? n / ps.length : 0 };
}
