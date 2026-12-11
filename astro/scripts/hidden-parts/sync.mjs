// Bring the hidden-line parts library in from its one source, the hidden-parts package in
// JuanSync7/frontend-kit: hidden-parts/src (every .ts, its parts/ folder too) into src/figures/kit/hidden-parts/.
// The catalogue a reader searches (catalogue.json, the README table) stays in frontend-kit; the site reads
// the parts from the code (catalogue.ts). A part, the composition kernel or a check is changed in frontend-kit and
// checked there (npm run check in hidden-parts/), then synced here; the copies are recorded in
// scripts/playbooks/copies.lock.json, so npm run playbooks:copies:check fails on any edit made here.
// The site keeps its own side beside the copy: kit/hiddencompose.ts (the pen, the cables, the frame) and
// the scenes written as specs (kit/radar/<id>.ts).
//   npm run hidden-parts:sync -- <frontend-kit>          copy, record, then run hidden-line:check
//   npm run hidden-parts:sync -- <frontend-kit> --check  exit 1 if any copy differs from frontend-kit
// Exit codes: 0 done (or every copy matches), 1 a copy differs (--check), 2 wrong usage or frontend-kit
// cannot be read.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claimable, record } from '../playbooks/copies.mjs';

const GROUP = 'hidden-parts';
const TARGET = 'astro/src/figures/kit/hidden-parts';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const [kit, flag] = process.argv.slice(2);
const stop = (code, why) => {
  console.error(`hidden-parts: ${why}`);
  console.log(`hidden-parts:sync: exit ${code} ${code === 1 ? 'DIFFERS' : 'USAGE'}`);
  process.exit(code);
};
if (!kit || (flag !== undefined && flag !== '--check')) stop(2, 'usage: npm run hidden-parts:sync -- <path to frontend-kit> [--check]'); // prettier-ignore
const pkg = join(kit, 'hidden-parts');
if (!existsSync(join(pkg, 'src', 'index.ts')))
  stop(2, `${pkg} holds no hidden-parts/src/index.ts: is ${kit} frontend-kit?`);

function tsUnder(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) tsUnder(path, out);
    else if (name.endsWith('.ts')) out.push(path);
  }
  return out;
}
/** [source, path from the repository's root] for every file the copy holds. Anything else in the folder
 *  (an old catalogue.json among it) is not frontend-kit's and is removed. */
const allUnder = (dir) => readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile()); // prettier-ignore
const FILES = tsUnder(join(pkg, 'src')).map((f) => [f, join(TARGET, relative(join(pkg, 'src'), f))]);
const want = new Set(FILES.map(([, to]) => to));
const have = existsSync(join(ROOT, TARGET)) ? allUnder(join(ROOT, TARGET)).map((f) => relative(ROOT, f)) : [];
const extra = have.filter((f) => !want.has(f));

if (flag === '--check') {
  const differ = FILES.filter(([from, to]) => !existsSync(join(ROOT, to)) || !readFileSync(from).equals(readFileSync(join(ROOT, to)))).map(([, to]) => to); // prettier-ignore
  differ.push(...extra.map((f) => `${f} (not in frontend-kit)`));
  if (differ.length) stop(1, `differs from frontend-kit: ${differ.join(', ')}. Change frontend-kit/hidden-parts, then sync.`); // prettier-ignore
  console.log(`hidden-parts: ${FILES.length} files match frontend-kit/hidden-parts`);
  console.log('hidden-parts:sync: exit 0 OK');
  process.exit(0);
}
// Ask the record first: a path another sync already wrote stops the run before anything is copied.
try {
  claimable(
    GROUP,
    FILES.map(([, to]) => join(ROOT, to)),
  );
} catch (e) {
  stop(2, `refused: ${e.message}`);
}
for (const f of extra) rmSync(join(ROOT, f));
for (const [from, to] of FILES) {
  mkdirSync(dirname(join(ROOT, to)), { recursive: true });
  copyFileSync(from, join(ROOT, to));
}
record(
  GROUP,
  FILES.map(([, to]) => join(ROOT, to)),
);
console.log(`hidden-parts: synced ${FILES.length} files from frontend-kit/hidden-parts${extra.length ? `, removed ${extra.join(', ')}` : ''}; now run hidden-line:check`); // prettier-ignore
console.log('hidden-parts:sync: exit 0 OK');
