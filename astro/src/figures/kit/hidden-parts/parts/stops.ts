// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, num, toneOf } from '../part.ts';

/** Things that stop what travels before it gets through: a lane's pop-up stop, the brakes of a lane. */

/** Depth along the lane (x), the side cheeks' thickness and height, the plate's length and thickness, and
 *  the hinge's pivot (x, y) at the far end of the plate. Traffic comes from −x. */
const [D, CT, CH] = [0.44, 0.04, 0.08];
const [PL, PT] = [0.4, 0.02];
const [HX, HY] = [D / 2 - 0.02, 0.07];

export const laneStop = definePart({
  id: 'lane-stop',
  name: 'Pop-up lane stop',
  depicts:
    'A pop-up stop set into a parcel lane, 44 cm along it: two low steel cheeks and a 40 cm plate with a chevron band across it, hinged at its far end, that a ram tilts up to stop the next thing before it passes',
  labels: ['brakes', 'brake', 'lane stop', 'pop-up stop', 'halt', 'emergency stop', 'refuse', 'fail closed', 'wedge barrier', 'stop before it runs'], // prettier-ignore
  category: 'flow',
  stands: 'any',
  front: 'z',
  from: '2026-12-10-agentbrakes',
  params: { width: { default: 0.56, min: 0.3, max: 0.96, means: 'across the lane (z), metres' } },
  box: (p) => [-D / 2, 0, -num(p, 'width') / 2, D / 2, CH, num(p, 'width') / 2],
  foot: (p) => [-D / 2, -num(p, 'width') / 2, D / 2, num(p, 'width') / 2],
  movers: (p) => {
    const wi = num(p, 'width') / 2 - CT - 0.005;
    return [
      {
        name: 'plate',
        pivot: [HX, HY, 0],
        does: [act('open', 'turnZ', [-0.95, 0], 'its hinge across the lane')],
        reach: [-D / 2, 0.01, -wi, D / 2, 0.4, wi],
        means: 'the plate: turnZ 0 lying flat in the lane, −0.95 tilted up across it',
      },
      {
        name: 'band',
        pivot: [HX, HY, 0],
        does: [rides(act('open', 'turnZ', [-0.95, 0], 'the plate it is on'), 'plate')],
        reach: [-D / 2, 0.01, -wi, D / 2, 0.4, wi],
        means: 'the chevron band across the plate: tilts with it (the same turnZ)',
      },
    ];
  },
  hot: ['band'],
  build(k, p, o) {
    const w = num(p, 'width') / 2;
    const wi = w - CT - 0.005;
    k.object('body', () => {
      for (const z of [-w, w - CT]) k.box(-D / 2, 0, z, D / 2, CH, z + CT);
      k.rect('z', w + 0.001, -0.16, 0.02, 0.16, 0.06, 'soft');
      k.line([[-D / 2 + 0.02, CH + 0.001, w - CT / 2], [D / 2 - 0.02, CH + 0.001, w - CT / 2]], 'faint'); // prettier-ignore
    });
    k.moving('plate', [HX, HY, 0], () => {
      k.box(-PL, -PT, -wi, 0, 0, wi);
      k.box(-PL, -0.06, -wi, -PL + 0.03, -PT, wi);
      k.at([0, 0, -wi], 0, () => k.cyl(0, 0, 0, 0.02, 2 * wi), Math.PI / 2);
    });
    // The chevron band laid across the plate, a hair proud of it, with its two chevrons: the stop's warning.
    k.moving('band', [HX, HY, 0], () => {
      k.box(-PL + 0.07, 0, -0.7 * wi, -PL + 0.21, 0.004, 0.7 * wi, { tier: toneOf(o, 'band') });
      for (const z of [-wi / 2, wi / 2]) k.line([[-PL + 0.09, 0.005, z - 0.25 * wi], [-PL + 0.19, 0.005, z], [-PL + 0.09, 0.005, z + 0.25 * wi]], toneOf(o, 'band', 'soft')); // prettier-ignore
    });
  },
});
