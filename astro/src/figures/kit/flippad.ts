import { brush } from './brush';
import { PAGE, type Mark, type Look, type Pt } from './flipbook';
import { ink } from './ink';
import type { Noise2 } from './noise';

/** The flip-book as a thing, seen from the front and a little above: a booklet stapled along one
 *  edge. The pages still to come are lifted by their free edge as one stack: they bend in a single
 *  smooth curve, tightest at the staples and straight at the edge, and stay nested, so only their
 *  edges are staggered. The pages already let go lie flat in a block with the drawing on top, and
 *  one page falls between the two, drawn as its outline alone so the drawing under it stays whole. A sheet keeps its length when it bends,
 *  and every sheet is a plate in the ground colour, so it hides what is behind it. */

/** How far a point across the page slides and climbs on the screen: the view from above. The slide is
 *  to the right, the view from the stapled side, so the lifted stack leans away from the drawing
 *  and covers only the strip of page beside the staples. */
const SHEAR = -0.12;
const DEPTH = 0.6;
const SPINE = 7;
/** The binding margin: blank paper between the staples and the drawing. The lifted stack bends over
 *  it, so the bend covers the margin and leaves the drawing in view. */
const GUTTER = 30;
/** How far round the lifted stack is bent, the angle between its free edge and the table. A page
 *  let go falls from here to flat. Each page above it in the stack is bent `NEST` further, which
 *  keeps the stack closed at the staples and staggers its edges. */
const HELD = 1.0;
const NEST = 0.012;
/** How much further the stack is lifted while a thumb is on the book, to clear the page being read. */
const LIFT = 0.18;
const STEPS = 24;
/** Room above the flat page for the standing pages, in page units. */
const TOP = 100;
/** How far the falling page has come in the still frame: clear of the stack, well above the drawing. */
export const REST_TURN = 0.3;

export interface Pad {
  /** Canvas position of the page's near corner at the staples, and pixels per page unit. */
  x: number;
  y: number;
  s: number;
}
/** Where a point of a sheet (along it from the staples, across it from the near edge) is drawn. */
export type Place = (u: number, v: number) => Pt;

export function padFor(w: number, h: number): Pad {
  const left = GUTTER + SPINE + 6;
  const tw = left + PAGE.w - SHEAR * PAGE.h + 8;
  const th = TOP + DEPTH * PAGE.h + 20;
  const s = Math.min(w / tw, h / th);
  return { x: (w - tw * s) / 2 + left * s, y: (h - th * s) / 2 + (th - 12) * s, s };
}

/** A sheet lying flat, `drop` page units below the top of the block. */
export function flat(pad: Pad, drop = 0): Place {
  return (u, v) => [pad.x + (u - SHEAR * v) * pad.s, pad.y - (DEPTH * v - drop) * pad.s];
}

/** A sheet lifted by its free edge until that edge stands at angle `a`: it bends as a strip held at
 *  one end and pushed at the other does, most at the staples and not at all at the edge. Its profile
 *  is walked in equal steps, so the sheet is as long bent as it is flat. */
function bent(pad: Pad, a: number): Place {
  const xs = [-GUTTER];
  const zs = [0];
  const ds = (PAGE.w + GUTTER) / STEPS;
  for (let k = 0; k < STEPS; k++) {
    const t = (k + 0.5) / STEPS;
    const turn = a * t * (2 - t);
    xs.push((xs[k] ?? 0) + Math.cos(turn) * ds);
    zs.push((zs[k] ?? 0) + Math.sin(turn) * ds);
  }
  return (u, v) => {
    const f = Math.min(STEPS, Math.max(0, (u + GUTTER) / ds));
    const k = Math.min(STEPS - 1, Math.floor(f));
    const x = (xs[k] ?? 0) + ((xs[k + 1] ?? 0) - (xs[k] ?? 0)) * (f - k);
    const z = (zs[k] ?? 0) + ((zs[k + 1] ?? 0) - (zs[k] ?? 0)) * (f - k);
    return [pad.x + (x - SHEAR * v) * pad.s, pad.y - (z + DEPTH * v) * pad.s];
  };
}

/** The page in the air, `p` of the way from standing (0) down onto the block (1). It leaves fast
 *  and settles slowly, so most of its fall is spent nearly flat, where its drawing can be read. */
export const falling = (pad: Pad, p: number, lift = 0): Place => bent(pad, (HELD + LIFT * lift) * (1 - p) ** 2);

/** A sheet as a plate that hides what is behind it, or with `solid` false as its outline alone. */
export function plate(
  ctx: CanvasRenderingContext2D,
  at: Place,
  edge: string,
  solid = true,
  u0 = -GUTTER,
  u1: number = PAGE.w,
): void {
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const [x, y] = at(u0 + ((u1 - u0) * i) / 10, 0);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = 10; i >= 0; i--) {
    const [x, y] = at(u0 + ((u1 - u0) * i) / 10, PAGE.h);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (solid) {
    ctx.fillStyle = ink.ground(1);
    ctx.fill();
  }
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** The block of pages already let go, its top page blank, and the stapled edge. `left` is the share
 *  of the book still to come (1 at page one): the block thickens as the standing pages thin. */
export function drawPile(ctx: CanvasRenderingContext2D, pad: Pad, left: number): void {
  for (let k = 3 + Math.round((1 - left) * 7); k >= 1; k--)
    plate(ctx, flat(pad, k * 0.8), ink.line(0.3), true, -GUTTER - SPINE);
  const top = flat(pad);
  plate(ctx, top, ink.line(0.6));
  plate(ctx, top, ink.line(0.6), true, -GUTTER - SPINE, -GUTTER);
  ctx.strokeStyle = ink.line(0.9);
  for (const v of [0.26, 0.74]) {
    const a = top(-GUTTER - SPINE / 2, PAGE.h * v - 4);
    const b = top(-GUTTER - SPINE / 2, PAGE.h * v + 4);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
}

/** The stack of pages still to come, lifted and bent as one. It is seen from above, so its outer
 *  page is the face that shows and the rest lie under it, their edges stepping out below; the next
 *  page to fall is the lowest. */
export function drawHeld(ctx: CanvasRenderingContext2D, pad: Pad, left: number, lift = 0): void {
  const n = 3 + Math.round(left * 9);
  for (let k = 0; k <= n; k++) plate(ctx, bent(pad, HELD + LIFT * lift + k * NEST), ink.line(k === n ? 0.7 : 0.4));
}

/** A line through `pts`, rounded at each point the way a hand draws it. */
function trace(ctx: CanvasRenderingContext2D, pts: readonly Pt[], closed: boolean): void {
  const n = pts.length;
  const at = (i: number): Pt => pts[((i % n) + n) % n] ?? [0, 0];
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ctx.beginPath();
  const start = closed ? mid(at(-1), at(0)) : at(0);
  ctx.moveTo(start[0], start[1]);
  for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
    const m = mid(at(i), at(i + 1));
    ctx.quadraticCurveTo(at(i)[0], at(i)[1], m[0], m[1]);
  }
  if (closed) ctx.closePath();
  else ctx.lineTo(at(n - 1)[0], at(n - 1)[1]);
}

/** One page's marks, laid on a sheet by `at`, in the strip's look. `ghost` 0..1 draws it as a page
 *  seen through the paper: faint, never in the signal, and without the marks that do not move. A closed mark hides what is drawn before it. A mark too small to see is left out. */
export function drawMarks(
  ctx: CanvasRenderingContext2D,
  pad: Pad,
  at: Place,
  marks: readonly Mark[],
  look: Look,
  noise: Noise2,
  ghost = 0,
): void {
  marks.forEach((m, k) => {
    if (ghost > 0 && m.fixed) return;
    const pts = m.pts.map(([px, py]) => at(px, PAGE.h - py));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < 0.8 * pad.s) return;
    const tone = ghost > 0 ? ink.line(0.34 * ghost) : m.signal ? ink.signal(1) : ink.line(0.85);
    if (look === 'brush' && !m.closed) {
      ctx.fillStyle = tone;
      brush(ctx, pts, { width: 2.6 * pad.s, noise, wobble: 0.3, seed: k * 3.7 });
      return;
    }
    trace(ctx, pts, !!m.closed);
    if (m.closed && ghost === 0) {
      ctx.fillStyle = ink.ground(1);
      ctx.fill();
    }
    ctx.strokeStyle = tone;
    ctx.stroke();
  });
}
