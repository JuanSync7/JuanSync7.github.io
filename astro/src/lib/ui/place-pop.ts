/** Where a pop-up opens beside the thing that opened it, so that all of it is in the window: under
 *  its anchor when it fits there, over it when it fits there instead, otherwise on the side with
 *  more room and pushed in from the window's edge. Across, it starts at the anchor and is pushed in
 *  from either edge. Pure, in window pixels, so a check can run it without a browser. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Placed {
  side: 'below' | 'above';
  x: number;
  y: number;
  /** The height the pop-up may take: the window less its edges, when it is taller than that. */
  maxH: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** `gap` is the space between anchor and pop-up, `edge` the least space kept from the window's edge. */
export function placePop(
  anchor: Box,
  pop: { w: number; h: number },
  view: { w: number; h: number },
  gap: number,
  edge: number,
): Placed {
  const maxH = view.h - 2 * edge;
  const h = Math.min(pop.h, maxH);
  const under = view.h - edge - (anchor.y + anchor.h + gap);
  const over = anchor.y - gap - edge;
  const side = h <= under || (h > over && under >= over) ? 'below' : 'above';
  const y = side === 'below' ? anchor.y + anchor.h + gap : anchor.y - gap - h;
  return {
    side,
    x: clamp(anchor.x, edge, view.w - edge - pop.w),
    y: clamp(y, edge, view.h - edge - h),
    maxH,
  };
}
