// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A manual typewriter: its carriage steps along one letter at a time, and the sheet in it fills line by line. */

/** The body's back and front (x), half-width (z); the back block's top and the key deck's top. */
const [X0, X1, HZ, BT, DT] = [-0.16, 0.16, 0.2, 0.16, 0.07];
/** The carriage's pivot (x) on the back block, the platen's radius and half-length, and how far it travels. */
const [PX, PR, PL, RUN] = [-0.09, 0.025, 0.22, 0.14];
/** The sheet's half-width (z), its bottom and top over the carriage, and its face (x, about the pivot). */
const [SW, SY0, SY1, SF] = [0.105, 0.045, 0.3, -0.03];
const ROWS = [0.005, 0.038, 0.071, 0.104] as const;

const slide = act('slide', 'moveZ', [-RUN, 0], 'its rails on the back of the body');

export const typewriter = definePart({
  id: 'typewriter',
  name: 'Manual typewriter',
  depicts:
    'A manual typewriter, 32 by 40 cm and 46 cm high with its sheet in: a body with four rows of round keys and a space bar on a stepped deck, and on its back the carriage, a rubber platen on rails with a sheet of paper rolled in. Each key strikes one letter and steps the carriage one place along, so a page is written one character at a time',
  labels: ['typewriter', 'type', 'typing', 'one at a time', 'one token per step', 'decode', 'output', 'generate', 'write out', 'carriage', 'keystroke', 'letter by letter'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-12-21-inference-end-to-end',
  box: () => [X0, 0, -PL - 0.015, X1, BT + SY1, PL + 0.015],
  foot: () => [X0, -HZ, X1, HZ],
  movers: () => [
    { name: 'carriage', pivot: [PX, BT, 0], does: [slide], means: 'the carriage and platen: moveZ 0 at the line’s start, −0.14 at its end' }, // prettier-ignore
    { name: 'sheet', pivot: [PX, BT, 0], does: [rides(slide, 'carriage')], means: 'the sheet rolled into the platen, riding the carriage' }, // prettier-ignore
    { name: 'text', pivot: [PX, BT, 0], does: [rides(slide, 'carriage'), act('type', 'reveal', [0, 1], 'the sheet in the platen')], means: 'the lines typed on the sheet: 0 blank, 1 six lines written' }, // prettier-ignore
  ],
  hot: ['sheet'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(X0, 0, -HZ, -0.02, BT, HZ);
      k.box(-0.02, 0, -HZ, X1, DT, HZ);
      k.rect('x', X1 + 0.001, 0.015, -0.17, 0.055, 0.17, 'soft');
      k.box(0.13, DT, -0.1, 0.15, DT + 0.012, 0.1);
      ROWS.forEach((x, r) => {
        for (let i = 0; i < 10; i++) k.cyl(x, DT, -0.155 + r * 0.008 + i * 0.033, 0.009, 0.05 - r * 0.012);
      });
    });
    k.moving('carriage', [PX, BT, 0], () => {
      k.box(-0.04, 0.001, -0.19, 0.04, 0.012, 0.19);
      k.at([0, 0.04, 0], 0, () => k.cyl(0, -PL, 0, PR, 2 * PL), Math.PI / 2);
      for (const z of [-PL - 0.015, PL]) k.at([0, 0.04, z], 0, () => k.cyl(0, 0, 0, 0.03, 0.015), Math.PI / 2);
    });
    k.moving('sheet', [PX, BT, 0], () => {
      k.box(SF - 0.003, SY0, -SW, SF, SY1, SW, { tier: toneOf(o, 'sheet') });
    });
    k.moving('text', [PX, BT, 0], () => {
      for (let i = 0; i < 6; i++) k.line([[SF + 0.001, 0.26 - i * 0.025, -0.085], [SF + 0.001, 0.26 - i * 0.025, i === 5 ? 0 : 0.085]], 'soft'); // prettier-ignore
    });
  },
});
