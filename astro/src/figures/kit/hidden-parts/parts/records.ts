// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, num, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Parts that hold or show a number or a record: a budget, a ledger, a requirement, a meter. */

export const budgetColumn = definePart({
  id: 'budget-column',
  name: 'Budget column',
  depicts:
    'A board with a scale up both sides, a column of what is spent, a hold that stands on it with its tag on the scale level with its top, and a cap stop above',
  labels: ['budget', 'quota', 'cap', 'limit', 'spend', 'reservation', 'hold', 'allowance', 'capacity', 'credit', 'threshold'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'z',
  from: '2026-12-09-garmr',
  params: {
    spent: { default: 0.5, min: 0.12, max: 0.55, means: 'height of what is spent, metres' },
    cap: {
      default: 1.24,
      min: 1.24,
      max: 1.5,
      means: 'height of the cap stop, metres; above spent + hold at their most',
    },
    hold: { default: 0.66, min: 0.1, max: 0.66, means: 'height of the hold at full, metres' },
  },
  box: () => [-0.4, 0, -0.25, 0.4, 1.62, 0.25],
  foot: () => [-0.4, -0.25, 0.4, 0.25],
  anchors: () => ({ port: { at: [0.28, 0.04, 0.25], kind: 'port', means: 'a lead into the front of its base' } }),
  movers: (p) => [
    { name: 'hold', pivot: [0, num(p, 'spent'), 0.03], does: [act('fill', 'scaleY', [0, 1], 'the column it stands in')], means: 'the hold standing on what is spent: scaleY 0..1 of its full height' }, // prettier-ignore
    { name: 'tag', pivot: [0, num(p, 'spent'), 0.03], does: [rides(act('fill', 'scaleY', [0, 1], 'the hold it marks'), 'hold', num(p, 'hold'), 'moveY')], means: 'the hold’s tag at its top, beside it: moveY is the hold’s height (its full height times its scaleY)' }, // prettier-ignore
  ],
  hot: ['tag'],
  build(k, p, o) {
    const [spent, cap] = [num(p, 'spent'), num(p, 'cap')];
    k.object('body', () => {
      k.box(-0.4, 0, -0.25, 0.4, 0.08, 0.25);
      k.box(-0.4, 0.08, -0.25, 0.4, 1.62, -0.17);
      // The scale up both sides of the board, a long mark every third.
      for (let i = 0; i < 12; i++)
        for (const x of [-0.36, 0.28]) {
          const y = 0.2 + i * 0.12;
          k.line([[x, y, -0.169], [x + (i % 3 ? 0.05 : 0.08), y, -0.169]], 'faint'); // prettier-ignore
        }
      // What is spent so far, and the cap: a stop over the column that nothing passes.
      k.box(-0.14, 0.08, -0.09, 0.14, spent, 0.15, { tier: 'soft' });
      k.box(-0.24, cap, -0.17, 0.24, cap + 0.06, 0.19);
      k.rect('z', 0.191, -0.18, cap + 0.015, 0.18, cap + 0.045, 'soft');
    });
    k.moving('hold', [0, spent, 0.03], () => k.box(-0.13, 0, -0.11, 0.13, num(p, 'hold'), 0.11, { tier: 'soft' }));
    // The hold's tag on the scale beside the column, level with its top (clear of the cap): what is reserved.
    k.moving('tag', [0, spent, 0.03], () => {
      k.box(0.24, -0.08, 0.07, 0.395, 0.08, 0.08, { tier: toneOf(o, 'tag') });
      for (let i = 0; i < 3; i++) k.line([[0.26, 0.05 - i * 0.04, 0.081], [i === 2 ? 0.32 : 0.375, 0.05 - i * 0.04, 0.081]], toneOf(o, 'tag', 'soft')); // prettier-ignore
    });
  },
});

export const ledgerBook = definePart({
  id: 'ledger-book',
  name: 'Ledger',
  depicts: 'An open ledger, two ruled pages, with the next line written in by hand',
  labels: ['ledger', 'log', 'journal', 'audit trail', 'record', 'accounting', 'history', 'append-only', 'usage records', 'receipt', 'transcript'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'any',
  from: '2026-12-09-garmr',
  box: () => [-0.26, 0, -0.25, 0.26, 0.04, 0.25],
  foot: () => [-0.26, -0.25, 0.26, 0.25],
  movers: () => [
    {
      name: 'entry',
      pivot: [0, 0, 0],
      does: [act('scribble', 'reveal', [0, 1], 'the ledger’s open page')],
      means: 'the next line, written as it is revealed',
    },
  ],
  hot: ['entry'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.26, 0, -0.25, 0.26, 0.01, 0.25);
      [
        [-0.23, -0.01],
        [0.01, 0.23],
      ].forEach(([z0 = 0, z1 = 0], page) => {
        k.box(-0.24, 0.01, z0, 0.24, 0.03, z1, { tier: 'soft' });
        for (let i = 0; i < (page ? 3 : 5); i++) k.line([[-0.2, 0.031, z0 + 0.03 + i * 0.035], [0.2, 0.031, z0 + 0.03 + i * 0.035]], 'faint'); // prettier-ignore
      });
    });
    k.moving(
      'entry',
      [0, 0, 0],
      () =>
      k.line(Array.from({ length: 13 }, (_, i): V3 => [-0.2 + i * 0.03, 0.032, 0.145 + (i % 2) * 0.008]), o.hot === 'entry' ? 'hot' : 'soft'), // prettier-ignore
    );
  },
});

/** The lectern's board: its centre in the part's frame and its tilt down toward +x. */
const BOARD: V3 = [0.09, 0.93, 0];
const TILT = -0.45;
/** A point on the board: x down its slope, y off its face. */
const onBoard = (x: number, y: number): V3 => [
  BOARD[0] + x * Math.cos(TILT) - y * Math.sin(TILT),
  BOARD[1] + x * Math.sin(TILT) + y * Math.cos(TILT),
  0,
];

export const lectern = definePart({
  id: 'lectern',
  name: 'Lectern with clipboard',
  depicts: 'A post on a foot with a board leaning toward +x, a clipboard of written lines on it',
  labels: ['requirement', 'spec', 'brief', 'customer ask', 'instructions', 'prompt', 'plan', 'source of truth', 'contract', 'instruction file', 'readme', 'documentation'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: 'agents',
  box: () => [-0.08, 0, -0.2, 0.25, 1.04, 0.2],
  foot: () => [-0.08, -0.15, 0.08, 0.15],
  anchors: () => ({ clip: { at: onBoard(-0.1, 0.014), kind: 'tie', means: 'a thread tied at the clip' } }),
  build(k) {
    k.object('body', () => {
      k.box(-0.08, 0, -0.15, 0.08, 0.03, 0.15);
      k.box(-0.02, 0.03, -0.035, 0.04, 0.92, 0.035);
      k.at(
        BOARD,
        0,
        () => {
          k.box(-0.16, -0.03, -0.2, 0.16, 0, 0.2);
          k.box(-0.13, 0, -0.15, 0.13, 0.012, 0.15);
          k.box(-0.15, 0.012, -0.06, -0.1, 0.03, 0.06, { tier: 'edge' });
          for (let r = 0; r < 6; r++) {
            const x = -0.07 + r * 0.035;
            k.line([[x, 0.013, -0.125], [x, 0.013, r % 3 === 2 ? -0.07 : -0.025]], 'soft'); // prettier-ignore
            k.line([[x, 0.013, 0.025], [x, 0.013, r % 2 ? 0.07 : 0.125]], 'soft'); // prettier-ignore
          }
        },
        0,
        TILT,
      );
    });
  },
});

/** The pigeonhole sorter: a mail-room rack of twelve cubbies in three rows, a slip standing in several, a tab
 *  on each row, and one slip that slides into its cubby from the front (the working piece). */
const [SX0, SX1, SZ0, SZ1, SH] = [-0.16, 0.16, -0.4, 0.4, 0.9];
const ROWS: [number, number][] = [
  [0.1, 0.34],
  [0.36, 0.6],
  [0.62, 0.88],
];
const CUT = [-0.19, 0, 0.19];
/** The cubby the moving slip is posted into: the middle row, the third column. */
const POST: [number, number, number] = [0.12, 0.36, 0.06];

export const pigeonholeSorter = definePart({
  id: 'pigeonhole-sorter',
  name: 'Pigeonhole sorter',
  depicts:
    'A mail-room rack of twelve cubbies in three rows, a slip in several and a tab on each row, one slip sliding into its cubby, 32 by 80 by 90 cm', // prettier-ignore
  labels: ['pigeonholes', 'mail sorter', 'sorting', 'routing', 'inbox', 'event log', 'scoped events', 'partition', 'buckets', 'triage'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: 'library',
  box: () => [SX0, 0, SZ0, SX1 + 0.01, SH, SZ1],
  foot: () => [SX0, SZ0, SX1, SZ1],
  movers: () => [{ name: 'slip', pivot: POST, does: [act('slide', 'moveX', [0, 0.3], 'its own cubby')], means: 'the slip being posted: moveX 0 in its cubby, up to 0.3 out in front of it' }], // prettier-ignore
  hot: ['slip'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.14, 0, -0.38, 0.14, 0.08, 0.38);
      k.box(SX0, 0.08, SZ0, SX1, SH, SZ0 + 0.02);
      k.box(SX0, 0.08, SZ1 - 0.02, SX1, SH, SZ1);
      k.box(SX0, 0.08, SZ0 + 0.02, SX0 + 0.02, SH, SZ1 - 0.02);
      const shelves: [number, number][] = [[0.08, 0.1], [0.34, 0.36], [0.6, 0.62], [0.88, SH]]; // prettier-ignore
      for (const [y0, y1] of shelves) k.box(SX0 + 0.02, y0, SZ0 + 0.02, SX1, y1, SZ1 - 0.02);
      for (const [y0, y1] of ROWS) for (const z of CUT) k.box(SX0 + 0.02, y0, z - 0.01, SX1, y1, z + 0.01);
      for (const [y0] of ROWS) k.box(SX1, y0 + 0.17, SZ0 + 0.03, SX1 + 0.01, y0 + 0.22, SZ0 + 0.11);
    });
    k.object('slips', () => {
      const cells: [number, number][] = [[0, 0], [0, 2], [1, 1], [1, 3], [2, 0], [2, 2]]; // prettier-ignore
      for (const [r, c] of cells) {
        const y0 = ROWS[r]?.[0] ?? 0;
        const z = -0.38 + c * 0.19 + 0.06;
        k.box(-0.1, y0, z, 0.12, y0 + 0.12, z + 0.004);
      }
    });
    // A mover draws about its pivot: the slip's front edge at POST, its body back into the cubby.
    k.moving('slip', POST, () => k.box(-0.22, 0, 0, 0, 0.12, 0.004, { tier: toneOf(o, 'slip') }));
  },
});
