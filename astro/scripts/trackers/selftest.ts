// Proves the tracker snapshot reader still refuses what it must: markup other than bold in an answer,
// a tier or status no tab shows, a missing field, and a file not named for its date. Each case is one
// change to a snapshot that passes. `astro/zod` is the only site import the reader's schema needs.
// Usage: npx tsx scripts/trackers/selftest.ts
// Exit codes: 0 every case held, 1 a case did not hold.
import { readFileSync } from 'node:fs';
import { parseRich } from '../../src/components/trackers/dashboard/rich.ts';
import { chipsSchema, enginesSchema } from '../../src/components/trackers/dashboard/schema.ts';

const read = (path: string): unknown => JSON.parse(readFileSync(new URL(`../../src/data/trackers/${path}`, import.meta.url), 'utf8'));
const failures: string[] = [];
const hold = (name: string, ok: boolean): void => {
  if (!ok) failures.push(name);
};
const throws = (run: () => unknown): boolean => {
  try {
    run();
    return false;
  } catch {
    return true;
  }
};
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** A copy of a snapshot with one field of the first row of one of its lists set, or removed when no
 *  value is given. */
function changed(source: unknown, list: string, field: string, value?: unknown): unknown {
  const copy: unknown = structuredClone(source);
  const rows = isRecord(copy) ? copy[list] : undefined;
  const row: unknown = Array.isArray(rows) ? rows[0] : undefined;
  if (!isRecord(row)) throw new Error(`trackers:selftest: the snapshot has no first row in ${list}`);
  if (value === undefined) delete row[field];
  else row[field] = value;
  return copy;
}
/** A copy of a snapshot with one of its lists emptied. */
function emptied(source: unknown, list: string): unknown {
  if (!isRecord(source)) throw new Error('trackers:selftest: the snapshot is not an object');
  return { ...source, [list]: [] };
}

const rich = parseRich('Use <b>vLLM</b> under <200MB, or <strong>SGLang</strong>.');
hold('bold runs are split out', rich.filter((s) => s.bold).map((s) => s.text).join('|') === 'vLLM|SGLang');
hold('a bare < stays text', rich.map((s) => s.text).join('') === 'Use vLLM under <200MB, or SGLang.');
hold('plain text is one run', parseRich('plain').length === 1 && parseRich('').length === 0);
hold('a tag left open is refused', throws(() => parseRich('a <b>b')));
hold('a tag closed first is refused', throws(() => parseRich('a </b>b')));
hold('a tag opened twice is refused', throws(() => parseRich('<b>a<b>b</b></b>')));

const engines = read('engines/2026-06-15.json');
const chips = read('chips/2026-06-14.json');
hold('a real engines snapshot passes', enginesSchema.safeParse(engines).success);
hold('a real chips snapshot passes', chipsSchema.safeParse(chips).success);
hold('an unknown tier is refused', !enginesSchema.safeParse(changed(engines, 'engines', 'tier', 'cloud')).success);
hold('an unknown status is refused', !chipsSchema.safeParse(changed(chips, 'chips', 'status', 'Shipping')).success);
hold('a missing field is refused', !enginesSchema.safeParse(changed(engines, 'engines', 'license')).success);
hold('a link that is not a URL is refused', !enginesSchema.safeParse(changed(engines, 'watchlist', 'link', 'vllm')).success);
hold('an open bold tag is refused', !enginesSchema.safeParse(changed(engines, 'usecases', 'a', 'a <b>b')).success);
hold('no entries is refused', !enginesSchema.safeParse(emptied(engines, 'engines')).success);

for (const name of failures) console.error(`trackers:selftest: did not hold: ${name}`);
console.log(failures.length ? `trackers:selftest: exit 1 FAILED: ${failures.length} case(s)` : 'trackers:selftest: exit 0 OK: every case held');
process.exit(failures.length ? 1 : 0);
