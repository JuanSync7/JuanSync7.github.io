// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A library's furniture at its real size: a card catalogue of small drawers, one of them pulled out. */

/** The catalogue's x and z half-sides, its height, the rows' lowest y and pitch, the open drawer's row and column. */
const [X0, X1, Z0, Z1, H] = [-0.25, 0.25, -0.36, 0.36, 1.0];
const [Y0, PITCH, ROWS] = [0.1, 0.17, 5];
const [OROW, OCOL] = [2, 0];
const COLS: [number, number][] = [[-0.345, -0.015], [0.015, 0.345]]; // prettier-ignore
const rowY = (r: number): [number, number] => [Y0 + r * PITCH, Y0 + r * PITCH + 0.16];

export const cardCatalogue = definePart({
  id: 'card-catalogue',
  name: 'Card catalogue',
  depicts:
    'A library card catalogue, 50 by 72 by 100 cm: ten small drawers in two columns of five, each with its label holder and pull, one drawer drawn out 30 cm on its rails with its index cards standing in it, the cited one raised out of it',
  labels: ['memory', 'team memory', 'catalogue', 'card index', 'citation', 'retrieval', 'index', 'library', 'lookup', 'knowledge', 'Diderot'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: '2026-12-01-diderot',
  box: () => [X0, 0, Z0, X1 + 0.001, H, Z1],
  foot: () => [X0, Z0, X1, Z1],
  movers: () => [
    {
      name: 'drawer',
      pivot: [0, 0, 0],
      does: [act('slide', 'moveX', [0, 0.3], 'its rails in the cabinet')],
      means: 'the drawer drawn out: moveX 0 shut, 0.3 out on its rails',
    },
    {
      name: 'card',
      pivot: [0, 0, 0],
      does: [
        rides(act('slide', 'moveX', [0, 0.3], 'the drawer it is filed in'), 'drawer'),
        act('lift', 'moveY', [0, 0.14], 'the drawer it is filed in'),
      ],
      means: 'the cited card, last in the drawer: moveX as the drawer (0..0.3), moveY 0..0.1 raised out of it once the drawer is out', // prettier-ignore
    },
  ],
  hot: ['card'],
  build(k, _p, o) {
    const [a, b] = rowY(OROW);
    const [c0, c1] = COLS[OCOL] ?? [0, 0];
    k.object('body', () => {
      k.box(X0, 0, Z0, X1, 0.1, Z1);
      k.box(X0, 0.1, Z0, X1 - 0.03, a, Z1);
      k.box(X0, b, Z0, X1 - 0.03, H, Z1);
      k.box(X0, a, Z0, X1 - 0.03, b, c0 - 0.005);
      k.box(X0, a, c1 + 0.005, X1 - 0.03, b, Z1);
      k.box(X0, a, c0 - 0.005, X0 + 0.02, b, c1 + 0.005);
      for (let r = 0; r < ROWS; r++) {
        const [y0, y1] = rowY(r);
        COLS.forEach(([z0, z1], c) => {
          if (r === OROW && c === OCOL) return;
          k.box(X1 - 0.03, y0, z0, X1, y1, z1);
          k.rect('x', X1 + 0.001, y1 - 0.06, z0 + 0.1, y1 - 0.02, z1 - 0.1, 'soft');
          k.circle([X1 + 0.001, y0 + 0.045, (z0 + z1) / 2], 0.012, 'x', 'soft', 10);
        });
      }
    });
    k.moving('drawer', [0, 0, 0], () => {
      k.box(X1 - 0.03, a + 0.005, c0, X1, b - 0.005, c1);
      k.box(X0 + 0.05, a + 0.005, c0 + 0.01, X1 - 0.03, a + 0.02, c1 - 0.01);
      k.box(X0 + 0.05, a + 0.02, c0 + 0.01, X1 - 0.03, a + 0.08, c0 + 0.02);
      k.box(X0 + 0.05, a + 0.02, c1 - 0.02, X1 - 0.03, a + 0.08, c1 - 0.01);
      k.box(X0 + 0.05, a + 0.02, c0 + 0.02, X0 + 0.06, a + 0.08, c1 - 0.02);
      for (let i = 0; i < 8; i++) k.box(-0.08, a + 0.02, c0 + 0.04 + i * 0.03, 0.06, a + 0.095, c0 + 0.042 + i * 0.03, { tier: 'soft' }); // prettier-ignore
    });
    // The cited card: the last in the drawer, taller than the rest, with its lines of text.
    const z = c0 + 0.28;
    k.moving('card', [0, 0, 0], () => {
      k.box(-0.08, a + 0.02, z, 0.06, a + 0.14, z + 0.002, { tier: toneOf(o, 'card', 'soft') });
      for (let i = 0; i < 3; i++) k.line([[-0.065, a + 0.125 - i * 0.022, z + 0.003], [i === 2 ? -0.01 : 0.045, a + 0.125 - i * 0.022, z + 0.003]], toneOf(o, 'card', 'faint')); // prettier-ignore
    });
  },
});

/** The chained log: its plinth's half-length and half-depth, the volumes’ half-length, half-depth and height. */
const [PL, PD] = [0.8, 0.18];
const [VX, VZ, VH] = [0.11, 0.15, 0.3];
/** The entry's slot, and how high above its slot it hangs at rest. */
const [EXS, EHOVER] = [0.6, 0.25];
const FIXED = [-0.6, -0.3, 0, 0.3];

export const chainedLog = definePart({
  id: 'chained-log',
  name: 'Chained log',
  depicts:
    'A tamper-evident log on a 160 by 36 cm plinth: four ledger volumes in a row, each chained to the next by a pair of links, and a fifth volume, its seal on its face, hanging above the end of the row ready to be set down and chained on',
  labels: ['chain', 'hash chain', 'audit log', 'tamper-evident', 'audit trail', 'chained log', 'immutable log', 'blockchain', 'record', 'verify', 'fingerprint'], // prettier-ignore
  category: 'record',
  stands: 'any',
  front: 'z',
  from: '2026-12-02-enterplace',
  box: () => [-PL, 0, -PD, PL, 0.04 + EHOVER + VH, PD],
  foot: () => [-PL, -PD, PL, PD],
  movers: () => [
    { name: 'entry', pivot: [EXS, 0.04 + EHOVER, 0], does: [act('stack', 'moveY', [-0.25, 0], 'the plinth at the row’s end')], means: 'the new volume: moveY 0 hangs above the end of the row, −0.25 set down on the plinth' }, // prettier-ignore
    { name: 'links', pivot: [EXS - 0.15, 0.2, PD], does: [act('connect', 'reveal', [0, 1], 'the two volumes they chain')], means: 'the pair of links that chain the new volume to the last' }, // prettier-ignore
    { name: 'seal', pivot: [EXS, 0.04 + EHOVER, 0], does: [rides(act('stack', 'moveY', [-0.25, 0], 'the volume it is on'), 'entry')], means: 'the new volume’s seal, its fingerprint, on its face: moves with it (the same moveY)' }, // prettier-ignore
  ],
  hot: ['seal'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-PL, 0, -PD, PL, 0.04, PD);
      for (const x of FIXED) {
        k.box(x - VX, 0.04, -VZ, x + VX, 0.04 + VH, VZ);
        k.rect('z', VZ + 0.001, x - VX + 0.03, 0.04 + VH - 0.08, x + VX - 0.03, 0.04 + VH - 0.03, 'soft');
        k.line([[x - VX + 0.03, 0.04 + 0.05, VZ + 0.001], [x + VX - 0.03, 0.04 + 0.05, VZ + 0.001]], 'faint'); // prettier-ignore
      }
      for (let i = 0; i < FIXED.length - 1; i++) {
        const x = ((FIXED[i] ?? 0) + (FIXED[i + 1] ?? 0)) / 2;
        k.torus(x - 0.02, 0.2, VZ + 0.012, 0.03, 0.006);
        k.torus(x + 0.02, 0.2, VZ + 0.012, 0.03, 0.006);
      }
    });
    k.moving('entry', [EXS, 0.04 + EHOVER, 0], () => k.box(-VX, 0, -VZ, VX, VH, VZ));
    // The seal on the new volume's face: its fingerprint, the hash it is chained by.
    k.moving('seal', [EXS, 0.04 + EHOVER, 0], () => {
      k.box(-0.08, 0.1, VZ, 0.08, 0.24, VZ + 0.004, { tier: toneOf(o, 'seal') });
      for (let i = 0; i < 3; i++) k.line([[-0.06, 0.21 - i * 0.04, VZ + 0.005], [0.06 - (i % 2) * 0.04, 0.21 - i * 0.04, VZ + 0.005]], toneOf(o, 'seal', 'soft')); // prettier-ignore
    });
    k.moving('links', [EXS - 0.15, 0.2, PD], () => {
      k.torus(-0.02, 0, -PD + VZ + 0.012, 0.03, 0.006);
      k.torus(0.02, 0, -PD + VZ + 0.012, 0.03, 0.006);
    });
  },
});
