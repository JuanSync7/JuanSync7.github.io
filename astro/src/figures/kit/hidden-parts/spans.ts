// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.

/** Small measures the scene checks share. */

export const inside = (x: number, [lo, hi]: readonly [number, number]): boolean => x >= lo && x <= hi;
export const fmt = (b: readonly number[]): string => `(${b.map((x) => x.toFixed(2)).join(', ')})`;
/** Is box `inner` (x0, y0, z0, x1, y1, z1) inside `outer`, give or take tol? */
export const within = (inner: readonly number[], outer: readonly number[], tol: number): boolean =>
  [0, 1, 2].every((i) => (inner[i] ?? 0) >= (outer[i] ?? 0) - tol && (inner[i + 3] ?? 0) <= (outer[i + 3] ?? 0) + tol);
