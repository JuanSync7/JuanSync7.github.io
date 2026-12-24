// One source: the experience vault's Playbooks/drawing/kernel. A project's copy is synced from it, never edited.
import { BufferGeometry, type Vector3 } from 'three';
import { clashesOf } from './clash';
import { edgeModel, viewEdges } from './edges';
import { posOf, type Lines, type Part, type Sketch, type Tier } from './monoline';
import { detail, solidOf, unionLeaks, unite, type Solid } from './union';

/** The lines a sketch's parts make seen from one direction, before they are drawn (`monodraw.ts`):
 *  each part's hard edges and silhouette, an object marked `union` drawn as the one solid its parts
 *  make (`union.ts`, R-DRW-23), and the check that holds it. */

/** Each part's lines for the view (`edgeModel`, `viewEdges`), segment ends. */
function edgesOf(p: Part, look: Vector3): number[] {
  const plain = new BufferGeometry().setAttribute('position', posOf(p.geo));
  if (p.geo.index) plain.setIndex(p.geo.index);
  const out = viewEdges(edgeModel(plain), look);
  plain.dispose();
  return out;
}

/** The lines of `parts` seen along `look`, per tier: each object marked `union` drawn as the one
 *  solid its parts make (`unite`, R-DRW-23), every other part on its own. */
export function linesOf(parts: Part[], look: Vector3, extra: Lines[] = []): Record<Tier, number[]> {
  const lines: Record<Tier, number[]> = { edge: [], soft: [], faint: [], hot: [] };
  const unions = new Map<string, Part[]>();
  for (const p of parts) {
    const group = p.union ? unions.get(p.obj) : undefined;
    if (p.union && !group) unions.set(p.obj, [p]);
    else if (group) group.push(p);
    else for (const v of edgesOf(p, look)) lines[p.tier].push(v);
  }
  for (const group of unions.values()) {
    if (group.length < 2) {
      for (const p of group) for (const v of edgesOf(p, look)) lines[p.tier].push(v);
      continue;
    }
    const { kept, seams } = unite(
      group.map((p) => solidOf(p.geo)),
      group.map((p) => edgesOf(p, look)),
    );
    group.forEach((p, i) => lines[p.tier].push(...(kept[i] ?? [])));
    lines[group[0]?.tier ?? 'edge'].push(...seams);
  }
  // Detail drawn on a union is cut where it runs inside a part or across a surface two share.
  const solids = new Map<string, Solid[]>();
  for (const e of extra) {
    const group = e.union && e.obj ? unions.get(e.obj) : undefined;
    if (!group || group.length < 2 || !e.obj) {
      for (const v of e.pts) lines[e.tier].push(v);
      continue;
    }
    let s = solids.get(e.obj);
    if (!s) solids.set(e.obj, (s = group.map((p) => solidOf(p.geo))));
    lines[e.tier].push(...detail(e.pts, s));
  }
  return lines;
}

/** The union check (R-DRW-23). For every object marked `union`, the lines its parts would draw
 *  that still lie inside or along a sibling part (none, unless `unite` failed, say on a part whose
 *  mesh is not closed). With `strict`, also every object not marked `union` whose parts stand in
 *  each other: blocks that will show their clipping in the drawing. A scene's build fails when the
 *  list is not empty. */
export function unionIssues(k: Sketch, look: Vector3, strict = false): string[] {
  // Moving sets too, each about its own pivot: a part of one never shares an object with the rest.
  const groups = new Map<string, Part[]>();
  for (const p of [...k.parts, ...k.lives.flatMap((l) => l.parts)])
    groups.set(p.obj, [...(groups.get(p.obj) ?? []), p]);
  const out: string[] = [];
  for (const [name, group] of groups) {
    if (group.length < 2) continue;
    if (!group[0]?.union) {
      const apart = group.map((p, i) => ({ ...p, obj: `${i}` }));
      if (strict && clashesOf(apart, []).length) out.push(`${name}: parts stand in each other but it is not a union`);
      continue;
    }
    const solids = group.map((p) => solidOf(p.geo));
    const { kept } = unite(
      solids,
      group.map((p) => edgesOf(p, look)),
    );
    const owner = kept.flatMap((e, i) => Array.from({ length: e.length / 6 }, () => i));
    const leaks = unionLeaks(solids, kept.flat(), owner);
    if (leaks) out.push(`${name}: ${leaks} line${leaks === 1 ? '' : 's'} inside or along a sibling part`);
  }
  return out;
}
