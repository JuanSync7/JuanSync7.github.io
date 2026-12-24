import { pathOf, type Mark, type Poly } from './geometry';
import { knight } from './knight';
import { extrude, shadow, slab } from './slab';
import { isRed, type SuitId } from './suits';
import { arc, ball, BASE, CX, FOOT, on, radiusAt, S, sized, turned } from './turned';

export type CourtId = 'J' | 'Q' | 'K';

/** The queen: a ringed stem, a pearled collar and a fluted cup that opens into the coronet. */
const QUEEN = sized([
  ...FOOT,
  [25, 5.8],
  [26, 7],
  [27.5, 7],
  [28.5, 5.6],
  [38, 5],
  [40, 8.4],
  [42.5, 8.4],
  [44.5, 6],
  [50, 8],
  [57, 11],
]);
const QUEEN_RIMS = [3, 8, 10, 26, 27.5, 40, 42.5].map((h) => h * S);
const KING = sized([...FOOT, [29, 6.2], [41, 5.6], [43, 9.4], [46, 9.4], [48, 6.6], [55, 8.6], [60, 10]]);
const KING_RIMS = [3, 8, 10, 43, 46].map((h) => h * S);

/** One point of the coronet, standing on the rim and tipped with a pearl. */
function point(h: number, r: number, deg: number, accent: boolean): Mark[] {
  const tip = on(h + 7 * S, r * 1.08, deg);
  const tooth: Poly = [on(h, r, deg - 13), tip, on(h, r, deg + 13)];
  return [{ d: pathOf(tooth), role: 'line', accent }, ball(tip, 1.3, accent)];
}

/** The queen's detail: pearls round her collar, flutes down the cup, a coronet of eight points
 *  (the far ones drawn first, so the near ones stand in front) and a ball at its centre. */
function queenDetail(accent: boolean): Mark[] {
  const [h, r] = QUEEN[QUEEN.length - 1] ?? [0, 0];
  const collar = 41.2 * S;
  const waist = 44.5 * S;
  const pearls = [20, 45, 70, 95, 120, 145, 170].map((deg) =>
    ball(on(collar, radiusAt(QUEEN, collar) + 0.4, deg), 1.15, accent),
  );
  const flutes = [25, 50, 75, 100, 125, 150].map(
    (deg): Mark => ({
      d: pathOf([on(h, r, deg), on(waist, radiusAt(QUEEN, waist), deg)], false),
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
  const top = KING[KING.length - 1]?.[0] ?? 0;
  const y = BASE - top;
  const dome: Poly = [...arc(top, 5, 0, 180), [CX - 3.6, y - 4.2], [CX, y - 5.8], [CX + 3.6, y - 4.2]];
  return [
    { d: pathOf(dome), role: 'line', accent },
    ...extrude([CROSS], CX, y - 5 - 10.5, 10.5, accent, accent ? 2.6 : 1.5, 0.32),
  ];
}

export const queen = (accent: boolean): Mark[] => [...turned(QUEEN, QUEEN_RIMS, accent), ...queenDetail(accent)];
export const king = (accent: boolean): Mark[] => [...turned(KING, KING_RIMS, accent), ...kingDetail(accent)];

const COURT: Record<CourtId, (accent: boolean) => Mark[]> = { J: knight, Q: queen, K: king };

/** A court card is a chess piece: a knight for the jack, a queen and a king, with the card's
 *  suit standing beside it. Spades and clubs are the dark pieces, hearts and diamonds the light. */
export function courtArt(rank: CourtId, suit: SuitId): Mark[] {
  return [shadow(47, BASE + 3, 27), ...COURT[rank](isRed(suit)), ...slab(suit, 22, BASE - 1, 8)];
}
