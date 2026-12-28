import type { Sketch, V3 } from '../drawing/monoline';
import { CORE } from './plantcore';
import { HAIR, ladder } from './plantdetail';

/** A team's health silo: a glass tank the size of a reactor's vessel, so it fills and reads as one,
 *  that is told from a reactor at a glance by its head. A reactor ends in a dome with its
 *  control-rod drives; this one has a flat lid with a raised plus standing on it, square to the site. */

const LID = { rim: 0.35, plate: 0.3 } as const;
const PLUS = { arm: 2.05, half: 0.68, h: 0.55 } as const;

/** How high the top of the plus stands above the tank's top. */
export const HEALTH_TOP = LID.rim + LID.plate + PLUS.h;

/** `view` faces the viewer, as for a reactor (plantcore.ts). `square` turns the plus back to the
 *  site's axes from the frame the silo is drawn in. */
export function healthSilo(k: Sketch, name: string, view: number, square: number): void {
  const top = CORE.foot + CORE.h;
  const r = CORE.r + 0.22;
  k.object(name, () => {
    k.cyl(0, 0, 0, CORE.footR, CORE.foot, { n: 32 });
    k.cyl(0, CORE.foot, 0, r + 0.2, 0.26, { n: 32 });
    k.cyl(0, CORE.foot, 0, CORE.r, CORE.h, { fill: 'none', n: 32 });
    for (let i = 0; i < 4; i++) {
      const a = ((view + 45 + i * 90) * Math.PI) / 180;
      const [px, pz] = [r * Math.cos(a), r * Math.sin(a)];
      k.line(
        [
          [px, CORE.foot + 0.26, pz],
          [px, top, pz],
        ],
        'soft',
      );
    }
    const la = ((view + 62) * Math.PI) / 180;
    const [lx, lz] = [(r + 0.32) * Math.cos(la), (r + 0.32) * Math.sin(la)];
    ladder(k, [lx, CORE.foot + 0.26, lz], [lx, top, lz], [-Math.sin(la), 0, Math.cos(la)] satisfies V3, 0.42);
    k.cyl(0, top, 0, r + 0.2, LID.rim, { n: 32 });
    k.cyl(0, top + LID.rim, 0, r - 0.1, LID.plate, { n: 32 });
    k.circle([0, top + LID.rim + LID.plate + HAIR, 0], r - 0.4, 'y', 'faint', 32);
    const { arm: a, half: h } = PLUS;
    const plus: [number, number][] = [
      [h, -a],
      [h, -h],
      [a, -h],
      [a, h],
      [h, h],
      [h, a],
      [-h, a],
      [-h, h],
      [-a, h],
      [-a, -h],
      [-h, -h],
      [-h, -a],
    ];
    // The plus is an outline pulled up: a slab pulls along z, so its frame is tipped to stand it flat.
    k.at([0, top + LID.rim + LID.plate, 0], square, () =>
      k.at([0, 0, 0], 0, () => k.slab(plus, 0, PLUS.h), -Math.PI / 2),
    );
  });
}
