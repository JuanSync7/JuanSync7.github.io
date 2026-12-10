// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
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
    'A library card catalogue, 50 by 72 by 100 cm: ten small drawers in two columns of five, each with its label holder and pull, one drawer drawn out 30 cm on its rails with its index cards standing in it',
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
      motions: ['moveX'],
      means: 'the drawer drawn out: moveX 0 shut, 0.3 out on its rails',
    },
  ],
  hot: ['drawer'],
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
    const tier = toneOf(o, 'drawer');
    k.moving('drawer', [0, 0, 0], () => {
      k.box(X1 - 0.03, a + 0.005, c0, X1, b - 0.005, c1, tier === 'hot' ? { fill: 'signal', tier } : { tier });
      k.box(X0 + 0.05, a + 0.005, c0 + 0.01, X1 - 0.03, a + 0.02, c1 - 0.01);
      k.box(X0 + 0.05, a + 0.02, c0 + 0.01, X1 - 0.03, a + 0.08, c0 + 0.02);
      k.box(X0 + 0.05, a + 0.02, c1 - 0.02, X1 - 0.03, a + 0.08, c1 - 0.01);
      k.box(X0 + 0.05, a + 0.02, c0 + 0.02, X0 + 0.06, a + 0.08, c1 - 0.02);
      for (let i = 0; i < 9; i++) k.box(-0.08, a + 0.02, c0 + 0.04 + i * 0.03, 0.06, a + 0.095, c0 + 0.042 + i * 0.03, { tier: 'soft' }); // prettier-ignore
    });
  },
});
