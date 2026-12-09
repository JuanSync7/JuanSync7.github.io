import { cable, FLOOR } from '../drawing/cable';
import { reveal } from '../drawing/monodraw';
import type { Sketch, V3 } from '../drawing/monoline';
import { ease, floor, FRAME, legs, PX, shift } from '../expbase';
import type { RadarScene } from '../radarscene';

/** Garmr (radar, 9 December 2026): an LLM gateway that holds the most a request could cost before it sends
 *  it, then settles the real cost in a ledger, so a burst never runs past a member's cap. A queue of
 *  requests waits on a lane at the gateway's barrier; behind it stands the member's budget column, spent
 *  up to a mark, with the cap as a stop above it; the ledger lies open on its desk over the store that keeps
 *  it, and the model provider waits at the lane's end. One request at a time: the hold (the one working
 *  part) rises on the column to the request's most possible cost, the barrier lifts, the request passes,
 *  the hold shrinks to what it really cost and a line is written in the ledger. */

const LANE = { x0: 0.1, x1: 2.1, z0: 1.68, z1: 2.12, y: 0.02 };
/** A request's box: on the lane, as tall as the barrier is high so the barrier stops it. */
const BOX = { w: 0.26, d: 0.24, h: 0.3 };
const REQUEST: V3 = [0.97, LANE.y, 1.9];
/** How far a request goes through the gate: from the barrier to the provider. */
const PASS = 0.8;
const GATE = { x0: 1.14, x1: 1.34, z0: 1.36, z1: 1.62, y: 0.46 };
const BOOM: V3 = [1.24, 0.24, GATE.z1 + 0.025];
/** The budget column: what is spent stands to SPENT, the hold above it, the cap's stop at CAP. */
const SPENT = 0.5;
const CAP = 1.24;
const HOLD: V3 = [0.7, SPENT, 0.68];
/** The real cost, as a share of the hold. */
const REAL = 0.3;
const DESK = 0.7;
const CYCLE = 5;
const LEAD = { r: 0.003, px: PX, tier: 'faint' as const };

function lane(k: Sketch): void {
  const { x0, x1, z0, z1, y } = LANE;
  k.object('lane', () => k.box(x0, 0, z0, x1, y, z1, { tier: 'soft' }));
}

/** A request: a parcel with its tape over the top and its label on the side. */
function parcel(k: Sketch, x: number, y: number, z: number): void {
  const [a, b] = [BOX.w / 2, BOX.d / 2];
  k.box(x - a, y, z - b, x + a, y + BOX.h, z + b);
  k.line([[x - a, y + BOX.h + 0.001, z], [x + a, y + BOX.h + 0.001, z]], 'faint'); // prettier-ignore
  k.rect('z', z + b + 0.001, x - 0.07, y + 0.08, x + 0.07, y + 0.18, 'soft');
}

function requests(k: Sketch): void {
  k.object('queue', () => [0.31, 0.63].forEach((x) => parcel(k, x, LANE.y, REQUEST[2])));
  k.moving('request', REQUEST, () => parcel(k, 0, 0, 0));
}

function gate(k: Sketch): void {
  const { x0, x1, z0, z1, y } = GATE;
  k.object('gate', () => {
    k.box(x0, 0, z0, x1, y, z1);
    k.box(x0 + 0.04, y, z0 + 0.05, x1 - 0.04, y + 0.06, z1 - 0.05, { tier: 'soft' });
    k.rect('x', x1 + 0.001, 0.3, z0 + 0.06, 0.4, z1 - 0.06, 'soft');
    for (let i = 0; i < 4; i++) k.line([[x1 + 0.001, 0.08 + i * 0.04, z0 + 0.06], [x1 + 0.001, 0.08 + i * 0.04, z1 - 0.06]], 'faint'); // prettier-ignore
    k.at([BOOM[0], BOOM[1], z1], 0, () => k.cyl(0, 0, 0, 0.045, 0.02), Math.PI / 2);
  });
  k.moving('boom', BOOM, () => k.box(-0.025, -0.025, 0, 0.025, 0.025, 0.68));
}

function budget(k: Sketch): void {
  k.object('budget', () => {
    k.box(0.3, 0, 0.4, 1.1, 0.08, 0.9);
    k.box(0.3, 0.08, 0.4, 1.1, 1.62, 0.48);
    // The scale up both sides of the board, a long mark every third.
    for (let i = 0; i < 12; i++)
      for (const x of [0.34, 0.98]) {
        const y = 0.2 + i * 0.12;
        k.line([[x, y, 0.481], [x + (i % 3 ? 0.05 : 0.08), y, 0.481]], 'faint'); // prettier-ignore
      }
    // What is spent so far, and the cap: a stop over the column that nothing passes.
    k.box(0.56, 0.08, 0.56, 0.84, SPENT, 0.8, { tier: 'soft' });
    k.box(0.46, CAP, 0.48, 0.94, CAP + 0.06, 0.84);
    k.rect('z', 0.841, 0.52, CAP + 0.015, 0.88, CAP + 0.045, 'soft');
  });
  k.moving('hold', HOLD, () => k.box(-0.13, 0, -0.11, 0.13, 0.66, 0.11, { tier: 'hot' }));
}

function ledger(k: Sketch): void {
  k.object('ledger-desk', () => {
    k.box(1.78, DESK - 0.04, 0.36, 2.42, DESK, 1.0);
    legs(k, 1.8, 0.38, 2.4, 0.98, DESK - 0.04);
  });
  k.object('ledger-store', () => {
    k.box(1.88, 0, 0.46, 2.3, 0.4, 0.9);
    for (let i = 0; i < 3; i++) k.rect('x', 2.301, 0.06 + i * 0.1, 0.52, 0.14 + i * 0.1, 0.84, 'faint');
  });
  k.object('ledger', () => {
    k.box(1.84, DESK, 0.43, 2.36, DESK + 0.01, 0.93);
    for (const [z0, z1] of [
      [0.45, 0.67],
      [0.69, 0.91],
    ] as const) {
      k.box(1.86, DESK + 0.01, z0, 2.34, DESK + 0.03, z1, { tier: 'soft' });
      for (let i = 0; i < 5; i++) {
        const z = z0 + 0.03 + i * 0.035;
        if (z1 === 0.91 && i > 2) break;
        k.line([[1.9, DESK + 0.031, z], [2.3, DESK + 0.031, z]], 'faint'); // prettier-ignore
      }
    }
  });
  // The entry the settled request writes: a line of hand on the next row, drawn as it is written.
  k.moving('entry', [0, 0, 0], () =>
    k.line(
      Array.from({ length: 13 }, (_, i): V3 => [1.9 + i * 0.03, DESK + 0.032, 0.825 + (i % 2) * 0.008]),
      'soft',
    ),
  );
}

function provider(k: Sketch): void {
  k.object('provider', () => {
    // Low and no wider than the lane, so it hides nothing the request passes.
    k.box(2.16, 0, 1.72, 2.46, 0.4, 2.08);
    k.rect('z', 2.081, 2.2, 0.06, 2.42, 0.34, 'soft');
    for (let i = 0; i < 4; i++) k.line([[2.461, 0.1 + i * 0.07, 1.77], [2.461, 0.1 + i * 0.07, 2.03]], 'faint'); // prettier-ignore
  });
}

/** The gateway's leads, along the floor: to the budget column's base and to the ledger's store. */
function leads(k: Sketch): void {
  cable(k, { name: 'to-budget', ...LEAD, pts: [[GATE.x0, 0.1, 1.5], [1.095, 0.1, 1.5], [1.095, FLOOR, 1.5], [1.095, FLOOR, 0.945], [0.98, FLOOR, 0.945], [0.98, 0.04, 0.945], [0.98, 0.04, 0.9]] }); // prettier-ignore
  cable(k, { name: 'to-ledger', ...LEAD, pts: [[GATE.x1, 0.1, 1.42], [1.385, 0.1, 1.42], [1.385, FLOOR, 1.42], [1.385, FLOOR, 0.68], [1.835, FLOOR, 0.68], [1.835, 0.1, 0.68], [1.88, 0.1, 0.68]] }); // prettier-ignore
}

const scene: RadarScene = {
  id: '2026-12-09-garmr',
  frame: FRAME,
  build(k) {
    floor(k);
    lane(k);
    requests(k);
    gate(k);
    budget(k);
    ledger(k);
    provider(k);
    leads(k);
  },
  move(d, t) {
    const u = t % CYCLE;
    // The hold stands from the start; the barrier lifts after 0.8 s and the request has passed, the hold
    // settled and the entry written by 2.6 s, so the two frames the look compares show both (R-HL-10).
    // Reset after a pause: the next request starts with no hold.
    const done = u > 4.6;
    const held = ease(0, 0.4, u) * (1 - (1 - REAL) * ease(2.1, 2.5, u));
    const hold = d.moving.get('hold');
    if (hold) {
      hold.visible = held > 0.02 && !done;
      hold.scale.y = Math.max(0.02, held);
    }
    const boom = d.moving.get('boom');
    if (boom) boom.rotation.x = -1.35 * ease(0.8, 1.15, u) * (1 - ease(2.0, 2.4, u));
    const req = shift(d, 'request', REQUEST, [PASS * ease(1.15, 1.95, u), 0, 0]);
    if (req) req.visible = !done;
    const entry = d.moving.get('entry');
    if (entry) reveal(entry, done ? 0 : ease(2.15, 2.55, u));
  },
};

export default scene;
