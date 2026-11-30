// Holds the rules of the ink landscape (`ink-mountain`, kit/ink*.ts) that Juan set on
// 27 to 30 November 2026, and proves each check still catches what it is for.
//   npm run figures:ink:selftest
import { readdirSync, readFileSync } from 'node:fs';
import { ridge, type Pt } from '../../src/figures/kit/brush';
import { courseIssues, riverCourse } from '../../src/figures/kit/inkcourse';
import { noise2 } from '../../src/figures/kit/noise';
import { mulberry32 } from '../../src/figures/kit/rng';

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
    'the sun or moon is the only colour: no kit file takes the signal, the template takes it once',
    (k, t) => [
      ...Object.keys(k)
        .filter((f) => /ink\.signal/.test(k[f] ?? ''))
        .map((f) => `${f} uses ink.signal`),
      ...((t.match(/ink\.signal/g) ?? []).length === 1 ? [] : ['the template must use ink.signal exactly once']),
    ],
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
  [1, { ...files, 'inkpath.ts': 'ctx.fillStyle = lit ? a : b;' }, template],
  [2, { ...files, 'inkland.ts': 'rock(t); bonsai(t, rng, x, y, s);' }, template],
  [3, { ...files, 'inkground.ts': 'tuft(k, rng, x, y, u);' }, template],
  [4, { ...files, 'inkriver.ts': 'const x = x0 + drift * run;' }, template],
  [5, { ...files, 'inkwater.ts': 'fish(k, x, y, s, dir, bend);' }, template],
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
process.exit(bad ? 1 : 0);
