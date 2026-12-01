// Holds the rules of the ink landscape (`ink-mountain`, kit/ink*.ts) that Juan set on
// 27 to 30 November 2026, and proves each check still catches what it is for.
//   npm run figures:ink:selftest
import { readdirSync, readFileSync } from 'node:fs';
import { ridge, type Pt } from '../../src/figures/kit/brush';
import { courseIssues, riverCourse } from '../../src/figures/kit/inkcourse';
import { bush, leafy, pine, sapling, willow } from '../../src/figures/kit/inkflora';
import { chunkRng } from '../../src/figures/kit/inkland';
import { rangeShape } from '../../src/figures/kit/inkrange';
import { standClear } from '../../src/figures/kit/inkshrine';
import { noise2 } from '../../src/figures/kit/noise';
import { mulberry32 } from '../../src/figures/kit/rng';
import { journeyChecks } from './ink-journey';
import { loose, type Tree } from './ink-trees';

const KIT = new URL('../../src/figures/kit/', import.meta.url);
const TEMPLATE = new URL('../../src/figures/templates/ink-mountain.ts', import.meta.url);
/** The ink kit's files (not `ink.ts`, the colour accessors every figure shares). */
const kit = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(KIT)
      .filter((f) => /^ink[a-z]+\.ts$/.test(f))
      .map((f) => [f, readFileSync(new URL(f, KIT), 'utf8')]),
  );
const calls = (src: string, name: string): number => (src.match(new RegExp(`(?<![\\w.])${name}\\(`, 'g')) ?? []).length;

/** Each source rule: its name, and what breaks it in these files (an empty list passes). */
type Files = Record<string, string>;
const RULES: [string, (kit: Files, template: string) => string[]][] = [
  [
    'the sun or moon is the only colour: only the sky (inkheaven.ts) takes the signal, and once',
    (k, t) => [
      ...Object.keys(k)
        .filter((f) => (k[f]?.match(/ink\.signal/g) ?? []).length !== (f === 'inkheaven.ts' ? 1 : 0))
        .map((f) => `${f} uses ink.signal ${f === 'inkheaven.ts' ? 'other than once' : ''}`),
      ...(/ink\.signal/.test(t) ? ['the template takes the signal itself'] : []),
    ],
  ],
  [
    'the kind of place drifts with the scroll and is never a seed choice: the grammar holds no scene',
    (_k, t) =>
      /\b(scene|odds|trees|boats|rise|peak|light)\??:/.test(t) ? ['the template fixes part of the place'] : [],
  ],
  [
    'nothing is highlighted on hover: drawMark takes no lit flag',
    (k) => (/\blit\b/.test(k['inkpath.ts'] ?? '') ? ['inkpath.ts draws a lit mark'] : []),
  ],
  [
    'a bonsai is only drawn on its stone table',
    (k) =>
      Object.keys(k)
        .filter((f) => f !== 'inkgarden.ts' && calls(k[f] ?? '', 'bonsai') > 0)
        .map((f) => `${f} draws a bonsai without its table`)
        .concat(/export function bonsai/.test(k['inkgarden.ts'] ?? '') ? ['inkgarden.ts exports bonsai'] : []),
  ],
  [
    "water grass grows only at a water's edge (the banks and a pond's rim)",
    (k) =>
      Object.keys(k)
        .filter((f) => !['inkbank.ts', 'inkgarden.ts'].includes(f) && calls(k[f] ?? '', 'tuft') > 0)
        .map((f) => `${f} grows water grass away from the water`),
  ],
  [
    'a river takes its course from riverCourse, which holds it inside its mountain',
    (k) => (calls(k['inkriver.ts'] ?? '', 'riverCourse') === 1 ? [] : ['inkriver.ts does not use riverCourse']),
  ],
  [
    'a river runs in one unbroken flow: no waterfall or splash part way',
    (k) =>
      /\b(fall|drop|splash|lip)\b/.test(
        (k['inkriver.ts'] ?? '') + (k['inkcourse.ts'] ?? '').replace(/\/\*[\s\S]*?\*\//g, ''),
      )
        ? ['the river has a fall or splash']
        : [],
  ],
  [
    'the near bank has a shrine and a rest house, never a pagoda or hall',
    (k) =>
      /\b(pagoda|hall|mountainTemple)\(/.test(k['inkland.ts'] ?? '') ? ['inkland.ts builds a temple on the bank'] : [],
  ],
  [
    'a fish is a shadow, never a drawn fish; clouds are lines, never curls or soft banks',
    (k) =>
      Object.keys(k)
        .flatMap((f) => ['fish', 'scrollCloud'].filter((n) => calls(k[f] ?? '', n) > 0).map((n) => `${f} calls ${n}()`))
        .concat(
          /fog\(/.test((k['inksky.ts'] ?? '').split('export function cloudChunk')[1]?.split('\n}')[0] ?? '')
            ? ['clouds use fog banks']
            : [],
        ),
  ],
];

let bad = 0;
const say = (ok: boolean, text: string): void => {
  if (!ok) bad++;
  console.log(`ink selftest: ${ok ? 'ok' : 'FAILED'} - ${text}`);
};

const files = kit();
const template = readFileSync(TEMPLATE, 'utf8');
for (const [name, rule] of RULES) {
  const got = rule(files, template);
  say(got.length === 0, `${name}${got.length ? ` (${got.join('; ')})` : ''}`);
}
// Each rule must catch a source that breaks it.
const broken: [number, Files, string][] = [
  [0, { ...files, 'inkbird.ts': 'ctx.fillStyle = ink.signal(0.9);' }, template],
  [2, { ...files, 'inkpath.ts': 'ctx.fillStyle = lit ? a : b;' }, template],
  [3, { ...files, 'inkland.ts': 'rock(t); bonsai(t, rng, x, y, s);' }, template],
  [4, { ...files, 'inkground.ts': 'tuft(k, rng, x, y, u);' }, template],
  [5, { ...files, 'inkriver.ts': 'const x = x0 + drift * run;' }, template],
  [6, { ...files, 'inkriver.ts': 'const lip = at(fall);' }, template],
  [7, { ...files, 'inkland.ts': 'pagoda(t, x, y, s, 5);' }, template],
  [8, { ...files, 'inkwater.ts': 'fish(k, x, y, s, dir, bend);' }, template],
  [1, files, `${template}\nconst p = { scene: 'lake' };`],
];
for (const [j, k, t] of broken) say((RULES[j]?.[1](k, t).length ?? 0) > 0, `catches a break of: ${RULES[j]?.[0]}`);

// Rivers: over many mountains and seeds, no course leaves the mountain it rises on.
let left = 0;
let courses = 0;
let sample: { top: Pt[]; u: number } | null = null;
for (let seed = 1; seed <= 400; seed++) {
  const rng = mulberry32(seed);
  const noise = noise2(rng);
  const u = 320;
  const base = 0.7 * u;
  const width = u * (0.5 + rng());
  const top = ridge(noise, 0, width, base, u * (0.2 + 0.8 * rng()), seed, u * 0.016, 0.3 + 0.7 * rng());
  const from = top[Math.floor(top.length * (0.2 + 0.6 * rng()))];
  if (!from) continue;
  const { mid } = riverCourse(rng, top, from[0], from[1] + 0.02 * u, base, u);
  courses++;
  if (courseIssues(top, mid).length) left++;
  sample ??= { top, u };
}
say(left === 0, `${courses} river courses stay inside their own mountain (${left} left it)`);
const off = sample
  ? courseIssues(sample.top, [
      [(sample.top[0]?.[0] ?? 0) + 1, -9999],
      [-9999, 100],
    ])
  : [];
say(off.length === 2, 'catches a river above the ridge and one beyond the mountain');

// Trees: no leaf, needle or strand hangs in the air (the recording brush is in ink-trees.ts).
const trees: [string, Tree][] = [['pine', pine], ['leafy', leafy], ['willow', willow], ['sapling', sapling], ['bush', bush]]; // prettier-ignore
for (const [name, tree] of trees) {
  const n = loose(tree, 200);
  say(n === 0, `no leaf or strand hangs in the air on 200 ${name} trees (${n} loose)`);
}
say(loose((k, _r, x, y, s) => (k.stroke([[x, y], [x, y - s]], 3), k.dab(x + 0.5 * s, y - s, 2, 1)), 1) === 1, 'catches a leaf drawn away from its tree'); // prettier-ignore

// Nothing grows in front of a temple: a tree's stand keeps its whole reach off the building.
const clear = [0.02, 0.05, 0.1].every((half) =>
  [0.01, 0.03, 0.06].every((size) => standClear(half, size) - 0.6 * size >= half),
);
say(clear, 'trees beside a temple stand clear of it by their own reach');

// Randomness: the streams the landscape is built from are uniform and tell nothing about each
// other, and so are the mountains' heights and widths (they once came from smooth noise, which
// clustered round the middle and drifted from one mountain to the next).
const stats = (xs: number[]): { chi: number; lag: number; lo: number; hi: number } => {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const bins = Array.from({ length: 10 }, () => 0);
  for (const x of xs) bins[Math.min(9, Math.floor(x * 10))]! += 1;
  const chi = bins.reduce((a, b) => a + (b - xs.length / 10) ** 2 / (xs.length / 10), 0);
  let [num, den] = [0, 0];
  xs.forEach((x, i) => {
    den += (x - mean) ** 2;
    if (i) num += (x - mean) * ((xs[i - 1] ?? mean) - mean);
  });
  return { chi, lag: num / den, lo: Math.min(...xs), hi: Math.max(...xs) };
};
/** Uniform on 10 bins (chi-square under 27.9, the 0.1% point for 9 degrees of freedom), no
 *  drift from one to the next, and reaching both ends of its range. */
const random = (xs: number[]): boolean => {
  const s = stats(xs);
  return s.chi < 27.9 && Math.abs(s.lag) < 0.1 && s.lo < 0.05 && s.hi > 0.95;
};
const N = 2000;
const ids = Array.from({ length: N }, (_, i) => i - N / 2);
for (const base of [1, 123456789, 0x7fffffff]) {
  const first = [2, 3, 4, 6].every((salt) => random(ids.map((i) => chunkRng(base, salt, i)())));
  const shapes = ids.map((i) => rangeShape(base, 101, i));
  const ok = first && random(shapes.map((q) => q.lift)) && random(shapes.map((q) => q.broad));
  say(ok, `seed ${base}: chunk streams and mountain shapes are uniform and independent over ${N} chunks`);
}
const smooth = noise2(mulberry32(5));
say(!random(ids.map((i) => 0.5 + 0.5 * smooth(i * 0.71, 101))), 'catches heights read from smooth noise (the old way)');
for (const [ok, text] of journeyChecks()) say(ok, text);
process.exit(bad ? 1 : 0);
