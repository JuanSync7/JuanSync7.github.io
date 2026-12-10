// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';
import { slatsX } from './pieces.ts';

/** Machines that serve, route or compute: a service box, a gateway, racks, a module on a board. The
 *  workstation tower is in tower.ts. */

export const serviceBox = definePart({
  id: 'service-box',
  name: 'Service box',
  depicts: 'A low 30 by 36 by 40 cm box with a panel on its +z face and vents on its +x face',
  labels: ['provider', 'upstream', 'model API', 'backend', 'service', 'endpoint', 'vendor', 'server', 'destination'],
  category: 'machine',
  stands: 'floor',
  front: 'any',
  from: '2026-12-09-garmr',
  box: () => [-0.15, 0, -0.18, 0.151, 0.4, 0.181],
  foot: () => [-0.15, -0.18, 0.15, 0.18],
  build(k) {
    k.object('body', () => {
      k.box(-0.15, 0, -0.18, 0.15, 0.4, 0.18);
      k.rect('z', 0.181, -0.11, 0.06, 0.11, 0.34, 'soft');
      for (let i = 0; i < 4; i++) k.line([[0.151, 0.1 + i * 0.07, -0.13], [0.151, 0.1 + i * 0.07, 0.13]], 'faint'); // prettier-ignore
    });
  },
});

/** The gateway's front ports, left to right: three in, two out. */
const PORT = (i: number): V3 => [-0.1525 + i * 0.05, 0.73, 0.25];

export const gatewayAppliance = definePart({
  id: 'gateway-appliance',
  name: 'Gateway appliance',
  depicts: 'A cabinet with a lit appliance on top: a row of front ports and three status lights',
  labels: ['gateway', 'router', 'proxy', 'broker', 'API gateway', 'load balancer', 'hub', 'single entry point', 'control plane'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: 'platform',
  box: () => [-0.22, 0, -0.25, 0.22, 0.82, 0.251],
  foot: () => [-0.2, -0.23, 0.2, 0.23],
  anchors: () => ({
    'in-1': { at: PORT(0), kind: 'port', means: 'first port in' },
    'in-2': { at: PORT(1), kind: 'port', means: 'second port in' },
    'in-3': { at: PORT(2), kind: 'port', means: 'third port in' },
    'out-1': { at: PORT(3), kind: 'port', means: 'first port out' },
    'out-2': { at: PORT(4), kind: 'port', means: 'second port out' },
  }),
  hot: ['top'],
  build(k, _p, o) {
    const top = toneOf(o, 'top', 'soft');
    k.object('body', () => {
      k.box(-0.2, 0, -0.23, 0.2, 0.66, 0.23);
      k.rect('z', 0.231, -0.16, 0.06, 0.16, 0.6, 'soft');
      k.rect('x', 0.201, 0.06, -0.19, 0.6, 0.19, 'soft');
      slatsX(k, 0.202, 0.4, 0.05, 6, -0.13, 0.13, 'faint');
      k.box(-0.22, 0.66, -0.25, 0.22, 0.82, 0.25, { tier: toneOf(o, 'top') });
      // The front: a row of ports and the status lights.
      for (let i = 0; i < 6; i++) k.rect('z', 0.251, -0.17 + i * 0.05, 0.71, -0.135 + i * 0.05, 0.75, top);
      for (let i = 0; i < 3; i++) k.circle([0.12 + i * 0.03, 0.78, 0.251], 0.009, 'z', top, 10);
    });
  },
});

export const serverRack = definePart({
  id: 'server-rack',
  name: 'Server rack',
  depicts: 'A 1.82 m rack of twelve units behind a front frame, each with its light, and a floor gland',
  labels: ['cloud', 'server rack', 'data centre', 'hosted model', 'compute', 'infrastructure', 'backend', 'hosting'],
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: 'platform',
  box: () => [-0.275, 0, -0.38, 0.275, 1.82, 0.392],
  foot: () => [-0.275, -0.38, 0.275, 0.38],
  anchors: () => ({ gland: { at: [-0.035, 0.014, 0.38], kind: 'port', means: 'the floor gland at the foot of its front' } }), // prettier-ignore
  build(k) {
    k.object('body', () => {
      k.box(-0.275, 0, -0.38, 0.275, 1.82, 0.38);
      k.rect('z', 0.381, -0.235, 0.06, 0.235, 1.76, 'soft');
      for (let i = 0; i < 12; i++) {
        const y = 0.12 + i * 0.13;
        k.rect('z', 0.381, -0.205, y, 0.205, y + 0.1, 'faint');
        k.circle([0.165, y + 0.05, 0.382], 0.01, 'z', 'soft', 8);
      }
    });
  },
});

export const bladeRack = definePart({
  id: 'blade-rack',
  name: 'Blade rack',
  depicts: 'A 1.9 m cluster rack of eight blade servers on +x, each with its vents and two lights, its side ribbed',
  labels: ['compute cluster', 'blade servers', 'HPC', 'jobs', 'workload', 'batch compute', 'farm', 'GPUs', 'scheduler'],
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: 'visibility',
  box: () => [-0.45, 0, -0.33, 0.45, 1.9, 0.33],
  foot: () => [-0.43, -0.31, 0.43, 0.31],
  anchors: () => ({ foot: { at: [0.43, 0.014, 0.15], kind: 'port', means: 'a lead out of the foot of its front' } }),
  build(k) {
    k.object('body', () => {
      k.box(-0.43, 0, -0.31, 0.43, 1.86, 0.31);
      k.box(-0.45, 1.86, -0.33, 0.45, 1.9, 0.33);
      k.rect('x', 0.431, 0.06, -0.25, 1.8, 0.25, 'soft');
      for (let i = 0; i < 8; i++) {
        const y = 0.12 + i * 0.205;
        k.rect('x', 0.432, y, -0.22, y + 0.17, 0.22, 'soft');
        for (let j = 0; j < 9; j++) k.line([[0.433, y + 0.03, -0.17 + j * 0.035], [0.433, y + 0.14, -0.17 + j * 0.035]], 'faint'); // prettier-ignore
        k.circle([0.433, y + 0.12, 0.17], 0.012, 'x', 'soft', 10);
        k.circle([0.433, y + 0.06, 0.17], 0.012, 'x', 'faint', 10);
      }
      for (let i = 0; i < 14; i++) k.line([[-0.35, 0.2 + i * 0.11, 0.311], [0.35, 0.2 + i * 0.11, 0.311]], 'faint'); // prettier-ignore
    });
  },
});

export const heatsinkModule = definePart({
  id: 'heatsink-module',
  name: 'Module on a board',
  depicts: 'A small board with a finned heatsink and an edge connector toward −x, 42 by 27 cm',
  labels: ['module', 'model', 'reranker', 'chip', 'accelerator', 'component', 'board', 'inference', 'plugin'],
  category: 'machine',
  stands: 'top',
  front: 'any',
  from: 'measurement',
  box: () => [-0.23, 0, -0.135, 0.19, 0.13, 0.135],
  foot: () => [-0.23, -0.135, 0.19, 0.135],
  anchors: () => ({
    'lead-a': { at: [-0.23, 0.012, 0.025], kind: 'port', means: 'the edge connector, upper pin' },
    'lead-b': { at: [-0.23, 0.012, -0.015], kind: 'port', means: 'the edge connector, lower pin' },
  }),
  build(k) {
    k.object('body', () => {
      k.box(-0.19, 0, -0.135, 0.19, 0.03, 0.135);
      k.box(-0.13, 0.03, -0.085, 0.11, 0.05, 0.085);
      for (let i = 0; i < 8; i++) k.box(-0.12 + i * 0.03, 0.05, -0.075, -0.113 + i * 0.03, 0.13, 0.075);
      k.box(-0.23, 0, -0.055, -0.19, 0.03, 0.055);
    });
  },
});

/** The ratchet and pawl: a toothed wheel on a hub between two bearing posts, and a pawl pivoted on a post
 *  behind it whose tip rides the teeth, so the wheel turns one way only. The wheel and the pawl stand in the
 *  y-z plane, seen face on from +x: each is a flat outline (u, y) drawn by `slab` inside `k.at(…, π/2)`, which
 *  turns the outline's u onto world -z and its thickness onto x. */
const RT: [number, number] = [0.14, 0.17];
const RN = 12;
const RC = 0.4;

/** The wheel's outline: RN teeth, each a root and a tip a little further round (a sawtooth). */
function sawtooth(): [number, number][] {
  const out: [number, number][] = [];
  const step = (Math.PI * 2) / RN;
  for (let i = 0; i < RN; i++) {
    const a = i * step;
    out.push([RT[0] * Math.cos(a), RT[0] * Math.sin(a)]);
    out.push([RT[1] * Math.cos(a + 0.8 * step), RT[1] * Math.sin(a + 0.8 * step)]);
  }
  return out;
}

/** The pawl's outline about its pivot: a lever 6 cm deep at the pin, 20 cm to the tip over the wheel's top. */
const PAWL: [number, number][] = [[0, 0.04], [0.13, 0.03], [0.2, 0.0], [0.2, -0.02], [0, -0.02]]; // prettier-ignore

export const ratchetWheel = definePart({
  id: 'ratchet-wheel',
  name: 'Ratchet and pawl',
  depicts: 'A 34 cm toothed ratchet wheel on a hub between two bearing posts, and a pawl on a post behind it that stops it turning back, 24 by 56 by 64 cm', // prettier-ignore
  labels: ['ratchet', 'pawl', 'one-way lock', 'typed rule', 'enforce', 'guardrail', 'ratchet level', 'no going back', 'escapement'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-30-ratchet',
  box: () => [-0.12, 0, -0.28, 0.12, 0.64, 0.28],
  foot: () => [-0.12, -0.28, 0.12, 0.28],
  movers: () => [
    { name: 'wheel', pivot: [0, RC, 0], motions: ['turnX'], means: 'the wheel on its hub: turnX, one tooth is 0.52 rad, forward only' }, // prettier-ignore
    { name: 'pawl', pivot: [0, 0.6, 0.2], motions: ['turnX'], means: 'the pawl: turnX 0 down on the teeth, about 0.15 to lift over a tooth' }, // prettier-ignore
  ],
  hot: ['pawl'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.12, 0, -0.28, 0.12, 0.03, 0.28);
      k.box(-0.095, 0.03, -0.05, -0.055, 0.45, 0.05);
      k.box(0.055, 0.03, -0.05, 0.095, 0.45, 0.05);
      k.box(-0.04, 0.03, 0.2, 0.04, 0.64, 0.26);
    });
    // A mover draws about its pivot: (0, 0, 0) here is (0, RC, 0) of the part. No k.object inside k.moving.
    k.moving('wheel', [0, RC, 0], () => {
      k.at([0, 0, 0], Math.PI / 2, () => k.slab(sawtooth(), -0.02, 0.02));
      k.at([0, 0, 0], 0, () => k.cyl(0, -0.055, 0, 0.03, 0.11), 0, Math.PI / 2);
    });
    k.moving('pawl', [0, 0.6, 0.2], () => {
      k.at([0, 0, 0], Math.PI / 2, () => k.slab(PAWL, -0.025, 0.025, { tier: toneOf(o, 'pawl') }));
    });
  },
});

/** The recorder's half-sides and height, its reels' flange radius, hub height and place along z. */
const [RX, RZ, RH] = [0.25, 0.4, 1.0];
const [FR, FY, FZ] = [0.15, 0.78, 0.2];
const FLANGE: [number, number][] = Array.from({ length: 24 }, (_, i) => [FR * Math.cos((i * Math.PI) / 12), FR * Math.sin((i * Math.PI) / 12)]); // prettier-ignore
const SPOKES: V3[][] = [0, 1, 2].map((i) => {
  const a = (i * 2 * Math.PI) / 3;
  return [[0.03 * Math.cos(a), 0.03 * Math.sin(a), 0.0255], [0.11 * Math.cos(a), 0.11 * Math.sin(a), 0.0255]]; // prettier-ignore
});

export const tapeRecorder = definePart({
  id: 'tape-recorder',
  name: 'Reel-to-reel tape recorder',
  depicts:
    'A floor-standing reel-to-reel recorder, 50 by 80 by 100 cm: two 30 cm reels on the +x face over a head block, a row of knobs and two level meters below, vents on its side; the reels turn',
  labels: ['recording', 'tape recorder', 'replay', 'playback', 'tape', 'capture', 'recorded behaviour', 'fixture', 'snapshot', 'reel'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-11-22-rust-anything',
  box: () => [-RX, 0, -RZ, RX + 0.05, RH, RZ],
  foot: () => [-RX, -RZ, RX, RZ],
  anchors: () => ({
    jack: { at: [RX, 0.1, -0.3], kind: 'port', means: 'a lead into the front, low on the left' },
  }),
  movers: () => [
    { name: 'reel-a', pivot: [RX + 0.02, FY, -FZ], motions: ['turnX'], means: 'the left reel, paying tape out: turnX' },
    { name: 'reel-b', pivot: [RX + 0.02, FY, FZ], motions: ['turnX'], means: 'the right reel, taking tape up: turnX' },
  ],
  hot: ['reel-a', 'reel-b'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-RX, 0, -RZ, RX, RH, RZ);
      k.line([[RX + 0.001, 0.5, -RZ], [RX + 0.001, 0.5, RZ]], 'faint'); // prettier-ignore
      k.box(RX, 0.6, -0.04, RX + 0.03, 0.68, 0.04);
      for (const z of [-0.3, -0.2, -0.1, 0.0, 0.1]) k.circle([RX + 0.001, 0.3, z], 0.025, 'x', 'soft');
      for (const z of [0.22, 0.32]) k.rect('x', RX + 0.001, 0.26, z - 0.04, 0.34, z + 0.04, 'soft');
      for (let i = 0; i < 4; i++) k.line([[-0.1 + i * 0.07, 0.12, RZ + 0.001], [-0.1 + i * 0.07, 0.4, RZ + 0.001]], 'faint'); // prettier-ignore
    });
    for (const [name, z] of [
      ['reel-a', -FZ],
      ['reel-b', FZ],
    ] as [string, number][]) {
      // prettier-ignore
      const tier = toneOf(o, name);
      k.moving(name, [RX + 0.02, FY, z], () => {
        k.at([0, 0, 0], Math.PI / 2, () => k.slab(FLANGE, 0, 0.025, tier === 'hot' ? { fill: 'signal', tier } : { tier })); // prettier-ignore
        k.at([0, 0, 0], Math.PI / 2, () => SPOKES.forEach((s) => k.line(s, tier === 'hot' ? 'hot' : 'soft')));
        k.at([0, 0, 0], 0, () => k.cyl(0, -0.03, 0, 0.022, 0.05), 0, Math.PI / 2);
      });
    }
  },
});
