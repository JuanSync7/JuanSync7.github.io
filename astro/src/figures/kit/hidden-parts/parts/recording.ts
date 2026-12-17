// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { rides, turns } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Recording equipment, at its real size: a reel-to-reel recorder whose reels turn. */

/** The recorder's half-sides and height, its reels' flange radius, hub height and place along z. */
const [RX, RZ, RH] = [0.25, 0.4, 1.0];
const [FR, FY, FZ] = [0.15, 0.78, 0.2];
const FLANGE: [number, number][] = Array.from({ length: 24 }, (_, i) => [FR * Math.cos((i * Math.PI) / 12), FR * Math.sin((i * Math.PI) / 12)]); // prettier-ignore
/** The tape wound on a reel, a pack 17 cm across on its face, and the tape's end across it. */
const PACK: [number, number][] = Array.from({ length: 24 }, (_, i) => [0.085 * Math.cos((i * Math.PI) / 12), 0.085 * Math.sin((i * Math.PI) / 12)]); // prettier-ignore
const SPOKES: V3[][] = [0, 1, 2].map((i) => {
  const a = (i * 2 * Math.PI) / 3;
  return [[0.03 * Math.cos(a), 0.03 * Math.sin(a), 0.0255], [0.11 * Math.cos(a), 0.11 * Math.sin(a), 0.0255]]; // prettier-ignore
});

const TURN = Math.PI * 2;

export const tapeRecorder = definePart({
  id: 'tape-recorder',
  name: 'Reel-to-reel tape recorder',
  depicts:
    'A floor-standing reel-to-reel recorder, 50 by 80 by 100 cm: two 30 cm reels on the +x face over a head block, a row of knobs and two level meters below, vents on its side; the reels turn',
  labels: ['recording', 'tape recorder', 'replay', 'playback', 'tape', 'capture', 'recorded behaviour', 'fixture', 'snapshot', 'reel'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-11-22-rust-anything',
  box: () => [-RX, 0, -RZ, RX + 0.055, RH, RZ],
  foot: () => [-RX, -RZ, RX, RZ],
  anchors: () => ({
    jack: { at: [RX, 0.1, -0.3], kind: 'port', means: 'a lead into the front, low on the left' },
  }),
  movers: () => [
    {
      name: 'reel-a',
      pivot: [RX + 0.02, FY, -FZ],
      does: [turns('spin', 'turnX', TURN, 'its hub on the deck')],
      means: 'the left reel, paying tape out: turnX',
    },
    {
      name: 'reel-b',
      pivot: [RX + 0.02, FY, FZ],
      does: [turns('spin', 'turnX', TURN, 'its hub on the deck')],
      means: 'the right reel, taking tape up: turnX',
    },
    { name: 'tape-a', pivot: [RX + 0.02, FY, -FZ], does: [rides(turns('spin', 'turnX', TURN, 'the reel it is wound on'), 'reel-a')], means: 'the tape wound on the left reel: turns with it (the same turnX)' }, // prettier-ignore
    { name: 'tape-b', pivot: [RX + 0.02, FY, FZ], does: [rides(turns('spin', 'turnX', TURN, 'the reel it is wound on'), 'reel-b')], means: 'the tape wound on the right reel: turns with it (the same turnX)' }, // prettier-ignore
  ],
  hot: ['tape-a', 'tape-b'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-RX, 0, -RZ, RX, RH, RZ);
      k.line([[RX + 0.001, 0.5, -RZ], [RX + 0.001, 0.5, RZ]], 'faint'); // prettier-ignore
      k.box(RX, 0.6, -0.04, RX + 0.03, 0.68, 0.04);
      for (const z of [-0.3, -0.2, -0.1, 0.0, 0.1]) k.circle([RX + 0.001, 0.3, z], 0.025, 'x', 'soft');
      for (const z of [0.22, 0.32]) k.rect('x', RX + 0.001, 0.26, z - 0.04, 0.34, z + 0.04, 'soft');
      for (let i = 0; i < 4; i++) k.line([[-0.1 + i * 0.07, 0.12, RZ + 0.001], [-0.1 + i * 0.07, 0.4, RZ + 0.001]], 'faint'); // prettier-ignore
    });
    for (const [name, z] of [
      ['reel-a', -FZ],
      ['reel-b', FZ],
    ] as [string, number][]) {
      k.moving(name, [RX + 0.02, FY, z], () => {
        k.at([0, 0, 0], Math.PI / 2, () => k.slab(FLANGE, 0, 0.025));
        k.at([0, 0, 0], Math.PI / 2, () => SPOKES.forEach((s) => k.line(s, 'soft')));
        k.at([0, 0, 0], 0, () => k.cyl(0, -0.03, 0, 0.022, 0.05), 0, Math.PI / 2);
      });
      // The tape on the reel: its pack, clear of the hub's end, and its loose end, the recording itself.
      const tape = `tape-${name.slice(-1)}`;
      k.moving(tape, [RX + 0.02, FY, z], () =>
        k.at([0, 0, 0], Math.PI / 2, () => {
          k.slab(PACK, 0.0305, 0.0335, { tier: toneOf(o, tape) });
          k.circle([0, 0, 0.0345], 0.05, 'z', toneOf(o, tape, 'faint'), 20);
          k.line([[0.02, 0.08, 0.0345], [0.075, 0.035, 0.0345]], toneOf(o, tape, 'soft')); // prettier-ignore
        }),
      );
    }
  },
});
