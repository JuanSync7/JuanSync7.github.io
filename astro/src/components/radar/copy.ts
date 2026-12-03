import type { RadarKind, RadarVerdict } from '../../data/radar';

/** The words on the radar's pages. Titles, summaries and bodies come from the pieces; this holds what the
 *  pages say around them. */

export const RADAR_HERO = {
  eyebrow: '// repo radar',
  title: 'One repo a day, read properly.',
  lead: 'Each day an agent searches for open-source work, keeps a short list and writes up one repository: a first read, not a tested review.',
} as const;

export const RADAR_DESCRIPTION = 'One open-source repository a day, written up by an agent, with the search that found it.';

/** What a card calls its piece. */
export const RADAR_KIND_LABEL: Record<RadarKind, string> = { main: 'article', search: 'search report', sub: 'also read' };

/** The verdicts as a card or the rail shows them: the ledger's own words, with no gloss added. */
export const RADAR_VERDICT_LABEL: Record<RadarVerdict, string> = { use: 'use', study: 'study', watch: 'watch', skip: 'skip' };

export const RADAR_RAIL = {
  title: 'Filters',
  minimise: 'Minimise',
  search: 'Search',
  searchHint: 'A repo, a word, a tag',
  month: 'Month',
  allMonths: 'All months',
  category: 'Category',
  allCategories: 'All categories',
  tags: 'Tags',
  tagsHelp: 'A write-up must carry every tag you tick.',
  kind: 'Kind',
  articles: 'Articles',
  reports: 'Search reports',
  verdict: 'Verdict',
  reset: 'Reset',
  settings: 'Settings',
  motion: 'Motion',
  motionOff: 'Your system asks for reduced motion, so figures hold still.',
  simple: 'Simple view, no figures',
} as const;

export const RADAR_LIST = {
  empty: 'No write-ups match these filters.',
  older: 'older days',
  first: 'First run',
  fixture: 'Test list: synthetic days, not the radar.',
} as const;

export const RADAR_TODAY = {
  label: '// repo radar',
  title: 'Repo radar',
  lead: 'One open-source repository a day, written up by an agent, with the search that found it.',
  all: 'All write-ups',
  search: 'The search',
  report: 'Read the search report',
  noReport: 'This day has no search report yet.',
} as const;

/** "1 of 5 sources reached": how far the day's search got. */
export function reachedLine(search: { sources: number; reached: number }): string {
  return `${search.reached} of ${search.sources} ${search.sources === 1 ? 'source' : 'sources'} reached`;
}

/** "5 kept": how many repos the day's search kept. */
export function keptLine(search: { picks: number }): string {
  return `${search.picks} kept`;
}
