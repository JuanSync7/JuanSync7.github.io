// Proves the hidden-line pen draws a `union` object as the one solid its blocks make (R-DRW-23,
// kit/drawing/union.ts): no line inside or along a sibling block, a seam where blocks meet at a
// crease, none where they run on as one plane; and that `unionIssues` fails blocks that stand in
// each other in an object not marked `union`.
//   npm run figures:union:selftest
import { Vector3 } from 'three';
import { linesOf, unionIssues } from '../../src/figures/kit/drawing/monodraw';
import { Sketch } from '../../src/figures/kit/drawing/monoline';

const LOOK = new Vector3(-1, -1, -1).normalize();
type Seg = [Vector3, Vector3];

function draw(build: (k: Sketch) => void): { k: Sketch; segs: Seg[] } {
  const k = new Sketch();
  build(k);
  const lines = linesOf(k.parts, LOOK, k.lines);
  const all = Object.values(lines).flat();
  const segs: Seg[] = [];
  for (let i = 0; i + 5 < all.length; i += 6)
    segs.push([new Vector3(all[i], all[i + 1], all[i + 2]), new Vector3(all[i + 3], all[i + 4], all[i + 5])]);
  return { k, segs };
}
const mid = ([a, b]: Seg): Vector3 => a.clone().add(b).multiplyScalar(0.5);
const len = (segs: Seg[]): number => segs.reduce((n, [a, b]) => n + a.distanceTo(b), 0);
const near = (v: number, w: number): boolean => Math.abs(v - w) < 1e-6;
const within = (v: number, lo: number, hi: number): boolean => v > lo + 1e-6 && v < hi - 1e-6;
/** Lines on the L's roof that run through its middle: a point of them strictly inside one block's
 *  roof, so not on the outline of the two together. */
const acrossRoof = (segs: Seg[]): Seg[] =>
  segs.filter(([a, b]) =>
    [0.25, 0.5, 0.75].some((t) => {
      const p = a.clone().lerp(b, t);
      return near(p.y, 1) && ((within(p.x, 0, 1.5) && within(p.z, 0, 1)) || (within(p.x, 1, 2) && within(p.z, 0, 3)));
    }),
  );

// An L: two blocks one unit high, overlapping over x 1..1.5, flush on top and at the front.
const ell = (union: boolean) => (k: Sketch) =>
  k.object(
    'ell',
    () => {
      k.box(0, 0, 0, 1.5, 1, 1);
      k.box(1, 0, 0, 2, 1, 3);
    },
    { union },
  );
// A wing turned 20° and run into the side of the main range.
const wing = (union: boolean) => (k: Sketch) =>
  k.object(
    'library',
    () => {
      k.box(0, 0, 0, 3, 1, 1);
      k.at([3, 0, 0.5], 0.35, () => k.box(-0.4, 0, -0.3, 1, 0.7, 0.3));
    },
    { union },
  );

const cases: [string, () => string | null][] = [
  [
    'an L of two blocks: no line across its roof',
    () => {
      const { k, segs } = draw(ell(true));
      const bad = acrossRoof(segs);
      const issues = unionIssues(k, LOOK, true);
      return bad.length || issues.length ? `${bad.length} lines across the roof; ${issues.join('; ')}` : null;
    },
  ],
  [
    'an L drawn block by block: its roof edges do cross the roof (the fault the union removes)',
    () => {
      const bad = acrossRoof(draw(ell(false)).segs);
      return bad.length ? null : 'no line found across the roof: the case no longer shows the fault';
    },
  ],
  [
    'an L drawn block by block fails the strict check',
    () => (unionIssues(new Sketch(), LOOK, true).length === 0 && (() => {
      const k = new Sketch();
      ell(false)(k);
      return unionIssues(k, LOOK, true).length === 1;
    })() ? null : 'blocks standing in each other in a plain object were not reported'), // prettier-ignore
  ],
  [
    'a wing turned into the main range: a seam on the wall where it meets, nothing inside',
    () => {
      const { k, segs } = draw(wing(true));
      const seam = segs.filter((s) => s.every((v) => near(v.x, 3)) && within(mid(s).y, 0, 0.7));
      const inside = segs.filter((s) => {
        const m = mid(s);
        return within(m.x, 0, 3) && within(m.y, 0, 1) && within(m.z, 0, 1);
      });
      const issues = unionIssues(k, LOOK, true);
      if (len(seam) < 0.5) return `the seam on the wall is ${len(seam).toFixed(3)} long`;
      return inside.length || issues.length ? `${inside.length} lines inside the range; ${issues.join('; ')}` : null;
    },
  ],
  [
    'two blocks end to end, one wall: no seam where the ends meet',
    () => {
      const { segs } = draw((k) =>
        k.object(
          'terrace',
          () => {
            k.box(0, 0, 0, 1, 1, 1);
            k.box(1, 0, 0, 2, 1, 1);
          },
          { union: true },
        ),
      );
      const seam = segs.filter((s) => s.every((v) => near(v.x, 1)));
      return seam.length ? `${seam.length} lines where the two ends meet` : null;
    },
  ],
  [
    'a tower rising through a roof: a seam round its foot on the roof',
    () => {
      const { segs } = draw((k) =>
        k.object(
          'tower',
          () => {
            k.box(0, 0, 0, 2, 1, 2);
            k.box(0.8, 0.5, 0.8, 1.2, 2, 1.2);
          },
          { union: true },
        ),
      );
      const ring = segs.filter((s) => s.every((v) => near(v.y, 1)) && within(mid(s).x, 0.79, 1.21));
      const sunk = segs.filter((s) => within(mid(s).y, 0.5, 1) && within(mid(s).x, 0.8, 1.2));
      if (len(ring) < 1.2) return `the seam round the tower's foot is ${len(ring).toFixed(3)} long`;
      return sunk.length ? `${sunk.length} lines of the tower below the roof` : null;
    },
  ],
  [
    'detail on an L: a parapet line over the shared roof is cut, a window on its own wall stays',
    () => {
      const { segs } = draw((k) =>
        k.object(
          'ell',
          () => {
            k.box(0, 0, 0, 1.5, 1, 1);
            k.box(1, 0, 0, 2, 1, 3);
            // The first block's parapet line, inset a little, a hair above its roof; and a window.
            k.rect('y', 1.0015, 0.05, 0.05, 1.45, 0.95);
            k.rect('z', -0.0015, 0.2, 0.2, 0.4, 0.6);
          },
          { union: true },
        ),
      );
      const parapet = segs.filter((s) => s.every((v) => near(v.y, 1.0015)));
      const over = parapet.filter((s) => mid(s).x > 1 + 1e-3);
      const window = segs.filter((s) => s.every((v) => near(v.z, -0.0015)));
      if (over.length) return `${over.length} parapet lines over the second block's roof`;
      if (len(parapet) < 1.5)
        return `the parapet line on the first block's own roof is ${len(parapet).toFixed(3)} long`;
      return len(window) < 1.19 ? `the window is ${len(window).toFixed(3)} long, not 1.2` : null;
    },
  ],
];

let bad = 0;
for (const [name, test] of cases) {
  const why = test();
  if (why) bad++;
  console.log(`union selftest: ${why ? 'FAILED' : 'ok'} - ${name}${why ? `: ${why}` : ''}`);
}
process.exit(bad ? 1 : 0);
