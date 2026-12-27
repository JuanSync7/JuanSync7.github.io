import { courtArt, type CourtId } from './courts';
import { pathOf, type Mark, type Pt } from './geometry';
import { suitShadow } from './courts';
import { slab } from './slab';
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

/** The middle of a card's face, without its corner indices. */
export function faceArt(rank: RankId, suit: SuitId): Mark[] {
  if (rank === 'A') return [...suitShadow(suit, 50, 68, 27), ...slab(suit, 50, 68, 27)];
  if (rank === 'J' || rank === 'Q' || rank === 'K') return courtArt(rank satisfies CourtId, suit);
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
