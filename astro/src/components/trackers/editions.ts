export interface SnapMeta { date: string; summary: string; }
export interface PostMeta { date: string; slug: string; title: string; summary: string; }
export interface Edition {
  date: string;
  version: number;
  summary: string;
  href: string;
  isNote: boolean;
}

/** Builds the version timeline, newest first. Every dated edition is a version (v1 = the oldest),
 *  whether it has a snapshot or only a release note; one without a snapshot opens its note. */
export function buildEditions(tracker: string, snaps: SnapMeta[], posts: PostMeta[]): Edition[] {
  const snapDates = new Set(snaps.map((s) => s.date));
  const summaryByDate = new Map<string, string>();
  snaps.forEach((s) => summaryByDate.set(s.date, s.summary));
  const postByDate = new Map<string, PostMeta>();
  posts.forEach((p) => { if (!postByDate.has(p.date)) postByDate.set(p.date, p); });

  // An edition whose dashboard data predates the snapshot system has no snapshot (isNote).
  const dates = Array.from(new Set([...snaps.map((s) => s.date), ...posts.map((p) => p.date)])).sort();
  return dates
    .map((date, i) => {
      const hasDash = snapDates.has(date);
      const post = postByDate.get(date);
      const summary = summaryByDate.get(date) || (post ? post.summary : '');
      const href = hasDash ? `/trackers/${tracker}/${date}` : post ? `/trackers/releases/${post.slug}` : '#';
      return { date, version: i + 1, summary, href, isNote: !hasDash };
    })
    .reverse();
}
