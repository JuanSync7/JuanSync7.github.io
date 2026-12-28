import { hatch, pathOf, type Mark, type Poly } from './geometry';
import { extrude } from './slab';
import { SUIT_SHAPES } from './suits';

/** The power cards' art: what each one does, as a sign of thick block letters standing on the sheet like the
 *  suits do. A clipped inner frame and a hatched band at the head and foot tell a power card from a
 *  number card at a glance. What helps its player's own card (or gives a life) is in the signal; what
 *  works on a reactor or a turn is in ink. */

/** A sign as the kit draws it. `PowerKind` in lib/games/pits/power-cards.ts names the same ones. */
export type PowerSign = 'minus' | 'half' | 'double' | 'skip' | 'blank' | 'full' | 'life';

/** A letter on a grid five tall: its width, and its shapes in painting order (what stands lower or
 *  further left first, so each front face covers the side of the one behind it). */
interface Glyph {
  w: number;
  shapes: readonly Poly[];
}

const box = (x: number, y: number, w: number, h: number): Poly => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
const cross = (cx: number, cy: number, r: number, t: number): Poly =>
  (
    [
      [-t, -r],
      [t, -r],
      [t, -t],
      [r, -t],
      [r, t],
      [t, t],
      [t, r],
      [-t, r],
      [-t, t],
      [-r, t],
      [-r, -t],
      [-t, -t],
    ] as const
  ).map(([x, y]) => [cx + x, cy + y] as const);
/** A times sign, taller than it is wide: on a wall seen at an angle a square one reads as a plus. */
const times = (cx: number, cy: number): Poly =>
  cross(0, 0, 1.9, 0.5).map(([x, y]) => [cx + (x - y) * 0.52, cy + (x + y) * 0.98] as const);
const chevron = (x: number): Poly => [
  [x, 0.6],
  [x + 1.1, 0.6],
  [x + 2.4, 2.5],
  [x + 1.1, 4.4],
  [x, 4.4],
  [x + 1.3, 2.5],
];
/** A letter drawn as one outline, its corners read off the grid as x and y pairs. */
const outline = (w: number, at: readonly number[]): Glyph => ({
  w,
  shapes: [at.flatMap((x, i) => (i % 2 ? [] : [[x, at[i + 1] ?? 0] as const]))],
});

const GLYPHS: Record<string, Glyph> = {
  '1': outline(2.2, [0.2, 0.9, 1.1, 0, 2.2, 0, 2.2, 5, 1.1, 5, 1.1, 1.5, 0.2, 2]),
  '2': outline(3, [0, 0, 3, 0, 3, 3, 1, 3, 1, 4, 3, 4, 3, 5, 0, 5, 0, 2, 2, 2, 2, 1, 0, 1]),
  '3': outline(3, [0, 0, 3, 0, 3, 5, 0, 5, 0, 4, 2, 4, 2, 3, 0.7, 3, 0.7, 2, 2, 2, 2, 1, 0, 1]),
  '4': outline(3, [0, 0, 1, 0, 1, 2, 2, 2, 2, 0, 3, 0, 3, 5, 2, 5, 2, 3, 0, 3]),
  '5': outline(3, [0, 0, 3, 0, 3, 1, 1, 1, 1, 2, 3, 2, 3, 5, 0, 5, 0, 4, 2, 4, 2, 3, 0, 3]),
  '?': {
    w: 3,
    shapes: [
      box(1, 4, 1, 1),
      ...outline(3, [0, 0, 3, 0, 3, 2.6, 2, 2.6, 2, 3.4, 1, 3.4, 1, 1.7, 2, 1.7, 2, 0.9, 1, 0.9, 1, 1.6, 0, 1.6])
        .shapes,
    ],
  },
  '−': { w: 2.4, shapes: [box(0, 2, 2.4, 1)] },
  '+': { w: 2.8, shapes: [cross(1.4, 2.5, 1.4, 0.5)] },
  '×': { w: 2.6, shapes: [times(1.3, 2.5)] },
  '÷': { w: 2.4, shapes: [box(0.7, 4, 1, 1), box(0, 2, 2.4, 1), box(0.7, 0, 1, 1)] },
  '»': { w: 4.4, shapes: [chevron(0), chevron(2)] },
};

/** Between two letters, in grid squares. */
const GAP = 1.15;

/** A word of block letters centred on (cx, cy), `size` to half its height. */
function letters(word: string, cx: number, cy: number, size: number, accent: boolean): Mark[] {
  const glyphs = [...word].flatMap((ch) => GLYPHS[ch] ?? []);
  const wide = glyphs.reduce((sum, g) => sum + g.w + GAP, -GAP);
  let x = -wide / 2;
  return glyphs.flatMap((g) => {
    const left = x;
    x += g.w + GAP;
    const unit = g.shapes.map((s) => s.map(([u, v]) => [(left + u) / 2.5, (v - 2.5) / 2.5] as const));
    return extrude(unit, cx, cy, size, accent, accent ? 3.4 : 1.7, 0.26);
  });
}

/** What a power card says in a corner, in a log line or over a reactor. */
export function powerSign(kind: PowerSign, n: number): string {
  const SIGNS: Record<PowerSign, string> = {
    minus: `−${n}`,
    half: '÷2',
    double: '×2',
    skip: '»',
    blank: '?',
    full: '21',
    life: '+1',
  };
  return SIGNS[kind];
}

/** Whether a power card is drawn in the signal colour. */
export const isBright = (kind: PowerSign): boolean => ['double', 'full', 'blank', 'life'].includes(kind);

const CLIP = 9;
/** The clipped inner frame of the 100 by 140 sheet, and its two hatched bands. */
export function powerFrame(accent: boolean): Mark[] {
  const [l, t, r, b] = [7, 7, 93, 133];
  const ring: Poly = [
    [l + CLIP, t],
    [r - CLIP, t],
    [r, t + CLIP],
    [r, b - CLIP],
    [r - CLIP, b],
    [l + CLIP, b],
    [l, b - CLIP],
    [l, t + CLIP],
  ];
  const band = (from: number, to: number): Poly => box(34, from, 32, to - from);
  return [
    { d: pathOf(ring), role: 'frame', accent },
    ...[band(t, t + 6), band(b - 6, b)].flatMap((p): Mark[] => [
      { d: pathOf(p), role: 'frame', accent },
      { d: hatch(p, 60, 2.4), role: 'hatch', accent },
    ]),
  ];
}

/** A power card's face without its corner signs. */
export function powerArt(kind: PowerSign, n: number): Mark[] {
  const accent = isBright(kind);
  const word = powerSign(kind, n);
  if (kind === 'life')
    return [
      ...powerFrame(accent),
      ...extrude(SUIT_SHAPES.H, 50, 50, 19, true, 4),
      ...letters(word, 50, 97, 12, accent),
    ];
  return [...powerFrame(accent), ...letters(word, 50, 70, word.length > 1 ? 20 : 27, accent)];
}
