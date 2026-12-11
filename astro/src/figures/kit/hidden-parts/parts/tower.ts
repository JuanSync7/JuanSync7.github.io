// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart } from '../part.ts';
import type { Pen } from '../pen.ts';

/** A workstation tower built as a case is, so it reads as a computer and not a box with circles on it: a
 *  frame of panels on feet, a glass side (+z) with the inside seen through it (two GPU cards, the CPU's tower
 *  cooler, four memory sticks, the rear exhaust fan, the PSU shroud), a mesh front (+x) with the power button
 *  and ports, and the top's exhaust grille. */

const [x0, x1, z0, z1, h] = [-0.23, 0.23, -0.11, 0.11, 0.52];
const [zi0, zi1] = [z0 + 0.012, z1 - 0.012];

/** What the glass shows. */
function inside(k: Pen): void {
  k.box(x0 + 0.05, 0.14, zi0, x1 - 0.1, h - 0.05, zi0 + 0.006, { tier: 'faint' });
  k.box(x0 + 0.015, 0.035, zi0, x1 - 0.02, 0.12, zi1 - 0.03);
  // Two GPU cards in the lower slots, each with its shroud's outline on the edge it shows.
  for (const y of [0.15, 0.225]) {
    k.box(x0 + 0.05, y, zi0 + 0.006, x1 - 0.08, y + 0.055, zi0 + 0.13);
    k.rect('z', zi0 + 0.131, x0 + 0.07, y + 0.012, x1 - 0.1, y + 0.043, 'soft');
  }
  // The CPU's tower cooler and its fins, the memory beside it.
  k.box(-0.03, 0.33, zi0 + 0.006, 0.05, 0.44, zi0 + 0.12);
  for (let i = 1; i < 9; i++) k.line([[-0.03, 0.33 + i * 0.0122, zi0 + 0.121], [0.05, 0.33 + i * 0.0122, zi0 + 0.121]], 'faint'); // prettier-ignore
  for (let i = 0; i < 4; i++) k.box(0.08 + i * 0.014, 0.33, zi0 + 0.006, 0.088 + i * 0.014, 0.44, zi0 + 0.035);
  // The rear exhaust fan: frame, rotor and blades.
  const [fx, fy, fz] = [x0 + 0.015, 0.39, (zi0 + zi1) / 2 - 0.01];
  k.box(fx, fy - 0.06, fz - 0.06, fx + 0.025, fy + 0.06, fz + 0.06);
  k.circle([fx + 0.026, fy, fz], 0.052, 'x', 'soft', 24);
  k.circle([fx + 0.026, fy, fz], 0.016, 'x', 'soft', 12);
  for (let a = 0; a < 5; a++) {
    const t = (a * 2 * Math.PI) / 5;
    k.line([[fx + 0.026, fy + 0.016 * Math.sin(t), fz + 0.016 * Math.cos(t)], [fx + 0.026, fy + 0.048 * Math.sin(t + 0.6), fz + 0.048 * Math.cos(t + 0.6)]], 'faint'); // prettier-ignore
  }
}

export const workstationTower = definePart({
  id: 'workstation-tower',
  name: 'Workstation tower',
  depicts: 'A 52 cm PC tower: glass side on +z showing two GPUs, a cooler, memory and a fan; mesh front on +x',
  labels: ['self-hosted', 'workstation', 'local model', 'GPU', 'on-prem', 'private compute', 'desktop', 'PC', 'CPU'],
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: 'platform',
  box: () => [x0, 0, z0, x1 + 0.001, h + 0.001, z1],
  foot: () => [x0, z0, x1, z1],
  anchors: () => ({ port: { at: [x1, 0.05, 0], kind: 'port', means: 'the front I/O, low on the mesh' } }),
  build(k) {
    k.object('body', () => {
      for (const x of [x0 + 0.02, x1 - 0.06]) for (const z of [z0 + 0.01, z1 - 0.04]) k.box(x, 0, z, x + 0.04, 0.02, z + 0.03); // prettier-ignore
      k.box(x0, 0.02, z0, x1, 0.035, z1);
      k.box(x0, h - 0.015, z0, x1, h, z1);
      k.box(x0, 0.035, z0, x0 + 0.015, h - 0.015, z1);
      k.box(x0 + 0.015, 0.035, z0, x1 - 0.02, h - 0.015, zi0);
      k.box(x1 - 0.02, 0.035, z0, x1, h - 0.015, z1);
      // The glass side: a frame round an opening, the pane drawn by its outline only.
      k.box(x0 + 0.015, h - 0.06, zi1, x1 - 0.02, h - 0.015, z1);
      k.box(x0 + 0.015, 0.035, zi1, x1 - 0.02, 0.12, z1);
      k.box(x0 + 0.015, 0.12, zi1, x0 + 0.05, h - 0.06, z1);
      k.box(x1 - 0.06, 0.12, zi1, x1 - 0.02, h - 0.06, z1);
      k.rect('z', z1 - 0.004, x0 + 0.05, 0.12, x1 - 0.06, h - 0.06, 'faint');
      inside(k);
      // The mesh front, its power button and two ports; the top's grille.
      for (let i = 0; i < 9; i++) k.line([[x1 + 0.001, 0.07, z0 + 0.03 + i * 0.02], [x1 + 0.001, h - 0.11, z0 + 0.03 + i * 0.02]], 'faint'); // prettier-ignore
      k.circle([x1 + 0.001, h - 0.05, z1 - 0.05], 0.013, 'x', 'soft', 14);
      for (const z of [z0 + 0.04, z0 + 0.07]) k.rect('x', x1 + 0.001, h - 0.06, z, h - 0.045, z + 0.02, 'soft');
      k.rect('y', h + 0.001, x0 + 0.06, z0 + 0.03, x1 - 0.12, z1 - 0.03, 'soft');
      for (let i = 1; i < 7; i++) k.line([[x0 + 0.06 + i * 0.04, h + 0.001, z0 + 0.03], [x0 + 0.06 + i * 0.04, h + 0.001, z1 - 0.03]], 'faint'); // prettier-ignore
    });
  },
});
