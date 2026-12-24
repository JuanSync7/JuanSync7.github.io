// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** A bedside heart monitor on its rolling stand, with a lead that has come loose. */

/** The base's arm length, the pole's top; the monitor's back and front (x), half-width (z), bottom and top. */
const [ARM, POLE] = [0.28, 1.05];
const [MX0, MX1, MZ, MY0, MY1] = [-0.07, 0.07, 0.2, 1.05, 1.35];
/** The lead's port on the monitor's side, and how far the loose lead hangs. */
const PORT: V3 = [0.02, 1.09, MZ];
const DROP = 0.42;

/** The ECG trace across the screen: flat, a beat, flat, a beat (z, y on the screen's face). */
const BEAT: [number, number][] = [[-0.15, 0], [-0.08, 0], [-0.065, 0.02], [-0.05, -0.015], [-0.035, 0.07], [-0.02, -0.03], [-0.005, 0], [0.06, 0], [0.075, 0.02], [0.09, -0.015], [0.105, 0.07], [0.12, -0.03], [0.135, 0], [0.15, 0]]; // prettier-ignore

export const patientMonitor = definePart({
  id: 'patient-monitor',
  name: 'Heart monitor on a rolling stand',
  depicts:
    'A bedside heart monitor, 40 by 30 cm, on a 1.05 m pole with a five-arm rolling base: its screen draws the ECG trace, an alarm lamp sits on top, and an electrode lead hangs from its side port. When the lead comes off the patient the monitor sounds “lead off” rather than drawing a flat line, because no signal is not the same as no heartbeat',
  labels: ['heart monitor', 'patient monitor', 'ECG', 'lead off', 'alarm', 'flat line', 'no signal', 'unknown', 'missing data', 'vital signs', 'sensor', 'loose wire'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-unknown-is-not-zero',
  box: () => [-ARM - 0.015, 0, -0.26, ARM + 0.015, MY1 + 0.06, ARM + 0.03],
  foot: () => [-ARM - 0.01, -0.26, ARM + 0.01, 0.26],
  movers: () => [
    { name: 'lead', pivot: PORT, does: [act('swing', 'turnX', [-0.7, 0], 'its plug in the side port')], reach: [-0.03, PORT[1] - DROP - 0.03, MZ, 0.07, PORT[1] + 0.02, MZ + 0.32], means: 'the loose electrode lead: turnX 0 hanging, −0.7 swung out from the stand' }, // prettier-ignore
    { name: 'trace', pivot: [MX1, 1.22, 0], does: [act('trace', 'reveal', [0, 1], 'the monitor’s screen')], means: 'the ECG trace, drawn across the screen' }, // prettier-ignore
  ],
  hot: ['lead'],
  build(k, _p, o) {
    k.object('stand', () => {
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 + 0.3;
        const [x, z] = [Math.cos(a) * ARM, Math.sin(a) * ARM];
        k.tube(
          [
            [0, 0.07, 0],
            [x, 0.05, z],
          ],
          0.012,
          { sharp: true },
        );
        k.ball(x, 0.025, z, 0.025);
      }
      k.cyl(0, 0.05, 0, 0.03, 0.04);
      k.cyl(0, 0.09, 0, 0.015, POLE - 0.09);
    });
    k.object('monitor', () => {
      k.box(MX0, MY0, -MZ, MX1, MY1, MZ);
      k.rect('x', MX1 + 0.001, MY0 + 0.04, -MZ + 0.02, MY1 - 0.03, MZ - 0.07, 'soft');
      for (const y of [1.29, 1.27]) k.line([[MX1 + 0.001, y, MZ - 0.055], [MX1 + 0.001, y, MZ - 0.03]], 'faint'); // prettier-ignore
      k.circle([MX1 + 0.001, MY0 + 0.05, MZ - 0.04], 0.012, 'x', 'soft', 10);
      k.circle([PORT[0], PORT[1], MZ + 0.001], 0.012, 'z', 'soft', 10);
      // The alarm lamp on top.
      k.cyl(0, MY1, -0.12, 0.03, 0.02);
      k.cyl(0, MY1 + 0.02, -0.12, 0.024, 0.035, { r2: 0.018 });
    });
    k.moving('trace', [MX1, 1.22, 0], () => {
      k.line(
        BEAT.map(([z, y]): V3 => [0.002, y, z - 0.025]),
        'soft',
      );
    });
    k.moving('lead', PORT, () => {
      const tier = toneOf(o, 'lead');
      // The plug, the cable hanging from it, and the electrode clip at its end.
      k.cyl(0, -0.015, 0.012, 0.012, 0.03, { tier });
      k.tube(
        [
          [0, -0.015, 0.012],
          [0, -0.06, 0.02],
          [0, -DROP + 0.05, 0.02],
        ],
        0.005,
        { tier },
      );
      k.box(-0.018, -DROP, 0.008, 0.018, -DROP + 0.05, 0.032, { tier });
      k.line(
        [
          [0.019, -DROP + 0.01, 0.014],
          [0.019, -DROP + 0.04, 0.026],
        ],
        tier,
      );
    });
  },
});
