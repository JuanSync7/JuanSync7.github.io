// The hidden-line playbook's checks on the site (.claude/skills/hidden-line/SKILL.md): every scene in
// kit/hiddenline.ts built as the site ships it and checked (clashes, cables, frame, motion, hidden
// lines, sunk details), and the build mechanics read from the source. The build runs the scene
// checks too and fails on any finding; this prints them with the numbers behind them.
//   npm run hidden-line:check
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HIDDEN } from '../../src/figures/kit/hiddenline';
import { shipScene } from '../../src/figures/kit/hiddenship';
import { sourceIssues, type Files } from './source';

const SRC = fileURLToPath(new URL('../../src/', import.meta.url));

function filesUnder(dir: string, out: Files = new Map()): Files {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) filesUnder(path, out);
    else if (path.endsWith('.ts')) out.set(relative(SRC, path).replaceAll('\\', '/'), readFileSync(path, 'utf8'));
  }
  return out;
}

let bad = 0;
for (const [id, scene] of Object.entries(HIDDEN)) {
  const { findings, stats } = shipScene(scene);
  bad += findings.length;
  const head = `${id}: ${stats.segments} still segments shipped, ${stats.cut.toFixed(1)} m of hidden line removed, ${stats.ms} ms`;
  console.log(`hidden-line: ${findings.length ? 'FAILED' : 'ok'} - ${head}`);
  for (const f of findings) console.log(`    ${f}`);
}
// The figures, and the pages: a page's build step that bakes a drawing is held to the same rule.
const files = filesUnder(join(SRC, 'figures'));
filesUnder(join(SRC, 'pages'), files);
const source = sourceIssues(files, new Set(Object.values(HIDDEN).map((s) => s.figure)));
bad += source.length;
console.log(
  `hidden-line: ${source.length ? 'FAILED' : 'ok'} - build mechanics (registry, baked numbers, camera, no lights or second pen)`,
);
for (const f of source) console.log(`    ${f}`);
process.exit(bad ? 1 : 0);
