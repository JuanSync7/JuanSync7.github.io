import { brush } from './brush';
import { PAGE, type Mark, type Look, type Pt } from './flipbook';
import { ink } from './ink';
import type { Noise2 } from './noise';

/** The flip-book as a thing, seen from the front and a little above: a booklet held by its stapled
 *  edge, the pages still to come bent back under a thumb, the pages already let go lying flat with
 *  the drawing on top, and one page falling between them with its drawing on it. Every sheet is a
 *  plate in the ground colour, so it hides what is behind it. */

/** How far a point across the page slides left and climbs on the screen: the view from above. */
const SHEAR = 0.28;
const DEPTH = 0.6;
const SPINE = 7;
/** The angle the thumb holds the waiting pages at. A page let go falls from here to flat. */
const HELD = (80 * Math.PI) / 180;
/** Room above the flat page for the bent pages and the thumb, in page units. */
const TOP = 86;
/** How far the falling page has come in the still frame: nearly down, its drawing readable. */
export const REST_TURN = 0.7;

export interface Pad {
  /** Canvas position of the page's near corner at the staples, and pixels per page unit. */
  x: number;
  y: number;
  s: number;
}
/** Where a point of a sheet (along it from the staples, across it from the near edge) is drawn. */
export type Place = (u: number, v: number) => Pt;

export function padFor(w: number, h: number): Pad {
  const left = SHEAR * PAGE.h + SPINE + 3;
  const tw = left + PAGE.w + 8;
  const th = TOP + DEPTH * PAGE.h + 20;
  const s = Math.min(w / tw, h / th);
  return { x: (w - tw * s) / 2 + left * s, y: (h - th * s) / 2 + (th - 12) * s, s };
}

/** A sheet lying flat, `drop` page units below the top of the pile. */
export function flat(pad: Pad, drop = 0): Place {
  return (u, v) => [pad.x + (u - SHEAR * v) * pad.s, pad.y - (DEPTH * v - drop) * pad.s];
}

/** A sheet bent up from the staples so its free edge stands at angle `a`: flat at the staples,
 *  curving to the edge, and a little shorter across as it bends. */
function bent(pad: Pad, a: number): Place {
  const reach = PAGE.w - 22 * Math.sin(a);
  const tx = reach * Math.cos(a);
  const tz = reach * Math.sin(a);
  return (u, v) => {
    const t = u / PAGE.w;
    const cu = (1 - t) * t * reach * (1 - 0.55 * Math.sin(a)) + t * t * tx;
    return [pad.x + (cu - SHEAR * v) * pad.s, pad.y - (t * t * tz + DEPTH * v) * pad.s];
  };
}

/** The page in the air, `p` of the way from the thumb (0) down onto the pile (1). It leaves the thumb
 *  fast and settles slowly, so most of its fall is spent nearly flat, where its drawing can be read. */
export const falling = (pad: Pad, p: number): Place => bent(pad, HELD * (1 - p) ** 2);

export function plate(ctx: CanvasRenderingContext2D, at: Place, edge: string, u0 = 0, u1: number = PAGE.w): void {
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
  ctx.fillStyle = ink.ground(1);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** The pile of pages already let go, its top page blank, and the stapled edge. `left` is the share
 *  of the book still to come (1 at page one): the pile grows as the held pages thin. */
export function drawPile(ctx: CanvasRenderingContext2D, pad: Pad, left: number): void {
  for (let k = 2 + Math.round((1 - left) * 4); k >= 1; k--) plate(ctx, flat(pad, k * 0.9), ink.line(0.26));
  const top = flat(pad);
  plate(ctx, top, ink.line(0.55));
  plate(ctx, top, ink.line(0.55), -SPINE, 0);
  ctx.strokeStyle = ink.line(0.9);
  for (const v of [0.26, 0.74]) {
    const a = top(-SPINE / 2, PAGE.h * v - 4);
    const b = top(-SPINE / 2, PAGE.h * v + 4);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
}

/** The pages still to come, bent back, and the thumb that holds their edges. */
export function drawHeld(ctx: CanvasRenderingContext2D, pad: Pad, left: number): void {
  for (let k = 1 + Math.round(left * 5); k >= 0; k--) plate(ctx, bent(pad, HELD + k * 0.035), ink.line(k ? 0.3 : 0.6));
}

export function drawThumb(ctx: CanvasRenderingContext2D, pad: Pad): void {
  const [x, y] = bent(pad, HELD)(PAGE.w, 20);
  const s = pad.s;
  ctx.beginPath();
  ctx.moveTo(x + 40 * s, y + 21 * s);
  ctx.bezierCurveTo(x + 16 * s, y + 17 * s, x - 7 * s, y + 8 * s, x - 5 * s, y - 2 * s);
  ctx.bezierCurveTo(x - 3 * s, y - 9 * s, x + 9 * s, y - 8 * s, x + 42 * s, y + 3 * s);
  ctx.fillStyle = ink.ground(1);
  ctx.fill();
  ctx.strokeStyle = ink.line(0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 9 * s, y - 6.5 * s);
  ctx.quadraticCurveTo(x - 1 * s, y - 5 * s, x - 2 * s, y + 2 * s);
  ctx.strokeStyle = ink.line(0.35);
  ctx.stroke();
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
 *  seen through the paper: faint, and never in the signal. A closed mark hides what is drawn before it. A mark too small to see is left out. */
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
