// The recording brush behind the ink selftest's tree check: it notes every stroke, line and
// dab a tree lays down. Each dab, and the start of each line, must touch wood already drawn
// (a stroke or an earlier line) or the root, or it is a leaf hanging in the air.
import type { Pt } from '../../src/figures/kit/brush';
import { Ink } from '../../src/figures/kit/inkpath';
import { noise2 } from '../../src/figures/kit/noise';
import { mulberry32, type Rng } from '../../src/figures/kit/rng';

class Stub {
  moveTo(): void {}
  lineTo(): void {}
  closePath(): void {}
  ellipse(): void {}
}
(globalThis as { Path2D?: unknown }).Path2D ??= Stub;
class Recorder extends Ink {
  wood: Pt[] = [];
  loose: string[] = [];
  constructor(
    readonly root: Pt,
    readonly tol: number,
  ) {
    super(noise2(mulberry32(1)));
    this.wood.push(root);
  }
  private near(p: Pt, d: number): boolean {
    return this.wood.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) <= d);
  }
  private add(pts: readonly Pt[]): void {
    pts.forEach((p, i) => {
      const q = pts[i + 1];
      this.wood.push(p);
      for (let t = 1; q && t < 6; t++) this.wood.push([p[0] + ((q[0] - p[0]) * t) / 6, p[1] + ((q[1] - p[1]) * t) / 6]);
    });
  }
  override stroke(pts: readonly Pt[]): void {
    this.add(pts);
  }
  override line(pts: readonly Pt[]): void {
    const first = pts[0];
    if (first && !this.near(first, this.tol * 0.5)) this.loose.push('a line starts in the air');
    this.add(pts);
  }
  override dab(x: number, y: number): void {
    if (!this.near([x, y], this.tol)) this.loose.push('a leaf hangs in the air');
  }
}
export type Tree = (k: Ink, rng: Rng, x: number, y: number, s: number) => void;
/** How many loose leaves or strands `tree` draws over `seeds` seeds. */
export const loose = (tree: Tree, seeds: number): number => {
  let n = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const k = new Recorder([100, 200], 0.15 * 60);
    tree(k, mulberry32(seed * 7919), 100, 200, 60);
    n += k.loose.length;
  }
  return n;
};
