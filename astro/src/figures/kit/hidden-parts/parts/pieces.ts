// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Pen, Tier, V3 } from '../pen.ts';

/** Pieces several parts are built from. They are not parts of their own: a scene places a part, and a part
 *  draws these inside its own objects. */

/** Four square legs `s` wide under a top from (x0, z0) to (x1, z1), from the floor to `y`. */
export function legs(k: Pen, x0: number, z0: number, x1: number, z1: number, y: number, s = 0.04): void {
  for (const x of [x0, x1 - s]) for (const z of [z0, z1 - s]) k.box(x, 0, z, x + s, y, z + s);
}

/** A padlock hung on a face that looks along +x (yaw 0) or +z (yaw -π/2), its body's top centre at `at`:
 *  a body, its shackle and the keyhole. */
export function padlock(k: Pen, at: V3, yaw: number, s: number, tier: 'hot' | 'edge'): void {
  k.at(at, yaw, () => {
    k.box(0, -0.13 * s, -0.06 * s, 0.035 * s, 0, 0.06 * s, { tier });
    k.at([0.0175 * s, 0, 0], Math.PI / 2, () => k.torus(0, 0, 0, 0.042 * s, 0.009 * s, { tier }));
    k.circle([0.036 * s, -0.07 * s, 0], 0.012 * s, 'x', tier === 'hot' ? 'hot' : 'soft', 12);
  });
}

/** A drawer's front on a face at x (looking along +x), from height a to b and z0 to z1: the panel, its
 *  pull and the label holder above the pull. */
export function drawerFront(k: Pen, x: number, a: number, b: number, z0: number, z1: number): void {
  k.box(x - 0.03, a, z0, x, b, z1);
  const mid = (z0 + z1) / 2;
  k.box(x, b - 0.1, mid - 0.1, x + 0.025, b - 0.075, mid + 0.1);
  k.rect('x', x + 0.001, b - 0.06, mid - 0.06, b - 0.025, mid + 0.06, 'soft');
}

/** Lines across a face at x, from z0 to z1, one every `step` down from y: vents, slots, ruling. */
export function slatsX(
  k: Pen,
  x: number,
  y: number,
  step: number,
  n: number,
  z0: number,
  z1: number,
  tier: Tier,
): void {
  for (let i = 0; i < n; i++) k.line([[x, y - i * step, z0], [x, y - i * step, z1]], tier); // prettier-ignore
}
