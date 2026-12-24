import type { RadarPieceMeta, RadarVerdict } from '../../data/radar';

/** The radar page's own shapes. This file imports nothing a page alone can load, so the island,
 *  the pages and the scripts that check them share it. */

/** One day as the timeline shows it: its pieces, and its search in numbers. */
export interface RadarRow {
  day: string;
  focus: string;
  /** Sources tried, sources reached, candidates read and repos kept. */
  search: { sources: number; reached: number; candidates: number; picks: number };
  main: RadarPieceMeta;
  report: RadarPieceMeta | null;
  subs: RadarPieceMeta[];
}

/** The words for the ids a piece carries: its category and its tags. */
export interface RadarLabels {
  categories: Readonly<Record<string, string>>;
  tags: Readonly<Record<string, string>>;
}

/** What the rail asks for. An empty text, month, category, tag list or verdict list asks for everything. */
export interface RadarFilters {
  text: string;
  /** `YYYY-MM`. */
  month: string;
  category: string;
  /** A piece must carry every one. */
  tags: string[];
  articles: boolean;
  reports: boolean;
  /** A piece must carry one of them; a search report carries none. */
  verdicts: RadarVerdict[];
}

/** One day after the filters: which of its pieces still show. */
export interface RadarShown {
  row: RadarRow;
  main: boolean;
  /** The pieces on side branches, in order: the search report first, then the further articles. */
  branches: RadarPieceMeta[];
}

/** How many days the page draws before script runs, and how many more each time the reader nears the end. */
export const RADAR_FIRST = 12;
export const RADAR_BATCH = 10;
/** A card's figure exists only while its card is within this margin of the window: a window and a half
 *  above and below (an IntersectionObserver rootMargin). */
export const RADAR_NEAR = '150% 0px';
/** Older days are added once the end of the list is within one window of the screen. */
export const RADAR_AHEAD = '100% 0px';
/** Where the page keeps the index of every day for the island: a JSON script with this attribute. */
export const RADAR_INDEX_ATTR = 'data-radar-index';
/** Test only: `?radar-fixture=400` makes the island repeat the real days into that many synthetic ones,
 *  in the reader's browser, so a check can scroll a long list. The shipped index never changes, and the
 *  flag works only on a page served from this machine (the check's local preview), never for a visitor. */
export const RADAR_FIXTURE_PARAM = 'radar-fixture';
export const RADAR_FIXTURE_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '::1', '[::1]'];
export const RADAR_FIXTURE_MAX = 2000;
