// One source: JuanSync7/frontend-kit, bricks/src (@juansync7/bricks). A project's copy is synced from it, never edited.
import { linksOf } from './legojoint.ts';
import type { Piece } from './legoset.ts';

/** Causal LEGO build sequencing: main-body pieces build outward from the base/root through
 *  connected joints so nothing ever drops into mid-air before its support; sub-assemblies build
 *  upright on their own local studs-up grid apart from the body and then dock (`p.dock`) onto
 *  their parent bracket or hinge once that joint is in place. */

const DOCK_BEATS = 4;

export function orderPieces(entries: { p: Piece; i: number }[], queue?: (p: Piece) => string | null): Piece[] {
  const pieces = entries.map((e) => e.p);
  const { adj } = linksOf(pieces);
  const level = (k: number): number => {
    const p = pieces[k]!;
    return p.kind === 'axle' ? 1e4 : p.kind === 'wheel' ? 1e4 + 1 : p.y;
  };
  const rank = (a: number, b: number): number =>
    level(a) - level(b) || (entries[a]?.i ?? 0) - (entries[b]?.i ?? 0) || a - b;
  const baseSet = new Set<number>();
  const groups = new Map<string, number[]>();
  pieces.forEach((p, k) => {
    const q = queue ? queue(p) : '';
    if (q === null) {
      p.order = 0;
      baseSet.add(k);
    } else groups.set(q, [...(groups.get(q) ?? []), k]);
  });
  for (const idxs of groups.values()) {
    const units = new Map<string, number[]>();
    for (const k of idxs) {
      const u = pieces[k]?.sub ?? '';
      units.set(u, [...(units.get(u) ?? []), k]);
    }
    const subSeq = new Map<string, number[]>();
    const subExt = new Map<string, number[]>();
    for (const [u, list] of units) {
      if (!u) continue;
      const set = new Set(list);
      const minY = Math.min(...list.map((k) => pieces[k]!.y));
      subExt.set(u, [...new Set(list.flatMap((k) => (adj[k] ?? []).filter((nb) => !set.has(nb))))]);
      const placed = new Set<number>();
      const ready = list.filter((k) => pieces[k]!.y === minY);
      const seq: number[] = [];
      while (placed.size < list.length) {
        const avail = ready.filter((k) => !placed.has(k)).sort(rank);
        const next = avail[0] ?? list.filter((k) => !placed.has(k)).sort(rank)[0]!;
        placed.add(next);
        seq.push(next);
        for (const nb of adj[next] ?? []) if (set.has(nb) && !placed.has(nb)) ready.push(nb);
      }
      subSeq.set(u, seq);
    }
    const mainList = units.get('') ?? [];
    const mainSet = new Set(mainList);
    const world = new Set<number>(baseSet);
    const readyMain = mainList.filter(
      (k) => pieces[k]!.root || pieces[k]!.y === 0 || (adj[k] ?? []).some((nb) => world.has(nb)),
    );
    const dockedSubs = new Set<string>();
    const events: ({ kind: 'piece'; k: number } | { kind: 'sub'; u: string; list: number[] })[] = [];
    const subReady = (u: string, all = true): boolean => {
      const ext = subExt.get(u) ?? [];
      if (!ext.length) return mainList.every((k) => world.has(k));
      const prefix = u.includes('/') ? u.slice(0, u.lastIndexOf('/')) : '';
      const parent = units.has(prefix) ? ext.filter((nb) => (pieces[nb]?.sub ?? '') === prefix) : [];
      const watch = parent.length ? parent : ext.filter((nb) => world.has(nb) || mainSet.has(nb));
      const list = watch.length ? watch : ext;
      const joined = all ? list.every((nb) => world.has(nb)) : list.some((nb) => world.has(nb));
      return joined && (!prefix || !subSeq.has(prefix) || dockedSubs.has(prefix));
    };
    const flushSubs = (all = true): boolean => {
      let moved = false;
      for (const [u, seq] of subSeq) {
        if (dockedSubs.has(u) || !subReady(u, all)) continue;
        dockedSubs.add(u);
        events.push({ kind: 'sub', u, list: seq });
        for (const k of seq) {
          world.add(k);
          for (const nb of adj[k] ?? []) if (mainSet.has(nb) && !world.has(nb)) readyMain.push(nb);
        }
        moved = true;
      }
      return moved;
    };
    while (mainList.some((k) => !world.has(k)) || dockedSubs.size < subSeq.size) {
      flushSubs(true);
      const avail = readyMain.filter((k) => !world.has(k)).sort(rank);
      if (!avail.length && flushSubs(false)) continue;
      const next = avail[0] ?? mainList.filter((k) => !world.has(k)).sort(rank)[0];
      if (next !== undefined) {
        world.add(next);
        events.push({ kind: 'piece', k: next });
        for (const nb of adj[next] ?? []) if (mainSet.has(nb) && !world.has(nb)) readyMain.push(nb);
      } else if (!flushSubs()) {
        for (const [u, seq] of subSeq)
          if (!dockedSubs.has(u)) {
            dockedSubs.add(u);
            events.push({ kind: 'sub', u, list: seq });
            seq.forEach((k) => world.add(k));
          }
        break;
      }
    }
    flushSubs();
    let totalBeats = 0;
    for (const ev of events) totalBeats += ev.kind === 'piece' ? 1 : ev.list.length + DOCK_BEATS;
    const at = (beat: number): number => 0.02 + (0.96 * beat) / Math.max(1, totalBeats - 1);
    let beat = 0;
    for (const ev of events) {
      if (ev.kind === 'piece') pieces[ev.k]!.order = at(beat++);
      else {
        for (const k of ev.list) pieces[k]!.order = at(beat++);
        const d0 = at(Math.max(0, beat - 1));
        beat += DOCK_BEATS;
        const d1 = at(beat - 1);
        for (const k of ev.list) pieces[k]!.dock = [d0, d1];
      }
    }
  }
  return pieces;
}
