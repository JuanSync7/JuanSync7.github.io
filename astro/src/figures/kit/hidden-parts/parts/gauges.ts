// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Instruments that read a value out: a dial, and a chart recorder that plots one over time. */

/** The meter drawn at a real bench meter's size: every length is this share of the figures below, which were
 *  first drawn at three times it (the meter stood 96 cm wide beside 43 cm instruments until 10 December 2026). */
const SC = 1 / 3;
const m = (v: number): number => v * SC;
/** The meter's dial: its centre on the face, its radius, and its angle for a reading v (0..1): 150° at zero,
 *  30° at full scale. */
const DIAL: V3 = [0, m(0.26), m(0.26)];
const R = m(0.36);
const angle = (v: number): number => ((150 - 120 * v) * Math.PI) / 180;

export const analogueMeter = definePart({
  id: 'analogue-meter',
  name: 'Analogue meter',
  depicts:
    'A bench meter, 32 by 17 by 27 cm: a dial with its scale and an old mark, a needle, two terminals low on its face, a range knob and a carry handle',
  labels: ['meter', 'measurement', 'gauge', 'benchmark', 'metric', 'reading', 'score', 'evaluation', 'test result', 'cost'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'z',
  from: 'measurement',
  params: { mark: { default: 0.82, min: 0, max: 1, means: 'the old reading marked on the scale, 0..1' } },
  box: () => [m(-0.48), 0, m(-0.26), m(0.482), m(0.81), m(0.305)],
  foot: () => [m(-0.48), m(-0.26), m(0.48), m(0.26)],
  anchors: () => ({
    'term-a': { at: [m(-0.24), m(0.08), m(0.305)], kind: 'port', means: 'the right terminal on its face' },
    'term-b': { at: [m(-0.34), m(0.08), m(0.305)], kind: 'port', means: 'the left terminal on its face' },
  }),
  movers: () => [
    { name: 'needle', pivot: DIAL, motions: ['turnZ'], means: 'turnZ 0 is mid-scale; a reading v is (60 − 120 v)° in radians' }, // prettier-ignore
  ],
  hot: ['needle'],
  build(k, p, o) {
    const at = (r: number, v: number, z = m(0.26) + 0.001): V3 => [DIAL[0] + r * Math.cos(angle(v)), DIAL[1] + r * Math.sin(angle(v)), z]; // prettier-ignore
    const mark = num(p, 'mark');
    k.object('body', () => {
      k.box(m(-0.48), 0, m(-0.26), m(0.48), m(0.72), m(0.26));
      k.rect('z', m(0.26) + 0.001, m(-0.42), m(0.16), m(0.42), m(0.66), 'soft');
      k.line(
        Array.from({ length: 41 }, (_, i) => at(R, i / 40)),
        'edge',
      );
      for (let i = 0; i <= 20; i++) k.line([at(R, i / 20), at(i % 5 ? R - m(0.03) : R - m(0.06), i / 20)], 'faint');
      // The old reading, marked longer and past the scale.
      k.line([at(R + m(0.035), mark), at(R - m(0.08), mark)], 'soft');
      // The terminals, a range knob, the carry handle and the side's vents.
      for (const x of [-0.34, -0.24]) k.at([m(x), m(0.08), m(0.26)], 0, () => k.cyl(0, 0, 0, m(0.022), m(0.045)), Math.PI / 2); // prettier-ignore
      k.at([m(0.32), m(0.08), m(0.26)], 0, () => k.cyl(0, 0, 0, m(0.035), m(0.03)), Math.PI / 2);
      k.box(m(-0.3), m(0.72), m(-0.03), m(-0.26), m(0.78), m(0.02));
      k.box(m(0.26), m(0.72), m(-0.03), m(0.3), m(0.78), m(0.02));
      k.box(m(-0.3), m(0.78), m(-0.03), m(0.3), m(0.81), m(0.02));
      for (let i = 0; i < 8; i++) k.line([[m(0.48) + 0.001, m(0.6 - i * 0.05), m(-0.14)], [m(0.48) + 0.001, m(0.6 - i * 0.05), m(0.14)]], 'faint'); // prettier-ignore
    });
    const hot = o.hot === 'needle';
    // The needle keeps a width that still reads on a card: 6 mm, wider than a real one.
    k.moving('needle', DIAL, () => {
      k.box(-0.003, m(-0.03), 0.0015, 0.003, R - m(0.02), 0.004, hot ? { fill: 'signal', tier: 'hot' } : {});
      k.at([0, 0, 0], 0, () => k.cyl(0, 0, 0, m(0.025), m(0.02), { tier: toneOf(o, 'needle') }), Math.PI / 2);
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

/** The calibrator's case (x, z half-sides and height) and where its readout and output posts sit on the face. */
const [CW, CD, CH] = [0.215, 0.235, 0.18];
const FACE = CD + 0.001;
const POST = 0.04;

export const referenceStandard = definePart({
  id: 'reference-standard',
  name: 'Reference calibrator',
  depicts:
    'A bench calibrator, 43 by 47 by 18 cm: a readout window, a keypad, an output knob and two binding posts on its face (+z), vents on its side',
  labels: ['reference', 'golden model', 'simulator', 'oracle', 'ground truth', 'calibration', 'standard', 'judge', 'bit-exact'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'z',
  from: 'library',
  box: () => [-CW, 0, -CD, CW, CH, CD + POST],
  foot: () => [-CW, -CD, CW, CD],
  anchors: () => ({
    hi: { at: [0.18, 0.04, CD + POST], kind: 'port', means: 'the output’s high binding post on its face' },
    lo: { at: [0.12, 0.04, CD + POST], kind: 'port', means: 'the output’s low binding post on its face' },
  }),
  movers: () => [
    { name: 'readout', pivot: [0, 0, 0], motions: ['reveal'], means: 'the reference value, its digits lit in order' },
  ],
  hot: ['readout'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const x of [-CW + 0.01, CW - 0.04]) for (const z of [-CD + 0.01, CD - 0.04]) k.box(x, 0, z, x + 0.03, 0.015, z + 0.03); // prettier-ignore
      k.box(-CW, 0.015, -CD, CW, CH, CD);
      k.rect('z', FACE, -CW + 0.02, 0.03, CW - 0.02, CH - 0.015, 'soft');
      // The readout's window, the keypad beside it, the output knob over the binding posts.
      k.rect('z', FACE, -0.18, 0.1, -0.02, 0.155, 'soft');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) k.rect('z', FACE, 0.005 + c * 0.026, 0.045 + r * 0.028, 0.023 + c * 0.026, 0.06 + r * 0.028, 'faint'); // prettier-ignore
      k.at([0.15, 0.13, CD], 0, () => k.cyl(0, 0, 0, 0.018, 0.02), Math.PI / 2);
      for (const x of [0.12, 0.18]) k.at([x, 0.04, CD], 0, () => k.cyl(0, 0, 0, 0.012, POST), Math.PI / 2);
      // The soft keys under the window, and the side's vents.
      for (let i = 0; i < 4; i++) k.rect('z', FACE, -0.18 + i * 0.042, 0.06, -0.15 + i * 0.042, 0.075, 'faint');
      for (let i = 0; i < 6; i++) k.line([[CW + 0.001, 0.05 + i * 0.02, -0.17], [CW + 0.001, 0.05 + i * 0.02, 0.17]], 'faint'); // prettier-ignore
    });
    // Seven digits in the window, each a stroke of a figure eight, lit one after another.
    k.moving('readout', [0, 0, 0], () => {
      const tier = o.hot === 'readout' ? 'hot' : 'soft';
      for (let i = 0; i < 7; i++) {
        const x = -0.17 + i * 0.021;
        k.line([[x + 0.012, 0.145, FACE + 0.001], [x, 0.145, FACE + 0.001], [x, 0.11, FACE + 0.001], [x + 0.012, 0.11, FACE + 0.001], [x + 0.012, 0.145, FACE + 0.001]], tier); // prettier-ignore
      }
    });
  },
});

/** The jig's base (x from GXA to GXB, half-width in z), its wall (x from GWA to GWB, slot half-width and height),
 *  and the card (half-width, height, thickness) that rests in front of the wall and is pushed into the slot. */
const [GXA, GXB, GJZ, GJH] = [-0.335, 0.335, 0.27, 0.45];
const [GWA, GWB, GSZ, GSY0, GSY1] = [-0.295, -0.205, 0.158, 0.045, 0.42];
const [GCZ, GCH, GCT, GCX] = [0.15, 0.36, 0.018, 0.185];

export const skillGauge = definePart({
  id: 'skill-gauge',
  name: 'Skill go/no-go gauge',
  depicts:
    'A bench go/no-go gauge for a skill’s card, 67 by 54 by 45 cm: a base, a wall with a slot cut to the limit, and a 30 by 36 cm card that rests in front of it and is pushed into the slot, or jams',
  labels: ['skill', 'skill check', 'harness check', 'description limit', 'loads', 'go/no-go', 'limit gauge', 'static check', 'well formed', 'agent harness'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-11-23-skillevaluator',
  box: () => [GXA, 0, -GJZ, GXB, GJH, GJZ],
  foot: () => [GXA, -GJZ, GXB, GJZ],
  anchors: () => ({
    lead: { at: [GXB, 0.02, 0.15], kind: 'port', means: 'a lead into the base’s +x end' },
  }),
  movers: () => [
    {
      name: 'card',
      pivot: [GCX, GSY0, 0],
      motions: ['moveX'],
      reach: [GWA, GSY0, -GCZ, GCX + GCT, GSY0 + GCH, GCZ],
      means: 'the skill’s card: moveX 0 rests in front of the wall, −0.435 is through the slot',
    },
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(GXA, 0, -GJZ, GXB, 0.03, GJZ);
      k.box(GWA, 0.03, -GJZ, GWB, GJH, -GSZ);
      k.box(GWA, 0.03, GSZ, GWB, GJH, GJZ);
      k.box(GWA, GSY1, -GSZ, GWB, GJH, GSZ);
      k.box(GWA, 0.03, -GSZ, GWB, GSY0, GSZ);
      k.rect('x', GWB + 0.001, GSY0 + 0.01, -GSZ + 0.01, GSY1 - 0.01, GSZ - 0.01, 'soft');
    });
    const tier = toneOf(o, 'card');
    k.moving('card', [GCX, GSY0, 0], () => {
      k.box(0, 0, -GCZ, GCT, GCH, GCZ, tier === 'hot' ? { fill: 'signal', tier } : { tier });
    });
  },
});
