// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Security equipment at its real size: a baggage X-ray scanner whose tray rides the belt into the tunnel. */

/** The belt's height, the hood's top, the tray's half-sides and where it waits on the infeed table. */
const [BY, HY] = [0.5, 0.92];
const [TX, TZ, TH] = [0.2, 0.2, 0.07];
const WAIT = 0.5;

export const xrayScanner = definePart({
  id: 'xray-scanner',
  name: 'Baggage X-ray scanner',
  depicts:
    'A checkpoint baggage scanner, 140 by 60 by 98 cm: a cabinet with a belt, a roller table at each end, a lead-curtained tunnel hood open at both ends with a beacon on top, and a 40 cm tray with a bag in it that rides the belt into the tunnel',
  labels: ['scanner', 'scan', 'security scan', 'x-ray', 'checkpoint', 'baggage', 'inspect', 'static analysis', 'security check', 'vulnerability scan'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-11-30-safe-anything',
  box: () => [-0.7, 0, -0.3, 0.7, HY + 0.09, 0.3],
  foot: () => [-0.7, -0.3, 0.7, 0.3],
  movers: () => [
    { name: 'tray', pivot: [WAIT, BY, 0], does: [act('slide', 'moveX', [-1.0, 0], 'the scanner’s roller bed')], means: 'the tray: moveX 0 waits on the infeed table, −0.5 in the tunnel, −1.0 out at the far end' }, // prettier-ignore
    { name: 'bag', pivot: [WAIT, BY, 0], does: [rides(act('slide', 'moveX', [-1.0, 0], 'the tray it lies in'), 'tray')], means: 'the bag in the tray, what is scanned: moves with it (the same moveX)' }, // prettier-ignore
  ],
  hot: ['bag'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.35, 0, -0.3, 0.35, BY - 0.04, 0.3);
      k.rect('z', 0.301, 0.08, 0.05, 0.3, BY - 0.1, 'soft');
      k.box(-0.35, BY - 0.04, -0.25, 0.35, BY, 0.25);
      for (const s of [-1, 1]) {
        k.box(s * 0.35 - (s < 0 ? 0.35 : 0), BY - 0.04, -0.25, s * 0.35 + (s > 0 ? 0.35 : 0), BY, 0.25);
        for (let i = 1; i < 5; i++) k.line([[s * (0.35 + i * 0.07), BY + 0.001, -0.25], [s * (0.35 + i * 0.07), BY + 0.001, 0.25]], 'faint'); // prettier-ignore
        for (const z of [-0.24, 0.24]) k.box(s * 0.6 - 0.02, 0, z - 0.02, s * 0.6 + 0.02, BY - 0.04, z + 0.02);
      }
      k.box(-0.24, BY, -0.3, 0.24, HY - 0.1, -0.27);
      k.box(-0.24, BY, 0.27, 0.24, HY - 0.1, 0.3);
      k.box(-0.24, HY - 0.1, -0.3, 0.24, HY, 0.3);
      k.rect('x', 0.241, HY - 0.08, -0.26, HY - 0.02, 0.26, 'soft');
      k.cyl(0, HY, 0, 0.04, 0.09);
    });
    k.moving('tray', [WAIT, BY, 0], () => k.box(-TX, 0, -TZ, TX, TH, TZ));
    // The bag in the tray, what the scan looks into: its zip and its handle.
    k.moving('bag', [WAIT, BY, 0], () => {
      k.box(-0.1, TH, -0.07, 0.1, TH + 0.09, 0.07, { tier: toneOf(o, 'bag') });
      k.line([[-0.09, TH + 0.091, 0], [0.09, TH + 0.091, 0]], toneOf(o, 'bag', 'soft')); // prettier-ignore
      k.rect('z', 0.071, -0.04, TH + 0.06, 0.04, TH + 0.075, toneOf(o, 'bag', 'soft'));
    });
  },
});
