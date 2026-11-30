import { hatch, isoBox, ISO_LEFT, ISO_RIGHT, onWall, pathOf, shift, type Mark, type Poly, type Pt } from './geometry';
import { isRed, SUIT_SHAPES, type SuitId } from './suits';

/** A card is drawn on a 100 by 140 sheet. */
export const CARD_W = 100;
export const CARD_H = 140;

export type RankId = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

const COLS = [31, 50, 69] as const;
const [L, M, R] = COLS;
const TOP = 32;
const BOT = 108;
const MID = 70;
const third = (i: number): number => TOP + ((BOT - TOP) * i) / 3;

/** Where the pips stand, as on a printed deck. */
const PIPS: Record<string, readonly Pt[]> = {
  '2': [
    [M, TOP],
    [M, BOT],
  ],
  '3': [
    [M, TOP],
    [M, MID],
    [M, BOT],
  ],
  '4': [
    [L, TOP],
    [R, TOP],
    [L, BOT],
    [R, BOT],
  ],
  '5': [
    [L, TOP],
    [R, TOP],
    [M, MID],
    [L, BOT],
    [R, BOT],
  ],
  '6': [
    [L, TOP],
    [R, TOP],
    [L, MID],
    [R, MID],
    [L, BOT],
    [R, BOT],
  ],
  '7': [
    [L, TOP],
    [R, TOP],
    [M, 51],
    [L, MID],
    [R, MID],
    [L, BOT],
    [R, BOT],
  ],
  '8': [
    [L, TOP],
    [R, TOP],
    [M, 51],
    [L, MID],
    [R, MID],
    [M, 89],
    [L, BOT],
    [R, BOT],
  ],
  '9': [
    [L, TOP],
    [R, TOP],
    [L, third(1)],
    [R, third(1)],
    [M, MID],
    [L, third(2)],
    [R, third(2)],
    [L, BOT],
    [R, BOT],
  ],
  '10': [
    [L, TOP],
    [R, TOP],
    [M, 45],
    [L, third(1)],
    [R, third(1)],
    [L, third(2)],
    [R, third(2)],
    [M, 95],
    [L, BOT],
    [R, BOT],
  ],
};

/** One suit as a slab standing in isometric view: its face on the left wall, its thickness
 *  running back along the right axis, drawn as the stacked contour lines of a pen drawing. A
 *  black suit's face is hatched dark; a red one is left open, in the signal. */
export function slab(suit: SuitId, cx: number, cy: number, size: number): Mark[] {
  const accent = isRed(suit);
  const depth = size * 0.5;
  const layers = Math.max(2, Math.round(size / 3.2));
  const marks: Mark[] = [];
  const faces: Poly[] = SUIT_SHAPES[suit].map((shape) =>
    onWall(shape, cx - (depth * ISO_RIGHT[0]) / 2, cy - (depth * ISO_RIGHT[1]) / 2, size),
  );
  for (const face of faces) {
    for (let k = layers; k >= 1; k--) {
      const f = (k / layers) * depth;
      marks.push({ d: pathOf(shift(face, f * ISO_RIGHT[0], f * ISO_RIGHT[1])), role: 'wall', accent });
    }
    marks.push({ d: pathOf(face), role: 'line', accent });
    marks.push({
      d: hatch(face, 60, accent ? Math.max(1.6, size * 0.2) : Math.max(0.9, size * 0.085)),
      role: 'hatch',
      accent,
    });
  }
  return marks;
}

/** The shadow a standing piece throws on the sheet: a hatched lozenge on the ground plane. */
function shadow(cx: number, cy: number, half: number): Mark {
  const a = half * ISO_LEFT[0];
  const lozenge: Poly = [
    [cx - a, cy],
    [cx, cy - half * 0.5],
    [cx + a * 1.2, cy + half * 0.25],
    [cx + a * 0.5, cy + half * 0.75],
  ];
  return { d: hatch(lozenge, 0, 1.7), role: 'hatch' };
}

const TIERS: Record<string, number> = { J: 1, Q: 2, K: 3 };

/** A court card is a podium: one step for the jack, two for the queen, three for the king,
 *  with the suit standing on top. */
function court(rank: string, suit: SuitId): Mark[] {
  const tiers = TIERS[rank] ?? 1;
  const accent = isRed(suit);
  const marks: Mark[] = [shadow(46, 110, 24)];
  let base = 112;
  for (let t = 0; t < tiers; t++) {
    const half = 26 - t * 6;
    const height = 9;
    marks.push(...isoBox(50, base, half, height, accent && t === tiers - 1));
    base -= height + (half - (26 - (t + 1) * 6)) * 0.5;
  }
  const top = 112 - tiers * 9 - (tiers - 1) * 3 - (26 - (tiers - 1) * 6) * 0.5;
  marks.push(...slab(suit, 50, top - 19, 17));
  return marks;
}

/** The middle of a card's face, without its corner indices. */
export function faceArt(rank: RankId, suit: SuitId): Mark[] {
  if (rank === 'A') return [shadow(46, 102, 24), ...slab(suit, 50, 68, 27)];
  if (rank in TIERS) return court(rank, suit);
  return (PIPS[rank] ?? []).flatMap(([x, y]) => slab(suit, x, y, 8.6));
}

/** A small flat suit for a corner index, where a card is read at a glance. */
export function suitGlyph(suit: SuitId, cx: number, cy: number, size: number): Mark[] {
  return SUIT_SHAPES[suit].map((shape) => ({
    d: pathOf(shape.map(([x, y]) => [cx + x * size, cy + y * size] as const)),
    role: 'solid' as const,
    accent: isRed(suit),
  }));
}
