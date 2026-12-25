import { castShadow, castTurned, type Caster } from './cast';
import { FOOT_REACH, king, kingCast, queen, queenCast } from './courts';
import { crown } from './crown';
import type { Mark } from './geometry';
import { knight, knightCast } from './knight';
import { ballProfile, disc, onAxis, rounded, sawCut } from './rounded';
import { ball, FOOT, S, sized, turned } from './turned';

export const PIECES = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'] as const;
export type PieceId = (typeof PIECES)[number];

const rims = (...heights: number[]): number[] => heights.map((h) => h * S);

/** The rook: a straight tower with a hollow, battlemented top wider than its waist. */
const ROOK = sized([...FOOT, [13, 8.8], [32, 7]]);

function rook(accent: boolean): Mark[] {
  const wall = { foot: 42 * S, top: 47 * S, outer: 11.4 * S, inner: 7.8 * S };
  return [
    ...turned(ROOK, rims(3, 8, 10), accent),
    ...disc(31 * S, 33.5 * S, 9.2 * S, accent),
    ...disc(36 * S, 42 * S, wall.outer, accent),
    ...crown(wall, accent),
  ];
}

/** The bishop: a slim stem, a collar, and a mitre with its slanted cut and a ball on its tip. */
const BISHOP = sized([...FOOT, [26, 6], [40, 4.8]]);
const MITRE = sized([
  [42.5, 5.2],
  [44, 6.8],
  [46, 7.9],
  [48, 8.2],
  [50, 7.9],
  [52, 7.1],
  [54, 5.9],
  [56, 4.4],
  [58, 2.8],
  [59.5, 1.7],
]);

function bishop(accent: boolean): Mark[] {
  return [
    ...turned(BISHOP, rims(3, 8, 10), accent),
    ...disc(39 * S, 41.5 * S, 8.6 * S, accent),
    ...rounded(MITRE, accent),
    ...sawCut(MITRE, 47.5 * S, 0.6, 3 * S, accent),
    ball(onAxis(60.5 * S), 2.6, accent),
  ];
}

/** The pawn: the smallest piece, on a smaller foot, with a collar and a plain ball for a head. */
const PAWN = sized([...FOOT.map(([h, r]) => [h * 0.86, r * 0.86] as const), [20, 5.2], [28, 4.6]]);

function pawn(accent: boolean): Mark[] {
  return [
    ...turned(PAWN, rims(2.6, 6.9, 8.6), accent),
    ...disc(27 * S, 29 * S, 8 * S, accent),
    ...rounded(HEAD_BALL, accent),
  ];
}

const DRAW: Record<PieceId, (accent: boolean) => Mark[]> = { king, queen, rook, bishop, knight, pawn };

const HEAD_BALL = ballProfile(29.4 * S, 7.6 * S);
const band = (foot: number, top: number, r: number): Caster =>
  castTurned(
    sized([
      [foot, r],
      [top, r],
    ]),
  );
const CAST: Record<PieceId, () => Caster[]> = {
  king: kingCast,
  queen: queenCast,
  rook: () => [castTurned(ROOK), band(31, 33.5, 9.2), band(36, 47, 11.4)],
  bishop: () => [castTurned(BISHOP), band(39, 41.5, 8.6), castTurned(MITRE), band(58.5, 62.5, 2.2)],
  knight: knightCast,
  pawn: () => [castTurned(PAWN), band(27, 29, 8), castTurned(HEAD_BALL)],
};

/** One chess piece standing on the sheet: the dark side in ink, the light side in the signal, as
 *  the court cards show them. */
export function pieceArt(piece: PieceId, side: 'dark' | 'light'): Mark[] {
  const reach = piece === 'pawn' ? FOOT_REACH * 0.86 : FOOT_REACH;
  return [...castShadow(CAST[piece](), reach), ...DRAW[piece](side === 'light')];
}
