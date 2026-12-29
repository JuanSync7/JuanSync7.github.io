import type { Sketch, V3 } from '../drawing/monoline';
import { coolingPond, coolingTower, office, silos, switchyard } from './plantparts';
import { pipe, PIPE, rad } from './plantsite';
import { CORE } from './plantcore';
import { basinOf, mouthOf } from './plantyard';
import { LINE, places, type TeamSite } from './teamsite';

/** The plant's own buildings on a team battle's site: they stand where no team's line does, in the
 *  corners, the free ends and the middle's corners. The cooling towers are placed first at every
 *  setting, because they are what says power station. Each building on the water has one straight
 *  feed to the nearest run of the main, ending in a flange on its wall. */

export interface Ends {
  runs: [V3, V3][];
  /** Where those feeds meet the main. */
  taps: V3[];
  towers: V3[];
  gantry: V3[] | null;
}

/** A straight feed from a wall to the main. `toward` is the way out of the building (degrees round
 *  the site), `wall` where the pipe enters it and `to` the point on the main. */
interface Feed {
  toward: number;
  wall: V3;
  to: V3;
}

export function ends(k: Sketch, teams: number, size: number, { main, fence }: TeamSite): Ends {
  const out: Ends = { runs: [], taps: [], towers: [], gantry: null };
  let built = 0;
  /** A building with its feed: the last stretch and its flange belong to the building. */
  const add = (make: (name: string) => void, feed?: Feed): void => {
    const name = `scenery-${built++}`;
    make(name);
    if (!feed) return;
    const [dx, dz] = [Math.cos(rad(feed.toward)), Math.sin(rad(feed.toward))];
    const at = (d: number): V3 => [feed.wall[0] + dx * d, 0, feed.wall[2] + dz * d];
    k.object(name, () => {
      pipe(k, at(-0.3), at(0.9));
      k.at([at(0.04)[0], PIPE.y, at(0.04)[2]], -rad(feed.toward), () =>
        k.circle([0, 0, 0], PIPE.r + 0.08, 'x', 'soft', 14),
      );
    });
    out.runs.push([at(0.9), [feed.to[0] - dx * 0.3, 0, feed.to[2] - dz * 0.3]]);
    out.taps.push(feed.to);
  };
  /** A cooling tower fed along one of the site's axes. */
  const tower = (x: number, z: number, s: number, toward: number): void => {
    const [dx, dz] = [Math.round(Math.cos(rad(toward))), Math.round(Math.sin(rad(toward)))];
    const to: V3 = dx ? [-dx * main.x, 0, z] : [x, 0, -dz * main.z];
    // A tower inside the main is fed outward from it, one outside it inward.
    const inside = Math.abs(x) < main.x && Math.abs(z) < main.z;
    add((n) => coolingTower(k, n, [x, 0, z], s, -rad(toward)), {
      toward,
      wall: [x + dx * basinOf(s), 0, z + dz * basinOf(s)],
      to: inside ? [dx ? dx * main.x : x, 0, dz ? dz * main.z : z] : to,
    });
    out.towers.push([x, mouthOf(s), z]);
  };

  if (teams === 2) {
    tower(-21.8, -8.6, 1, 270);
    tower(-21.8, 7.6, 0.85, 90);
    // Past the ends of the lines: the switchyard at the back left, and what fits at the others.
    const end = (places(size + 1).at(-1) ?? 0) + CORE.footR;
    out.gantry = switchyard(k, 'switchyard', [-fence.x + 2.4, 0, -fence.z + 5.4]);
    const mid = (end + fence.x) / 2;
    const room = fence.x - end;
    if (room > 9) add((n) => silos(k, n, [mid + 1, 0, -LINE], 3, 0, 4.6));
    if (room > 9) add((n) => office(k, n, [-mid, 0, LINE - 1], 3));
    if (room > 14) add((n) => coolingPond(k, n, [mid + 1, 0, LINE - 0.5]), { toward: 270, wall: [mid + 1, 0, LINE - 2.5], to: [mid + 1, 0, main.z] }); // prettier-ignore
    return out;
  }
  const c = 22;
  out.gantry = switchyard(k, 'switchyard', [-c - 1.4, 0, -c]);
  tower(-c, c - 1.4, 1, 0);
  tower(c, -c + 1.4, 1, 180);
  add((n) => office(k, n, [-11.6, 0, 11], 3));
  add((n) => coolingPond(k, n, [11.6, 0, -11]), { toward: 270, wall: [11.6, 0, -13], to: [11.6, 0, -main.z] });
  if (teams === 3) {
    // The edge no team stands on.
    tower(LINE, -9, 0.85, 180);
    tower(LINE, 0.4, 1, 180);
    add((n) => silos(k, n, [LINE, 0, 9.4], 3, 0, 4.6));
  }
  return out;
}
