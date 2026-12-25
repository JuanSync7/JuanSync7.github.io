import { castSlab, castTurned, type Caster } from './cast';
import { pathOf, type Mark, type Poly } from './geometry';
import { extrude, frontFace } from './slab';
import { BASE, CX, FOOT, S, sized, turned, type Profile } from './turned';

/** The knight's head in profile, facing left, in a unit box with y down: ear, brow, the long
 *  face down to the nostril, lips and chin, the jaw, then the neck down to the collar and the
 *  crest back up to the ear. */
const HEAD: Poly = [
  [0.12, -1],
  [-0.02, -0.74],
  [-0.22, -0.78],
  [-0.44, -0.62],
  [-0.58, -0.44],
  [-0.72, -0.26],
  [-0.9, -0.04],
  [-1, 0.1],
  [-0.99, 0.27],
  [-0.87, 0.4],
  [-0.67, 0.42],
  [-0.5, 0.3],
  [-0.32, 0.14],
  [-0.17, 0.08],
  [-0.2, 0.32],
  [-0.36, 0.6],
  [-0.5, 0.86],
  [-0.56, 1],
  [0.9, 1],
  [0.92, 0.62],
  [0.84, 0.2],
  [0.68, -0.2],
  [0.48, -0.52],
  [0.3, -0.74],
  [0.24, -0.88],
];
/** The mane: a band of hair down the crest, left clear of shading, with its strands drawn in. */
const MANE: Poly = [
  [0.3, -0.74],
  [0.48, -0.52],
  [0.68, -0.2],
  [0.84, 0.2],
  [0.92, 0.62],
  [0.9, 0.78],
  [0.66, 0.78],
  [0.66, 0.5],
  [0.6, 0.22],
  [0.46, -0.1],
  [0.3, -0.38],
  [0.14, -0.56],
];
const STRANDS: readonly Poly[] = [0.08, 0.26, 0.44, 0.62, 0.8].map((t): Poly => {
  const [x, y] = [0.24 + t * 0.62, -0.6 + t * 1.3];
  return [
    [x - 0.02, y - 0.1 + t * 0.06],
    [x - 0.16 + t * 0.06, y + 0.12],
  ];
});
/** What is drawn on the face: the eye, the nostril, the line of the mouth, the ear and a collar
 *  round the foot of the neck. Nothing runs down from the eye, and the head is shaded across,
 *  not downward: a stroke falling from the eye reads as a tear. */
const FEATURES: readonly Poly[] = [
  [
    [-0.57, -0.42],
    [-0.42, -0.55],
    [-0.25, -0.46],
    [-0.42, -0.35],
  ],
  [
    [-0.95, 0.1],
    [-0.86, 0.02],
    [-0.78, 0.13],
    [-0.89, 0.2],
  ],
  [
    [-0.98, 0.3],
    [-0.74, 0.19],
    [-0.52, 0.27],
    [-0.74, 0.27],
  ],
  [
    [0.1, -0.92],
    [0.0, -0.74],
    [0.16, -0.72],
  ],
  [
    [-0.5, 0.82],
    [0.9, 0.82],
    [0.9, 0.92],
    [-0.54, 0.92],
  ],
];
const PUPIL: Poly = [
  [-0.47, -0.5],
  [-0.37, -0.5],
  [-0.37, -0.41],
  [-0.47, -0.41],
];
/** The slope of the pen strokes that shade the head. */
const SHADE = 18;

/** The knight stands on a foot with a collar, like the turned pieces. */
const PLINTH: Profile = sized([...FOOT, [12, 10.5], [13.5, 10.5]]);
const RIMS = [3, 8, 10, 12].map((h) => h * S);

/** The head's size and thickness, and where it stands on the plinth. */
const [size, thick] = [27, 0.26];
const [cx, cy] = [CX, BASE - 13.5 * S - size + 1];

export const knightCast = (): Caster[] => [castTurned(PLINTH), ...castSlab([HEAD], cx, cy, size, thick, 13.5 * S - 1)];

export function knight(accent: boolean): Mark[] {
  const face = (shape: Poly): string => pathOf(frontFace(shape, cx, cy, size, thick));
  const line = (shape: Poly): string => pathOf(frontFace(shape, cx, cy, size, thick), false);
  return [
    ...turned(PLINTH, RIMS, accent),
    ...extrude([HEAD], cx, cy, size, accent, accent ? 3 : 1.2, thick, SHADE),
    { d: face(MANE), role: 'line', accent },
    ...STRANDS.map((s): Mark => ({ d: line(s), role: 'frame', accent })),
    ...FEATURES.map((f): Mark => ({ d: face(f), role: 'line', accent })),
    { d: face(PUPIL), role: 'solid', accent },
  ];
}
