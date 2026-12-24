/**
 * The library's spines: every piece's title fits the spine of its binder, set by the spine kernel
 * (src/components/library/archive/spine.ts), and the kernel's numbers match the CSS that draws it.
 *
 *   npx tsx scripts/library/spines.ts                  every title fits; tokens, metrics and shelves agree
 *   npx tsx scripts/library/spines.ts --selftest       each rule still catches what it exists to stop
 *   npx tsx scripts/library/spines.ts --url=<site>     in a browser: no spine title is cut, at 1280 and 390
 *
 * A title fails when it is longer than TITLE_MAX characters, or needs more than the spine's lines
 * on the shortest binder, or holds a word longer than the spine. Rename it: the title rule (the
 * vault's writing deck) asks for a short line with a turn in it that still carries the piece.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import metrics from '../../src/components/library/archive/spine-metrics.json';
import { SPINE, TITLE_MAX, spineLayout } from '../../src/components/library/archive/spine';
import { HEIGHTS, shelveOn } from '../../src/components/library/archive/shelving';
import wall from '../../src/figures/plates/library-wall.json';

const APP = fileURLToPath(new URL('../../', import.meta.url));
const DIRS = ['blog', 'learn'];
/** The lowest shelf's clear height: a binder and its hover lift stay under the board above. */
const CLEAR = 144;

interface Piece {
  slug: string;
  title: string;
  category: string;
}

export function readTitles(app: string): Piece[] {
  return DIRS.flatMap((dir) =>
    readdirSync(join(app, 'src/content', dir))
      .filter((n) => /\.mdx?$/.test(n))
      .map((n) => {
        const text = readFileSync(join(app, 'src/content', dir, n), 'utf8');
        const field = (k: string): string => text.match(new RegExp(`^${k}:\\s*["']?(.*?)["']?\\s*$`, 'm'))?.[1] ?? '';
        return { slug: n.replace(/\.mdx?$/, ''), title: field('title'), category: field('category') || dir };
      }),
  );
}

export function tokenValues(css: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of css.matchAll(/--(pp-[\w-]+):\s*([\d.]+)(px)?;/g)) out[m[1]] = Number(m[2]);
  return out;
}

export function problems(pieces: Piece[], tokens: Record<string, number>): string[] {
  const out: string[] = [];
  const shortest = Math.min(...HEIGHTS);
  for (const p of pieces) {
    if (!p.title) out.push(`${p.slug}: no title`);
    if (p.title.length > TITLE_MAX)
      out.push(`${p.slug}: "${p.title}" is ${p.title.length} characters; a title holds ${TITLE_MAX}`);
    const s = spineLayout(p.title, shortest, p.slug);
    if (!s.fits) out.push(`${p.slug}: "${p.title}" does not fit a spine: ${s.problem}`);
  }
  const want: [string, number][] = [
    ['pp-fs-micro', SPINE.font],
    ['pp-lib-title-lh', SPINE.lineHeight],
    ['pp-lib-title-top', SPINE.top],
    ['pp-lib-title-bottom', SPINE.bottom],
    ['pp-lib-title-pad', SPINE.pad],
    ['pp-lib-line-w', SPINE.border],
    ['pp-w-statement', metrics.weight],
  ];
  for (const [name, value] of want) {
    if (tokens[name] !== value) out.push(`--${name} is ${tokens[name]}, the spine kernel draws with ${value}`);
  }
  const lift = tokens['pp-lib-lift'] ?? 0;
  if (Math.max(...HEIGHTS) + lift > CLEAR)
    out.push(`the tallest binder and its lift (${Math.max(...HEIGHTS)} + ${lift}) pass the shelf's ${CLEAR}`);
  if (tokens['pp-lib-label-y'] + tokens['pp-lib-label-h'] > SPINE.top) out.push('the number label runs into the title');
  if (tokens['pp-lib-ring-y'] + tokens['pp-lib-ring'] > SPINE.bottom) out.push('the finger hole runs into the title');
  const shelves = new Map<string, Piece[]>();
  for (const p of pieces) shelves.set(p.category, [...(shelves.get(p.category) ?? []), p]);
  for (const [cat, list] of shelves) {
    const [from, to] = wall.anchors.run;
    const stood = shelveOn(list, { from, to, rows: wall.anchors.rows }).length;
    if (stood < list.length)
      out.push(`shelf "${cat}": ${list.length} binders, ${stood} fit on ${wall.anchors.rows.length} levels`);
  }
  return out;
}

function report(found: string[]): void {
  if (found.length) {
    for (const p of found) console.error(`  ${p}`);
    console.error(`Spines: ${found.length} problem(s).`);
    process.exit(1);
  }
}

function selftest(): void {
  const css = readFileSync(join(APP, 'src/styles/tokens/paper.css'), 'utf8');
  const tokens = tokenValues(css);
  const sound: Piece[] = [{ slug: 'a', title: 'Build the bump, not the sign', category: 'x' }];
  const cases: [string, Piece[], Record<string, number>][] = [
    [
      'a title over the limit',
      [{ slug: 'b', title: 'What chip design taught me about software, and where it lies', category: 'x' }],
      tokens,
    ],
    [
      'a title that needs a fourth line',
      [{ slug: 'c', title: 'Building an Interactive Terminal in React', category: 'x' }],
      tokens,
    ],
    [
      'a word longer than the spine',
      [{ slug: 'd', title: 'Supercalifragilisticexpialidocious', category: 'x' }],
      tokens,
    ],
    ['a token that drifted from the kernel', sound, { ...tokens, 'pp-lib-title-top': SPINE.top + 4 }],
    ['a lift that reaches the board above', sound, { ...tokens, 'pp-lib-lift': 12 }],
    [
      'a shelf that overflows',
      Array.from({ length: 60 }, (_, i) => ({ slug: `s${i}`, title: 'A clock target is a budget', category: 'x' })),
      tokens,
    ],
  ];
  if (problems(sound, tokens).length) throw new Error(`the sound case fails: ${problems(sound, tokens).join('; ')}`);
  for (const [name, pieces, t] of cases) {
    if (!problems(pieces, t).length) throw new Error(`not caught: ${name}`);
  }
  console.log(`Spines selftest: ${cases.length} breakages each caught; the sound case passes.`);
}

async function browser(url: string): Promise<void> {
  const { chromium } = await import('playwright');
  const b = await chromium.launch();
  const found: string[] = [];
  for (const width of [1280, 390]) {
    const page = await b.newPage({ viewport: { width, height: 900 } });
    await page.goto(new URL('/library/', url).href, { waitUntil: 'networkidle' });
    await page.waitForSelector('.lib-binder');
    const cut = await page.$$eval('.lib-binder .bs-title', (els) =>
      els.flatMap((el) => {
        const box = el.getBoundingClientRect();
        const text = el.firstElementChild?.getBoundingClientRect();
        if (!text) return [];
        const out =
          text.left < box.left - 0.5 ||
          text.right > box.right + 0.5 ||
          text.top < box.top - 0.5 ||
          text.bottom > box.bottom + 0.5;
        return out ? [el.textContent ?? ''] : [];
      }),
    );
    for (const t of cut) found.push(`at ${width}px the spine cuts "${t.replace(/\n/g, ' / ')}"`);
    await page.close();
  }
  await b.close();
  report(found);
  console.log('Spines in the browser: no title cut at 1280 or 390.');
}

const url = process.argv.find((a) => a.startsWith('--url='))?.slice(6);
if (process.argv.includes('--selftest')) selftest();
else if (url) await browser(url);
else {
  const pieces = readTitles(APP);
  report(problems(pieces, tokenValues(readFileSync(join(APP, 'src/styles/tokens/paper.css'), 'utf8'))));
  console.log(
    `Spines: ${pieces.length} titles fit their spines (at most ${SPINE.maxLines} lines, ${TITLE_MAX} characters); tokens match the kernel.`,
  );
}
