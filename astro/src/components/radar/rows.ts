import {
  RADAR_FIGURES,
  RADAR_KINDS,
  isRadarVerdict,
  radarSearchSummary,
  type RadarDayPieces,
  type RadarPieceMeta,
} from '../../data/radar';
import type { RadarRow } from './types';

/** The timeline's rows: built from the ledger's days at the site's build, read back by the island from
 *  the page's index, and counted. */

export function toRows(days: readonly RadarDayPieces[]): RadarRow[] {
  return days.map(({ day, main, search, subs }) => {
    const { sources, reached, candidates, picks } = radarSearchSummary(day);
    return { day: day.day, focus: day.focus, search: { sources, reached, candidates, picks }, main, report: search, subs };
  });
}

type Shape = Record<string, unknown>;
const isShape = (v: unknown): v is Shape => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string';
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const oneOf = (list: readonly string[], v: unknown): boolean => isText(v) && list.includes(v);

function isPiece(v: unknown): v is RadarPieceMeta {
  return (
    isShape(v) &&
    [v.id, v.day, v.title, v.summary, v.category].every(isText) &&
    Array.isArray(v.tags) &&
    v.tags.every(isText) &&
    oneOf(RADAR_KINDS, v.kind) &&
    oneOf(RADAR_FIGURES, v.figure) &&
    (v.repo === undefined || isText(v.repo)) &&
    (v.verdict === undefined || isRadarVerdict(v.verdict))
  );
}

function isRow(v: unknown): v is RadarRow {
  if (!isShape(v) || !isText(v.day) || !isText(v.focus) || !isShape(v.search)) return false;
  const { sources, reached, candidates, picks } = v.search;
  return (
    [sources, reached, candidates, picks].every(isCount) &&
    isPiece(v.main) &&
    (v.report === null || isPiece(v.report)) &&
    Array.isArray(v.subs) &&
    v.subs.every(isPiece)
  );
}

/** Narrows what the page's index script held. Anything that is not a list of rows is refused whole. */
export function isRows(v: unknown): v is RadarRow[] {
  return Array.isArray(v) && v.every(isRow);
}

/** Every piece of a day: the article, the search report, then the further articles. */
export function piecesOf(row: RadarRow): RadarPieceMeta[] {
  return [row.main, ...(row.report ? [row.report] : []), ...row.subs];
}

export function countPieces(rows: readonly RadarRow[]): number {
  return rows.reduce((sum, row) => sum + piecesOf(row).length, 0);
}

const utc = (day: string): Date => new Date(`${day}T00:00:00Z`);
const SHORT = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const LONG = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "02 Dec": the date beside a day's dot. */
export const dayShort = (day: string): string => SHORT.format(utc(day));
/** "2 December 2026". */
export const dayLong = (day: string): string => LONG.format(utc(day));
/** "December 2026", from a day or a `YYYY-MM` month. */
export const monthLong = (day: string): string => MONTH.format(utc(`${day.slice(0, 7)}-01`));
