// The probe: every number the scene checks judge one radar scene by, printed at once and never thrown, so a
// scene is fixed against all of them in one run (the scene_compose playbook's tight loop).
//   npm run scene:probe -- <scene id>     e.g. npm run scene:probe -- 2026-12-01-diderot
// It loads the scene file kit/radar/<id>.ts (listed in list.ts or not) with the build's check held back
// (hiddencompose.ts PROBE), then prints: checkSpec's findings; the reuse line; the composition (floor, each
// quarter, card, signature, hot, whole phone pixels); the motion estimate; each track's action and the lead; how
// far the drawing moves across the loop's wrap; what shows at rest (the hot piece
// and every part's seen share); the variety against each of the last earlier radar scenes (the shared ids
// and the overlap) and what each of them placed, with its signature; the run's origin. A step that cannot be
// measured says why and the probe goes on.
// Exit codes: 0 every number within its limit, 1 a finding (the scene is not ready), 2 wrong usage or no such
// scene file.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  buildSpec,
  checkSpec,
  checkVariety,
  compositionLine,
  compositionOf,
  layout,
  LIMITS,
  MeasurePen,
  overlap,
  recentListing,
  recentOf,
  restOf,
  reuseOf,
  screenChange,
  type Spec,
} from '../../src/figures/kit/hidden-parts/index.ts';
import { PROBE, isComposed, type Composed } from '../../src/figures/kit/hiddencompose';

// A radar day's scene (kit/radar/<day>-<slug>.ts), or a post's or article's cover (kit/pieces/<slug>.ts), whose
// variety is held against the other covers.
const id = process.argv[2];
const inRadar =
  id !== undefined && existsSync(fileURLToPath(new URL(`../../src/figures/kit/radar/${id}.ts`, import.meta.url)));
const RADAR = fileURLToPath(new URL(`../../src/figures/kit/${inRadar ? 'radar' : 'pieces'}/`, import.meta.url));
const SIBLING = /^\d{4}-.*\.ts$/;
if (!id || !/^[a-z0-9-]+$/.test(id) || !existsSync(join(RADAR, `${id}.ts`))) {
  console.log(
    `usage: npm run scene:probe -- <scene id>, a file of src/figures/kit/radar/ or kit/pieces/ (got ${id ?? 'nothing'})`,
  );
  console.log('scene:probe: exit 2 USAGE');
  process.exit(2);
}
(globalThis as { [PROBE]?: boolean })[PROBE] = true;

let bad = 0;
const say = (line: string): void => console.log(`probe: ${line}`);
async function step(name: string, run: () => Promise<void> | void): Promise<void> {
  try {
    await run();
  } catch (e) {
    bad++;
    say(`${name}: could not be measured (${e instanceof Error ? e.message.split('\n')[0] : String(e)})`);
  }
}
const load = async (name: string): Promise<Composed | null> => {
  const mod = (await import(pathToFileURL(join(RADAR, name)).href)) as { default?: unknown };
  return isComposed(mod.default) ? mod.default : null;
};

let scene: Composed | null = null;
await step('load', async () => {
  scene = await load(`${id}.ts`);
  if (!scene) throw new Error(`${id}.ts does not export default composed(spec)`);
});
const s = scene as Composed | null;
if (!s) {
  console.log('scene:probe: exit 1 FAILED: the scene could not be loaded');
  process.exit(1);
}
const spec: Spec = s.spec;
const findings = checkSpec(spec);
bad += findings.length;
say(`${spec.id}: checkSpec ${findings.length ? `${findings.length} finding(s)` : 'clean'}`);
for (const f of findings) say(`  ${f}`);

await step('reuse', () => {
  const r = reuseOf(spec);
  const exempt = spec.origin ? ' (the run’s origin: exempt)' : spec.day < LIMITS.reuseFrom ? ` (before reuseFrom ${LIMITS.reuseFrom})` : ''; // prettier-ignore
  say(`reuse: ${r.instances} placed, reused ${r.reused.length} (${r.reused.join(', ') || 'none'}; at least ${LIMITS.reuseMin}${exempt}), its own ${r.own.length} (${r.own.join(', ') || 'none'}), ratio ${r.ratio.toFixed(2)}`); // prettier-ignore
});
const pen = new MeasurePen();
await step('composition', () => {
  buildSpec(pen, spec, { cable: () => undefined });
  const placed = layout(spec).placed;
  say(`composition at rest: ${compositionLine(compositionOf(spec, placed, pen.marks))}`);
  const need = LIMITS.auditMotion * LIMITS.motionMargin;
  say(`motion estimate: ${screenChange(spec, pen.marks, restOf(placed)).toFixed(5)} (at least ${need.toFixed(5)})`);
});
await step('actions', () => {
  say(`lead '${spec.motion.lead}'; tracks: ${spec.motion.tracks.map((t) => `${t.mover} ${t.action}`).join(', ')}`);
});
await step('wrap', async () => {
  const { shipScene, spanOf } = await import('../../src/figures/kit/hiddenship');
  const { wrapIssues, wrapOf } = await import('../../src/figures/kit/hiddenwrap');
  const { CARD } = await import('../../src/figures/kit/hiddenline');
  const { baked } = shipScene({
    build: (k) => s.build(k),
    frame: s.frame,
    figure: 'radar-scene',
    plates: true,
    px: CARD,
  });
  const wrap = wrapOf(s.move, baked, spec.motion.cycle, spanOf(s.frame));
  const issues = wrapIssues(wrap, spec.motion.cycle);
  bad += issues.length;
  const most = (k: 'move' | 'drawn'): string => Math.max(0, ...wrap.parts.map((p) => p[k])).toFixed(2);
  say(`across the wrap of the ${spec.motion.cycle} s loop: lines move at most ${most('move')} px (at most ${LIMITS.wrapMove}), ${most('drawn')} px of line appears or goes (at most ${LIMITS.wrapDrawn})`); // prettier-ignore
  for (const f of issues) say(`  ${f}`);
});
await step('seen', async () => {
  const { seenAtRest, seenIssues } = await import('../../src/figures/kit/hiddenseen');
  const seen = seenAtRest(s);
  const issues = seenIssues(s, seen);
  bad += issues.length;
  say(`seen at ${LIMITS.frozen[0]} s: the hot ${spec.hot} ${seen.hot.toFixed(2)} (at least ${LIMITS.hotSeenMin})`);
  const parts = [...seen.parts].sort((a, b) => a.share - b.share);
  say(`seen per part (at least ${LIMITS.partSeenMin}): ${parts.map((p) => `${p.id} ${p.share.toFixed(2)}`).join(', ')}`); // prettier-ignore
});
await step('variety', async () => {
  const others: Spec[] = [];
  for (const name of readdirSync(RADAR).filter((n) => SIBLING.test(n) && n !== `${id}.ts`)) {
    const c = await load(name).catch(() => null);
    if (c) others.push(c.spec);
  }
  const recent = recentOf(spec, others);
  say(`variety: against the last ${recent.length} earlier scene(s) (at most ${LIMITS.varietyMax} shared, from ${LIMITS.varietyFrom})`); // prettier-ignore
  const mine = new Set(spec.parts.map((p) => p.part));
  for (const r of recent) {
    const shared = [...new Set(r.parts.map((p) => p.part))].filter((x) => mine.has(x)).sort();
    say(`  ${r.id}: ${overlap(spec, r).toFixed(2)} shared (${shared.join(', ') || 'none'})`);
  }
  say('what they placed, with their signatures:');
  for (const l of recentListing(spec, others)) say(`  ${l}`);
  const found = checkVariety(spec, others).filter((f) => !f.startsWith('[variety] what') && !f.startsWith('[variety]   ')); // prettier-ignore
  bad += found.length;
  for (const f of found) say(`  ${f}`);
  const origins = [...others, spec].filter((x) => x.origin).map((x) => x.id);
  say(`origin of the run: ${origins.join(', ') || 'none'}`);
});
console.log(bad ? `scene:probe: exit 1 FINDINGS: ${bad}` : 'scene:probe: exit 0 OK: every number within its limit');
process.exit(bad ? 1 : 0);
