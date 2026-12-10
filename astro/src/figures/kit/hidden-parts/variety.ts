// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { layout, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import { holds } from './words.ts';

/** A scene against the scenes before it: which parts it reused, the part that is its own day's (its
 *  signature), and how far its parts overlap each recent day's. Reuse keeps the drawing language one; the
 *  signature and the overlap limit keep the days from looking alike (R-SC-6, R-SC-11, R-SC-12). */

const DAY = /^(\d{4}-\d{2}-\d{2})-/;

/** The day of the scene a part was first drawn for, or null when its `from` is no dated scene (a home card's
 *  name, or `library` for a part added ahead of any scene). */
const dayOf = (from: string): string | null => DAY.exec(from)?.[1] ?? null;

/** Was `from` an earlier scene than `spec`: a dated scene of an earlier day, or no dated scene at all? */
export const earlier = (from: string, spec: Spec): boolean => {
  const d = dayOf(from);
  return from !== spec.id && (d === null || d < spec.day);
};

/** Which parts the scene reuses (first drawn for an earlier scene) and which are its own (drawn for it, or for
 *  a scene no earlier than it), by catalogue id; the ratio counts instances. */
export function reuseOf(spec: Spec): { instances: number; reused: string[]; own: string[]; ratio: number } {
  const ps = [...layout(spec).placed.values()];
  const old = ps.filter((p) => earlier(p.part.from, spec));
  const ids = (list: Placed[]): string[] => [...new Set(list.map((p) => p.part.id))].sort();
  return {
    instances: ps.length,
    reused: ids(old),
    own: ids(ps.filter((p) => !earlier(p.part.from, spec))),
    ratio: ps.length ? old.length / ps.length : 0,
  };
}

/** The signature, from the spec alone: named from `varietyFrom` on, a placed instance, a noun the source line
 *  holds, and a part whose labels or name hold that noun. */
export function signatureIssues(
  spec: Spec,
  placedMap: ReadonlyMap<string, Placed>,
  say: (c: string, m: string) => void,
): void {
  const sig = spec.signature;
  if (!sig) {
    if (spec.day >= LIMITS.varietyFrom) say('signature', 'name the part that shows the source’s own object: signature: { part: <instance>, noun: <a noun of the source line> }'); // prettier-ignore
    return;
  }
  const p = placedMap.get(sig.part);
  if (!p) return void say('signature', `${sig.part} is not a placed instance`);
  if (!holds(spec.source, sig.noun)) say('signature', `the source line does not hold '${sig.noun}': the signature is a noun of the source itself`); // prettier-ignore
  if (![...p.part.labels, p.part.name].some((l) => holds(l, sig.noun)))
    say('signature', `${sig.part} (${p.part.id}) is not labelled '${sig.noun}': pick the part that depicts it, or add one`); // prettier-ignore
}

/** The scenes `spec` is held against: the last `varietyWindow` of the scenes of earlier days, by day. */
export function recentOf(spec: Spec, scenes: readonly Spec[]): Spec[] {
  const before = scenes.filter((s) => s.day < spec.day);
  return before.sort((a, b) => (a.day + a.id < b.day + b.id ? -1 : 1)).slice(-LIMITS.varietyWindow);
}

/** Shared catalogue ids over all catalogue ids of two scenes (0 when both are empty). */
export function overlap(a: Spec, b: Spec): number {
  const [x, y] = [new Set(a.parts.map((p) => p.part)), new Set(b.parts.map((p) => p.part))];
  const union = new Set([...x, ...y]).size;
  return union ? [...x].filter((id) => y.has(id)).length / union : 0;
}

/** Every way `spec` looks like the recent days among `scenes` (code `variety`); none when it does not. A scene
 *  with no recent days (the first) has nothing to look like. */
export function checkVariety(spec: Spec, scenes: readonly Spec[]): string[] {
  if (spec.day < LIMITS.varietyFrom) return [];
  const out: string[] = [];
  const recent = recentOf(spec, scenes);
  for (const r of recent) {
    const o = overlap(spec, r);
    if (o > LIMITS.varietyMax) out.push(`[variety] ${spec.id} shares ${o.toFixed(2)} of its parts with ${r.id} (at most ${LIMITS.varietyMax}): keep the furniture, change the rest`); // prettier-ignore
  }
  const sig = spec.parts.find((p) => p.id === spec.signature?.part)?.part;
  const used = sig ? recent.filter((r) => r.parts.some((p) => p.part === sig)).map((r) => r.id) : [];
  if (used.length) out.push(`[variety] the signature ${sig} was placed by ${used.join(', ')}: a signature is a part none of the last ${LIMITS.varietyWindow} days placed (add one if none fits)`); // prettier-ignore
  return out;
}
