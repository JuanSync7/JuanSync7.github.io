// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** A stretch of road with a speed bump across it, and the speed-limit sign beside it on its post. */

/** The road's half-length (x), its z span and surface; the bump's half-run and its crown. */
const [RL, RZ0, RZ1, RY] = [0.9, -0.31, 0.59, 0.03];
const BUMP: [number, number][] = [[-0.3, RY], [-0.19, 0.075], [-0.09, 0.095], [0.09, 0.095], [0.19, 0.075], [0.3, RY]]; // prettier-ignore
/** The crown's height, where the chevrons are painted. */
const CROWN = 0.095;
/** The sign post's place (x, z), its height, and the sign's radius and centre height. */
const [PX, PZ, PH, SR, SY] = [-0.55, -0.565, 1.1, 0.2, 1.05];

export const speedHump = definePart({
  id: 'speed-hump',
  name: 'Speed bump on a stretch of road, with its sign',
  depicts:
    'A 1.8 m stretch of two-lane road, 90 cm wide, with a speed bump across it, 60 cm long and 6.5 cm high, its chevrons being painted along the crown, and beside the road a round speed-limit sign on a 1.2 m post. The sign holds a rule only if a driver reads it; the bump holds it with nobody reading anything',
  labels: ['bump', 'speed bump', 'road hump', 'speed sign', 'road sign', 'traffic calming', 'enforced rule', 'check that runs', 'rule in the road', 'guardrail', 'sign versus bump', 'road'], // prettier-ignore
  category: 'surface',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-build-the-bump-not-the-sign',
  box: () => [-RL, 0, PZ - SR, RL, SY + SR, RZ1],
  foot: () => [-RL, PZ - 0.025, RL, RZ1],
  tops: () => ({ road: { y: RY, area: [-RL, RZ0, -0.35, RZ1] } }),
  movers: () => [
    { name: 'chevrons', pivot: [0, CROWN, 0], does: [act('trace', 'reveal', [0, 1], 'the line painter’s run along the crown')], means: 'the chevrons along the bump’s crown, painted in as the bump is finished' }, // prettier-ignore
  ],
  hot: ['chevrons'],
  build(k, _p, o) {
    k.object('road', () => {
      k.box(-RL, 0, RZ0, RL, RY, RZ1);
      const mid = (RZ0 + RZ1) / 2;
      // The centre line, dashed, and the edge lines, on the surface; none on the bump.
      for (let x = -RL + 0.06; x < RL - 0.1; x += 0.24) if (Math.abs(x + 0.06) > 0.4) k.line([[x, RY + 0.001, mid], [x + 0.12, RY + 0.001, mid]], 'soft'); // prettier-ignore
      for (const z of [RZ0 + 0.04, RZ1 - 0.04]) {
        k.line([[-RL + 0.02, RY + 0.001, z], [-0.32, RY + 0.001, z]], 'faint'); // prettier-ignore
        k.line([[0.32, RY + 0.001, z], [RL - 0.02, RY + 0.001, z]], 'faint'); // prettier-ignore
      }
    });
    k.object('bump', () => k.slab(BUMP, RZ0, RZ1));
    // The chevrons along its crown, a hair proud of its flat top: the accent, painted in.
    k.moving('chevrons', [0, CROWN, 0], () => {
      const tier = toneOf(o, 'chevrons', 'soft');
      for (let i = 0; i < 4; i++) {
        const z = RZ0 + 0.13 + i * 0.22;
        for (const x of [-0.07, -0.03]) k.line([[x, 0.001, z - 0.08], [x + 0.1, 0.001, z], [x, 0.001, z + 0.08]] as V3[], tier); // prettier-ignore
      }
    });
    k.object('sign', () => {
      k.cyl(PX, 0, PZ, 0.025, PH);
      k.at([PX + 0.03, SY, PZ], 0, () => k.cyl(0, 0, 0, SR, 0.015, { n: 32 }), 0, -Math.PI / 2);
      k.circle([PX + 0.046, SY, PZ], SR - 0.025, 'x', 'soft', 32);
      // The limit, set as two figures: a 2 and a 0.
      const x = PX + 0.046;
      k.line([[x, SY + 0.06, PZ - 0.1], [x, SY + 0.07, PZ - 0.06], [x, SY + 0.03, PZ - 0.02], [x, SY - 0.07, PZ - 0.1], [x, SY - 0.07, PZ - 0.02]] as V3[], 'edge'); // prettier-ignore
      k.line([[x, SY + 0.07, PZ + 0.02], [x, SY + 0.07, PZ + 0.1], [x, SY - 0.07, PZ + 0.1], [x, SY - 0.07, PZ + 0.02], [x, SY + 0.07, PZ + 0.02]] as V3[], 'edge'); // prettier-ignore
    });
  },
});
