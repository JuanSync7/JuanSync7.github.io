// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Pen, V3 } from './pen.ts';

/** Puts a part in a scene: a pen that draws the part's own frame at `at`, turned `yaw` about the vertical
 *  (a quarter turn at a time), and names its objects after the instance. The piece a part calls 'body' is the
 *  object `<instance>`; any other piece or mover is `<instance>.<name>`. A mover is drawn about its pivot in
 *  the world, as the pen's movers are, with the part's turn inside it. */

/** A point of the part's frame in the world. */
export function toWorld(at: V3, yaw: number, p: V3): V3 {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  return [at[0] + p[0] * c + p[2] * s, at[1] + p[1], at[2] - p[0] * s + p[2] * c];
}

export const nameIn = (inst: string, piece: string): string => (piece === 'body' ? inst : `${inst}.${piece}`);

/** `live`: the pen of a carried part, already inside its one mover (`carried`): its pieces are drawn as they
 *  are, about the part's origin. A carried part has no movers of its own (the pen's movers do not nest). */
export function placed(k: Pen, inst: string, at: V3, yaw: number, live = false): Pen {
  const p: Pen = {
    object: live
      ? (_name, draw) => draw()
      : (name, draw, opts) => k.object(nameIn(inst, name), () => k.at(at, yaw, draw), opts),
    moving: (name, pivot, draw, opts) =>
      k.moving(nameIn(inst, name), toWorld(at, yaw, pivot), () => k.at([0, 0, 0], yaw, draw), opts),
    at: (a, y, draw, pitch, roll) => k.at(a, y, draw, pitch, roll),
    box: (...a) => k.box(...a),
    cyl: (...a) => k.cyl(...a),
    lathe: (...a) => k.lathe(...a),
    ball: (...a) => k.ball(...a),
    torus: (...a) => k.torus(...a),
    tube: (...a) => k.tube(...a),
    slab: (...a) => k.slab(...a),
    line: (...a) => k.line(...a),
    circle: (...a) => k.circle(...a),
    rect: (...a) => k.rect(...a),
  };
  return p;
}

/** Draws a carried part as the one mover `inst`, pivot at `at`. */
export function carried(k: Pen, inst: string, at: V3, yaw: number, draw: (p: Pen) => void): void {
  k.moving(inst, at, () => k.at([0, 0, 0], yaw, () => draw(placed(k, inst, at, yaw, true))));
}
