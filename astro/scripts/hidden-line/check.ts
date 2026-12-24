// The hidden-line playbook's checks on the site (.claude/skills/hidden-line/SKILL.md): every scene in
// kit/hiddenline.ts built as the site ships it and checked (clashes, cables, frame, motion, hidden
// lines, sunk details), and the build mechanics read from the source. The build runs the scene
// checks too and fails on any finding; this prints them with the numbers behind them.
//   npm run hidden-line:check
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  buildSpec,
  checkVariety,
  compositionLine,
  leadShares,
  LIMITS,
  compositionOf,
  layout,
  MeasurePen,
  originIssues,
  recentOf,
  reuseOf,
  type Spec,
} from '../../src/figures/kit/hidden-parts/index.ts';
import { isComposed } from '../../src/figures/kit/hiddencompose';
import { HIDDEN } from '../../src/figures/kit/hiddenline';
import { seenAtRest, seenIssues } from '../../src/figures/kit/hiddenseen';
import { shipScene, spanOf } from '../../src/figures/kit/hiddenship';
import { wrapOf } from '../../src/figures/kit/hiddenwrap';
import { RADAR_LISTED } from '../../src/figures/kit/radar';
import { pieceIssues, radarIssues } from './radar';
import { PIECE_LISTED } from '../../src/figures/kit/pieces';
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
  // A looped scene: what the frame check on its wrap measured (its findings are among shipScene's above).
  if (scene.move && scene.loop !== undefined) {
    const { parts } = wrapOf(scene.move, shipScene(scene).baked, scene.loop, spanOf(scene.frame));
    const most = (k: 'move' | 'drawn'): string => Math.max(0, ...parts.map((p) => p[k])).toFixed(2);
    console.log(
      `hidden-line: ok - ${id} across the wrap of its ${scene.loop} s loop: lines move at most ${most('move')} px (limit ${LIMITS.wrapMove}), ${most('drawn')} px of line appears or goes (limit ${LIMITS.wrapDrawn}), on the ${LIMITS.phoneCard} px card`,
    );
  }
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
// Every scene file in kit/radar/, by its own default export, against what list.ts lists.
const RADAR = join(SRC, 'figures', 'kit', 'radar');
const radarFiles = new Map<string, unknown>();
for (const name of readdirSync(RADAR).sort())
  radarFiles.set(name, ((await import(pathToFileURL(join(RADAR, name)).href)) as { default?: unknown }).default);
const radar = radarIssues(radarFiles, RADAR_LISTED);
bad += radar.length;
console.log(
  `hidden-line: ${radar.length ? 'FAILED' : 'ok'} - radar scenes (${RADAR_LISTED.length} listed, each its file's own)`,
);
for (const f of radar) console.log(`    ${f}`);
// Every post's and article's cover scene in kit/pieces/, the same way.
const PIECES = join(SRC, 'figures', 'kit', 'pieces');
const pieceFiles = new Map<string, unknown>();
for (const name of readdirSync(PIECES).sort())
  pieceFiles.set(name, ((await import(pathToFileURL(join(PIECES, name)).href)) as { default?: unknown }).default);
const pieces = pieceIssues(pieceFiles, PIECE_LISTED);
bad += pieces.length;
console.log(
  `hidden-line: ${pieces.length ? 'FAILED' : 'ok'} - piece cover scenes (${PIECE_LISTED.length} listed, each its file's own)`,
);
for (const f of pieces) console.log(`    ${f}`);
// A scene composed from the parts library held together when it was built (else its import threw above);
// this says how much of it the catalogue already held, the number the scene_compose playbook records.
const composed = [...radarFiles.values()].filter(isComposed);
for (const { spec } of composed) {
  const r = reuseOf(spec);
  console.log(
    `hidden-line: ok - ${spec.id} composed from the parts library: ${r.instances} placed, reused ${r.reused.length} parts first drawn for earlier scenes (${r.reused.join(', ') || 'none'}), its own ${r.own.length}, reuse ratio ${r.ratio.toFixed(2)}`,
  );
  console.log(`hidden-line: ok - ${spec.id} composition at rest: ${composition(spec)}`);
}
// How each composed scene fills its floor and card at rest, and how much of the card its signature and hot
// piece take: the numbers behind checkSpec's codes `compose` and `prominence` (its import threw if one failed).
function composition(spec: Spec): string {
  const pen = new MeasurePen();
  buildSpec(pen, spec, { cable: () => undefined });
  return compositionLine(compositionOf(spec, layout(spec).placed, pen.marks));
}
// What each composed scene shows at the audit's first frame (its hot piece, every part), and whether it looks
// like the radar days before it (the scene_compose playbook's checks `seen` and `variety`).
const specs = composed.map((c) => c.spec);
// The run has at most one origin, the scene drawn before any other (Spec.origin; reuse exempts it alone).
const origins = originIssues(specs);
bad += origins.length;
console.log(
  `hidden-line: ${origins.length ? 'FAILED' : 'ok'} - the radar's origin: ${
    specs
      .filter((s) => s.origin)
      .map((s) => s.id)
      .join(', ') || 'none'
  }`,
);
for (const f of origins) console.log(`    ${f}`);
// The lead actions of the whole run: no one action leads too large a share of the scenes (code `lead`).
const shares = leadShares(specs);
bad += shares.length;
const leads = new Map<string, number>();
for (const s of specs) leads.set(s.motion.lead, (leads.get(s.motion.lead) ?? 0) + 1);
console.log(
  `hidden-line: ${shares.length ? 'FAILED' : 'ok'} - the radar's lead actions over ${specs.length} scenes: ${[...leads].map(([a, n]) => `${a} ${n}`).join(', ')} (no action over ${LIMITS.leadShare} of them)`,
);
for (const f of shares) console.log(`    ${f}`);
for (const c of composed) {
  const seen = seenAtRest(c);
  const found = [...seenIssues(c, seen), ...checkVariety(c.spec, specs)];
  bad += found.length;
  const least = [...seen.parts].sort((a, b) => a.share - b.share)[0];
  console.log(
    `hidden-line: ${found.length ? 'FAILED' : 'ok'} - ${c.spec.id} at rest: the hot piece ${seen.hot.toFixed(2)} seen, the least-seen part ${least ? `${least.id} ${least.share.toFixed(2)}` : 'none'}; held against ${recentOf(c.spec, specs).length} earlier radar scene(s) for variety`,
  );
  for (const f of found) console.log(`    ${f}`);
}
// The covers of posts and articles: the same per-scene numbers, held for variety against each other (not
// against the radar, whose run of days they are not part of).
const pieceComposed = [...pieceFiles.values()].filter(isComposed);
const pieceSpecs = pieceComposed.map((c) => c.spec);
for (const c of pieceComposed) {
  const r = reuseOf(c.spec);
  const seen = seenAtRest(c);
  const found = [...seenIssues(c, seen), ...checkVariety(c.spec, pieceSpecs)];
  bad += found.length;
  console.log(
    `hidden-line: ${found.length ? 'FAILED' : 'ok'} - cover ${c.spec.id}: reused ${r.reused.length} (${r.reused.join(', ') || 'none'}), its own ${r.own.length}; ${composition(c.spec)}; the hot piece ${seen.hot.toFixed(2)} seen`,
  );
  for (const f of found) console.log(`    ${f}`);
}
process.exit(bad ? 1 : 0);
