import ledgerJson from './radar/ledger.json';
import {
  isRadarVerdict,
  type RadarCatalogueEntry,
  type RadarDay,
  type RadarFeatured,
  type RadarFollowUp,
  type RadarLedger,
  type RadarPick,
  type RadarSeen,
  type RadarSource,
} from './radar';

/** The radar's ledger of days (src/data/radar/ledger.json, written only by `npm run radar:sync`), read and
 *  typed. Pages import this; an island never does, because whatever imports it carries every day's sources
 *  and picks to the reader. An island takes its rows as data and the names in ./radar. */

type Shape = Record<string, unknown>;
const isShape = (v: unknown): v is Shape => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string';
const isCount = (v: unknown): v is number => typeof v === 'number';
const isFlag = (v: unknown): v is boolean => typeof v === 'boolean';
const listOf = <T>(v: unknown, is: (x: unknown) => x is T): v is T[] => Array.isArray(v) && v.every(is);
const texts = (v: Shape, keys: readonly string[]): boolean => keys.every((key) => isText(v[key]));

const isSource = (v: unknown): v is RadarSource => isShape(v) && isText(v.name) && isFlag(v.reached) && isCount(v.candidates) && isCount(v.picks);
const isPick = (v: unknown): v is RadarPick =>
  isShape(v) && texts(v, ['repo', 'url', 'what', 'language', 'license', 'lastActivity', 'area', 'fitWhy']) && isCount(v.stars) && isCount(v.fit)
  && isRadarVerdict(v.verdict) && (v.caution === undefined || isText(v.caution)) && isFlag(v.featured);
const isFollowUp = (v: unknown): v is RadarFollowUp => isShape(v) && texts(v, ['repo', 'note']);
const isDay = (v: unknown): v is RadarDay =>
  isShape(v) && texts(v, ['day', 'focus', 'main']) && (v.search === null || isText(v.search)) && listOf(v.subs, isText)
  && listOf(v.sources, isSource) && listOf(v.picks, isPick) && listOf(v.followUps, isFollowUp);
const isCatalogueEntry = (v: unknown): v is RadarCatalogueEntry => isShape(v) && texts(v, ['repo', 'url', 'what', 'area', 'firstSeen']) && isRadarVerdict(v.verdict);
const isSeen = (v: unknown): v is RadarSeen => isShape(v) && texts(v, ['repo', 'day']);
const isFeatured = (v: unknown): v is RadarFeatured => isShape(v) && texts(v, ['repo', 'day', 'id']);
const isSchema = (v: unknown): v is RadarLedger['schema'] => v === 'radar-public/1';
const isLedger = (v: unknown): v is RadarLedger =>
  isShape(v) && isSchema(v.schema) && listOf(v.days, isDay) && listOf(v.catalogue, isCatalogueEntry) && listOf(v.seen, isSeen) && listOf(v.featured, isFeatured);

// `npm run radar:check` holds the file to the sync's exact shape; this only refuses to type what is not one.
const held: unknown = ledgerJson;
if (!isLedger(held)) throw new Error('src/data/radar/ledger.json is not a radar ledger: run radar:sync');

export const RADAR_LEDGER: RadarLedger = held;

/** Every run day, newest first. */
export function radarDays(): RadarDay[] {
  return [...RADAR_LEDGER.days].reverse();
}

export function radarDay(day: string): RadarDay | undefined {
  return RADAR_LEDGER.days.find((entry) => entry.day === day);
}

/** The day a piece belongs to, whatever its kind. */
export function radarDayOf(id: string): RadarDay | undefined {
  return RADAR_LEDGER.days.find((day) => day.main === id || day.search === id || day.subs.includes(id));
}
