import type { RadarPieceMeta, RadarVerdict } from '../../data/radar';
import { matching } from '../playbooks/match';
import { piecesOf } from './rows';
import type { RadarFilters, RadarLabels, RadarRow, RadarShown } from './types';

/** The rail's filters, as plain functions over the rows: which pieces of which days still show, and
 *  what there is to choose from. A filter judges each piece by itself; a day shows while any of its
 *  pieces does. */

export const NO_FILTERS: RadarFilters = { text: '', month: '', category: '', tags: [], articles: true, reports: true, verdicts: [] };

/** How many filters are set: what the minimised rail shows beside its name. */
export function activeFilters(f: RadarFilters): number {
  return (
    [f.text.trim() !== '', f.month !== '', f.category !== '', !f.articles, !f.reports].filter(Boolean).length +
    f.tags.length +
    f.verdicts.length
  );
}

/** The words the search box reads for one piece: what its card shows, and the day's focus. */
function words(piece: RadarPieceMeta, row: RadarRow, labels: RadarLabels): string {
  return [
    piece.title,
    piece.summary,
    piece.repo ?? '',
    piece.verdict ?? '',
    labels.categories[piece.category] ?? piece.category,
    ...piece.tags.map((tag) => labels.tags[tag] ?? tag),
    row.focus,
  ].join(' ');
}

function keeps(piece: RadarPieceMeta, row: RadarRow, f: RadarFilters, labels: RadarLabels): boolean {
  if (!(piece.kind === 'search' ? f.reports : f.articles)) return false;
  if (f.month && !row.day.startsWith(f.month)) return false;
  if (f.category && piece.category !== f.category) return false;
  if (!f.tags.every((tag) => piece.tags.includes(tag))) return false;
  if (f.verdicts.length && !(piece.verdict && f.verdicts.includes(piece.verdict))) return false;
  const query = f.text.trim();
  return query === '' || matching([words(piece, row, labels)], query).length > 0;
}

/** The days that still show, each with the pieces that passed. */
export function shownRows(rows: readonly RadarRow[], f: RadarFilters, labels: RadarLabels): RadarShown[] {
  return rows.flatMap((row) => {
    const main = keeps(row.main, row, f, labels);
    const branches = [...(row.report ? [row.report] : []), ...row.subs].filter((piece) => keeps(piece, row, f, labels));
    return main || branches.length ? [{ row, main, branches }] : [];
  });
}

export function countShown(shown: readonly RadarShown[]): number {
  return shown.reduce((sum, day) => sum + (day.main ? 1 : 0) + day.branches.length, 0);
}

export interface RadarChoice {
  id: string;
  count: number;
}

export interface RadarFacets {
  /** `YYYY-MM`, newest first, with the days in each. */
  months: RadarChoice[];
  categories: RadarChoice[];
  tags: RadarChoice[];
  verdicts: Record<RadarVerdict, number>;
}

function tally(ids: readonly string[]): RadarChoice[] {
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts].map(([id, count]) => ({ id, count }));
}

/** What the rail offers: only the months, categories, tags and verdicts some piece carries, each with
 *  the number of pieces behind it, as the status line counts them. */
export function facets(rows: readonly RadarRow[]): RadarFacets {
  const pieces = rows.flatMap(piecesOf);
  const verdicts: Record<RadarVerdict, number> = { use: 0, study: 0, watch: 0, skip: 0 };
  for (const piece of pieces) if (piece.verdict) verdicts[piece.verdict] += 1;
  return {
    months: tally(pieces.map((piece) => piece.day.slice(0, 7))).sort((a, b) => b.id.localeCompare(a.id)),
    categories: tally(pieces.map((piece) => piece.category)).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id)),
    tags: tally(pieces.flatMap((piece) => piece.tags)).sort((a, b) => a.id.localeCompare(b.id)),
    verdicts,
  };
}
