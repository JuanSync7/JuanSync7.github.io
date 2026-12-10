// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Parts that hold or show a number or a record: a budget, a ledger, a requirement, a meter. */

export const budgetColumn = definePart({
  id: 'budget-column',
  name: 'Budget column',
  depicts:
    'A board with a scale up both sides, a column of what is spent, a hold that stands on it, and a cap stop above',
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
    { name: 'hold', pivot: [0, num(p, 'spent'), 0.03], motions: ['scaleY'], means: 'the hold standing on what is spent: scaleY 0..1 of its full height' }, // prettier-ignore
  ],
  hot: ['hold'],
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
    k.moving('hold', [0, spent, 0.03], () => k.box(-0.13, 0, -0.11, 0.13, num(p, 'hold'), 0.11, { tier: toneOf(o, 'hold') })); // prettier-ignore
  },
});

export const ledgerBook = definePart({
  id: 'ledger-book',
  name: 'Ledger',
  depicts: 'An open ledger, two ruled pages, with the next line written in by hand',
  labels: ['ledger', 'log', 'journal', 'audit trail', 'record', 'accounting', 'history', 'append-only', 'usage records', 'receipt'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'any',
  from: '2026-12-09-garmr',
  box: () => [-0.26, 0, -0.25, 0.26, 0.04, 0.25],
  foot: () => [-0.26, -0.25, 0.26, 0.25],
  movers: () => [
    { name: 'entry', pivot: [0, 0, 0], motions: ['reveal'], means: 'the next line, written as it is revealed' },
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
