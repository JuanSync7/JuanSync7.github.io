import { brush } from './brush';
import { PAGE, type Mark, type Look, type Pt } from './flipbook';
import { ink } from './ink';
import type { Noise2 } from './noise';

/** The flip-book as a thing: a small pad stapled down its left edge, the pages still to come stacked
 *  under the one showing, the pages already let go bent back over the staples, and one page in the
 *  air. Every sheet is a plate in the ground colour, so it hides what is under it. */

/** Room round the page, in page units: the bent-back pages on the left, the stack right and below. */
const ROOM = { left: 30, right: 8, top: 20, bottom: 8 } as const;
const SPINE = 6;
/** The angle a let-go page ends at, past upright: it comes to rest on the bent-back pages. */
const REST = (100 * Math.PI) / 180;
const LIFT = 16;
/** The pose in which the still frame holds its turning page: nearly upright, clear of the drawing. */
export const REST_TURN = 0.8;

export interface Pad {
  /** Canvas position of the page's top-left corner, and pixels per page unit. */
  x: number;
  y: number;
  s: number;
}

export function padFor(w: number, h: number): Pad {
  const tw = ROOM.left + PAGE.w + ROOM.right;
  const th = ROOM.top + PAGE.h + ROOM.bottom;
  const s = Math.min(w / tw, h / th);
  return { x: (w - tw * s) / 2 + ROOM.left * s, y: (h - th * s) / 2 + ROOM.top * s, s };
}

function plate(ctx: CanvasRenderingContext2D, edge: string): void {
  ctx.fillStyle = ink.ground(1);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** A sheet bound at the spine with its free edge `p` of the way over (0 flat on the pad, 1 at rest
 *  on the bent-back pages). `back` pushes a bent-back sheet further down the pile. */
export function sheet(ctx: CanvasRenderingContext2D, pad: Pad, p: number, edge: string, back = 0): void {
  const a = p * REST;
  const fx = PAGE.w * Math.cos(a) - back * 5;
  const up = LIFT * Math.sin(a) - back * 3.5;
  const bend = 9 * Math.sin(a);
  const X = (x: number): number => pad.x + x * pad.s;
  const Y = (y: number): number => pad.y + y * pad.s;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0));
  ctx.quadraticCurveTo(X(fx * 0.5), Y(-up * 0.5 - bend), X(fx), Y(-up));
  ctx.lineTo(X(fx), Y(PAGE.h - up));
  ctx.quadraticCurveTo(X(fx * 0.5), Y(PAGE.h - up * 0.5 - bend), X(0), Y(PAGE.h));
  ctx.closePath();
  plate(ctx, edge);
}

/** The pad under the drawing. `left` is the share of the book still to come (1 at page one): it
 *  thins the stack, and what leaves the stack joins the pages bent back over the staples. */
export function drawPad(ctx: CanvasRenderingContext2D, pad: Pad, left: number): void {
  const { x, y, s } = pad;
  for (let k = 2 + Math.round(left * 4); k >= 1; k--) {
    ctx.beginPath();
    ctx.rect(x + k * 0.9 * s, y + k * 0.9 * s, PAGE.w * s, PAGE.h * s);
    plate(ctx, ink.line(0.26));
  }
  ctx.beginPath();
  ctx.rect(x, y, PAGE.w * s, PAGE.h * s);
  plate(ctx, ink.line(0.55));
  for (let k = Math.round((1 - left) * 3); k >= 1; k--) sheet(ctx, pad, 1, ink.line(0.3), k);
  ctx.beginPath();
  ctx.rect(x - SPINE * s, y, SPINE * s, PAGE.h * s);
  ctx.fillStyle = ink.face(1);
  ctx.fill();
  ctx.strokeStyle = ink.line(0.55);
  ctx.stroke();
  ctx.strokeStyle = ink.line(0.9);
  for (const sy of [0.26, 0.74]) {
    ctx.beginPath();
    ctx.moveTo(x - SPINE * 0.5 * s, y + (PAGE.h * sy - 3) * s);
    ctx.lineTo(x - SPINE * 0.5 * s, y + (PAGE.h * sy + 3) * s);
    ctx.stroke();
  }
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

/** One page's marks in the strip's look. `ghost` 0..1 draws it as a page seen through the paper:
 *  faint, and never in the signal. A mark too small to see (a leaf not yet grown) is left out. */
export function drawMarks(
  ctx: CanvasRenderingContext2D,
  pad: Pad,
  marks: readonly Mark[],
  look: Look,
  noise: Noise2,
  ghost = 0,
): void {
  marks.forEach((m, k) => {
    const pts = m.pts.map(([px, py]): Pt => [pad.x + px * pad.s, pad.y + py * pad.s]);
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
    ctx.strokeStyle = tone;
    ctx.stroke();
  });
}
