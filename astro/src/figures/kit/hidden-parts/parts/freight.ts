// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { CARRIED } from '../actions.ts';
import { definePart } from '../part.ts';

/** Freight: a pallet and the crate that ships on it. */

export const pallet = definePart({
  id: 'pallet',
  name: 'Pallet',
  depicts: 'A 1 by 0.9 m pallet: three runners under seven deck boards, 13 cm high',
  labels: ['pallet', 'shipping', 'delivery', 'logistics', 'release', 'batch', 'staging'],
  category: 'freight',
  stands: 'floor',
  front: 'any',
  from: 'measurement',
  box: () => [-0.5, 0, -0.45, 0.5, 0.13, 0.45],
  foot: () => [-0.5, -0.45, 0.5, 0.45],
  tops: () => ({ top: { y: 0.13, area: [-0.5, -0.45, 0.5, 0.45] } }),
  build(k) {
    k.object('body', () => {
      for (const z of [-0.45, -0.05, 0.35]) k.box(-0.5, 0, z, 0.5, 0.09, z + 0.1);
      for (let i = 0; i < 7; i++) k.box(-0.5 + i * 0.148, 0.09, -0.45, -0.39 + i * 0.148, 0.13, 0.45);
    });
  },
});

const [x0, x1, z0, z1, y0, y1] = [-0.43, 0.43, -0.38, 0.38, 0, 0.67];

export const crate = definePart({
  id: 'crate',
  name: 'Shipping crate',
  depicts: 'A 86 by 76 by 71 cm crate: planked sides, a lid, corner battens and a label on +z',
  labels: [
    'crate',
    'package',
    'shipment',
    'release',
    'deliverable',
    'product',
    'ship',
    'deploy',
    'artifact',
    'block',
    'code block',
    'unit',
  ],
  category: 'freight',
  stands: 'any',
  front: 'z',
  from: 'measurement',
  box: () => [x0 - 0.02, 0, z0 - 0.02, x1 + 0.03, y1 + 0.04, z1 + 0.06],
  foot: () => [x0, z0, x1, z1],
  carried: CARRIED,
  build(k) {
    k.object('body', () => {
      k.box(x0, y0, z0, x1, y1, z1);
      k.box(x0 - 0.02, y1, z0 - 0.02, x1 + 0.02, y1 + 0.04, z1 + 0.02);
      for (let i = 1; i < 4; i++) {
        const y = y0 + ((y1 - y0) * i) / 4;
        k.line([[x1 + 0.001, y, z0], [x1 + 0.001, y, z1]], 'faint'); // prettier-ignore
        k.line([[x0, y, z1 + 0.001], [x1, y, z1 + 0.001]], 'faint'); // prettier-ignore
      }
      for (const [a, b] of [[x1, z1 - 0.06], [x1 - 0.06, z1], [x1, z0]] as const) k.box(a, y0, b, a + 0.03, y1, b + 0.06); // prettier-ignore
      k.rect('z', z1 + 0.001, x0 + 0.12, y0 + 0.36, x0 + 0.36, y0 + 0.5, 'soft');
    });
  },
});
