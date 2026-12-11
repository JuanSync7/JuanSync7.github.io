// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.

/** The pen a part draws with: the calls of a 3D isometric hidden-line drawing kernel, in metres, y up.
 *  This package never draws by itself; a host hands it a pen whose calls match these (the site's
 *  `Sketch` in `kit/drawing/monoline.ts` does, by shape), so a part needs nothing of the host's but this. */

export type V3 = [number, number, number];
/** Line brightness: outlines, detail, what recedes, and the signal (the one working thing). */
export type Tier = 'edge' | 'soft' | 'faint' | 'hot';
/** A solid's plate: the ground colour, the signal colour (the working thing), or none (glass). */
export type Fill = 'ground' | 'signal' | 'none';
export interface Ink {
  fill?: Fill;
  tier?: Tier;
}
export type Axis = 'x' | 'y' | 'z';

export interface Pen {
  /** Everything drawn inside `draw` belongs to object `name`; parts of two objects may touch, never overlap. */
  object(name: string, draw: () => void, opts?: { union?: boolean }): void;
  /** Draws in a frame at `at`, turned `yaw` about the vertical, then `pitch` about x and `roll` about z. */
  at(at: V3, yaw: number, draw: () => void, pitch?: number, roll?: number): void;
  /** Parts that move, drawn about `pivot` in the world's axes and handed back as their own group. */
  moving(name: string, pivot: V3, draw: () => void, opts?: { union?: boolean }): void;
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, ink?: Ink): void;
  /** An upright cylinder standing on (x, y, z); a cone with `r2` at the top. */
  cyl(x: number, y: number, z: number, r: number, h: number, ink?: Ink & { r2?: number; n?: number }): void;
  /** A solid of revolution about the vertical through (x, y, z): profile points [radius, height]. */
  lathe(x: number, y: number, z: number, profile: [number, number][], ink?: Ink & { n?: number }): void;
  ball(x: number, y: number, z: number, r: number, ink?: Ink): void;
  /** A ring of tube in the x-y plane of the current frame. */
  torus(x: number, y: number, z: number, R: number, r: number, ink?: Ink): void;
  tube(pts: V3[], r: number, ink?: Ink & { sharp?: boolean }): void;
  /** A flat outline (x, y) pulled along z from z0 to z1. */
  slab(outline: [number, number][], z0: number, z1: number, ink?: Ink): void;
  /** A line with no solid: a detail on a face, drawn a hair (1 mm) proud of it. */
  line(pts: V3[], tier?: Tier): void;
  circle(c: V3, r: number, axis: Axis, tier?: Tier, n?: number): void;
  /** A rectangle of line in the plane normal to `axis` at `at`: (a, b) are the other two axes in order. */
  rect(axis: Axis, at: number, a0: number, b0: number, a1: number, b1: number, tier?: Tier): void;
}
