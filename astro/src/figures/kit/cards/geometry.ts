/** Playing-card art: the geometry every card and the table are drawn from. Points only; the
 *  renderer (components/games/cards) gives each role its colour from the page tokens. */

export type Pt = readonly [number, number];
export type Poly = readonly Pt[];

/** What a mark is, so the renderer can colour it: ink or the signal, outline, hatch or solid. */
export type Role = 'line' | 'wall' | 'hatch' | 'solid' | 'frame' | 'panel';

export interface Mark {
  d: string;
  role: Role;
  /** Drawn in the signal colour (hearts and diamonds, and the J of the monogram). */
  accent?: boolean;
}

const COS30 = Math.cos(Math.PI / 6);
/** The two horizontal axes of an isometric view, on a screen whose y runs down. */
export const ISO_LEFT: Pt = [COS30, 0.5];
export const ISO_RIGHT: Pt = [COS30, -0.5];

const r1 = (n: number): number => Math.round(n * 10) / 10;

export function pathOf(poly: Poly, close = true): string {
  return poly.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('') + (close ? 'Z' : '');
}

export const shift = (poly: Poly, dx: number, dy: number): Poly => poly.map(([x, y]) => [x + dx, y + dy] as const);

/** Stand a flat shape (unit coordinates) on the left wall of an isometric view. */
export function onWall(poly: Poly, cx: number, cy: number, size: number): Poly {
  return poly.map(([x, y]) => [cx + size * x * ISO_LEFT[0], cy + size * (y + x * ISO_LEFT[1])] as const);
}

/** Parallel pen strokes across a shape. Lines sit on one sheet-wide ruling (offsets are whole
 *  multiples of `gap`), so two overlapping shapes hatched alike share the same strokes. */
export function hatch(poly: Poly, angleDeg: number, gap: number): string {
  const a = (angleDeg * Math.PI) / 180;
  const dir: Pt = [Math.cos(a), Math.sin(a)];
  const nrm: Pt = [-dir[1], dir[0]];
  const offs = poly.map(([x, y]) => x * nrm[0] + y * nrm[1]);
  const lo = Math.ceil(Math.min(...offs) / gap);
  const hi = Math.floor(Math.max(...offs) / gap);
  let d = '';
  for (let k = lo; k <= hi; k++) {
    const o = k * gap + 0.01;
    const hits: number[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      if (!p || !q) continue;
      const op = p[0] * nrm[0] + p[1] * nrm[1] - o;
      const oq = q[0] * nrm[0] + q[1] * nrm[1] - o;
      if (op > 0 === oq > 0) continue;
      const t = op / (op - oq);
      const x = p[0] + (q[0] - p[0]) * t;
      const y = p[1] + (q[1] - p[1]) * t;
      hits.push(x * dir[0] + y * dir[1]);
    }
    hits.sort((m, n) => m - n);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const s = hits[i];
      const e = hits[i + 1];
      if (s === undefined || e === undefined || e - s < 0.4) continue;
      const at = (along: number): string => `${r1(o * nrm[0] + along * dir[0])} ${r1(o * nrm[1] + along * dir[1])}`;
      d += `M${at(s)}L${at(e)}`;
    }
  }
  return d;
}

/** An isometric box standing on its base point: top, left face and right face, with the right
 *  face in shade (close hatching) and the left in half shade. */
export function isoBox(cx: number, base: number, half: number, height: number, accent: boolean): Mark[] {
  const lx = half * COS30;
  const ly = half * 0.5;
  const top = base - height;
  const topFace: Poly = [
    [cx, top - 2 * ly],
    [cx + lx, top - ly],
    [cx, top],
    [cx - lx, top - ly],
  ];
  const left: Poly = [
    [cx - lx, top - ly],
    [cx, top],
    [cx, base],
    [cx - lx, base - ly],
  ];
  const right: Poly = [
    [cx, top],
    [cx + lx, top - ly],
    [cx + lx, base - ly],
    [cx, base],
  ];
  return [
    { d: pathOf(left), role: 'line', accent },
    { d: pathOf(right), role: 'line', accent },
    { d: pathOf(topFace), role: 'line', accent },
    { d: hatch(right, -30, 1.5), role: 'hatch', accent },
    { d: hatch(left, 90, 3.2), role: 'hatch', accent },
  ];
}
