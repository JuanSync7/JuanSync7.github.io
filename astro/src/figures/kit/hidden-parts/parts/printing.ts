// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A letterpress shop at its real size: the imposing stone with a page of type locked in a chase, and the
 *  compositor's cabinet of type cases, one of them drawn out and raised. */

/** The stone's half-sides and top height; the chase's half-sides; the number of type lines, their pitch and length. */
const [SX, SZ, SY] = [0.45, 0.35, 0.85];
const [CX, CZ] = [0.2, 0.26];
const [ROWS, PITCH, LEN] = [8, 0.045, 0.4];
const ROW = 3;
const LY = SY + 0.03;

const rowX = (i: number) => -CX + 0.03 + i * PITCH + 0.02;

export const pageForme = definePart({
  id: 'page-forme',
  name: 'Imposing stone with a forme',
  depicts:
    'A printer’s imposing stone, 90 by 70 by 90 cm: a steel-legged table with a 40 by 52 cm chase on it holding eight lines of type, and a tall slug standing on the fourth line, lifted out of the page to be set again',
  labels: ['second edition', 'rewrite', 'reprint', 'replace the clause', 'supersede', 'press', 'page', 'new edition', 'errata', 'edit in place'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-08-relock',
  box: () => [-SX, 0, -SZ, SX, SY + 0.03, SZ],
  foot: () => [-SX, -SZ, SX, SZ],
  movers: () => [
    { name: 'clause', pivot: [rowX(ROW), LY, 0], does: [act('lift', 'moveY', [0, 0.22], 'its row in the page')],
      reach: [rowX(ROW) - 0.015, LY, -LEN / 2, rowX(ROW) + 0.015, LY + 0.31, LEN / 2], means: 'the clause: moveY 0 locked in its row, 0.22 lifted out of the page' }, // prettier-ignore
  ],
  hot: ['clause'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-SX, SY - 0.04, -SZ, SX, SY, SZ);
      for (const x of [-SX + 0.02, SX - 0.06]) for (const z of [-SZ + 0.02, SZ - 0.06]) k.box(x, 0, z, x + 0.04, SY - 0.04, z + 0.04); // prettier-ignore
      k.box(-SX + 0.02, 0.2, -SZ + 0.02, SX - 0.02, 0.24, SZ - 0.02);
      // The chase: four bars round the page, and the lines of type locked inside it.
      k.box(-CX, SY, -CZ, CX, SY + 0.025, -CZ + 0.03);
      k.box(-CX, SY, CZ - 0.03, CX, SY + 0.025, CZ);
      k.box(-CX, SY, -CZ + 0.03, -CX + 0.03, SY + 0.025, CZ - 0.03);
      k.box(CX - 0.03, SY, -CZ + 0.03, CX, SY + 0.025, CZ - 0.03);
      for (let i = 0; i < ROWS; i++) {
        k.box(rowX(i) - 0.015, SY, -LEN / 2, rowX(i) + 0.015, SY + 0.03, LEN / 2);
      }
    });
    k.moving('clause', [rowX(ROW), LY, 0], () => k.box(-0.015, 0, -LEN / 2, 0.015, 0.09, LEN / 2, { tier: toneOf(o, 'clause') })); // prettier-ignore
  },
});

/** The cabinet's half depth and half width, its cases' lowest y and pitch, their number and the working one. */
const [TX, TZ] = [0.3, 0.56];
const [BASE, STEP, CASES, PICK] = [0.12, 0.1, 12, 7];
/** The case fronts' outer face and half width, and the top of the last case. */
const [FX, FZ] = [TX, 0.51];
const HIGH = BASE + CASES * STEP;
/** The case's low y in its slot, how far it runs out, and how far it is raised: to a hair above the top. */
const [PY, OUT] = [BASE + PICK * STEP + 0.006, 0.52];
const UP = HIGH + 0.046 - PY;

const slides = act('slide', 'moveX', [0, OUT], 'its runners in the cabinet');
const lifts = act('lift', 'moveY', [0, UP], 'the runners it is raised off');

export const typeCabinet = definePart({
  id: 'type-cabinet',
  name: 'Type cabinet',
  depicts:
    'A compositor’s type cabinet, 64 by 116 by 140 cm: twelve shallow type cases on runners, each front with a pull and an empty label holder, one case that runs out, is raised and is set on the top to show its compartments, a wide name label on its front',
  labels: ['type cabinet', 'type case', 'skill library', 'library', 'collection', 'load on demand', 'compositor', 'printing', 'letterpress', 'print shop'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: '2026-12-28-skillrouter',
  box: () => [-TX - 0.02, 0, -TZ - 0.02, TX + 0.02, HIGH + 0.04, TZ + 0.02],
  foot: () => [-TX - 0.02, -TZ - 0.02, TX + 0.02, TZ + 0.02],
  movers: () => {
    const reach: [number, number, number, number, number, number] = [-0.18, PY, -FZ, FX + OUT + 0.012, PY + UP + 0.09, FZ]; // prettier-ignore
    return [
      { name: 'case', pivot: [0, PY, 0], does: [slides, lifts], reach, means: 'the working case: moveX 0..0.52 runs it out on its runners, moveY 0..0.54 raises it to the top, where moveX 0 sets it' }, // prettier-ignore
      { name: 'card', pivot: [0, PY, 0], does: [rides(slides, 'case'), rides(lifts, 'case')], reach, means: 'the name label on the working case’s front: moves with it' }, // prettier-ignore
    ];
  },
  hot: ['card'],
  build(k, _p, o) {
    k.object('body', () => {
      // Two ends, a back, the top and the plinth: the inside is hollow, so a case rests in its slot.
      for (const s of [-1, 1]) k.box(-TX, 0, Math.min(s * FZ, s * TZ), TX, HIGH, Math.max(s * FZ, s * TZ));
      k.box(-TX, 0, -FZ, -TX + 0.02, HIGH, FZ);
      k.box(-TX - 0.02, HIGH, -TZ - 0.02, TX + 0.02, HIGH + 0.04, TZ + 0.02);
      k.box(-TX + 0.02, 0, -FZ, TX - 0.02, BASE, FZ);
      for (let i = 0; i < CASES; i++) {
        if (i === PICK) continue;
        const y = BASE + i * STEP;
        k.box(FX - 0.03, y + 0.006, -FZ + 0.006, FX, y + 0.094, FZ - 0.006);
        k.rect('x', FX + 0.001, y + 0.05, -0.1, y + 0.08, 0.1, 'faint');
        k.line([[FX + 0.001, y + 0.03, -0.05], [FX + 0.001, y + 0.03, 0.05]], 'soft'); // prettier-ignore
      }
    });
    k.moving('case', [0, PY, 0], () => {
      const [a, b] = [-FZ + 0.006, FZ - 0.006];
      // A shallow tray: floor, three low walls, the front, and compartments of uneven size.
      k.box(-0.18, 0, a, FX - 0.03, 0.012, b);
      k.box(-0.18, 0.012, a, -0.168, 0.06, b);
      k.box(-0.168, 0.012, a, FX - 0.03, 0.06, a + 0.012);
      k.box(-0.168, 0.012, b - 0.012, FX - 0.03, 0.06, b);
      k.box(FX - 0.03, 0, a, FX, 0.088, b);
      for (const x of [-0.02, 0.13]) k.box(x, 0.012, a + 0.012, x + 0.008, 0.05, b - 0.012);
      const cells: [number, number, number[]][] = [[-0.168, -0.02, [-0.37, -0.24, -0.11, 0.02, 0.15, 0.29]], [-0.012, 0.13, [-0.3, -0.08, 0.14, 0.33]], [0.138, FX - 0.03, [-0.35, -0.19, 0.07, 0.23, 0.37]]]; // prettier-ignore
      for (const [x0, x1, zs] of cells) for (const z of zs) k.box(x0, 0.012, z, x1, 0.05, z + 0.008);
    });
    // The one label that names a case: a wide card in its holder, its two lines of writing.
    k.moving('card', [0, PY, 0], () => {
      const tone = toneOf(o, 'card', 'soft');
      k.rect('x', FX + 0.001, 0.014, -0.26, 0.076, 0.26, tone);
      for (const [y, z] of [[0.055, 0.21], [0.034, 0.1]] as [number, number][]) k.line([[FX + 0.002, y, -0.22], [FX + 0.002, y, z]], tone); // prettier-ignore
    });
  },
});
