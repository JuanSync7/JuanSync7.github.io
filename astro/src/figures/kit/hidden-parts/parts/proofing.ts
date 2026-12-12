// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, V3 } from '../pen.ts';
import { legs } from './pieces.ts';

/** A proofing desk at its real size: a figure as it was drawn, the same figure in a printed column, and the
 *  straightedge whose gauge slides down the column to the label that came out too small. */

/** The desk's half-sides and the top's upper face; the pads' upper face; the rail's z range and upper face. */
const [DX, DZ, T] = [0.32, 0.48, 0.88];
const PAD = T + 0.01;
const [R0, R1, RAIL] = [0.08, 0.11, T + 0.02];
/** The straightedge slides along the ruled rail, from the head of the column to its foot. */
const SLIDES = act('slide', 'moveX', [-0.25, 0.17], 'the ruled rail it rides over');

/** A bar chart lying on a pad: its baseline at x `base` from z0 to z1, its bars rising toward −x by `rise`
 *  times each of `bars` (shares 0..1), a title line beyond the tallest. */
const chart = (k: Pen, base: number, z0: number, z1: number, rise: number, bars: readonly number[]) => {
  const y = PAD + 0.001;
  const axes: V3[] = [[base - rise * 1.1, y, z0], [base, y, z0], [base, y, z1]]; // prettier-ignore
  k.line(axes, 'soft');
  const step = (z1 - z0) / bars.length;
  for (const [i, b] of bars.entries())
    k.rect('y', y, base - rise * b, z0 + (i + 0.25) * step, base, z0 + (i + 0.85) * step, 'soft');
  k.line([[base - rise * 1.25, y, z0 + step], [base - rise * 1.25, y, z1 - step]], 'faint'); // prettier-ignore
};

export const figureProofDesk = definePart({
  id: 'figure-proof-desk',
  name: 'Figure proofing desk',
  depicts:
    'A proofing desk, 64 by 96 cm and 88 cm high: on its top a 52 by 50 cm sheet with a figure, a bar chart, as it was drawn, a ruled rail, and a 30 cm wide proof of a printed column with the same chart at its print size between lines of text. A straightedge slides over the rail down the desk, and on it a gauge as wide as the column, 30 cm, comes to the chart’s labels',
  labels: ['figure', 'print proof', 'column width', 'print size', 'contact sheet', 'proof sheet', 'column gauge', 'figure audit', 'plot at print size', 'camera-ready', 'readability'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-12-12-figure-police',
  box: () => [-DX, 0, -DZ, DX, RAIL + 0.058, DZ],
  foot: () => [-DX, -DZ, DX, DZ],
  movers: () => [
    { name: 'edge', pivot: [0, RAIL, 0], does: [SLIDES], means: 'the straightedge across the desk: moveX −0.25 at the head of the column, 0.17 on the labels of the printed chart' }, // prettier-ignore
    { name: 'gauge', pivot: [0, RAIL, 0], does: [rides(SLIDES, 'edge')], means: 'the column gauge on the straightedge: give it the straightedge’s track' }, // prettier-ignore
  ],
  hot: ['gauge'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-DX, T - 0.04, -DZ, DX, T, DZ);
      legs(k, -DX + 0.02, -DZ + 0.02, DX - 0.02, DZ - 0.02, T - 0.04, 0.05);
      // The figure as drawn, the rail, and the printed column.
      k.box(-0.26, T, -0.44, 0.26, PAD, 0.06);
      k.box(-0.3, T, R0, 0.3, RAIL, R1);
      k.box(-0.26, T, 0.14, 0.26, PAD, 0.44);
      chart(k, 0.2, -0.4, 0.02, 0.34, [0.45, 0.8, 0.6, 1]);
      chart(k, 0.15, 0.2, 0.38, 0.13, [0.45, 0.8, 0.6, 1]);
      for (let i = 0; i < 11; i++) k.line([[-0.27 + i * 0.054, RAIL + 0.001, R0], [-0.27 + i * 0.054, RAIL + 0.001, R1]], 'faint'); // prettier-ignore
      for (const x of [-0.22, -0.19, -0.16, -0.13, 0.2, 0.23]) k.line([[x, PAD + 0.001, 0.17], [x, PAD + 0.001, 0.41]], 'faint'); // prettier-ignore
    });
    // The straightedge rides over the rail; the gauge on it is as wide as the column, and is the accent, not the desk.
    k.moving('edge', [0, RAIL, 0], () => k.box(-0.02, 0.008, -0.46, 0.02, 0.023, 0.46));
    k.moving('gauge', [0, RAIL, 0], () => k.box(-0.035, 0.023, 0.14, 0.035, 0.058, 0.44, { tier: toneOf(o, 'gauge') })); // prettier-ignore
  },
});
