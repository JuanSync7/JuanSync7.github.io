// Holds every flip-book strip of the site (`stripIssues`, kit/flipbook.ts, R-FIG-35 to 37), and proves the
// check still tells a strip that flips from one that jumps, stalls, drifts off its registration, leaves
// the page or is too short to be a book. It also holds the paging clock and the seeded boil.
//   npm run figures:flipbook:selftest
import { boiled, LIMITS, pageAt, RATE, stripIssues, turning, type Mark, type Strip } from '../../src/figures/kit/flipbook';
import { STRIPS } from '../../src/figures/kit/flipstrips';

/** A dot that crosses the page over a ground line: the good strip every planted fault starts from. */
function strip(over: Partial<Strip> = {}, page?: (i: number) => Mark[]): Strip {
  const good = (i: number): Mark[] => [
    { pts: [[10, 60], [90, 60]], fixed: true }, // prettier-ignore
    { pts: [[20 + i * 4, 30], [22 + i * 4, 32], [20 + i * 4, 34]], closed: true, signal: true }, // prettier-ignore
  ];
  return { id: 'case', name: 'case', look: 'pencil', pages: 12, loop: false, page: page ?? good, ...over };
}
const base = strip();
const edit = (fn: (marks: Mark[], i: number) => Mark[]): Strip => strip({}, (i) => fn(base.page(i), i));
const shift = (m: Mark | undefined, dx: number, dy: number): Mark => ({
  ...(m ?? { pts: [] }),
  pts: (m?.pts ?? []).map(([x, y]) => [x + dx, y + dy] as const),
});

/** Each case, and the issue it must raise ('' for none). */
const cases: [string, Strip, string][] = [
  ['a dot crossing the page, a little each page', base, ''],
  ['a page that jumps half the page', edit((m, i) => (i === 6 ? [shift(m[0], 0, 0), shift(m[1], 30, 0)] : m)), 'jumps'],
  ['two pages the same', strip({}, (i) => base.page(i === 5 ? 4 : i)), 'changes nothing'],
  ['a ground line redrawn lower on one page', edit((m, i) => (i === 3 ? [shift(m[0], 0, 2), shift(m[1], 0, 0)] : m)), 'moves the registered mark'], // prettier-ignore
  ['a drawing that runs off the page', edit((m) => [shift(m[0], 0, 0), shift(m[1], 0, -29)]), 'leaves the page'],
  ['a page left blank', strip({}, (i) => (i === 7 ? [] : base.page(i))), 'is blank'],
  ['a page that drops a line', strip({}, (i) => (i === 7 ? base.page(i).slice(0, 1) : base.page(i))), 'marks, page 1 has'],
  ['no bright mark', edit((m) => m.map((x) => ({ ...x, signal: false }))), 'exactly one signal mark'],
  ['four pages', strip({ pages: 4 }), 'a book has'],
  ['a loop whose last page is far from its first', strip({ loop: true }), 'page 12 to 1 jumps'],
];
let bad = 0;
const say = (ok: boolean, text: string): void => {
  if (!ok) bad++;
  console.log(`flip-book selftest: ${ok ? 'ok' : 'FAILED'} - ${text}`);
};
for (const [name, s, want] of cases) {
  const got = stripIssues(s);
  const ok = want ? got.some((g) => g.includes(want)) : got.length === 0;
  say(ok, `${name} (${got[0] ?? 'no issues'}${got.length > 1 ? `, +${got.length - 1}` : ''}; want ${want || 'none'})`);
}
for (const s of STRIPS) {
  const got = stripIssues(s);
  say(got.length === 0, `the site's strip ${s.id}, ${s.pages} pages (${got.join('; ') || 'no issues'})`);
}
// The clock: one page a beat, in order, the last page held when a strip does not loop.
const seen = Array.from({ length: base.pages + LIMITS.endHold }, (_, b) => pageAt(base, (b + 0.5) / RATE));
say(seen.every((p, b) => p === Math.min(b, base.pages - 1)), 'pages come one a beat, in order, and the last is held');
say(pageAt(base, (base.pages + LIMITS.endHold + 0.5) / RATE) === 0, 'after the hold the book starts again');
say(turning(base, (base.pages + 2.1) / RATE) === -1, 'no page is in the air while the last page is held');
// The boil: seeded by the page, inside its cap, and different on the next page.
const [a, b] = [boiled(base, 7), boiled(base, 7)];
say(JSON.stringify(a) === JSON.stringify(b), 'the same seed draws the same lines');
const drift = (x: Mark[][], y: Mark[][], i: number, j: number): number =>
  Math.max(...(x[i]?.[0]?.pts ?? []).map((p, n) => Math.hypot(p[0] - (y[j]?.[0]?.pts[n]?.[0] ?? 0), p[1] - (y[j]?.[0]?.pts[n]?.[1] ?? 0))));
const plain = Array.from({ length: base.pages }, (_, i) => base.page(i));
say(drift(a, plain, 2, 2) <= LIMITS.boil * 1.35 * Math.SQRT2, 'the hand stays inside its cap');
say(drift(a, a, 2, 3) > 0, 'a registered line is drawn again on every page');
process.exit(bad ? 1 : 0);
