// Reports how a pull request measures against the pull-request deck's size and description rules
// (R-PR-2, R-PR-3, R-PR-6 in the experience vault's Notes/Decks/Pull requests.md). It reports and
// never fails: the deck is a trial, and the backtest of 28 December 2026 found half of the last
// fifty pull requests over the cap when generated files are counted, which is why they are not.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const LIMITS = { lines: 500, files: 50 };

/** Paths a person does not write: synced copies, generated indexes, lock files, baked output. */
const GENERATED = [
  /(^|\/)package-lock\.json$/,
  /\.lock\.json$/,
  /^astro\/src\/content\/radar\//,
  /^astro\/src\/data\/radar\//,
  /^astro\/src\/data\/.*\.json$/,
  /^astro\/src\/blueprints\/INDEX\.md$/,
  /^astro\/src\/figures\/plates\//,
  /^astro\/public\//,
  /^astro\/figures-out\//,
];

export function isGenerated(path, copies) {
  return copies.has(path) || GENERATED.some((re) => re.test(path));
}

/** rows: [{ path, added, deleted }] from `git diff --numstat`; a binary file counts no lines. */
export function measure(rows, copies, body) {
  const hand = rows.filter((r) => !isGenerated(r.path, copies));
  const lines = hand.reduce((n, r) => n + r.added + r.deleted, 0);
  const notes = [];
  if (lines > LIMITS.lines)
    notes.push(`${lines} hand-written lines changed, over ${LIMITS.lines} (R-PR-2): can it be split?`);
  if (hand.length >= LIMITS.files)
    notes.push(`${hand.length} hand-written files changed, ${LIMITS.files} or more (R-PR-2): can it be split?`);
  const generated = rows.length - hand.length;
  if (generated > 0 && hand.length > 0 && lines > LIMITS.lines)
    notes.push(`${generated} generated or synced files ride with hand-written ones (R-PR-3): a sync goes in its own`);
  if (body !== null && !/^#{1,4}\s*(checks|tests?|verification)\b/im.test(body))
    notes.push('the description has no Checks section saying what ran and what did not (R-PR-6)');
  return { lines, files: hand.length, generated, notes };
}

function copiesFrom(root) {
  const lock = JSON.parse(readFileSync(`${root}/astro/scripts/playbooks/copies.lock.json`, 'utf8'));
  return new Set(Object.values(lock.copies).flatMap((files) => Object.keys(files)));
}

function numstat(root, base) {
  const out = execFileSync('git', ['diff', '--numstat', `${base}...HEAD`], { cwd: root, encoding: 'utf8' });
  return out
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [added, deleted, path] = line.split('\t');
      return { path, added: Number(added) || 0, deleted: Number(deleted) || 0 };
    });
}

function selftest() {
  const copies = new Set(['.claude/skills/figure/SKILL.md']);
  const row = (path, added) => ({ path, added, deleted: 0 });
  const cases = [
    ['a small change with a Checks section says nothing', [row('astro/src/a.ts', 40)], '## Checks\nran', 0],
    ['over the line cap is noted', [row('astro/src/a.ts', 501)], '## Checks', 1],
    ['a synced copy is not counted', [row('.claude/skills/figure/SKILL.md', 900)], '## Checks', 0],
    ['a lock file is not counted', [row('astro/package-lock.json', 9000)], '## Checks', 0],
    ['a missing Checks section is noted', [row('astro/src/a.ts', 4)], '## What\nwords', 1],
    ['no description given, none judged', [row('astro/src/a.ts', 4)], null, 0],
    ['fifty files is noted', Array.from({ length: 50 }, (_, i) => row(`astro/src/f${i}.ts`, 1)), '## Checks', 1],
    [
      'a large change that also carries a sync gets both notes',
      [row('astro/src/a.ts', 600), row('.claude/skills/figure/SKILL.md', 10)],
      '## Checks',
      2,
    ],
  ];
  const failed = cases.filter(([, rows, body, want]) => measure(rows, copies, body).notes.length !== want);
  for (const [name] of failed) console.error(`pr:shape selftest: wrong answer for "${name}"`);
  console.log(`pr:shape selftest: ${cases.length - failed.length} of ${cases.length} cases`);
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--selftest')) selftest();
  const root = fileURLToPath(new URL('../../..', import.meta.url));
  const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'origin/main';
  const body = process.env.PR_BODY ?? null;
  const got = measure(numstat(root, base), copiesFrom(root), body);
  console.log(`pr:shape: ${got.lines} hand-written lines in ${got.files} files; ${got.generated} generated files`);
  for (const note of got.notes) console.log(process.env.GITHUB_ACTIONS ? `::warning::${note}` : `note: ${note}`);
}
