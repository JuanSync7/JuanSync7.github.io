import type { Sketch, V3 } from '../drawing/monoline';
import { PIPE, pipe, sleepers } from './plantsite';

/** The site plan for a team battle: a square plant inside a square fence, with a team's silos in a
 *  straight line along each edge. Everything stands square to the site's two axes, so every line of
 *  silos, pipe and wall runs along one of the picture's two ground directions. */

/** How far apart silos in a line stand, middle to middle. */
export const PITCH = 11;
/** Where a team's line stands and where the shared silos do, from the middle of the site. */
export const LINE = 21.4;
export const MIDDLE = 9.8;

export interface TeamSite {
  /** The ring main's half sizes (it is a rectangle here) and the fence's. */
  main: { x: number; z: number };
  fence: { x: number; z: number };
  /** The edge each team's line stands on, as the angle the edge faces: 90 is the front left, then
   *  round the site clockwise as drawn. */
  edges: number[];
}

/** Two teams face each other across the site, which is then as long as their lines and has both ends
 *  free for the plant's own buildings. Three or four take an edge each, and the corners hold them. */
export function teamSite(teams: number): TeamSite {
  if (teams === 2) return { main: { x: 27.5, z: 15.2 }, fence: { x: 32.5, z: 28.5 }, edges: [90, 270] };
  return { main: { x: 15.2, z: 15.2 }, fence: { x: 28.5, z: 28.5 }, edges: [90, 180, 270, 0].slice(0, teams) };
}

/** A point `out` from the middle toward an edge and `along` it, clockwise as drawn. */
export function onEdge(edge: number, out: number, along: number, y = 0): V3 {
  if (edge === 90) return [-along, y, out];
  if (edge === 180) return [-out, y, -along];
  if (edge === 270) return [along, y, -out];
  return [out, y, along];
}

/** The places in a line of `n` silos, about its middle. */
export const places = (n: number): number[] => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * PITCH);

/** The fence: posts round the site with two rails, left open where the road comes in. */
export function squareFence(k: Sketch, { x, z }: { x: number; z: number }, gate: { z: number; half: number }): void {
  const every = 3.4;
  k.object('fence', () => {
    for (const [len, at] of [
      [x, (u: number, s: number): V3 => [u, 0, s * z]],
      [z, (u: number, s: number): V3 => [s * x, 0, u]],
    ] as const) {
      const n = Math.round((2 * len) / every);
      for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
          const p = at((-len + (2 * len * i) / n) * s, s);
          if (p[0] === x && Math.abs(p[2] - gate.z) < gate.half + 0.5) continue;
          k.cyl(...p, 0.09, 1.3, { tier: 'soft', n: 6 });
        }
    }
  });
  for (const y of [0.7, 1.3])
    k.line(
      [
        [x, y, gate.z - gate.half],
        [x, y, -z],
        [-x, y, -z],
        [-x, y, z],
        [x, y, z],
        [x, y, gate.z + gate.half],
      ],
      'faint',
    );
}

/** The ring main as a rectangle: straight runs joined by flanges, each on its sleepers. */
export function squareMain(k: Sketch, { x, z }: { x: number; z: number }): void {
  const corners: V3[] = [
    [x, 0, z],
    [-x, 0, z],
    [-x, 0, -z],
    [x, 0, -z],
  ];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4] ?? a;
    const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 5);
    const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
    const axis = a[2] === b[2] ? 'x' : 'z';
    for (let j = 0; j < n; j++) {
      pipe(k, at(j / n), at((j + 1) / n), 0.34);
      sleepers(k, at((j + 0.45) / n), at((j + 0.55) / n), 0.34, 1, 0);
      if (j) k.circle([at(j / n)[0], PIPE.y, at(j / n)[2]], 0.46, axis, 'soft', 16);
    }
    // The elbow: a flange either side of the corner.
    for (const [p, q] of [
      [a, b],
      [b, a],
    ] as const) {
      const [ux, uz] = [Math.sign(q[0] - p[0]), Math.sign(q[2] - p[2])];
      k.circle([p[0] + ux * 0.8, PIPE.y, p[2] + uz * 0.8], 0.46, axis, 'soft', 16);
    }
  });
}

/** The way along the main from one point on it to another, the shorter way round, corners included. */
export function alongMain({ x, z }: { x: number; z: number }, from: V3, to: V3): V3[] {
  const all = 4 * (x + z);
  // How far round the main a point is, from its front corner toward the left.
  const far = ([px, , pz]: V3): number => {
    if (Math.abs(pz - z) < 0.01) return x - px;
    if (Math.abs(px + x) < 0.01) return 2 * x + z - pz;
    if (Math.abs(pz + z) < 0.01) return 2 * x + 2 * z + px + x;
    return 4 * x + 2 * z + pz + z;
  };
  const corners = [
    [0, x, z],
    [2 * x, -x, z],
    [2 * x + 2 * z, -x, -z],
    [4 * x + 2 * z, x, -z],
  ] as const;
  const [a, b] = [far(from), far(to)];
  const fore = (b - a + all) % all;
  const way = fore <= all / 2 ? 1 : -1;
  const length = way > 0 ? fore : all - fore;
  const between = corners
    .map(([d, cx, cz]) => ({ d: (way * (d - a) + 2 * all) % all, p: [cx, PIPE.y, cz] as V3 }))
    .filter(({ d }) => d > 0.01 && d < length - 0.01)
    .sort((m, n) => m.d - n.d)
    .map(({ p }) => p);
  return [[from[0], PIPE.y, from[2]], ...between, [to[0], PIPE.y, to[2]]];
}

/** Where every silo of a layout stands, the shared ones included: what the bench falls back to. */
export const teamBlocks = (teams: number, size: number): V3[] =>
  teamSite(teams).edges.flatMap((e) => [...places(size + 1).map((a) => onEdge(e, LINE, a)), onEdge(e, MIDDLE, 0)]);
