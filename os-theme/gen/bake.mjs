// What the blueprint wallpaper takes from the site, made with the site's own code and written to share/:
// - lab.json: the lab drawing (astro/src/figures/lab-room.ts), built and its hidden lines removed by the
//   site's kit (shipScene, the step the site's build bakes it with), seen from the site's one isometric
//   view and laid flat;
// - lettering.json: the ISO 3098 drawing lettering (astro/src/lib/lettering), each character as the
//   pen strokes the site's blueprint sheets are lettered in, so the wallpaper needs no font.
// The bake needs three.js and takes seconds, so generate.mjs reads the files and this is run on its own
// when either changes: node gen/bake.mjs (after npm ci in astro/).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

const ASTRO = join(ROOT, 'astro');
const ENTRY = `
import { HIDDEN } from './src/figures/kit/hiddenline';
import { shipScene } from './src/figures/kit/hiddenship';
import { RIGHT, UP } from './src/figures/kit/hiddenview';
import { GLYPHS, glyph, SPACE } from './src/lib/lettering';
export const lettering = () => ({
  space: SPACE,
  glyphs: Object.fromEntries(Object.keys(GLYPHS).map((ch) => [ch, glyph(ch)])),
});
export function bakeLab() {
  const { baked, findings } = shipScene(HIDDEN['lab-room']);
  return { baked, findings, right: RIGHT.toArray(), up: UP.toArray() };
}`;

async function load() {
  const { build } = await import(pathToFileURL(join(ASTRO, 'node_modules/esbuild/lib/main.js')).href);
  const dir = mkdtempSync(join(tmpdir(), 'juansync-lab-'));
  const out = join(dir, 'lab.mjs');
  try {
    await build({
      stdin: { contents: ENTRY, resolveDir: ASTRO, loader: 'ts' },
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile: out,
      logLevel: 'warning',
    });
    return await import(pathToFileURL(out).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const { bakeLab, lettering } = await load();
const { baked, findings, right, up } = bakeLab();
if (findings.length) throw new Error(`lab-room:\n  ${findings.join('\n  ')}`);

const dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z;
const at = (arr, i, pivot) => {
  const [x, y, z] = [arr[i] + pivot[0], arr[i + 1] + pivot[1], arr[i + 2] + pivot[2]];
  return [dot(right, x, y, z), -dot(up, x, y, z)];
};

// Every point and line in screen units; then all of it scaled so the drawing is 1000 wide.
const lines = { edge: [], soft: [], faint: [], hot: [] };
const plates = [];
const layers = [{ layer: baked.root, pivot: [0, 0, 0] }, ...baked.lives.map((l) => ({ layer: l.layer, pivot: l.pivot }))];
for (const [n, { layer, pivot }] of layers.entries()) {
  if (n > 0)
    for (const tri of Object.values(layer.fill))
      for (let i = 0; i < tri.length; i += 9) plates.push([at(tri, i, pivot), at(tri, i + 3, pivot), at(tri, i + 6, pivot)]);
  for (const [tier, seg] of Object.entries(layer.line))
    for (let i = 0; i < seg.length; i += 6) lines[tier].push({ n, a: at(seg, i, pivot), b: at(seg, i + 3, pivot) });
}
const all = Object.values(lines).flat().flatMap((s) => [s.a, s.b]);
const x0 = Math.min(...all.map((p) => p[0]));
const y0 = Math.min(...all.map((p) => p[1]));
const k = 1000 / (Math.max(...all.map((p) => p[0])) - x0);
const h = (Math.max(...all.map((p) => p[1])) - y0) * k;
const q = (p) => [Math.round((p[0] - x0) * k * 10) / 10, Math.round((p[1] - y0) * k * 10) / 10];
const key = (p) => `${p[0]} ${p[1]}`;

// Segments that meet end to end become one path, so the file is a fraction of the segment count.
function chain(segs) {
  const parts = [];
  let last = '';
  for (const s of segs) {
    const [a, b] = [q(s.a), q(s.b)];
    if (key(a) === key(b)) continue;
    parts.push(key(a) === last ? `L${key(b)}` : `M${key(a)}L${key(b)}`);
    last = key(b);
  }
  return parts.join('').replace(/ -/g, '-');
}

// The still room first; then the moving parts at rest, each on its ground plates as the page draws it.
const tiers = (keep) =>
  Object.fromEntries(Object.entries(lines).map(([t, segs]) => [t, chain(segs.filter((s) => keep(s.n)))]).filter(([, d]) => d));
const out = {
  source: 'astro/src/figures/lab-room.ts, baked by os-theme/gen/bake.mjs; do not edit',
  w: 1000,
  h: Math.round(h * 10) / 10,
  still: tiers((n) => n === 0),
  plates: plates.map((t) => `M${t.map((p) => key(q(p))).join('L')}Z`).join(''),
  moving: tiers((n) => n > 0),
};
writeFileSync(join(ROOT, 'os-theme/share/lab.json'), `${JSON.stringify(out)}\n`);
const L = lettering();
const r2 = (v) => Math.round(v * 100) / 100;
for (const g of Object.values(L.glyphs)) g.strokes = g.strokes.map((st) => st.map(([x, y]) => [r2(x), r2(y)]));
writeFileSync(join(ROOT, 'os-theme/share/lettering.json'), `${JSON.stringify({ source: 'astro/src/lib/lettering, baked by os-theme/gen/bake.mjs; do not edit', ...L })}\n`);
console.log(`os-theme/share/lettering.json: ${Object.keys(L.glyphs).length} characters`);
console.log(`os-theme/share/lab.json: ${Object.values(lines).flat().length} segments, ${plates.length} plate triangles`);
