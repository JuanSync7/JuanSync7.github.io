/** The repo radar: one repo a day, read properly. Each day has one main article, at most one search report
 *  and any further articles. The experience vault owns all of it; `npm run radar:sync` writes the pieces
 *  (src/content/radar) and the ledger of days (src/data/radar/ledger.json), and nothing here edits either.
 *  This file holds the names, the shapes and what is worked out from them, and imports no data, so an
 *  island may take its types and `radarHref` without carrying the ledger to the reader. The ledger itself
 *  is read in radar-ledger.ts and the collection in radar-pieces.ts: pages import those, an island never. */
export const RADAR = { label: 'Repo radar', href: '/radar/' } as const;

export const RADAR_KINDS = ['main', 'search', 'sub'] as const;
export const RADAR_VERDICTS = ['use', 'study', 'watch', 'skip'] as const;
/** A main piece's figure is its own hidden-line scene, named by the piece's id (the radar-scene figure,
 *  figures/kit/radar/<id>.ts). Before the owner's ruling of 9 December 2026 a main piece named one of the six
 *  shared scenes of the experience-icon figure instead; those are kept until every older piece has its own. */
export const RADAR_LEGACY_FIGURES = ['adoption', 'knowledge', 'measurement', 'agents', 'platform', 'visibility'] as const;
/** A piece id, which is also the id of its scene: its day, a hyphen and lower-case words. */
export const RADAR_PIECE_ID = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type RadarKind = (typeof RADAR_KINDS)[number];
export type RadarVerdict = (typeof RADAR_VERDICTS)[number];
export type RadarLegacyFigure = (typeof RADAR_LEGACY_FIGURES)[number];

/** One place the day's search looked. A source that was not reached has no candidates. */
export interface RadarSource {
  name: string;
  reached: boolean;
  candidates: number;
  picks: number;
}

/** One repo the day kept, scored against the profile. `featured` marks the one the main article is about. */
export interface RadarPick {
  repo: string;
  url: string;
  what: string;
  language: string;
  license: string;
  stars: number;
  lastActivity: string;
  area: string;
  fit: number;
  fitWhy: string;
  verdict: RadarVerdict;
  caution?: string;
  featured: boolean;
}

export interface RadarFollowUp {
  repo: string;
  note: string;
}

/** One run day: `main`, `search` and `subs` are piece ids (`search` is null until its report is published). */
export interface RadarDay {
  day: string;
  focus: string;
  main: string;
  search: string | null;
  subs: string[];
  sources: RadarSource[];
  picks: RadarPick[];
  followUps: RadarFollowUp[];
}

/** A repo worth keeping, as its latest pick describes it. */
export interface RadarCatalogueEntry {
  repo: string;
  url: string;
  what: string;
  area: string;
  verdict: RadarVerdict;
  firstSeen: string;
}

export interface RadarSeen {
  repo: string;
  day: string;
}

export interface RadarFeatured {
  repo: string;
  day: string;
  id: string;
}

/** src/data/radar/ledger.json. `days` are oldest first, as the vault writes them. */
export interface RadarLedger {
  schema: 'radar-public/1';
  days: RadarDay[];
  catalogue: RadarCatalogueEntry[];
  seen: RadarSeen[];
  featured: RadarFeatured[];
}

/** What a card, a list row or the page's index needs of one piece: its front matter and its id. */
export interface RadarPieceMeta {
  id: string;
  kind: RadarKind;
  day: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  repo?: string;
  verdict?: RadarVerdict;
  /** A main piece's figure: its own scene's id (its own id), or a legacy shared scene. A search report and
   *  a further article have none. */
  figure?: string;
}

/** One day of the timeline: the ledger's day with its pieces. */
export interface RadarDayPieces {
  day: RadarDay;
  main: RadarPieceMeta;
  search: RadarPieceMeta | null;
  subs: RadarPieceMeta[];
}

/** The day's search in numbers: how many sources were tried and reached, and the picks by verdict. */
export interface RadarSearchSummary {
  sources: number;
  reached: number;
  candidates: number;
  picks: number;
  verdicts: Record<RadarVerdict, number>;
}

export const isRadarVerdict = (v: unknown): v is RadarVerdict => RADAR_VERDICTS.some((verdict) => verdict === v);
export const isRadarLegacyFigure = (v: unknown): v is RadarLegacyFigure => RADAR_LEGACY_FIGURES.some((figure) => figure === v);

/** The address of one piece. A page links to a piece only through this. */
export function radarHref(id: string): string {
  return `${RADAR.href}${id}/`;
}

export function radarSearchSummary(day: RadarDay): RadarSearchSummary {
  const verdicts: Record<RadarVerdict, number> = { use: 0, study: 0, watch: 0, skip: 0 };
  for (const pick of day.picks) verdicts[pick.verdict] += 1;
  return {
    sources: day.sources.length,
    reached: day.sources.filter((source) => source.reached).length,
    candidates: day.sources.reduce((sum, source) => sum + source.candidates, 0),
    picks: day.picks.length,
    verdicts,
  };
}
