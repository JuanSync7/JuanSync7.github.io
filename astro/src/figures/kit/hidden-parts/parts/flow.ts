// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num, toneOf } from '../part.ts';

/** Parts that carry work from one place to the next: lanes, belts, gates and what travels on them. */

export const lane = definePart({
  id: 'lane',
  name: 'Floor lane',
  depicts: 'A flat strip laid on the floor that things wait and travel along',
  labels: ['queue', 'lane', 'path', 'pipeline', 'stream', 'inbound', 'waiting line', 'traffic', 'route'],
  category: 'flow',
  stands: 'floor',
  front: 'any',
  from: '2026-12-09-garmr',
  params: {
    length: { default: 2.0, min: 0.4, max: 2.5, means: 'along x, metres' },
    width: { default: 0.44, min: 0.2, max: 1.0, means: 'along z, metres' },
  },
  box: (p) => [-num(p, 'length') / 2, 0, -num(p, 'width') / 2, num(p, 'length') / 2, 0.02, num(p, 'width') / 2],
  foot: (p) => [-num(p, 'length') / 2, -num(p, 'width') / 2, num(p, 'length') / 2, num(p, 'width') / 2],
  tops: (p) => ({
    top: { y: 0.02, area: [-num(p, 'length') / 2, -num(p, 'width') / 2, num(p, 'length') / 2, num(p, 'width') / 2] },
  }),
  build(k, p) {
    const [l, w] = [num(p, 'length') / 2, num(p, 'width') / 2];
    k.object('body', () => k.box(-l, 0, -w, l, 0.02, w, { tier: 'soft' }));
  },
});

export const parcel = definePart({
  id: 'parcel',
  name: 'Parcel',
  depicts: 'A taped box with a label on its side, 26 by 24 by 30 cm',
  labels: ['request', 'message', 'job', 'packet', 'task', 'payload', 'item', 'event', 'order', 'call', 'ticket', 'command'], // prettier-ignore
  category: 'item',
  stands: 'any',
  front: 'z',
  from: '2026-12-09-garmr',
  box: () => [-0.13, 0, -0.12, 0.13, 0.302, 0.122],
  foot: () => [-0.13, -0.12, 0.13, 0.12],
  carried: ['moveX', 'moveY', 'moveZ'],
  hot: ['body'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.13, 0, -0.12, 0.13, 0.3, 0.12, { tier: toneOf(o, 'body') });
      k.line([[-0.13, 0.301, 0], [0.13, 0.301, 0]], 'faint'); // prettier-ignore
      k.rect('z', 0.121, -0.07, 0.08, 0.07, 0.18, 'soft');
    });
  },
});

export const barrierGate = definePart({
  id: 'barrier-gate',
  name: 'Barrier gate',
  depicts: 'A cabinet beside a lane with a boom that lifts to let one thing through, vents on its face',
  labels: ['gate', 'barrier', 'admission', 'auth', 'access control', 'rate limit', 'budget check', 'firewall', 'policy check', 'approval', 'checkpoint', 'deny', 'block', 'interceptor', 'hook'], // prettier-ignore
  category: 'flow',
  stands: 'floor',
  front: 'x',
  from: '2026-12-09-garmr',
  box: () => [-0.1, 0, -0.13, 0.102, 0.52, 0.15],
  foot: () => [-0.1, -0.13, 0.1, 0.13],
  anchors: () => ({
    west: { at: [-0.1, 0.1, 0.01], kind: 'port', means: 'a lead out of its back' },
    east: { at: [0.1, 0.1, -0.07], kind: 'port', means: 'a lead out of its front' },
  }),
  movers: () => [
    {
      name: 'boom',
      pivot: [0, 0.24, 0.155],
      motions: ['turnX'],
      reach: [-0.025, 0.215, 0.155, 0.025, 0.265, 0.835],
      means: 'the boom across the lane (+z): turnX −1.35 lifts it',
    },
  ],
  hot: ['boom'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.1, 0, -0.13, 0.1, 0.46, 0.13);
      k.box(-0.06, 0.46, -0.08, 0.06, 0.52, 0.08, { tier: 'soft' });
      k.rect('x', 0.101, 0.3, -0.07, 0.4, 0.07, 'soft');
      for (let i = 0; i < 4; i++) k.line([[0.101, 0.08 + i * 0.04, -0.07], [0.101, 0.08 + i * 0.04, 0.07]], 'faint'); // prettier-ignore
      k.at([0, 0.24, 0.13], 0, () => k.cyl(0, 0, 0, 0.045, 0.02), Math.PI / 2);
    });
    k.moving('boom', [0, 0.24, 0.155], () => k.box(-0.025, -0.025, 0, 0.025, 0.025, 0.68, { tier: toneOf(o, 'boom') }));
  },
});

const BELT = 0.62;
const PITCH = 0.12;

export const conveyor = definePart({
  id: 'conveyor',
  name: 'Belt conveyor',
  depicts: 'A 2.26 m belt on legs with side rails and slats; stations straddle it',
  labels: ['conveyor', 'pipeline', 'assembly line', 'workflow', 'stages', 'process', 'flow', 'steps', 'delivery'],
  category: 'flow',
  stands: 'floor',
  front: 'z',
  from: 'agents',
  box: () => [-1.13, 0, -0.245, 1.13, 0.621, 0.245],
  foot: () => [-1.13, -0.245, 1.13, 0.245],
  tops: () => ({ belt: { y: BELT, area: [-1.11, -0.205, 1.11, 0.205] } }),
  bays: () => ({ over: [-1.13, 0.46, -0.315, 1.13, 0.94, 0.315] }),
  movers: () => [{ name: 'slats', pivot: [0, 0, 0], motions: ['moveX'], means: 'the belt running along x' }],
  build(k) {
    k.object('body', () => {
      for (const z of [-0.245, 0.205]) k.box(-1.13, 0.5, z, 1.13, 0.6, z + 0.04);
      k.box(-1.11, 0.58, -0.205, 1.11, BELT, 0.205);
      for (const x of [-1.09, -0.18, 1.05]) for (const z of [-0.245, 0.205]) k.box(x, 0, z, x + 0.05, 0.5, z + 0.04);
      for (const x of [-1.09, 1.05]) k.box(x, 0.12, -0.205, x + 0.05, 0.16, 0.205);
    });
    k.moving('slats', [0, 0, 0], () => {
      for (let i = 0; i < 17; i++) k.line([[-1.07 + i * PITCH, BELT + 0.001, -0.195], [-1.07 + i * PITCH, BELT + 0.001, 0.195]], 'faint'); // prettier-ignore
    });
  },
});

export const taskStation = definePart({
  id: 'task-station',
  name: 'Task station',
  depicts: 'A hood over a belt with a typed inlet and outlet on its roof (square or round), a panel and a dial',
  labels: ['task', 'step', 'stage', 'worker', 'agent', 'transform', 'tool', 'function', 'processing', 'job runner'],
  category: 'flow',
  stands: 'top',
  front: 'z',
  from: 'agents',
  params: {
    inlet: { default: 1, min: 0, max: 1, means: '1 square, 0 round' },
    outlet: { default: 0, min: 0, max: 1, means: '1 square, 0 round' },
  },
  box: () => [-0.17, 0, -0.315, 0.17, 0.482, 0.315],
  foot: () => [-0.17, -0.315, 0.17, 0.315],
  build(k, p) {
    k.object('body', () => {
      for (const [z0, z1] of [[-0.295, -0.245], [0.245, 0.295]] as const) k.box(-0.15, 0, z0, 0.15, 0.4, z1); // prettier-ignore
      k.box(-0.17, 0.4, -0.315, 0.17, 0.44, 0.315);
      k.rect('z', 0.296, -0.11, 0.04, 0.11, 0.36, 'soft');
      k.circle([0.07, 0.3, 0.296], 0.022, 'z', 'soft', 16);
      [num(p, 'inlet'), num(p, 'outlet')].forEach((sq, j) => {
        const x = j ? 0.08 : -0.08;
        if (sq) {
          k.box(x - 0.065, 0.44, -0.065, x + 0.065, 0.48, 0.065);
          k.rect('y', 0.481, x - 0.04, -0.04, x + 0.04, 0.04, 'soft');
        } else {
          k.cyl(x, 0.44, 0, 0.07, 0.04);
          k.circle([x, 0.481, 0], 0.045, 'y', 'soft', 20);
        }
      });
    });
  },
});

export const cube = definePart({
  id: 'cube',
  name: 'Workpiece, square',
  depicts: 'A 15 cm cube riding a belt: work in one typed form',
  labels: ['work item', 'artifact', 'output', 'unit of work', 'typed data', 'square input', 'product'],
  category: 'item',
  stands: 'any',
  front: 'any',
  from: 'agents',
  box: () => [-0.075, 0, -0.075, 0.075, 0.15, 0.075],
  foot: () => [-0.075, -0.075, 0.075, 0.075],
  carried: ['moveX', 'moveY', 'moveZ'],
  hot: ['body'],
  build(k, _p, o) {
    const hot = o.hot === 'body';
    k.object('body', () => k.box(-0.075, 0, -0.075, 0.075, 0.15, 0.075, hot ? { fill: 'signal', tier: 'hot' } : {}));
  },
});

export const puck = definePart({
  id: 'puck',
  name: 'Workpiece, round',
  depicts: 'A 16 cm puck riding a belt: work in the other typed form',
  labels: ['work item', 'artifact', 'output', 'unit of work', 'typed data', 'round output', 'token'],
  category: 'item',
  stands: 'any',
  front: 'any',
  from: 'agents',
  box: () => [-0.08, 0, -0.08, 0.08, 0.13, 0.08],
  foot: () => [-0.08, -0.08, 0.08, 0.08],
  carried: ['moveX', 'moveY', 'moveZ'],
  hot: ['body'],
  build(k, _p, o) {
    const hot = o.hot === 'body';
    k.object('body', () => k.cyl(0, 0, 0, 0.08, 0.13, hot ? { fill: 'signal', tier: 'hot' } : {}));
  },
});

export const floorDuct = definePart({
  id: 'floor-duct',
  name: 'Floor trunking',
  depicts: 'A low 10 cm duct on the floor that leads run inside; turn it a quarter to run along z',
  labels: ['trunking', 'cable duct', 'wiring', 'network', 'distribution', 'backbone', 'link', 'rollout'],
  category: 'flow',
  stands: 'floor',
  front: 'any',
  from: 'adoption',
  params: { length: { default: 0.7, min: 0.2, max: 2.5, means: 'along x, metres' } },
  box: (p) => [-num(p, 'length') / 2, 0, -0.05, num(p, 'length') / 2, 0.035, 0.05],
  foot: (p) => [-num(p, 'length') / 2, -0.05, num(p, 'length') / 2, 0.05],
  build(k, p) {
    const l = num(p, 'length') / 2;
    k.object('body', () => k.box(-l, 0, -0.05, l, 0.035, 0.05, { tier: 'soft' }));
  },
});
