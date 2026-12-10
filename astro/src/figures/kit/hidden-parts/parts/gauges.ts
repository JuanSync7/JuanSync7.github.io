// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Instruments that read a value out: a dial, and a chart recorder that plots one over time. */

/** The meter's dial: its centre on the face, its radius, and its angle for a reading v (0..1): 150° at zero,
 *  30° at full scale. */
const DIAL: V3 = [0, 0.26, 0.26];
const R = 0.36;
const angle = (v: number): number => ((150 - 120 * v) * Math.PI) / 180;

export const analogueMeter = definePart({
  id: 'analogue-meter',
  name: 'Analogue meter',
  depicts:
    'A bench meter: a dial with its scale and an old mark, a needle, two terminals, a range knob and a carry handle',
  labels: ['meter', 'measurement', 'gauge', 'benchmark', 'metric', 'reading', 'score', 'evaluation', 'test result', 'cost'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'z',
  from: 'measurement',
  params: { mark: { default: 0.82, min: 0, max: 1, means: 'the old reading marked on the scale, 0..1' } },
  box: () => [-0.48, 0, -0.26, 0.482, 0.81, 0.305],
  foot: () => [-0.48, -0.26, 0.48, 0.26],
  anchors: () => ({
    'term-a': { at: [-0.24, 0.08, 0.305], kind: 'port', means: 'the right terminal on its face' },
    'term-b': { at: [-0.34, 0.08, 0.305], kind: 'port', means: 'the left terminal on its face' },
  }),
  movers: () => [
    { name: 'needle', pivot: DIAL, motions: ['turnZ'], means: 'turnZ 0 is mid-scale; a reading v is (60 − 120 v)° in radians' }, // prettier-ignore
  ],
  hot: ['needle'],
  build(k, p, o) {
    const at = (r: number, v: number, z = 0.261): V3 => [DIAL[0] + r * Math.cos(angle(v)), DIAL[1] + r * Math.sin(angle(v)), z]; // prettier-ignore
    const mark = num(p, 'mark');
    k.object('body', () => {
      k.box(-0.48, 0, -0.26, 0.48, 0.72, 0.26);
      k.rect('z', 0.261, -0.42, 0.16, 0.42, 0.66, 'soft');
      k.line(
        Array.from({ length: 41 }, (_, i) => at(R, i / 40)),
        'edge',
      );
      for (let i = 0; i <= 20; i++) k.line([at(R, i / 20), at(i % 5 ? R - 0.03 : R - 0.06, i / 20)], 'faint');
      // The old reading, marked longer and past the scale.
      k.line([at(R + 0.035, mark), at(R - 0.08, mark)], 'soft');
      // The terminals, a range knob, the carry handle and the side's vents.
      for (const x of [-0.34, -0.24]) k.at([x, 0.08, 0.26], 0, () => k.cyl(0, 0, 0, 0.022, 0.045), Math.PI / 2);
      k.at([0.32, 0.08, 0.26], 0, () => k.cyl(0, 0, 0, 0.035, 0.03), Math.PI / 2);
      k.box(-0.3, 0.72, -0.03, -0.26, 0.78, 0.02);
      k.box(0.26, 0.72, -0.03, 0.3, 0.78, 0.02);
      k.box(-0.3, 0.78, -0.03, 0.3, 0.81, 0.02);
      for (let i = 0; i < 8; i++) k.line([[0.481, 0.6 - i * 0.05, -0.14], [0.481, 0.6 - i * 0.05, 0.14]], 'faint'); // prettier-ignore
    });
    const hot = o.hot === 'needle';
    k.moving('needle', DIAL, () => {
      k.box(-0.006, -0.03, 0.004, 0.006, R - 0.02, 0.012, hot ? { fill: 'signal', tier: 'hot' } : {});
      k.at([0, 0, 0], 0, () => k.cyl(0, 0, 0, 0.025, 0.02, { tier: toneOf(o, 'needle') }), Math.PI / 2);
    });
  },
});

/** The recorder's deck (its top), its chart's corners, the plot's point at time x (0..1) and use v (0..1),
 *  the use recorded, and the share of the chart recorded before the dashed forecast. */
const DECK = 0.17;
const [PX0, PX1, PZ0, PZ1] = [-0.37, 0.39, -0.36, 0.36];
const plot = (x: number, v: number): V3 => [PX0 + 0.06 + x * (PX1 - PX0 - 0.1), DECK + 0.002, PZ1 - 0.05 - v * 0.6];
const USE = [0.18, 0.3, 0.26, 0.42, 0.38, 0.5, 0.47, 0.56, 0.53, 0.62];
const SPLIT = 0.6;

export const chartRecorder = definePart({
  id: 'chart-recorder',
  name: 'Chart recorder',
  depicts:
    'A desk recorder: a pen on a gantry plots use across a gridded chart under a dashed cap, a paper roll behind',
  labels: ['chart', 'plot', 'time series', 'forecast', 'analytics', 'monitoring', 'usage', 'telemetry', 'trend', 'dashboard'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'x',
  from: 'visibility',
  params: { cap: { default: 0.82, min: 0.3, max: 0.95, means: 'the dashed cap across the chart, 0..1 of its height' } },
  box: () => [-0.47, 0, -0.44, 0.472, 0.26, 0.44],
  foot: () => [-0.47, -0.44, 0.47, 0.44],
  movers: () => [
    { name: 'trace', pivot: [0, 0, 0], motions: ['reveal'], means: 'the plotted line, revealed as the pen goes' },
    { name: 'gantry', pivot: [-0.31, 0.2, 0], motions: ['moveX'], means: 'the bar across the chart: moveX 0..0.66' },
    { name: 'pen', pivot: [-0.31, 0.174, 0.36], motions: ['moveX', 'moveZ'], means: 'the pen: moveX 0..0.66 along time, moveZ −0.6..0 up the use' }, // prettier-ignore
  ],
  hot: ['pen'],
  build(k, p, o) {
    const cap = num(p, 'cap');
    k.object('body', () => {
      k.box(-0.47, 0, -0.44, 0.47, DECK, 0.44);
      k.rect('y', DECK + 0.001, PX0, PZ0, PX1, PZ1, 'soft');
      // The chart's grid: a time rule every few centimetres, use rules across.
      for (let i = 1; i < 14; i++) k.line([[PX0 + i * 0.054, DECK + 0.001, PZ0], [PX0 + i * 0.05, DECK + 0.001, PZ1]], 'faint'); // prettier-ignore
      for (let i = 1; i < 6; i++) k.line([[PX0, DECK + 0.001, PZ0 + i * 0.12], [PX1, DECK + 0.001, PZ0 + i * 0.12]], 'faint'); // prettier-ignore
      // The cap, dashed in the detail tone.
      for (let x = 0; x < 1; x += 0.08) k.line([plot(x, cap), plot(Math.min(1, x + 0.045), cap)], 'soft');
      // The paper roll at the back, the front panel's dial and switches.
      k.at([-0.425, DECK + 0.045, 0], 0, () => k.cyl(0, -0.38, 0, 0.045, 0.76), Math.PI / 2);
      k.rect('x', 0.471, DECK - 0.14, -0.36, DECK - 0.03, 0.36, 'soft');
      for (const z of [-0.28, -0.2]) k.circle([0.472, DECK - 0.085, z], 0.022, 'x', 'soft', 12);
    });
    const tier = o.hot === 'pen' ? 'hot' : 'soft';
    // The pen's trace, solid while it records and dashed once it forecasts.
    k.moving('trace', [0, 0, 0], () => {
      const n = USE.length - 1;
      k.line(
        USE.map((v, i) => plot((i / n) * SPLIT, v)),
        tier,
      );
      const last = USE[n] ?? 0;
      const fore = (x: number): number => last + (cap - 0.06 - last) * (1 - Math.exp(-3 * ((x - SPLIT) / (1 - SPLIT))));
      for (let i = 0; i < 6; i++) {
        const a = SPLIT + (i / 6) * (1 - SPLIT);
        const b = a + (0.55 / 6) * (1 - SPLIT);
        k.line([plot(a, fore(a)), plot(b, fore(b))], tier);
      }
    });
    k.moving('gantry', [-0.31, 0.2, 0], () => k.box(-0.02, 0, -0.38, 0.02, 0.03, 0.38));
    k.moving('pen', [-0.31, 0.174, 0.36], () =>
      k.box(-0.035, 0, -0.03, 0.035, 0.026, 0.03, { tier: toneOf(o, 'pen') }),
    );
  },
});
