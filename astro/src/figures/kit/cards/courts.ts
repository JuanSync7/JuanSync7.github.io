import { pathOf, type Mark, type Poly, type Pt } from './geometry';
import { extrude, shadow, slab } from './slab';
import { isRed, type SuitId } from './suits';

export type CourtId = 'J' | 'Q' | 'K';

/** How flat a level circle looks in an isometric view. */
const FLAT = Math.tan(Math.PI / 6);
const CX = 52;
const BASE = 112;
/** The pieces are drawn at this size on the card. */
const S = 1.2;

/** A turned piece's outline: its radius at each height above the table. */
type Profile = readonly (readonly [number, number])[];

const sized = (p: Profile): Profile => p.map(([h, r]) => [h * S, r * S] as const);
const FOOT_RAW: Profile = [
  [0, 17],
  [3, 17],
  [5, 13.5],
  [8, 12],
  [10, 9],
];
const FOOT = sized(FOOT_RAW);
const QUEEN = sized([...FOOT_RAW, [27, 5.6], [38, 5], [40, 8.4], [42.5, 8.4], [44.5, 6], [50, 8], [57, 11]]);
const KING = sized([...FOOT_RAW, [29, 6.2], [41, 5.6], [43, 9.4], [46, 9.4], [48, 6.6], [55, 8.6], [60, 10]]);
/** Heights where a collar or a step shows its front edge. */
const RIMS = { Q: [3, 8, 10, 40, 42.5], K: [3, 8, 10, 43, 46], J: [3, 8] } as const;

function radiusAt(profile: Profile, h: number): number {
  for (let i = 0; i + 1 < profile.length; i++) {
    const a = profile[i];
    const b = profile[i + 1];
    if (a && b && h >= a[0] && h <= b[0]) return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0] || 1);
  }
  return profile[profile.length - 1]?.[1] ?? 0;
}

/** Part of a level circle at a height: 0 degrees is its right edge, 90 the edge nearest you. */
function arc(h: number, r: number, from: number, to: number, steps = 14): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [CX + r * Math.cos(t), BASE - h + r * FLAT * Math.sin(t)] as const;
  });
}

/** A piece turned on a lathe: its outline, the front edge of every collar, and pen strokes that
 *  bend round its shaded side. A dark piece is shaded close and far round; a light one sparsely. */
function turned(profile: Profile, rims: readonly number[], accent: boolean): Mark[] {
  const top = profile[profile.length - 1] ?? [0, 0];
  const right: Pt[] = profile.map(([h, r]) => [CX + r, BASE - h] as const);
  const left: Pt[] = profile.map(([h, r]) => [CX - r, BASE - h] as const).reverse();
  const outline: Poly = [...right, ...left, ...arc(0, profile[0]?.[1] ?? 0, 180, 0)];
  const marks: Mark[] = [{ d: pathOf(outline), role: 'line', accent }];
  const [step, reach] = accent ? [2.6, 62] : [1.25, 118];
  for (let h = 0.8; h < top[0]; h += step)
    marks.push({ d: pathOf(arc(h, radiusAt(profile, h), 8, reach, 8), false), role: 'hatch', accent });
  for (const h of rims)
    marks.push({ d: pathOf(arc(h * S, radiusAt(profile, h * S), 0, 180), false), role: 'frame', accent });
  marks.push({ d: pathOf(arc(top[0], top[1], 0, 360, 28)), role: 'line', accent });
  return marks;
}

/** The queen's coronet: points standing round the rim, and a ball at the centre. */
function coronet(accent: boolean): Mark[] {
  const [h, r] = QUEEN[QUEEN.length - 1] ?? [0, 0];
  const teeth: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const base = arc(h, r, 180 - i * 15, 180 - i * 15, 1)[0];
    if (!base) continue;
    teeth.push(i % 2 ? base : [base[0], base[1] - 5.5 * S]);
  }
  return [
    { d: pathOf(teeth, false), role: 'frame', accent },
    {
      d: pathOf(
        arc(h + 3.5, 2.6, 0, 360, 16).map(([x, y]) => [x, BASE - h - 3.5 + (y - (BASE - h - 3.5)) / FLAT] as const),
      ),
      role: 'line',
      accent,
    },
  ];
}

/** The king's cross, standing on a small dome. */
function cross(accent: boolean): Mark[] {
  const y = BASE - (KING[KING.length - 1]?.[0] ?? 0);
  const [w, a, t] = [1.9, 5.2, y - 5.5];
  const shape: Poly = [
    [CX - w, t],
    [CX - w, t - 5],
    [CX - a, t - 5],
    [CX - a, t - 8.4],
    [CX - w, t - 8.4],
    [CX - w, t - 13],
    [CX + w, t - 13],
    [CX + w, t - 8.4],
    [CX + a, t - 8.4],
    [CX + a, t - 5],
    [CX + w, t - 5],
    [CX + w, t],
  ];
  const dome: Poly = [...arc(BASE - y, 4.6, 0, 180), [CX - 3.4, y - 4], [CX, y - 5.6], [CX + 3.4, y - 4]];
  return [
    { d: pathOf(dome), role: 'line', accent },
    { d: pathOf(shape), role: 'line', accent },
  ];
}

/** The knight's head in profile, facing left, in a unit box with y down. */
const HORSE: Poly = [
  [0.2, -1],
  [0.34, -0.7],
  [0.6, -0.42],
  [0.8, 0.05],
  [0.88, 0.55],
  [0.86, 1],
  [-0.5, 1],
  [-0.42, 0.62],
  [-0.16, 0.3],
  [-0.06, 0.02],
  [-0.3, 0.12],
  [-0.62, 0.42],
  [-0.86, 0.4],
  [-0.98, 0.2],
  [-0.9, -0.02],
  [-0.6, -0.34],
  [-0.36, -0.66],
  [-0.14, -0.8],
  [0.02, -0.76],
];
const EYE: Poly = [
  [-0.42, -0.36],
  [-0.3, -0.4],
  [-0.3, -0.28],
];

function knight(accent: boolean): Mark[] {
  const [size, cy] = [24, BASE - 10 * S - 29];
  const head = extrude([HORSE], CX - 1, cy, size, accent, accent ? 3.4 : 1.2);
  return [...turned(FOOT, RIMS.J, accent), ...head, ...extrude([EYE], CX - 1, cy, size, accent, 9).slice(-2, -1)];
}

/** A court card is a chess piece: a knight for the jack, a queen and a king, with the card's
 *  suit standing beside it. Spades and clubs are the dark pieces, hearts and diamonds the light. */
export function courtArt(rank: CourtId, suit: SuitId): Mark[] {
  const accent = isRed(suit);
  const piece =
    rank === 'J'
      ? knight(accent)
      : rank === 'Q'
        ? [...turned(QUEEN, RIMS.Q, accent), ...coronet(accent)]
        : [...turned(KING, RIMS.K, accent), ...cross(accent)];
  return [shadow(47, BASE + 3, 27), ...piece, ...slab(suit, 22, BASE - 1, 8)];
}
