// One source: JuanSync7/frontend-kit, bricks/src (@juansync7/bricks). A project's copy is synced from it, never edited.
/** The standard LEGO build animation, shared by every LEGO figure: the base (order 0) is there
 *  from the first frame and never moves; each piece drops onto the studs below it in its turn;
 *  sub-assemblies build upright on their own pad and then lift, rotate, and click (`dockAt`) onto
 *  their parent joint; the finished model holds; then everything reverses last-on-first-off. */
export interface Timeline {
  build: number;
  hold: number;
  tear: number;
  rest: number;
  /** How long one piece takes to drop on, and to lift off. */
  press: number;
  lift: number;
  /** How far above its place a piece appears, in world units. */
  drop: number;
}

export const loopOf = (t: Timeline): number => t.build + t.hold + t.tear + t.rest;
/** A time in the loop at which the model stands finished. */
export const finishedAt = (t: Timeline): number => t.build + t.hold / 2;

const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (x: number): number => x * x * (3 - 2 * x);

/** Height above its place of a piece with build `order` at u seconds into the loop, or null
 *  while it is off the table. */
export function liftAt(order: number, u: number, t: Timeline): number | null {
  if (order === 0) return 0;
  if (u < t.build + t.hold) {
    const k = clamp((u - order * (t.build - t.press)) / t.press);
    return k <= 0 ? null : (1 - k * k) * t.drop;
  }
  const k = clamp((u - t.build - t.hold - (1 - order) * (t.tear - t.lift)) / t.lift);
  return k >= 1 ? null : k * k * t.drop * 2.2;
}

/** Progress (0 = upright on build pad, 1 = clicked onto parent joint) for a sub-assembly's `dock` window. */
export function dockAt(dock: [number, number] | undefined, u: number, t: Timeline): number {
  if (!dock) return 1;
  const [d0, d1] = dock;
  if (u < t.build + t.hold) {
    const u0 = d0 * (t.build - t.press) + t.press;
    const u1 = Math.max(u0 + Math.min(0.6, t.press), d1 * (t.build - t.press) + t.press);
    return smooth(clamp((u - u0) / Math.max(1e-3, u1 - u0)));
  }
  const u0 = t.build + t.hold + (1 - d1) * (t.tear - t.lift);
  const u1 = Math.max(u0 + Math.min(0.5, t.lift), t.build + t.hold + (1 - d0) * (t.tear - t.lift));
  return 1 - smooth(clamp((u - u0) / Math.max(1e-3, u1 - u0)));
}
