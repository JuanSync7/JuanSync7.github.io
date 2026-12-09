import type { Sketch, V3 } from '../drawing/monoline';
import { edgePoints, HAIR, rail } from './plantdetail';

/** The switchyard where the plant's power leaves: three transformers, each with the cooling fins on
 *  its side, three bushings on top and a conservator tank, under the gantry the line comes in on.
 *  Returns the tops of the gantry's posts, where the wires land. */
export function switchyard(k: Sketch, name: string, [x, , z]: V3): V3[] {
  const gantry = { x: x + 2.4, y: 6, half: 2.2 };
  k.object(name, () => {
    k.box(x - 1.2, 0, z - 2.6, x + 3.4, 0.15, z + 2.6);
    for (const dz of [-1.5, 0, 1.5]) {
      const [bx, bz] = [x, z + dz];
      k.box(bx - 0.5, 0.15, bz - 0.5, bx + 0.5, 1.3, bz + 0.5);
      for (let u = -0.35; u <= 0.36; u += 0.14)
        k.line(
          [
            [bx + 0.5 + HAIR, 0.3, bz + u],
            [bx + 0.5 + HAIR, 1.15, bz + u],
          ],
          'faint',
        );
      for (const ou of [-0.25, 0, 0.25]) {
        k.cyl(bx + 0.15, 1.3, bz + ou, 0.07, 0.55, { tier: 'soft', n: 8 });
        k.circle([bx + 0.15, 1.6, bz + ou], 0.11, 'y', 'faint', 8);
      }
      k.tube(
        [
          [bx - 0.4, 1.55, bz - 0.35],
          [bx - 0.4, 1.55, bz + 0.35],
        ],
        0.14,
        { tier: 'soft', sharp: true },
      );
    }
    // The gantry: two lattice posts and the beam the line's wires land on.
    for (const side of [-1, 1]) {
      const pz = z + side * gantry.half;
      for (const [dx, dz] of [
        [-0.3, -0.3],
        [0.3, -0.3],
        [0.3, 0.3],
        [-0.3, 0.3],
      ] as const)
        k.line(
          [
            [gantry.x + dx, 0.15, pz + dz],
            [gantry.x + dx * 0.4, gantry.y, pz + dz * 0.4],
          ],
          'soft',
        );
      for (const y of [1.8, 3.6, 5.2]) k.rect('y', y, gantry.x - 0.25, pz - 0.25, gantry.x + 0.25, pz + 0.25, 'faint');
    }
    k.line(
      [
        [gantry.x, gantry.y, z - gantry.half],
        [gantry.x, gantry.y, z + gantry.half],
      ],
      'soft',
    );
    k.line(
      [
        [gantry.x, gantry.y - 0.4, z - gantry.half],
        [gantry.x, gantry.y - 0.4, z + gantry.half],
      ],
      'faint',
    );
    // Droppers from the beam to each transformer's bushings.
    for (const dz of [-1.5, 0, 1.5])
      k.line(
        [
          [gantry.x, gantry.y - 0.4, z + dz],
          [x + 0.15, 1.9, z + dz],
        ],
        'faint',
      );
    rail(
      k,
      edgePoints(x - 1.2, z - 2.6, x + 3.4, z + 2.6, 0.15, 1.15).filter((_, i) => i % 1 === 0),
      1.2,
    );
  });
  return [
    [gantry.x, gantry.y, z - gantry.half],
    [gantry.x, gantry.y, z],
    [gantry.x, gantry.y + 0.6, z + gantry.half],
  ];
}
