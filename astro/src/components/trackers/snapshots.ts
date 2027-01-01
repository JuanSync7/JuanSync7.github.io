import { getCollection } from 'astro:content';
import type { z } from 'astro/zod';
import type { PostMeta } from './editions';
import type { TrackerMeta } from './dashboard/schema';

/** One dated snapshot of a tracker, parsed. */
export interface Snapshot<T> {
  date: string;
  data: T;
}
/** What a tracker page is given: the snapshot it shows, every snapshot, and the tracker's notes. */
export interface TrackerPageProps<T> {
  selected: Snapshot<T>;
  snaps: Snapshot<T>[];
  posts: PostMeta[];
}

const DATED = /(\d{4}-\d{2}-\d{2})\.json$/;

/** Parses a tracker's snapshot files (the page's `import.meta.glob`) into typed snapshots, oldest
 *  first. A file not named for its date, or one the schema refuses, stops the build and is named. */
export function readSnapshots<T extends { meta: TrackerMeta }>(
  files: Record<string, { default: unknown }>,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
): Snapshot<T>[] {
  const snaps = Object.entries(files).map(([path, file]) => {
    const date = DATED.exec(path)?.[1];
    if (!date) throw new Error(`tracker snapshot ${path} is not named <yyyy-mm-dd>.json`);
    const parsed = schema.safeParse(file.default);
    if (!parsed.success) {
      const where = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      throw new Error(`tracker snapshot ${path} does not fit its schema (${where}); fix the file`);
    }
    return { date, data: parsed.data };
  });
  if (snaps.length === 0) throw new Error('a tracker has no snapshot: its glob matched no file');
  return snaps.sort((a, b) => a.date.localeCompare(b.date));
}

/** The release notes written for one tracker (`inference-engines`, ...). */
export async function releaseNotes(tracker: string): Promise<PostMeta[]> {
  const releases = await getCollection('releases');
  return releases
    .filter((r) => r.slug.startsWith(`${tracker}/`))
    .map((r) => ({ date: r.data.date.toISOString().slice(0, 10), slug: r.slug, title: r.data.title, summary: r.data.summary ?? '' })); // prettier-ignore
}

/** A tracker's pages: its root shows the newest snapshot, and each snapshot has a page at its date. */
export function trackerPaths<T>(snaps: Snapshot<T>[], posts: PostMeta[]) {
  const pages = (slug: string | undefined, selected: Snapshot<T>) => ({ params: { slug }, props: { selected, snaps, posts } }); // prettier-ignore
  return [pages(undefined, snaps[snaps.length - 1]), ...snaps.map((s) => pages(s.date, s))];
}
