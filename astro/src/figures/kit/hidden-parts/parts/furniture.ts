// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num, type Params } from '../part.ts';
import type { Pen } from '../pen.ts';
import { legs } from './pieces.ts';

/** Furniture that other parts stand on or beside: tables, a bench, a trolley, a chair. */

const half = (p: Params): [number, number] => [num(p, 'w') / 2, num(p, 'd') / 2];

export const table = definePart({
  id: 'table',
  name: 'Table',
  depicts: 'A plain top on four square legs, inset 2 cm from its edges; anything may stand on it or under it',
  labels: ['table', 'desk', 'workspace', 'counter', 'surface', 'station', 'workplace'],
  category: 'furniture',
  stands: 'floor',
  front: 'any',
  from: 'adoption',
  params: {
    w: { default: 0.64, min: 0.3, max: 2.4, means: 'along x, metres' },
    d: { default: 0.64, min: 0.3, max: 2.4, means: 'along z, metres' },
    h: { default: 0.72, min: 0.4, max: 1.1, means: 'to the top of its top, metres' },
    top: { default: 0.04, min: 0.02, max: 0.06, means: 'thickness of the top, metres' },
    leg: { default: 0.04, min: 0.03, max: 0.06, means: 'side of a square leg, metres' },
  },
  box: (p) => [-half(p)[0], 0, -half(p)[1], half(p)[0], num(p, 'h'), half(p)[1]],
  foot: (p) => [-half(p)[0], -half(p)[1], half(p)[0], half(p)[1]],
  tops: (p) => ({ top: { y: num(p, 'h'), area: [-half(p)[0], -half(p)[1], half(p)[0], half(p)[1]] } }),
  bays: (p) => {
    const [w, d] = half(p);
    const i = 0.02 + num(p, 'leg');
    return { under: [-w + i, 0, -d + i, w - i, num(p, 'h') - num(p, 'top'), d - i] };
  },
  build(k, p) {
    const [w, d] = half(p);
    const [h, t] = [num(p, 'h'), num(p, 'top')];
    k.object('body', () => {
      k.box(-w, h - t, -d, w, h, d);
      legs(k, -w + 0.02, -d + 0.02, w - 0.02, d - 0.02, h - t, num(p, 'leg'));
    });
  },
});

export const workbench = definePart({
  id: 'workbench',
  name: 'Test bench',
  depicts: 'A 2 m bench 90 cm high with a low shelf and a back board; instruments stand on it',
  labels: ['bench', 'test bench', 'lab bench', 'workbench', 'testing', 'experiment', 'evaluation', 'harness'],
  category: 'furniture',
  stands: 'floor',
  front: 'x',
  from: 'measurement',
  box: () => [-1.02, 0, -0.37, 1.02, 1.12, 0.37],
  foot: () => [-1.02, -0.37, 1.02, 0.37],
  tops: () => ({ top: { y: 0.9, area: [-1.02, -0.34, 1.02, 0.37] } }),
  build(k) {
    k.object('body', () => {
      k.box(-1.02, 0.86, -0.37, 1.02, 0.9, 0.37);
      legs(k, -1.0, -0.35, 1.0, 0.35, 0.86, 0.05);
      k.box(-0.95, 0.16, -0.3, 0.95, 0.19, 0.3, { tier: 'soft' });
      k.box(-1.02, 0.9, -0.37, 1.02, 1.12, -0.34);
    });
  },
});

export const trolley = definePart({
  id: 'trolley',
  name: 'Trolley',
  depicts: 'A two-shelf trolley on four castors, its top at 69 cm',
  labels: ['trolley', 'cart', 'mobile', 'portable', 'carrier', 'transport', 'side table'],
  category: 'furniture',
  stands: 'floor',
  front: 'any',
  from: 'visibility',
  box: () => [-0.545, 0, -0.505, 0.545, 0.69, 0.505],
  foot: () => [-0.545, -0.505, 0.545, 0.505],
  tops: () => ({ top: { y: 0.69, area: [-0.54, -0.5, 0.54, 0.5] } }),
  build(k) {
    k.object('body', () => {
      for (const y of [0.22, 0.66]) k.box(-0.54, y, -0.5, 0.54, y + 0.03, 0.5);
      for (const x of [-0.53, 0.5])
        for (const z of [-0.49, 0.46]) {
          k.box(x, 0.06, z, x + 0.03, 0.69, z + 0.03);
          k.ball(x + 0.015, 0.03, z + 0.015, 0.03);
        }
    });
  },
});

export const officeChair = definePart({
  id: 'office-chair',
  name: 'Office chair',
  depicts: 'A swivel chair: seat, back toward +x, gas column and a five-spoke base on castors',
  labels: ['chair', 'seat', 'person', 'user', 'engineer', 'operator', 'human', 'worker'],
  category: 'furniture',
  stands: 'floor',
  front: 'any',
  from: 'adoption',
  box: () => [-0.255, 0, -0.245, 0.255, 0.98, 0.245],
  foot: () => [-0.255, -0.245, 0.255, 0.245],
  build(k) {
    // Shifted 2 cm toward +z, so the foot's centre is the part's origin (a scene places it by that).
    k.object('body', () => k.at([0, 0, 0.02], 0, () => chair(k)));
  },
});

/** The office chair about its column: the five-spoke base reaches 2 cm further toward -z than +z. */
function chair(k: Pen): void {
  k.box(-0.21, 0.44, -0.22, 0.2, 0.5, 0.22);
  k.box(0.17, 0.56, -0.2, 0.23, 0.98, 0.2);
  k.box(0.18, 0.5, -0.03, 0.21, 0.56, 0.03);
  k.cyl(0, 0.12, 0, 0.025, 0.32);
  k.cyl(0, 0.06, 0, 0.05, 0.06);
  for (let a = 0; a < 5; a++) {
    const t = (a * Math.PI * 2) / 5 + 0.3;
    k.at([0, 0.06, 0], t, () => k.box(0.05, 0, -0.018, 0.25, 0.035, 0.018));
    k.ball(Math.cos(t) * 0.24, 0.026, -Math.sin(t) * 0.24, 0.025);
  }
}
