import type { RadarPieceMeta } from '../../data/radar';
import { RADAR_FIXTURE_MAX, RADAR_FIXTURE_PARAM, type RadarRow } from './types';

/** Test only. A check that scrolls a long list (does the number of live figures stay bounded?) needs
 *  hundreds of days, and the radar has few. `?radar-fixture=400` asks the island to repeat the real days
 *  into that many synthetic ones, each a day older than the last. It happens in the reader's browser:
 *  the page's index, the collection and the ledger are never touched, and no build ships a synthetic day.
 *  A synthetic card links to the real piece it copies. The island loads this module only on a page served
 *  from this machine with the flag (hooks.ts, RADAR_FIXTURE_HOSTS): a visitor's page never fetches it. */

/** How many synthetic days the address asks for: 0 without the flag. */
export function fixtureCount(search: string): number {
  const asked = Number.parseInt(new URLSearchParams(search).get(RADAR_FIXTURE_PARAM) ?? '', 10);
  return Number.isFinite(asked) && asked > 0 ? Math.min(asked, RADAR_FIXTURE_MAX) : 0;
}

const DAY_MS = 86_400_000;

/** `count` days made by repeating `rows`, newest first, dated back one day at a time from the newest row. */
export function synthetic(rows: readonly RadarRow[], count: number): RadarRow[] {
  const newest = rows[0];
  if (!newest || count <= 0) return [...rows];
  const start = Date.parse(`${newest.day}T00:00:00Z`);
  return Array.from({ length: count }, (_, at) => {
    const from = rows[at % rows.length] ?? newest;
    const day = new Date(start - at * DAY_MS).toISOString().slice(0, 10);
    const redate = (piece: RadarPieceMeta): RadarPieceMeta => ({ ...piece, day });
    return { ...from, day, main: redate(from.main), report: from.report && redate(from.report), subs: from.subs.map(redate) };
  });
}
