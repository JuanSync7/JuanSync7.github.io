import { hatch, pathOf, type Mark, type Poly } from './geometry';
import { CARD_H, CARD_W } from './faces';
import { MONOGRAM } from '../../../lib/mark/sj';

const rect = (inset: number): Poly => [
  [inset, inset],
  [CARD_W - inset, inset],
  [CARD_W - inset, CARD_H - inset],
  [inset, CARD_H - inset],
];

/** The lozenge the monogram sits in. */
const WINDOW: Poly = [
  [50, 22],
  [89, 70],
  [50, 118],
  [11, 70],
];

/** The SJ monogram's geometry lives with the block mark built from it (lib/mark/sj.ts). */
export { MONOGRAM };

/** Where the monogram is printed on the back, as a transform onto the card's sheet. */
export const MONOGRAM_PLACE = (() => {
  // Small enough that the whole mark, pins included, sits inside the window with room to spare.
  const scale = 0.31;
  const { x, y, w, h } = MONOGRAM.view;
  return `translate(${50 - (x + w / 2) * scale} ${70 - (y + h / 2) * scale}) scale(${scale})`;
})();

/** The back of every card: an isometric lattice of pen hatching inside a ruled border, with a
 *  clear window for the monogram. */
export function backArt(): Mark[] {
  const field = rect(9);
  return [
    { d: hatch(field, 30, 3.4), role: 'hatch' },
    { d: hatch(field, -30, 3.4), role: 'hatch' },
    { d: pathOf(field), role: 'frame' },
    { d: pathOf(rect(12)), role: 'frame' },
    { d: pathOf(WINDOW), role: 'panel' },
    { d: pathOf(WINDOW.map(([x, y]) => [50 + (x - 50) * 0.9, 70 + (y - 70) * 0.9] as const)), role: 'frame' },
  ];
}
