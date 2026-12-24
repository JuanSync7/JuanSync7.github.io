// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Axis, Ink, Pen, Tier, V3 } from './pen.ts';

/** A pen that draws nothing and measures: the box in world space of every solid and line a part or a scene
 *  draws, which object or mover it belongs to, and its tier. The checks run on it, so they need no 3D
 *  library. A solid's box is the box of its own bounds turned into the world, so it is never smaller than
 *  the solid (a turned solid's is a little larger). */

export type Aabb = [number, number, number, number, number, number];
export interface Mark {
  obj: string;
  /** The mover it is drawn in, or null for a still part. */
  mover: string | null;
  solid: boolean;
  tier: Tier;
  fill: string;
  box: Aabb;
}

/** An affine transform as 12 numbers, row by row: [r00 r01 r02 tx, r10 r11 r12 ty, r20 r21 r22 tz]. */
type M = number[];
const ID: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const g = (m: M, i: number): number => m[i] ?? 0;

function mul(a: M, b: M): M {
  const out: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      out.push(
        g(a, r * 4) * g(b, c) +
          g(a, r * 4 + 1) * g(b, 4 + c) +
          g(a, r * 4 + 2) * g(b, 8 + c) +
          (c === 3 ? g(a, r * 4 + 3) : 0),
      );
  return out;
}

const rotY = (t: number): M => [Math.cos(t), 0, Math.sin(t), 0, 0, 1, 0, 0, -Math.sin(t), 0, Math.cos(t), 0];
const rotX = (t: number): M => [1, 0, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, 0, Math.sin(t), Math.cos(t), 0];
const rotZ = (t: number): M => [Math.cos(t), -Math.sin(t), 0, 0, Math.sin(t), Math.cos(t), 0, 0, 0, 0, 1, 0];
const move = (p: V3): M => [1, 0, 0, p[0], 0, 1, 0, p[1], 0, 0, 1, p[2]];

export function apply(m: M, p: V3): V3 {
  return [
    g(m, 0) * p[0] + g(m, 1) * p[1] + g(m, 2) * p[2] + g(m, 3),
    g(m, 4) * p[0] + g(m, 5) * p[1] + g(m, 6) * p[2] + g(m, 7),
    g(m, 8) * p[0] + g(m, 9) * p[1] + g(m, 10) * p[2] + g(m, 11),
  ];
}

/** The box round points. */
export function boxOf(pts: readonly V3[]): Aabb {
  const b: Aabb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of pts)
    for (let i = 0; i < 3; i++) {
      b[i] = Math.min(b[i] ?? 0, p[i] ?? 0);
      b[i + 3] = Math.max(b[i + 3] ?? 0, p[i] ?? 0);
    }
  return b;
}

export const cornersOf = (b: readonly number[]): V3[] => {
  const out: V3[] = [];
  for (const x of [b[0] ?? 0, b[3] ?? 0])
    for (const y of [b[1] ?? 0, b[4] ?? 0]) for (const z of [b[2] ?? 0, b[5] ?? 0]) out.push([x, y, z]);
  return out;
};

export class MeasurePen implements Pen {
  readonly marks: Mark[] = [];
  readonly movers: { name: string; pivot: V3 }[] = [];
  readonly objects = new Set<string>();
  private stack: M[] = [ID];
  private obj = '';
  private mover: string | null = null;
  private pivot: V3 = [0, 0, 0];

  private get m(): M {
    return this.stack[this.stack.length - 1] ?? ID;
  }

  private mark(local: Aabb, solid: boolean, tier: Tier, fill: string): void {
    const pts = cornersOf(local).map((p) => apply(this.m, p));
    const box = boxOf(pts.map((p): V3 => [p[0] + this.pivot[0], p[1] + this.pivot[1], p[2] + this.pivot[2]]));
    this.marks.push({ obj: this.obj, mover: this.mover, solid, tier, fill, box });
  }

  private solid(local: Aabb, ink?: Ink): void {
    this.mark(local, true, ink?.tier ?? 'edge', ink?.fill ?? 'ground');
  }

  object(name: string, draw: () => void): void {
    const was = this.obj;
    this.obj = name;
    this.objects.add(name);
    draw();
    this.obj = was;
  }

  at(at: V3, yaw: number, draw: () => void, pitch = 0, roll = 0): void {
    this.stack.push(mul(this.m, mul(move(at), mul(rotY(yaw), mul(rotX(pitch), rotZ(roll))))));
    draw();
    this.stack.pop();
  }

  moving(name: string, pivot: V3, draw: () => void): void {
    const [wasMover, wasPivot] = [this.mover, this.pivot];
    this.movers.push({ name, pivot });
    [this.mover, this.pivot] = [name, pivot];
    this.stack.push(ID);
    this.object(name, draw);
    this.stack.pop();
    [this.mover, this.pivot] = [wasMover, wasPivot];
  }

  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, ink?: Ink): void {
    this.solid([Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], ink); // prettier-ignore
  }

  cyl(x: number, y: number, z: number, r: number, h: number, ink?: Ink & { r2?: number }): void {
    const R = Math.max(r, ink?.r2 ?? r);
    this.solid([x - R, y, z - R, x + R, y + h, z + R], ink);
  }

  lathe(x: number, y: number, z: number, profile: [number, number][], ink?: Ink): void {
    const R = Math.max(...profile.map(([r]) => r));
    const hs = profile.map(([, h]) => h);
    this.solid([x - R, y + Math.min(...hs), z - R, x + R, y + Math.max(...hs), z + R], ink);
  }

  ball(x: number, y: number, z: number, r: number, ink?: Ink): void {
    this.solid([x - r, y - r, z - r, x + r, y + r, z + r], ink);
  }

  torus(x: number, y: number, z: number, R: number, r: number, ink?: Ink): void {
    this.solid([x - R - r, y - R - r, z - r, x + R + r, y + R + r, z + r], ink);
  }

  tube(pts: V3[], r: number, ink?: Ink): void {
    const b = boxOf(pts);
    this.solid([b[0] - r, b[1] - r, b[2] - r, b[3] + r, b[4] + r, b[5] + r], ink);
  }

  slab(outline: [number, number][], z0: number, z1: number, ink?: Ink): void {
    const b = boxOf(outline.map(([x, y]): V3 => [x, y, z0]));
    this.solid([b[0], b[1], Math.min(z0, z1), b[3], b[4], Math.max(z0, z1)], ink);
  }

  line(pts: V3[], tier: Tier = 'soft'): void {
    this.mark(boxOf(pts), false, tier, 'none');
  }

  circle(c: V3, r: number, axis: Axis, tier: Tier = 'soft'): void {
    const d: V3 = [axis === 'x' ? 0 : r, axis === 'y' ? 0 : r, axis === 'z' ? 0 : r];
    this.mark([c[0] - d[0], c[1] - d[1], c[2] - d[2], c[0] + d[0], c[1] + d[1], c[2] + d[2]], false, tier, 'none');
  }

  rect(axis: Axis, at: number, a0: number, b0: number, a1: number, b1: number, tier: Tier = 'soft'): void {
    const p = (a: number, b: number): V3 => (axis === 'x' ? [at, a, b] : axis === 'y' ? [a, at, b] : [a, b, at]);
    this.mark(boxOf([p(a0, b0), p(a1, b1)]), false, tier, 'none');
  }
}

/** The box round marks. */
export const boundsOf = (marks: readonly Mark[]): Aabb => boxOf(marks.flatMap((m) => cornersOf(m.box)));
