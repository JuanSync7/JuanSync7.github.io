// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, num, toneOf } from '../part.ts';

/** Things that stop what travels before it gets through: a lane's pop-up stop, the brakes of a lane, and a
 *  boundary fence whose gate swings shut. */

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

/** The boundary fence: post side and height, the rails' half-thickness, the gate's span from its hinge line
 *  to the latch post, the gap the leaf hangs clear of the hinge post, and the leaf's bottom and top. */
const [PS, PH, RT] = [0.08, 1.05, 0.015];
const [GW, GAP, G0, G1] = [0.76, 0.05, 0.1, 0.98];
/** The fixed rails' and the leaf's rails' lower edges; every rail is 8 cm deep. */
const RAILS = [0.3, 0.75];
const LEAF = [G0, 0.5, G1 - 0.08];

export const boundaryFence = definePart({
  id: 'boundary-fence',
  name: 'Boundary fence with a swing gate',
  depicts:
    'A post-and-rail boundary fence between two plots, 2.2 m long and 1.05 m high, with a 71 cm framed gate at one end hung clear of its post on strap hinges. The gate swings on a vertical hinge and shuts against a latch post, and a no-entry notice is screwed to its middle rail',
  labels: ['boundary', 'forbidden boundary', 'fence', 'swing gate', 'forbidden dependency', 'module boundary', 'architecture boundary', 'layering', 'no entry', 'keep out', 'import rule', 'perimeter'], // prettier-ignore
  category: 'flow',
  stands: 'floor',
  front: 'x',
  from: '2026-12-13-ael',
  params: { length: { default: 2.2, min: 1.6, max: 2.6, means: 'along the fence (z), metres' } },
  box: (p) => [-PS / 2, 0, -num(p, 'length') / 2, PS / 2 + 0.02, PH, num(p, 'length') / 2],
  foot: (p) => [-PS / 2, -num(p, 'length') / 2, PS / 2, num(p, 'length') / 2],
  movers: (p) => {
    const hz = num(p, 'length') / 2 - PS - GW;
    const reach: [number, number, number, number, number, number] = [-GW, G0 - 0.01, hz, 0.03, G1 + 0.01, hz + GW]; // prettier-ignore
    const swings = act('open', 'turnY', [-1, 0], 'its strap hinges on the hinge post');
    return [
      { name: 'gate', pivot: [0, 0, hz], does: [swings], reach, means: 'the gate leaf on its hinge: turnY 0 shut in the line of the fence, −1 swung open into the plot behind (−x)' }, // prettier-ignore
      { name: 'notice', pivot: [0, 0, hz], does: [rides({ ...swings, by: 'the gate it is screwed to' }, 'gate')], reach, means: 'the no-entry notice on the gate: swings with it (the same turnY)' }, // prettier-ignore
    ];
  },
  hot: ['notice'],
  build(k, p, o) {
    const l = num(p, 'length') / 2;
    const hz = l - PS - GW;
    const mid = (-l + PS + hz - PS) / 2;
    k.object('body', () => {
      // The end post, a post in the middle of the fixed run, the hinge post and the latch post.
      for (const z of [-l, mid - PS / 2, hz - PS, l - PS]) k.box(-PS / 2, 0, z, PS / 2, PH, z + PS);
      for (const y of RAILS) {
        k.box(-RT, y, -l + PS, RT, y + 0.08, mid - PS / 2);
        k.box(-RT, y, mid + PS / 2, RT, y + 0.08, hz - PS);
      }
      // The latch's keep on the latch post, facing the plot in front.
      k.box(PS / 2, 0.6, l - PS + 0.01, PS / 2 + 0.02, 0.66, l - PS + 0.05);
    });
    // The leaf hangs GAP clear of the hinge post, so it turns without meeting it; drawn about the hinge line.
    k.moving('gate', [0, 0, hz], () => {
      for (const z of [GAP, GW - 0.06]) k.box(-RT, G0, z, RT, G1, z + 0.05);
      for (const y of LEAF) k.box(-RT, y, GAP + 0.05, RT, y + 0.08, GW - 0.06);
      k.line([[RT + 0.001, G0 + 0.08, GAP + 0.05], [RT + 0.001, 0.5, GW - 0.06]], 'soft'); // prettier-ignore
      for (const y of [0.22, 0.86])
        k.line(
          [
            [RT + 0.001, y, 0],
            [RT + 0.001, y, GAP + 0.16],
          ],
          'soft',
        );
    });
    // The notice, screwed to the middle rail a hair proud of the leaf: the accent, not the gate.
    k.moving('notice', [0, 0, hz], () => {
      k.box(RT, 0.52, 0.23, RT + 0.006, 0.76, 0.55, { tier: toneOf(o, 'notice') });
      k.circle([RT + 0.007, 0.64, 0.39], 0.08, 'x', toneOf(o, 'notice', 'soft'), 20);
      k.line([[RT + 0.007, 0.64, 0.33], [RT + 0.007, 0.64, 0.45]], toneOf(o, 'notice', 'soft')); // prettier-ignore
    });
  },
});
