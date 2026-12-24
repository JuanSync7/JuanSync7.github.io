import { pathOf, type Mark, type Poly, type Pt } from './geometry';

/** The blast when a core goes: a jagged burst with rays thrown out of it, on a 100 by 100 sheet. */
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
