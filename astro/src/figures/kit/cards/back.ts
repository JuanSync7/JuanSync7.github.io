import { hatch, pathOf, type Mark, type Poly } from './geometry';
import { CARD_H, CARD_W } from './faces';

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

/** The SJ monogram's two nets and their ties, as on the site's mark (ui/Monogram.astro draws the
 *  same geometry animated; this is the printed copy, on the mark's own 62 22 72 138 sheet). */
export const MONOGRAM = {
  view: { x: 62, y: 22, w: 72, h: 138 },
  s: 'M122 34 H74 V62 H108 V126 H74',
  j: 'M122 34 V126 Q122 150 98 150 Q74 150 74 128',
  ties: ['M108 82 H122', 'M108 104 H122'],
  pins: [
    [122, 34],
    [74, 127],
  ],
} as const;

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
