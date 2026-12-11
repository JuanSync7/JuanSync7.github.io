import { getCollection, type CollectionEntry } from 'astro:content';
import type { RadarDayPieces, RadarKind, RadarPieceMeta } from './radar';
import { radarDays } from './radar-ledger';

/** The radar's pieces, read from the collection the sync writes. Pages import these; an island takes
 *  `RadarPieceMeta` rows as data (and `radarHref` from ./radar), never this file. */
export type RadarEntry = CollectionEntry<'radar'>;

const ORDER: Record<RadarKind, number> = { main: 0, search: 1, sub: 2 };

/** Every piece: newest day first, and within a day the main article, the search report, then the rest. */
export async function radarEntries(): Promise<RadarEntry[]> {
  return (await getCollection('radar')).sort(
    (a, b) => b.data.day.localeCompare(a.data.day) || ORDER[a.data.kind] - ORDER[b.data.kind] || a.slug.localeCompare(b.slug),
  );
}

export async function radarEntry(id: string): Promise<RadarEntry | undefined> {
  return (await getCollection('radar')).find((entry) => entry.slug === id);
}

export function radarMeta(entry: RadarEntry): RadarPieceMeta {
  const { kind, day, title, summary, category, tags, repo, verdict, figure } = entry.data;
  return { id: entry.slug, kind, day, title, summary, category, tags, ...(repo && { repo }), ...(verdict && { verdict }), ...(figure && { figure }) };
}

/** The compact index of every piece, in the order of radarEntries: what the radar page ships to its island. */
export async function radarIndex(): Promise<RadarPieceMeta[]> {
  return (await radarEntries()).map(radarMeta);
}

/** The timeline: every ledger day, newest first, with its pieces. A day whose piece is missing stops the build
 *  (`npm run radar:check` says which). */
export async function radarTimeline(): Promise<RadarDayPieces[]> {
  const pieces = new Map((await radarIndex()).map((piece) => [piece.id, piece]));
  const need = (id: string): RadarPieceMeta => {
    const piece = pieces.get(id);
    if (!piece) throw new Error(`radar: the ledger names "${id}", which src/content/radar does not hold`);
    return piece;
  };
  return radarDays().map((day) => ({ day, main: need(day.main), search: day.search === null ? null : need(day.search), subs: day.subs.map(need) }));
}
