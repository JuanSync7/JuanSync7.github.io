import { FALLOFF, FILL, OPEN, fmt, inkAt, norm, reach, spacing, taper, width, type Scene, type V2 } from './inkbevel';

/** The parts of a pen-and-ink box that sit outside its bevel's faces: the shadow it casts on the page, and
 *  the pool of deep ink in its darkest corner (inkbevel.ts draws the faces). */

/** The shadow a raised box `w` by `h` casts `drop` pixels away from its scene's key, as strokes with
 *  their tone and ink. */
export function castShadow(w: number, h: number, drop: number, scene: Scene): [number, number, string][] {
  const out: [number, number, string][] = [];
  const add = (list: [number, number, string][]): void => {
    out.push(...list);
  };
  const world = (p: V2): V2 => [p[0] + scene.at[0], p[1] + scene.at[1]];
  // The cast shadow, as the card throws its own: the box's outline moved `drop` pixels away from the key.
  // Lines run parallel to the box's edge and step out across the ground, each lighter than the one
  // before, darkest where the shadow leaves the box; near the box a second layer crosses them.
  const mid = world([w / 2, h / 2]);
  const away = norm([mid[0] - scene.key[0], mid[1] - scene.key[1], 0]);
  const [ax, ay] = [away[0], away[1]];
  const shade = (p: V2, out: number): number =>
    Math.min(FILL, (0.72 + FALLOFF * reach(world(p), scene)) * (1 - 0.8 * out));
  const step = spacing(OPEN) * 0.8;
  for (let d = step / 2; d < drop; d += step) {
    const out = d / drop;
    // Along the bottom edge, and up the right edge, each line set d further away from the key.
    const lines: [V2, V2][] = [
      [
        [ax * d + 2, h + ay * d],
        [w + ax * d, h + ay * d],
      ],
      [
        [w + ax * d, h + ay * d],
        [w + ax * d, ay * d + 2],
      ],
    ];
    for (const [a, z] of lines) {
      const t = shade(z, out);
      const ink = inkAt(t);
      if (ink >= 0.04) add([[t, ink, taper(a, z, width(t) * 0.7)]]);
    }
  }
  // The cross layer: short strokes across the shadow's inner half, from the box's edge outward.
  const t = shade([w, h], 0.2);
  for (let u = 4; u < w; u += step * 1.4)
    add([[t, inkAt(t), taper([u, h], [u + ax * drop * 0.5, h + ay * drop * 0.5], width(t) * 0.6)]]);
  for (let v = 4; v < h; v += step * 1.4)
    add([[t, inkAt(t), taper([w, v], [w + ax * drop * 0.5, v + ay * drop * 0.5], width(t) * 0.6)]]);
  return out;
}

/** Where the shade pools: a raised box's darkest corner is where its two shaded bevels meet the page
 *  (bottom right); a sunken one's is its pocket, where the walls away from the key meet the floor (top
 *  left). The ink is thickest in the corner and thins to nothing along each edge. */
export function poolOf(w: number, h: number, b: number, sunk: boolean): string {
  const loop = (pts: readonly V2[]): string => `M${pts.map(fmt).join(' L')} Z`;
  const thick = b * 0.45;
  const [run, rise] = [Math.min(w * 0.4, b * 7), Math.min(h * 0.4, b * 7)];
  return sunk
    ? loop([
        [b + run, b],
        [b, b],
        [b, b + rise],
        [b - thick, b - thick],
      ])
    : loop([
        [w - run, h],
        [w, h],
        [w, h - rise],
        [w - thick, h - thick],
      ]);
}
