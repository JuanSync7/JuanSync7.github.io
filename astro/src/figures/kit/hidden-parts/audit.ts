// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { doesIssues } from './actions.ts';
import { LIMITS } from './limits.ts';
import { hotShapeIssues } from './hotshape.ts';
import { boundsOf, boxOf, cornersOf, MeasurePen, type Aabb } from './measure.ts';
import { paramsOf, type Mover, type Params, type Part } from './part.ts';
import type { V3 } from './pen.ts';
import { placed, toWorld } from './place.ts';

/** The checks every part of the library passes: named, labelled, sized truly, with a footprint, anchors and
 *  supports inside it, movers as declared, hot pieces that are drawn hot, and a drawing that stays in its box
 *  at its default, smallest and largest params. Each finding starts with a code in brackets. */

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CATEGORIES = ['surface', 'furniture', 'storage', 'machine', 'flow', 'record', 'freight', 'item'];
const fmt = (b: readonly number[]): string => `(${b.map((x) => x.toFixed(3)).join(', ')})`;
const contains = (outer: readonly number[], p: readonly number[], tol: number): boolean =>
  [0, 1, 2].every((i) => (p[i] ?? 0) >= (outer[i] ?? 0) - tol && (p[i] ?? 0) <= (outer[i + 3] ?? 0) + tol);

/** The part drawn alone with a measuring pen, the named piece hot. */
function measure(part: Part, p: Params, hot: string | null): MeasurePen {
  const pen = new MeasurePen();
  part.build(pen, p, { hot });
  return pen;
}

/** The params to draw a part at: its defaults, then every param at its least, then at its most. */
function settings(part: Part): Params[] {
  const keys = Object.keys(part.params);
  const at = (end: 'min' | 'max'): Params => paramsOf(part, Object.fromEntries(keys.map((k) => [k, part.params[k]?.[end] ?? 0]))); // prettier-ignore
  return keys.length ? [paramsOf(part), at('min'), at('max')] : [paramsOf(part)];
}

/** The part placed as a scene places it, at the centre of a floor of `PLACE_FLOOR` metres, turned 0 and 90
 *  degrees: every mark must land where its drawing alone, moved and turned there, lands (code `place`: a mover
 *  drawn about the part's origin rather than its pivot, or a `k.object` inside a `k.moving`, places it twice),
 *  and inside the site's frame over that floor (code `frame`). */
const PLACE_FLOOR = 2.6;
function placedIssues(part: Part, p: Params, alone: MeasurePen, say: (c: string, m: string) => void): void {
  const frame: Aabb = [0, -LIMITS.floorT, 0, PLACE_FLOOR, LIMITS.height, PLACE_FLOOR];
  for (const deg of [0, 90]) {
    const at: V3 = [PLACE_FLOOR / 2, 0, PLACE_FLOOR / 2];
    const pen = new MeasurePen();
    part.build(placed(pen, 'part', at, (deg * Math.PI) / 180), p, { hot: null });
    const off = pen.marks.findIndex((m, i) => {
      const a = alone.marks[i];
      const want = a && boxOf(cornersOf(a.box).map((q) => toWorld(at, (deg * Math.PI) / 180, q)));
      return !want || want.some((v, j) => Math.abs(v - (m.box[j] ?? 0)) > 1e-6);
    });
    const [m, a] = [pen.marks[off], alone.marks[off]];
    if (pen.marks.length !== alone.marks.length) say('place', `placed in a scene it draws ${pen.marks.length} marks, alone ${alone.marks.length}`); // prettier-ignore
    else if (m && a) say('place', `placed at ${fmt(at)} turned ${deg}°, its ${a.obj} lands at ${fmt(m.box)}, not where its drawing alone lands moved there: inside k.moving draw about the mover's pivot, and never call k.object inside k.moving (it places the part a second time)`); // prettier-ignore
    const out = pen.marks.find((x) => !(contains(frame, x.box.slice(0, 3), LIMITS.boxTol) && contains(frame, x.box.slice(3), LIMITS.boxTol))); // prettier-ignore
    if (out) say('frame', `placed at the centre of a ${PLACE_FLOOR} m floor turned ${deg}°, it draws ${fmt(out.box)} outside the frame ${fmt(frame)}, as the site's build would find`); // prettier-ignore
  }
}

function drawingIssues(part: Part, p: Params, say: (c: string, m: string) => void): void {
  let pen: MeasurePen;
  try {
    pen = measure(part, p, null);
  } catch (e) {
    say('build', `it throws when drawn alone: ${e instanceof Error ? e.message : 'unknown error'}`);
    return;
  }
  placedIssues(part, p, pen, say);
  const box = part.box(p);
  if (!(box[0] < box[3] && box[1] < box[4] && box[2] < box[5]) || box[1] !== 0) say('box', `its box ${fmt(box)} is empty or does not start at its ground (y 0)`); // prettier-ignore
  const movers = part.movers(p);
  const loose = pen.marks.filter((m) => !m.obj);
  if (loose.length) say('object', `${loose.length} solids or lines are drawn outside k.object or k.moving`);
  const drawn = pen.movers.map((m) => m.name).sort();
  const declared = movers.map((m) => m.name).sort();
  if (drawn.join() !== declared.join()) say('mover', `it draws movers [${drawn.join(', ')}] but declares [${declared.join(', ')}]`); // prettier-ignore
  for (const m of movers) moverIssues(m, movers, say);
  // Still pieces and movers without a reach stay in the box; a mover with a reach stays in its reach.
  const still = pen.marks.filter((m) => m.mover === null || !movers.find((v) => v.name === m.mover)?.reach);
  const seen = still.length ? boundsOf(still) : null;
  if (seen && !contains(box, seen.slice(0, 3), LIMITS.boxTol) || seen && !contains(box, seen.slice(3), LIMITS.boxTol)) say('box', `it draws ${fmt(seen)}, past its box ${fmt(box)}`); // prettier-ignore
  if (seen && [0, 1, 2].some((i) => (seen[i] ?? 0) - (box[i] ?? 0) > LIMITS.boxSlack || (box[i + 3] ?? 0) - (seen[i + 3] ?? 0) > LIMITS.boxSlack)) say('box', `its box ${fmt(box)} is larger than what it draws ${fmt(seen)}: the catalogue's size must be its real one`); // prettier-ignore
  for (const m of movers) {
    if (!m.reach) continue;
    const marks = pen.marks.filter((x) => x.mover === m.name);
    const b: Aabb | null = marks.length ? boundsOf(marks) : null;
    if (b && !(contains(m.reach, b.slice(0, 3), LIMITS.boxTol) && contains(m.reach, b.slice(3), LIMITS.boxTol))) say('box', `${m.name} draws ${fmt(b)}, past its reach ${fmt(m.reach)}`); // prettier-ignore
  }
  const foot = part.foot(p);
  if (!(foot[0] < foot[2] && foot[1] < foot[3]) || !contains(box, [foot[0], 0, foot[1]], LIMITS.boxTol) || !contains(box, [foot[2], 0, foot[3]], LIMITS.boxTol)) say('foot', `its foot ${fmt(foot)} is empty or outside its box`); // prettier-ignore
  const centre = [(foot[0] + foot[2]) / 2, (foot[1] + foot[3]) / 2];
  if (centre.some((v) => Math.abs(v) > LIMITS.boxTol)) say('foot', `its foot ${fmt(foot)} is centred at x ${centre[0]?.toFixed(3)}, z ${centre[1]?.toFixed(3)}, not at its origin: a scene places a part by its footprint's centre, so draw the part about (0, 0) (shift every call, anchor, top and pivot by the opposite)`); // prettier-ignore
  for (const [name, a] of Object.entries(part.anchors(p)))
    if (!contains(box, a.at, LIMITS.boxTol) || !a.means.trim()) say('anchor', `${name}: ${fmt(a.at)} is outside its box, or says nothing`); // prettier-ignore
  for (const [name, t] of Object.entries(part.tops(p)))
    if (!contains(box, [t.area[0], t.y, t.area[1]], LIMITS.boxTol) || !contains(box, [t.area[2], t.y, t.area[3]], LIMITS.boxTol)) say('top', `${name}: its area is outside its box`); // prettier-ignore
  for (const m of movers) if (!contains(box, m.pivot, LIMITS.boxTol) && !m.reach) say('mover', `${m.name}: its pivot is outside its box`); // prettier-ignore
  if (pen.marks.some((m) => m.tier === 'hot' || m.fill === 'signal'))
    say('hot', 'it draws in the signal when nothing of it is hot');
  for (const piece of part.hot)
    if (!measure(part, p, piece).marks.some((m) => m.tier === 'hot' || m.fill === 'signal')) say('hot', `${piece}: made hot, nothing of it is drawn in the signal`); // prettier-ignore
  hotShapeIssues(part, p, say);
}

/** A mover declares what it does in the vocabulary of motion (actions.ts), each action with its mechanism, and
 *  a rider names a mover of the part that does the same action. */
function moverIssues(m: Mover, movers: readonly Mover[], say: (code: string, msg: string) => void): void {
  if (!m.does?.length || !m.means.trim()) return void say('mover', `${m.name}: give it what it does (does: its actions, each with its mechanism) and what it means`); // prettier-ignore
  for (const d of m.does) {
    for (const why of doesIssues(d)) say('action', `${m.name}: ${why}`);
    if (d.with !== undefined && !movers.some((h) => h.name === d.with && h !== m && h.does.some((x) => x.action === d.action))) say('action', `${m.name}: it rides '${d.with}', which is no other mover of the part that can ${d.action}`); // prettier-ignore
  }
  const twice = m.does.filter(
    (d, i) => m.does.findIndex((x) => x.action === d.action && x.channel === d.channel) !== i,
  );
  if (twice.length) say('action', `${m.name}: it declares ${twice[0]?.action} on ${twice[0]?.channel} twice`);
}

/** Every way part `part` falls short of the library's rules; none means it passes. */
export function auditPart(part: Part): string[] {
  const out: string[] = [];
  const say = (code: string, msg: string): void => void out.push(`[${code}] ${part.id || '(no id)'}: ${msg}`);
  if (!KEBAB.test(part.id)) say('name', 'its id is not kebab-case');
  if (!part.name.trim() || !part.depicts.trim()) say('name', 'give it a name and say what it depicts');
  const labels = part.labels.map((l) => l.trim().toLowerCase());
  if (labels.length < LIMITS.labelsMin || new Set(labels).size !== labels.length || labels.some((l) => !l)) say('label', `give it at least ${LIMITS.labelsMin} distinct labels (the concepts it can stand for)`); // prettier-ignore
  if (!CATEGORIES.includes(part.category))
    say('name', `category '${part.category}' is not one of ${CATEGORIES.join(', ')}`);
  if (!part.from.trim()) say('name', 'say which scene it was first drawn for (from)');
  for (const [k, v] of Object.entries(part.params))
    if (!(v.min <= v.default && v.default <= v.max) || !v.means.trim()) say('param', `${k}: its default is outside min..max, or it says nothing`); // prettier-ignore
  if (part.carried.length && part.movers(paramsOf(part)).length)
    say('mover', 'a carried part has no movers of its own');
  for (const d of part.carried) {
    if (d.action !== 'travel') say('action', `carried whole, a part travels: it cannot ${d.action}`);
    for (const why of doesIssues(d)) say('action', `carried: ${why}`);
  }
  for (const p of settings(part)) drawingIssues(part, p, say);
  if (part.stands !== 'floor')
    for (const [name, a] of Object.entries(part.anchors(paramsOf(part))))
      if (a.kind === 'port' && a.at[1] > LIMITS.portTopMax + LIMITS.boxTol) say('anchor', `${name}: a port ${a.at[1].toFixed(3)} m up a part that stands on a top; keep it at most ${LIMITS.portTopMax} m up so its lead lies on the top`); // prettier-ignore
  return [...new Set(out)];
}

/** The catalogue's own checks: every part passes and no two share an id. */
export function auditCatalogue(parts: readonly Part[]): string[] {
  const ids = parts.map((p) => p.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  return [...twice.map((id) => `[name] ${id}: two parts share this id`), ...parts.flatMap(auditPart)];
}
