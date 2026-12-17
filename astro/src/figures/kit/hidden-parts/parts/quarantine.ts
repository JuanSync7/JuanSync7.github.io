// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A laboratory glove box at its real size: a sealed chamber a tray passes through, hands reaching in by gloves. */

/** The chamber's half-length, half-depth, its base and its roof height; the tray's half-sides and thickness. */
const [GX, GZ, BASE, GH] = [0.6, 0.32, 0.06, 0.7];
const [TX, TZ, TT] = [0.14, 0.15, 0.04];
const POST = 0.03;

export const gloveBox = definePart({
  id: 'glove-box',
  name: 'Glove box',
  depicts:
    'A laboratory glove box, 120 by 64 by 70 cm: a sealed glass chamber on a steel base with four corner posts, two glove ports and a viewing panel on its face (+z), a hatch at each end, a plate across the middle with a slot, and a tray that rides the floor from one hatch to the other',
  labels: ['quarantine', 'clean room', 'glove box', 'sandbox', 'untrusted', 'foreign code', 'isolation', 'transplant', 'airlock', 'wall between'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'z',
  from: '2026-12-07-skill-transplant',
  box: () => [-GX - 0.002, 0, -GZ - 0.002, GX + 0.002, GH + 0.002, GZ + 0.03],
  foot: () => [-GX, -GZ, GX, GZ],
  movers: () => [
    { name: 'tray', pivot: [-0.4, BASE, 0], does: [act('slide', 'moveX', [0, 0.8], 'its rails through the wall')], means: 'the tray: moveX 0 at the left hatch, 0.8 at the right hatch' }, // prettier-ignore
    { name: 'card', pivot: [-0.4, BASE, 0], does: [rides(act('slide', 'moveX', [0, 0.8], 'the tray it lies on'), 'tray')], means: 'the card on the tray: moves with it (the same moveX)' }, // prettier-ignore
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-GX, 0, -GZ, GX, BASE, GZ);
      for (const x of [-GX, GX - POST]) for (const z of [-GZ, GZ - POST]) k.box(x, BASE, z, x + POST, GH, z + POST);
      for (const z of [-GZ, GZ - POST]) k.box(-GX, GH - POST, z, GX, GH, z + POST);
      for (const x of [-GX, GX - POST]) k.box(x, GH - POST, -GZ, x + POST, GH, GZ);
      // The glass: the face's viewing panel, the roof, and a hatch at each end with its handle.
      k.rect('z', GZ + 0.001, -GX + 0.05, BASE + 0.05, GX - 0.05, GH - 0.05, 'faint');
      k.rect('y', GH + 0.001, -GX + 0.05, -GZ + 0.05, GX - 0.05, GZ - 0.05, 'faint');
      for (const s of [-1, 1]) {
        k.rect('x', s * (GX + 0.001), BASE + 0.05, -0.12, 0.3, 0.12, 'soft');
        k.line(
          [
            [s * (GX + 0.001), 0.2, 0.08],
            [s * (GX + 0.001), 0.2, 0.15],
          ],
          'soft',
        );
      }
      // Two glove ports on the face, a glove hanging inside each.
      for (const x of [-0.25, 0.25]) {
        k.at([x, 0.4, GZ], 0, () => k.cyl(0, 0, 0, 0.08, 0.03), Math.PI / 2);
        k.at([x, 0.4, GZ - 0.2], 0, () => k.cyl(0, 0, 0, 0.055, 0.2), Math.PI / 2);
      }
      // The plate across the middle, a slot cut in it for the tray to pass.
      k.line(
        [
          [0, BASE, -GZ + 0.03],
          [0, GH - 0.03, -GZ + 0.03],
          [0, GH - 0.03, GZ - 0.03],
          [0, BASE, GZ - 0.03],
        ],
        'soft',
      );
      k.line([[0, BASE + 0.06, -0.17], [0, BASE + 0.06, 0.17], [0, BASE + 0.1, 0.17], [0, BASE + 0.1, -0.17], [0, BASE + 0.06, -0.17]], 'soft'); // prettier-ignore
    });
    k.moving('tray', [-0.4, BASE, 0], () => k.box(-TX, 0, -TZ, TX, TT, TZ));
    // The card the tray carries through: what is handed across, its lines of text on its top.
    k.moving('card', [-0.4, BASE, 0], () => {
      k.box(-0.08, TT, -0.1, 0.08, TT + 0.015, 0.1, { tier: toneOf(o, 'card') });
      for (let i = 0; i < 3; i++) k.line([[-0.06, TT + 0.016, 0.07 - i * 0.05], [i === 2 ? 0 : 0.06, TT + 0.016, 0.07 - i * 0.05]], toneOf(o, 'card', 'soft')); // prettier-ignore
    });
  },
});
