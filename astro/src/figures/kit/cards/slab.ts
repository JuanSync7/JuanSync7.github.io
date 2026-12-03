import { hatch, ISO_LEFT, ISO_RIGHT, onWall, pathOf, shift, type Mark, type Poly } from './geometry';
import { isRed, SUIT_SHAPES, type SuitId } from './suits';

/** A slab's thickness, as a share of its size, unless a piece asks for another. */
const DEPTH = 0.5;

/** Where a flat shape lands as the front face of a slab centred on a point: detail drawn on a
 *  slab's face is placed with this. */
export function frontFace(shape: Poly, cx: number, cy: number, size: number, thick = DEPTH): Poly {
  const depth = size * thick;
  return onWall(shape, cx - (depth * ISO_RIGHT[0]) / 2, cy - (depth * ISO_RIGHT[1]) / 2, size);
}

/** Flat shapes stood on the left wall of an isometric view and given thickness along the right
 *  axis, drawn as the stacked contour lines of a pen drawing, with the front face hatched. */
export function extrude(
  shapes: readonly Poly[],
  cx: number,
  cy: number,
  size: number,
  accent: boolean,
  gap: number,
  thick = DEPTH,
  slope = 60,
): Mark[] {
  const depth = size * thick;
  const layers = Math.max(2, Math.round(depth / 1.6));
  const marks: Mark[] = [];
  for (const shape of shapes) {
    const face = frontFace(shape, cx, cy, size, thick);
    for (let k = layers; k >= 1; k--) {
      const f = (k / layers) * depth;
      marks.push({ d: pathOf(shift(face, f * ISO_RIGHT[0], f * ISO_RIGHT[1])), role: 'wall', accent });
    }
    marks.push({ d: pathOf(face), role: 'line', accent });
    marks.push({ d: hatch(face, slope, gap), role: 'hatch', accent });
  }
  return marks;
}

/** One suit as a standing slab. A black suit's face is hatched dark; a red one is left open, in
 *  the signal. */
export function slab(suit: SuitId, cx: number, cy: number, size: number): Mark[] {
  const accent = isRed(suit);
  return extrude(
    SUIT_SHAPES[suit],
    cx,
    cy,
    size,
    accent,
    accent ? Math.max(1.6, size * 0.2) : Math.max(0.9, size * 0.085),
  );
}

/** The shadow a standing piece throws on the sheet: a hatched lozenge on the ground plane. */
export function shadow(cx: number, cy: number, half: number): Mark {
  const a = half * ISO_LEFT[0];
  const lozenge: Poly = [
    [cx - a, cy],
    [cx, cy - half * 0.5],
    [cx + a * 1.2, cy + half * 0.25],
    [cx + a * 0.5, cy + half * 0.75],
  ];
  return { d: hatch(lozenge, 0, 1.7), role: 'hatch' };
}
