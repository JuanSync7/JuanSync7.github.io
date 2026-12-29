// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, num, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';
import { drawerFront, padlock, slatsX } from './pieces.ts';

/** Parts that keep things: a store of drawers, a filing cabinet, a locked cabinet, a policy cabinet. */

export const drawerStore = definePart({
  id: 'drawer-store',
  name: 'Drawer store',
  depicts: 'A low unit of three drawers, 42 by 44 by 40 cm, that fits under a desk',
  labels: ['store', 'database', 'storage', 'persistence', 'records', 'cache', 'disk', 'repository'],
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: '2026-12-09-garmr',
  params: { handles: { default: 0, min: 0, max: 1, means: '1 puts a bar handle on each drawer front' } },
  box: (p) => [-0.21, 0, -0.22, num(p, 'handles') ? 0.236 : 0.211, 0.4, 0.22],
  foot: () => [-0.21, -0.22, 0.21, 0.22],
  anchors: () => ({ port: { at: [-0.21, 0.1, 0], kind: 'port', means: 'a lead into its back' } }),
  build(k, p) {
    k.object('body', () => {
      const handles = num(p, 'handles');
      k.box(-0.21, 0, -0.22, 0.21, 0.4, 0.22);
      for (let i = 0; i < 3; i++) {
        const y = 0.06 + i * 0.1;
        k.rect('x', 0.211, y, -0.16, y + 0.08, 0.16, handles ? 'soft' : 'faint');
        if (handles) k.box(0.212, y + 0.03, -0.06, 0.236, y + 0.05, 0.06);
      }
    });
  },
});

/** The filing cabinet: its shell, its drawers' bands top to bottom, the one that opens, and the sheet's place. */
const [X0, X1, Z0, Z1, H] = [-0.35, 0.35, -0.3, 0.3, 1.46];
const BANDS: [number, number][] = [
  [1.12, 1.43],
  [0.78, 1.1],
  [0.44, 0.76],
  [0.08, 0.42],
];
const OPEN = 2;
const SHEET: V3 = [-0.05, 0.47, 0];

export const filingCabinet = definePart({
  id: 'filing-cabinet',
  name: 'Filing cabinet',
  depicts:
    'A tall four-drawer cabinet; one drawer slides out on its runners and a document lifts from its hanging folders',
  labels: ['archive', 'knowledge base', 'documents', 'files', 'retrieval', 'search', 'corpus', 'records', 'RAG', 'memory', 'citations'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: 'knowledge',
  box: () => [X0, 0, Z0, X1 + 0.025, H + 0.001, Z1],
  foot: () => [X0, Z0, X1, Z1],
  movers: () => [
    {
      name: 'drawer',
      pivot: [0, 0, 0],
      does: [act('slide', 'moveX', [0, 0.55], 'its runners in the cabinet')],
      means: 'the third drawer: moveX 0..0.55 pulls it out',
    },
    { name: 'sheet', pivot: SHEET, does: [rides(act('slide', 'moveX', [0, 0.55], 'the drawer it is filed in'), 'drawer'), act('lift', 'moveY', [0, 0.42], 'the drawer it is filed in')], means: 'the document: moveX with the drawer, moveY 0..0.42 lifts it' }, // prettier-ignore
  ],
  hot: ['sheet'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(X0, 0, Z0, X1, 0.06, Z1);
      k.box(X0, 0.06, Z0, X1 - 0.03, H, Z0 + 0.02);
      k.box(X0, 0.06, Z1 - 0.02, X1 - 0.03, H, Z1);
      k.box(X0, H - 0.03, Z0 + 0.02, X1 - 0.03, H, Z1 - 0.02);
      k.box(X0, 0.06, Z0 + 0.02, X0 + 0.02, H - 0.03, Z1 - 0.02);
      // Every band but the open one is filled; the open one is a cavity the drawer runs in.
      const [oa, ob] = BANDS[OPEN] ?? [0, 0];
      k.box(X0 + 0.02, 0.06, Z0 + 0.02, X1 - 0.03, oa - 0.02, Z1 - 0.02);
      k.box(X0 + 0.02, ob + 0.02, Z0 + 0.02, X1 - 0.03, H - 0.03, Z1 - 0.02);
      BANDS.forEach(([a, b], i) => i !== OPEN && drawerFront(k, X1, a, b, Z0 + 0.02, Z1 - 0.02));
      k.rect('y', H + 0.001, X0 + 0.08, Z0 + 0.08, X1 - 0.1, Z1 - 0.08, 'faint');
    });
    const [a, b] = BANDS[OPEN] ?? [0, 0];
    const [z0, z1] = [Z0 + 0.03, Z1 - 0.03];
    k.moving('drawer', [0, 0, 0], () => {
      drawerFront(k, X1, a - 0.02, b + 0.02, Z0 + 0.02, Z1 - 0.02);
      k.box(X0 + 0.05, a - 0.01, z0, X1 - 0.03, a + 0.01, z1);
      k.box(X0 + 0.05, a + 0.01, z0, X1 - 0.03, b - 0.08, z0 + 0.015);
      k.box(X0 + 0.05, a + 0.01, z1 - 0.015, X1 - 0.03, b - 0.08, z1);
      k.box(X0 + 0.05, a + 0.01, z0 + 0.015, X0 + 0.07, b - 0.08, z1 - 0.015);
      // Hanging folders on their rails, each with a tab, leaving a gap where the document stands.
      for (const z of [z0 + 0.005, z1 - 0.02]) k.box(X0 + 0.07, b - 0.08, z, X1 - 0.03, b - 0.07, z + 0.015);
      [-0.27, -0.21, -0.15, -0.1, 0.02, 0.08, 0.14, 0.2].forEach((x, i) => {
        k.box(x, a + 0.03, z0 + 0.03, x + 0.008, b - 0.09, z1 - 0.03, { tier: 'soft' });
        const tz = z0 + 0.06 + (i % 3) * 0.14;
        k.box(x, b - 0.09, tz, x + 0.008, b - 0.06, tz + 0.1, { tier: 'soft' });
      });
    });
    const hot = o.hot === 'sheet';
    k.moving('sheet', SHEET, () => {
      k.box(-0.004, 0, -0.11, 0.004, 0.24, 0.11, { tier: toneOf(o, 'sheet') });
      for (let r = 0; r < 6; r++) {
        const y = 0.2 - r * 0.028;
        k.line([[0.005, y, -0.085], [0.005, y, -0.085 + (r % 3 === 2 ? 0.09 : 0.17)]], hot ? 'hot' : 'soft'); // prettier-ignore
      }
    });
  },
});

export const lockedCabinet = definePart({
  id: 'locked-cabinet',
  name: 'Locked cabinet',
  depicts: 'A two-drawer cabinet shut by a locking bar down its fronts and a padlock',
  labels: ['private', 'locked', 'secure', 'confidential', 'customer data', 'isolation', 'tenant', 'permissions', 'secret'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: 'knowledge',
  box: () => [-0.26, 0, -0.25, 0.34, 0.76, 0.25],
  foot: () => [-0.26, -0.25, 0.26, 0.25],
  hot: ['lock'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.26, 0, -0.25, 0.23, 0.74, 0.25);
      k.box(-0.26, 0, -0.25, 0.26, 0.05, 0.25);
      drawerFront(k, 0.26, 0.07, 0.4, -0.23, 0.23);
      drawerFront(k, 0.26, 0.41, 0.73, -0.23, 0.23);
      k.box(0.285, 0.04, -0.21, 0.305, 0.76, -0.17);
      k.box(0.26, 0.69, -0.22, 0.305, 0.73, -0.16);
      k.rect('y', 0.741, -0.2, -0.15, 0.16, 0.15, 'faint');
    });
    k.object('lock', () => padlock(k, [0.305, 0.68, -0.19], 0, 0.9, o.hot === 'lock' ? 'hot' : 'edge'));
  },
});

export const policyCabinet = definePart({
  id: 'policy-cabinet',
  name: 'Policy cabinet',
  depicts:
    'A tall IT cabinet with a vented door on +x, its handle padlocked, a vent panel on its side and a gland on top',
  labels: ['policy', 'managed settings', 'admin', 'governance', 'config', 'compliance', 'IT', 'control', 'rules'],
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: 'adoption',
  box: () => [-0.35, 0, -0.34, 0.41, 1.842, 0.34],
  foot: () => [-0.35, -0.34, 0.35, 0.34],
  hot: ['lock'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.35, 0, -0.34, 0.35, 0.07, 0.34);
      k.box(-0.33, 0.07, -0.32, 0.33, 1.84, 0.32);
      // The door, its vents, the hinge side and the handle with its lock.
      k.rect('x', 0.331, 0.12, -0.28, 1.78, 0.28);
      slatsX(k, 0.332, 1.66, 0.045, 9, -0.2, 0.1, 'faint');
      slatsX(k, 0.332, 0.62, 0.07, 5, -0.2, 0.1, 'faint');
      for (const y of [0.3, 1.6]) k.box(0.33, y, -0.27, 0.345, y + 0.1, -0.24);
      k.box(0.33, 1.46, 0.18, 0.36, 1.7, 0.22);
      // The side's vent panel and the cable gland on top.
      k.rect('z', 0.321, -0.23, 0.3, 0.25, 1.7, 'faint');
      k.rect('y', 1.841, -0.17, -0.12, 0.17, 0.08, 'soft');
    });
    k.object('lock', () => padlock(k, [0.36, 1.46, 0.2], 0, 1.35, o.hot === 'lock' ? 'hot' : 'edge'));
  },
});
