import type { Poly, Pt } from './geometry';

export type SuitId = 'S' | 'H' | 'D' | 'C';

function heart(flip: boolean): Poly {
  const pts: Pt[] = [];
  for (let i = 0; i < 30; i++) {
    const t = (i / 30) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([x / 17, (flip ? -1 : 1) * (y + 2.5) * (1 / 15.5)]);
  }
  return pts;
}

function disc(cx: number, cy: number, r: number): Poly {
  return Array.from({ length: 18 }, (_, i) => {
    const t = (i / 18) * Math.PI * 2;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as const;
  });
}

const STEM: Poly = [
  [-0.1, 0.25],
  [0.1, 0.25],
  [0.36, 1],
  [-0.36, 1],
];
const squash = (poly: Poly, k: number, dy: number): Poly => poly.map(([x, y]) => [x * k, y * k + dy] as const);

/** Each suit as flat shapes in a unit box (x and y from -1 to 1, y down), in painting order:
 *  a later shape covers an earlier one, which is how a stem tucks under its leaf. */
export const SUIT_SHAPES: Record<SuitId, readonly Poly[]> = {
  H: [heart(false)],
  D: [
    [
      [0, -1],
      [0.7, 0],
      [0, 1],
      [-0.7, 0],
    ],
  ],
  S: [STEM, squash(heart(true), 0.86, -0.14)],
  C: [STEM, disc(-0.5, 0.2, 0.44), disc(0.5, 0.2, 0.44), disc(0, -0.52, 0.46)],
};

export const isRed = (suit: SuitId): boolean => suit === 'H' || suit === 'D';
