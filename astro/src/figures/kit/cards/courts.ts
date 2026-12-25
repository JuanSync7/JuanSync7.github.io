import { castPoint, castShadow, castSlab, castTurned, type Caster } from './cast';
import { pathOf, type Mark, type Poly } from './geometry';
import { knight, knightCast } from './knight';
import { disc } from './rounded';
import { extrude, slab } from './slab';
import { isRed, SUIT_SHAPES, type SuitId } from './suits';
import { arc, ball, BASE, CX, FOOT, on, radiusAt, S, sized, turned } from './turned';

export type CourtId = 'J' | 'Q' | 'K';

const FOOT_RIMS = [3, 8, 10].map((h) => h * S);

/** The queen: a ringed stem, a pearled collar and a fluted cup that opens into the coronet. The
 *  ring and the collar are discs drawn over what is under them, so no stem shows through. */
const QUEEN_STEM = sized([...FOOT, [27, 5.7]]);
const QUEEN_NECK = sized([
  [27.5, 5.7],
  [41, 5],
]);
const QUEEN_CUP = sized([
  [42.5, 6],
  [44.5, 6],
  [50, 8],
  [57, 11],
]);
const QUEEN_COLLAR = 8.4 * S;

/** The king: a tall stem, a deep collar and the head that carries his cross. */
const KING_STEM = sized([...FOOT, [29, 6.2], [44, 5.5]]);
const KING_HEAD = sized([
  [46, 6.6],
  [48, 6.6],
  [55, 8.6],
  [60, 10],
]);

/** One point of the coronet, standing on the rim and tipped with a pearl. */
function point(h: number, r: number, deg: number, accent: boolean): Mark[] {
  const tip = on(h + 7 * S, r * 1.08, deg);
  const tooth: Poly = [on(h, r, deg - 13), tip, on(h, r, deg + 13)];
  return [{ d: pathOf(tooth), role: 'line', accent }, ball(tip, 1.3, accent)];
}

/** The queen's detail: pearls round her collar, flutes down the cup, a coronet of eight points
 *  (the far ones drawn first, so the near ones stand in front) and a ball at its centre. */
function queenDetail(accent: boolean): Mark[] {
  const [h, r] = QUEEN_CUP[QUEEN_CUP.length - 1] ?? [0, 0];
  const collar = 41.2 * S;
  const waist = 44.5 * S;
  const pearls = [20, 45, 70, 95, 120, 145, 170].map((deg) => ball(on(collar, QUEEN_COLLAR + 0.4, deg), 1.15, accent));
  const flutes = [25, 50, 75, 100, 125, 150].map(
    (deg): Mark => ({
      d: pathOf([on(h, r, deg), on(waist, radiusAt(QUEEN_CUP, waist), deg)], false),
      role: 'frame',
      accent,
    }),
  );
  const far = [225, 270, 315].flatMap((deg) => point(h, r, deg, accent));
  const near = [180, 0, 135, 45, 90].flatMap((deg) => point(h, r, deg, accent));
  const finial = on(h + 2.2, 0, 0);
  return [
    ...pearls,
    ...flutes,
    ...far,
    { d: pathOf(arc(h, r * 0.72, 0, 360, 24)), role: 'frame', accent },
    ball(finial, 3, accent),
    ...near,
  ];
}

/** A cross as a flat shape in a unit box, to be stood up and given thickness like a suit. */
const CROSS: Poly = [
  [-0.24, 1],
  [-0.24, -0.1],
  [-0.72, -0.1],
  [-0.72, -0.52],
  [-0.24, -0.52],
  [-0.24, -1],
  [0.24, -1],
  [0.24, -0.52],
  [0.72, -0.52],
  [0.72, -0.1],
  [0.24, -0.1],
  [0.24, 1],
];

/** The king's cross: a solid cross standing on a small dome, with the thickness of the piece. */
function kingDetail(accent: boolean): Mark[] {
  const top = KING_HEAD[KING_HEAD.length - 1]?.[0] ?? 0;
  const y = BASE - top;
  const dome: Poly = [...arc(top, 5, 0, 180), [CX - 3.6, y - 4.2], [CX, y - 5.8], [CX + 3.6, y - 4.2]];
  return [
    { d: pathOf(dome), role: 'line', accent },
    ...extrude([CROSS], CX, y - 5 - 10.5, 10.5, accent, accent ? 2.6 : 1.5, 0.32),
  ];
}

export const queen = (accent: boolean): Mark[] => [
  ...turned(QUEEN_STEM, FOOT_RIMS, accent),
  ...disc(26 * S, 27.5 * S, 7 * S, accent),
  ...turned(QUEEN_NECK, [], accent),
  ...disc(40 * S, 42.5 * S, QUEEN_COLLAR, accent),
  ...turned(QUEEN_CUP, [], accent),
  ...queenDetail(accent),
];
export const king = (accent: boolean): Mark[] => [
  ...turned(KING_STEM, FOOT_RIMS, accent),
  ...disc(43 * S, 46 * S, 9.4 * S, accent),
  ...turned(KING_HEAD, [], accent),
  ...kingDetail(accent),
];

/** What each piece throws its shadow with: the same profiles and shapes it is drawn from. */
export const queenCast = (): Caster[] => {
  const [h, r] = QUEEN_CUP[QUEEN_CUP.length - 1] ?? [0, 0];
  return [
    ...[QUEEN_STEM, QUEEN_NECK, QUEEN_CUP].map(castTurned),
    castTurned(
      sized([
        [40, 8.4],
        [42.5, 8.4],
      ]),
    ),
    ...[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => castPoint(h, r, h + 7 * S, r * 1.08, deg)),
  ];
};
export const kingCast = (): Caster[] => {
  const top = KING_HEAD[KING_HEAD.length - 1]?.[0] ?? 0;
  return [
    ...[KING_STEM, KING_HEAD].map(castTurned),
    castTurned(
      sized([
        [43, 9.4],
        [46, 9.4],
      ]),
    ),
    ...castSlab([CROSS], CX, BASE - top - 15.5, 10.5, 0.32, top + 5),
  ];
};
const COURT_CAST: Record<CourtId, () => Caster[]> = { J: knightCast, Q: queenCast, K: kingCast };

/** How far a piece's foot reaches along its shadow. */
export const FOOT_REACH = 17 * S;

/** A suit standing on its own throws its own shape. */
export function suitShadow(suit: SuitId, cx: number, cy: number, size: number): Mark[] {
  const casters = castSlab(SUIT_SHAPES[suit], cx, cy, size);
  return castShadow(casters, Math.min(...casters.map((c) => c.from)));
}

const COURT: Record<CourtId, (accent: boolean) => Mark[]> = { J: knight, Q: queen, K: king };

/** A court card is a chess piece: a knight for the jack, a queen and a king, with the card's
 *  suit standing beside it. Spades and clubs are the dark pieces, hearts and diamonds the light. */
export function courtArt(rank: CourtId, suit: SuitId): Mark[] {
  return [
    ...suitShadow(suit, 22, BASE - 1, 8),
    ...castShadow(COURT_CAST[rank](), FOOT_REACH),
    ...COURT[rank](isRed(suit)),
    ...slab(suit, 22, BASE - 1, 8),
  ];
}
