// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Hardware on a bench, at its real size: an accelerator card in a riser, a chip in a test socket, a bare
 *  circuit board. Added to the library ahead of any scene (`from: 'library'`) as signature parts for the
 *  radar's hardware repos (the round-1 eval of 10 December 2026: an NPU on an FPGA card was drawn as a
 *  meter on a bench, with no card in sight). */

/** The card's riser (x, z half-sides and height), the board's half-length and height, and how far it lifts. */
const [RW, RD, RH] = [0.16, 0.03, 0.03];
const [BL, BH] = [0.135, 0.111];

export const fpgaCard = definePart({
  id: 'fpga-card',
  name: 'FPGA accelerator card',
  depicts:
    'A full-height accelerator card, 27 by 11 cm, standing in a bench riser: a passive heatsink over the FPGA, a bracket with two network cages, status lights; it lifts out of its slot',
  labels: ['FPGA', 'FPGA card', 'accelerator card', 'NPU', 'PCIe card', 'hardware', 'inference card', 'gateware', 'bitstream', 'board'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'z',
  from: 'library',
  box: () => [-RW, 0, -RD, RW, RH + BH + 0.014, RD],
  foot: () => [-RW, -RD, RW, RD],
  anchors: () => ({
    power: { at: [RW, 0.015, 0.012], kind: 'port', means: 'the riser’s power and PCIe lead, low on its end' },
  }),
  movers: () => [
    { name: 'card', pivot: [0, RH, 0], motions: ['moveY'], means: 'the card: moveY 0 seated in the riser, up to 0.12 lifted out' }, // prettier-ignore
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-RW, 0, -RD, RW, RH, RD);
      k.rect('y', RH + 0.001, -BL - 0.005, -0.004, BL + 0.005, 0.004, 'soft');
      k.rect('z', RD + 0.001, -RW + 0.02, 0.008, RW - 0.04, RH - 0.008, 'faint');
    });
    // The card, from its slot up: the board, its heatsink and fins (the hot piece), the bracket and its cages.
    k.moving('card', [0, RH, 0], () => {
      const fins = toneOf(o, 'card');
      k.box(-BL, 0, -0.001, BL, BH, 0.001);
      k.box(-0.12, 0.012, 0.001, 0.07, 0.1, 0.024, { tier: fins });
      for (let i = 1; i < 16; i++) k.line([[-0.12 + i * 0.012, 0.014, 0.0245], [-0.12 + i * 0.012, 0.098, 0.0245]], fins === 'hot' ? 'hot' : 'faint'); // prettier-ignore
      for (let i = 0; i < 4; i++) k.rect('z', 0.0015, 0.085 + i * 0.01, 0.016, 0.092 + i * 0.01, 0.022, 'soft');
      k.box(BL, 0, -0.01, BL + 0.003, BH + 0.014, 0.02);
      for (const y of [0.03, 0.07]) k.rect('x', BL + 0.0035, y, -0.006, y + 0.025, 0.016, 'soft');
    });
  },
});

/** The evaluation board's half-sides and its top, the socket's half-side and height, the lid's thickness. */
const [EW, ED, ET] = [0.12, 0.09, 0.014];
const [SW, SH, LT] = [0.04, 0.022, 0.012];

export const testSocket = definePart({
  id: 'test-socket',
  name: 'Chip in a test socket',
  depicts:
    'A chip in a clamshell test socket on a 24 by 18 cm evaluation board on standoffs: the socket, its lid hinged at the back, the chip lifted in and out, pin headers and a lead',
  labels: ['chip', 'silicon', 'tape-out', 'test socket', 'device under test', 'ASIC', 'bring-up', 'processor', 'die', 'evaluation board', 'CPU core'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'any',
  from: 'library',
  box: () => [-EW, 0, -ED, EW, ET + SH + LT, ED],
  foot: () => [-EW, -ED, EW, ED],
  anchors: () => ({
    lead: { at: [EW, 0.012, -0.05], kind: 'port', means: 'the board’s lead, at its +x edge' },
  }),
  movers: () => [
    { name: 'lid', pivot: [0, ET + SH, -SW], motions: ['turnX'], means: 'the lid: turnX 0 shut, −1.9 open' },
    { name: 'chip', pivot: [0, ET + 0.01, 0], motions: ['moveY'], means: 'the chip: moveY 0 seated, up to 0.08 lifted out' }, // prettier-ignore
  ],
  hot: ['chip', 'lid'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const x of [-EW + 0.01, EW - 0.01]) for (const z of [-ED + 0.01, ED - 0.01]) k.cyl(x, 0, z, 0.004, ET - 0.002); // prettier-ignore
      k.box(-EW, ET - 0.002, -ED, EW, ET, ED);
      // The socket: a floor, and four walls round the recess the chip sits in.
      k.box(-SW, ET, -SW, SW, ET + 0.01, SW);
      for (const s of [-1, 1]) {
        k.box(-SW, ET + 0.01, s < 0 ? -SW : SW - 0.008, SW, ET + SH, s < 0 ? -SW + 0.008 : SW);
        k.box(s < 0 ? -SW : SW - 0.008, ET + 0.01, -SW + 0.008, s < 0 ? -SW + 0.008 : SW, ET + SH, SW - 0.008);
      }
      // Two rows of pin headers and a crystal beside the socket.
      for (let i = 0; i < 8; i++) for (const z of [-0.07, 0.07]) k.box(-0.09 + i * 0.012, ET, z - 0.003, -0.084 + i * 0.012, ET + 0.009, z + 0.003); // prettier-ignore
      k.box(0.06, ET, 0.02, 0.085, ET + 0.006, 0.035);
    });
    const lid = toneOf(o, 'lid');
    // The lid turns about its hinge on the socket's back edge; its pressure plate is drawn on its top.
    k.moving('lid', [0, ET + SH, -SW], () => {
      k.box(-SW, 0, 0, SW, LT, 2 * SW, { tier: lid });
      k.rect('y', LT + 0.001, -0.025, 0.015, 0.025, 2 * SW - 0.015, lid === 'hot' ? 'hot' : 'faint');
    });
    k.moving('chip', [0, ET + 0.01, 0], () =>
      k.box(-0.018, 0, -0.018, 0.018, 0.005, 0.018, o.hot === 'chip' ? { fill: 'signal', tier: 'hot' } : {}),
    );
  },
});

/** The board's half-sides, its standoffs' height, and the traces between its chips (in the board's top). */
const [CW, CD, CS] = [0.15, 0.11, 0.012];
const TRACES: V3[][] = [
  [
    [-0.07, 0, -0.02],
    [-0.02, 0, -0.02],
    [-0.02, 0, 0.04],
    [0.06, 0, 0.04],
  ],
  [
    [-0.07, 0, 0.0],
    [0.0, 0, 0.0],
    [0.0, 0, -0.05],
    [0.06, 0, -0.05],
  ],
  [
    [-0.07, 0, 0.02],
    [-0.04, 0, 0.02],
    [-0.04, 0, 0.08],
    [0.125, 0, 0.08],
    [0.125, 0, -0.06],
  ],
];

export const circuitBoard = definePart({
  id: 'circuit-board',
  name: 'Circuit board',
  depicts:
    'A bare circuit board, 30 by 22 cm, on four standoffs: a microcontroller, a flash chip, a crystal, a pin header and the traces between them',
  labels: ['circuit board', 'PCB', 'firmware', 'embedded', 'microcontroller', 'electronics', 'hardware', 'driver', 'signal path'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'any',
  from: 'library',
  box: () => [-CW, 0, -CD, CW, CS + 0.002 + 0.008, CD],
  foot: () => [-CW, -CD, CW, CD],
  anchors: () => ({
    header: { at: [CW, CS + 0.002, -0.08], kind: 'port', means: 'the pin header’s lead, at the board’s +x edge' },
  }),
  movers: () => [
    { name: 'traces', pivot: [0, CS + 0.003, 0], motions: ['reveal'], means: 'the signal path, lit along its traces from chip to chip' }, // prettier-ignore
  ],
  hot: ['traces'],
  build(k, _p, o) {
    const top = CS + 0.002;
    k.object('body', () => {
      for (const x of [-CW + 0.012, CW - 0.012]) for (const z of [-CD + 0.012, CD - 0.012]) k.cyl(x, 0, z, 0.004, CS); // prettier-ignore
      k.box(-CW, CS, -CD, CW, top, CD);
      k.box(-0.11, top, -0.04, -0.07, top + 0.006, 0.04);
      k.box(0.06, top, -0.065, 0.1, top + 0.005, -0.035);
      k.box(0.06, top, 0.03, 0.09, top + 0.004, 0.05);
      k.box(0.11, top, -0.1, 0.14, top + 0.008, -0.06);
      for (let i = 0; i < 5; i++) k.line([[-0.105 + i * 0.008, top + 0.006, 0.041], [-0.105 + i * 0.008, top + 0.002, 0.041]], 'faint'); // prettier-ignore
    });
    const tier = toneOf(o, 'traces', 'soft');
    k.moving('traces', [0, top + 0.001, 0], () => {
      for (const path of TRACES) k.line(path, tier);
    });
  },
});
