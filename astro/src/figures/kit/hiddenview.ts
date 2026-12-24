import { Vector3, type OrthographicCamera } from 'three';

/** The one view every hidden-line scene is seen from, and the one way its camera frames it, so the
 *  page, the build and the checks agree on where a line lands. */

/** A 2:1 isometric: from the front right, 30° above the floor. */
export const DIR = new Vector3(
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
  Math.sin(Math.PI / 6),
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
);
/** The direction the scene is seen along (the bake's `look`). */
export const LOOK = DIR.clone().negate();
/** The screen's right and up, for working out where a point lands and how deep it is. */
export const RIGHT = new Vector3(0, 1, 0).cross(DIR).normalize();
export const UP = DIR.clone().cross(RIGHT).normalize();

/** The box a camera frames: [x0, y0, z0, x1, y1, z1]. */
export type Frame = readonly [number, number, number, number, number, number];

/** How far the camera stands from the frame's centre, and its near and far planes: a frame must
 *  sit between them (the clipping check holds it). */
export const CAMERA = { dist: 30, near: 1, far: 60 } as const;

/** The camera a scene is drawn with: the room's own, or one stood `dist` back for a scene that
 *  declares it (Meltdown's plant is a whole site, 90 m across). The far plane stands as far behind
 *  the frame's middle as the camera stands in front. The clipping check holds every scene to it. */
export function cameraAt(dist: number = CAMERA.dist): { dist: number; near: number; far: number } {
  return { dist, near: CAMERA.near, far: Math.max(CAMERA.far, 2 * dist) };
}

export const cornersOf = (f: Frame): Vector3[] => {
  const out: Vector3[] = [];
  for (const x of [f[0], f[3]])
    for (const y of [f[1], f[4]]) for (const z of [f[2], f[5]]) out.push(new Vector3(x, y, z));
  return out;
};

const corner = new Vector3();

/** Aims `cam` at `frame` and sizes it to fill w × h with `margin` to spare (1.02 is 2 %), from
 *  `dist` back (the room's camera unless a scene declares its own). Returns the world size of one
 *  CSS pixel. */
export function frameCamera(
  cam: OrthographicCamera,
  frame: Frame,
  w: number,
  h: number,
  margin: number,
  dist?: number,
): number {
  const target = new Vector3((frame[0] + frame[3]) / 2, (frame[1] + frame[4]) / 2, (frame[2] + frame[5]) / 2);
  const view = cameraAt(dist);
  cam.position.copy(target).addScaledVector(DIR, view.dist);
  cam.lookAt(target);
  cam.near = view.near;
  cam.far = view.far;
  cam.updateMatrixWorld();
  let [l, r, d, u] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of cornersOf(frame)) {
    corner.copy(p).applyMatrix4(cam.matrixWorldInverse);
    [l, r, d, u] = [Math.min(l, corner.x), Math.max(r, corner.x), Math.min(d, corner.y), Math.max(u, corner.y)];
  }
  const [cx, cy] = [(l + r) / 2, (d + u) / 2];
  const half = Math.max((r - l) / 2, ((u - d) / 2) * (w / h)) * margin;
  Object.assign(cam, { left: cx - half, right: cx + half, top: cy + (half * h) / w, bottom: cy - (half * h) / w });
  cam.updateProjectionMatrix();
  return (2 * half) / w;
}
