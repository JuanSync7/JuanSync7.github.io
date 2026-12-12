// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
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
    { name: 'card', pivot: [0, RH, 0], does: [act('lift', 'moveY', [0, 0.12], 'the riser it seats in')], means: 'the card: moveY 0 seated in the riser, up to 0.12 lifted out' }, // prettier-ignore
    { name: 'lights', pivot: [0, RH, 0], does: [rides(act('lift', 'moveY', [0, 0.12], 'the card they are on'), 'card')], means: 'the card’s status lights: move with it (the same moveY)' }, // prettier-ignore
  ],
  hot: ['lights'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-RW, 0, -RD, RW, RH, RD);
      k.rect('y', RH + 0.001, -BL - 0.005, -0.004, BL + 0.005, 0.004, 'soft');
      k.rect('z', RD + 0.001, -RW + 0.02, 0.008, RW - 0.04, RH - 0.008, 'faint');
    });
    // The card, from its slot up: the board, its heatsink and fins, the bracket and its cages.
    k.moving('card', [0, RH, 0], () => {
      k.box(-BL, 0, -0.001, BL, BH, 0.001);
      k.box(-0.12, 0.012, 0.001, 0.07, 0.1, 0.024);
      for (let i = 1; i < 16; i++) k.line([[-0.12 + i * 0.012, 0.014, 0.0245], [-0.12 + i * 0.012, 0.098, 0.0245]], 'faint'); // prettier-ignore
      k.box(BL, 0, -0.01, BL + 0.003, BH + 0.014, 0.02);
      for (const y of [0.03, 0.07]) k.rect('x', BL + 0.0035, y, -0.006, y + 0.025, 0.016, 'soft');
    });
    // Its four status lights beside the heatsink, lit when the gateware runs.
    k.moving('lights', [0, RH, 0], () => {
      for (let i = 0; i < 4; i++) k.rect('z', 0.0015, 0.085 + i * 0.01, 0.016, 0.092 + i * 0.01, 0.022, toneOf(o, 'lights', 'soft')); // prettier-ignore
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
    { name: 'lid', pivot: [0, ET + SH, -SW], does: [act('open', 'turnX', [-1.9, 0], 'its hinge along the socket’s back')], means: 'the lid: turnX 0 shut, −1.9 open' }, // prettier-ignore
    { name: 'chip', pivot: [0, ET + 0.01, 0], does: [act('lift', 'moveY', [0, 0.08], 'the socket it seats in')], means: 'the chip: moveY 0 seated, up to 0.08 lifted out' }, // prettier-ignore
  ],
  hot: ['chip'],
  hotFill: { chip: 'solid' },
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
    // The lid turns about its hinge on the socket's back edge; its pressure plate is drawn on its top.
    k.moving('lid', [0, ET + SH, -SW], () => {
      k.box(-SW, 0, 0, SW, LT, 2 * SW);
      k.rect('y', LT + 0.001, -0.025, 0.015, 0.025, 2 * SW - 0.015, 'faint');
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
  [
    [-0.09, 0, -0.04],
    [-0.09, 0, -0.08],
    [0.11, 0, -0.08],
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
    { name: 'traces', pivot: [0, CS + 0.003, 0], does: [act('trace', 'reveal', [0, 1], 'the board’s copper traces')], means: 'the signal path, lit along its traces from chip to chip' }, // prettier-ignore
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

/** The tray's half-sides, its plate, its chips' rows and columns, and the kernel band's thickness and lane. */
const [TX, TZ, TP] = [0.4, 0.39, 0.025];
const CHIP_X = [-0.27, -0.09, 0.09, 0.27];
const CHIP_Z = [-0.13, 0.02, 0.17, 0.32];
const [KT, KZ] = [0.012, -0.3];

export const trainiumTray = definePart({
  id: 'trainium-tray',
  name: 'Trainium2 server tray',
  depicts:
    'An 80 by 78 cm server tray of sixteen Trainium2 chips in four rows of four under heat spreaders, four fans in its +x front panel, and a flat kernel band that waits in the lane behind the chips, lifts and sweeps over them row by row',
  labels: ['Trainium', 'Trainium2', 'trn2', 'AWS Trainium', 'NeuronCore', 'fused kernel', 'megakernel', 'tensor parallel', 'serving box', 'inference accelerator'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-11-21-trnrt',
  box: () => [-TX, 0, -TZ, TX, 0.1, TZ],
  foot: () => [-TX, -TZ, TX, TZ],
  anchors: () => ({
    uplink: { at: [TX, 0.03, -0.3], kind: 'port', means: 'the network lead, low on the front panel' },
  }),
  movers: () => [
    {
      name: 'kernel',
      pivot: [0, TP, KZ],
      does: [act('lift', 'moveY', [0, 0.05], 'the chips it lies on'), act('slide', 'moveZ', [0, 0.62], 'the tray’s side rails')], // prettier-ignore
      reach: [-0.35, TP, -0.36, 0.35, 0.09, 0.34],
      means:
        'the fused kernel, a band: moveY 0.04 lifts it clear of the chips, moveZ 0..0.62 sweeps it from the lane to the last row',
    },
  ],
  hot: ['kernel'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-TX, 0, -TZ, TX, TP, TZ);
      k.box(-TX + 0.012, TP, TZ - 0.012, TX - 0.03, 0.045, TZ);
      k.box(TX - 0.03, 0, -TZ, TX, 0.1, TZ);
      for (const fz of [-0.21, -0.07, 0.07, 0.21]) {
        k.circle([TX + 0.001, 0.055, fz], 0.036, 'x', 'soft');
        k.circle([TX + 0.001, 0.055, fz], 0.012, 'x', 'faint');
      }
      for (const cx of CHIP_X)
        for (const cz of CHIP_Z) {
          k.box(cx - 0.06, TP, cz - 0.05, cx + 0.06, 0.035, cz + 0.05);
          k.box(cx - 0.045, 0.035, cz - 0.036, cx + 0.045, 0.062, cz + 0.036);
          k.rect('x', cx + 0.0455, 0.04, cz - 0.03, 0.058, cz + 0.03, 'soft');
        }
    });
    k.moving('kernel', [0, TP, KZ], () => k.box(-0.34, 0, -0.05, 0.34, KT, 0.05, { tier: toneOf(o, 'kernel') }));
  },
});
