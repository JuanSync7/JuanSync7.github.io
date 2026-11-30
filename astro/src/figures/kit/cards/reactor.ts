import { pathOf, type Mark, type Poly, type Pt } from './geometry';
import { drum, ring } from './plant';

/** A reactor and its courtyard, drawn on a 100 by 100 sheet. The reactor is a glass vessel on a
 *  foot: the fluid in it rises with the core's total, and the gauge on its foot reads the same
 *  total on a dial that ends at 21. The courtyard beside it is where cards are played. */
export const CORE_SIZE = 100;

const CX = 38;
const TOP = 26;
const FLOOR = 60;
const WALL = 27;
const FLAT = Math.tan(Math.PI / 6);

/** The lowest point of the fluid: it is drawn full and squashed toward this point by its level,
 *  so filling and draining move by transform alone. */
export const FLUID_FLOOR: Pt = [CX, FLOOR + (WALL - 3) * FLAT];

/** How full the vessel is for a total: empty at 0, brimming at 21. */
export const fluidLevel = (total: number): number => Math.max(0, Math.min(1, total / 21));

/** The paved courtyard the reactor stands on, and the marked bay where the played card lies. */
function courtyard(): Mark[] {
  const yard: Poly = [
    [50, 30],
    [98, 58],
    [50, 98],
    [2, 68],
  ];
  const bay: Poly = [
    [62, 56],
    [92, 56],
    [92, 96],
    [62, 96],
  ];
  return [
    { d: pathOf(yard), role: 'frame' },
    { d: pathOf(bay), role: 'frame' },
  ];
}

/** The fluid, drawn brimming. */
export function fluidArt(): Mark[] {
  const r = WALL - 3;
  return [
    { d: pathOf(drum(CX, FLOOR, r, FLOOR - TOP - 3)), role: 'solid', accent: true },
    { d: pathOf(ring(CX, TOP + 3, r)), role: 'line', accent: true },
  ];
}

/** The gauge on the reactor's foot: a dial from 0 on the left round to 21 on the right, the last
 *  stretch before 21 marked as the danger zone. */
function gauge(total: number): Mark[] {
  const [gx, gy, r] = [16, 74, 13];
  const point = (share: number, radius: number): Pt => {
    const a = ((150 + share * 240) * Math.PI) / 180;
    return [gx + radius * Math.cos(a), gy + radius * Math.sin(a)];
  };
  const face: Poly = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return [gx + r * Math.cos(a), gy + r * Math.sin(a)] as const;
  });
  const ticks = [0, 1 / 3, 2 / 3, 1].map((s) => pathOf([point(s, r - 3.5), point(s, r - 1)], false)).join('');
  const danger = Array.from({ length: 5 }, (_, i) => point(6 / 7 + (i / 4) * (1 / 7), r - 2.2));
  const hot = total >= 18;
  return [
    { d: pathOf(face), role: 'line' },
    { d: ticks, role: 'hatch' },
    { d: pathOf(danger, false), role: 'line', accent: true },
    { d: pathOf([[gx, gy], point(Math.min(1, total / 21), r - 3)], false), role: 'line', accent: hot },
    {
      d: pathOf(ring(gx, gy, 1.6, 0, 360, 8).map(([x, y]): Pt => [x, gy + (y - gy) / FLAT])),
      role: 'solid',
      accent: hot,
    },
  ];
}

/** What stands behind the fluid: the courtyard, the foot and the back of the vessel. */
export function reactorBack(): Mark[] {
  return [
    ...courtyard(),
    { d: pathOf(drum(CX, FLOOR + 5, WALL + 5, 6)), role: 'line' },
    { d: pathOf(ring(CX, FLOOR - 1, WALL + 5)), role: 'line' },
    { d: pathOf(drum(CX, FLOOR, WALL, FLOOR - TOP)), role: 'line' },
  ];
}

/** What stands in front of the fluid: the glass, its shading, the lid with its valve, the gauge. */
export function reactorFront(total: number): Mark[] {
  const hot = total >= 18;
  const marks: Mark[] = [{ d: pathOf(drum(CX, FLOOR, WALL, FLOOR - TOP), false), role: 'glass', accent: hot }];
  for (let y = TOP + 4; y < FLOOR; y += 3.4)
    marks.push({ d: pathOf(ring(CX, y, WALL, 8, 60, 6), false), role: 'hatch' });
  marks.push(
    { d: pathOf(ring(CX, TOP, WALL)), role: 'line', accent: hot },
    { d: pathOf(drum(CX, TOP, 7, 7)), role: 'line' },
    { d: pathOf(ring(CX, TOP - 7, 7)), role: 'line' },
    {
      d:
        pathOf(
          [
            [CX, TOP - 7],
            [CX, TOP - 13],
          ],
          false,
        ) +
        pathOf(
          [
            [CX - 6, TOP - 13],
            [CX + 6, TOP - 13],
          ],
          false,
        ),
      role: 'glass',
    },
    ...gauge(total),
  );
  return marks;
}

/** The blast when a core goes: a jagged burst with rays thrown out of it. */
export function burstArt(): Mark[] {
  const point = (deg: number, r: number): Pt => [
    50 + r * Math.cos((deg * Math.PI) / 180),
    50 + r * Math.sin((deg * Math.PI) / 180),
  ];
  const star: Poly = Array.from({ length: 24 }, (_, i) => point(i * 15, i % 2 ? 22 : 38 + (i % 4) * 2));
  const rays = Array.from({ length: 12 }, (_, i) => pathOf([point(i * 30 + 7, 42), point(i * 30 + 7, 49)], false)).join(
    '',
  );
  return [
    { d: pathOf(star), role: 'solid', accent: true },
    {
      d: pathOf(star.map(([x, y]) => [50 + (x - 50) * 0.55, 50 + (y - 50) * 0.55] as const)),
      role: 'line',
      accent: true,
    },
    { d: rays, role: 'hatch', accent: true },
  ];
}
