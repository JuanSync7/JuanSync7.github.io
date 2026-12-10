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
