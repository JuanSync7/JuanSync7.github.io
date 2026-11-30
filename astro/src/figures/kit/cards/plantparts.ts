import type { Sketch, V3 } from '../drawing/monoline';

/** The parts of the plant, as solids in metres on the ground plane (y up). Every building is set
 *  square to the site's two axes, so in the isometric view its walls run along the same two
 *  directions as every other wall. A part is named, so the build can check none stands in another. */

export const CORE = { r: 3.2, h: 4.6, foot: 0.6, footR: 4.1 } as const;
/** Half the side of a courtyard. */

/** A reactor: a glass vessel on a foot, under a lid with its valve. The glass has no plate, so
 *  what is behind it shows through, and the game fills it with its fluid. */
export function reactor(k: Sketch, name: string, [x, , z]: V3, shared: boolean): void {
  k.object(name, () => {
    if (shared) k.cyl(x, 0, z, CORE.footR + 0.2, 0.25, { n: 32 });
    k.cyl(x, shared ? 0.25 : 0, z, CORE.footR, CORE.foot - (shared ? 0.25 : 0), { n: 32 });
    k.cyl(x, CORE.foot, z, CORE.r, CORE.h, { fill: 'none', n: 32 });
    const top = CORE.foot + CORE.h;
    k.cyl(x, top, z, CORE.r + 0.2, 0.4, { n: 32 });
    k.cyl(x, top + 0.4, z, 1.1, 0.8);
    k.cyl(x, top + 1.2, z, 0.14, 0.9, { tier: 'soft', n: 8 });
    k.circle([x, top + 2.1, z], 0.75, 'y', 'soft', 16);
    for (const y of [1.9, 3.4]) k.circle([x, y, z], CORE.r, 'y', 'faint');
  });
}

/** The control room: two storeys, a window strip on each lit wall, a mast and dish on the roof. */
export function controlRoom(k: Sketch, [x, , z]: V3): V3 {
  k.object('control', () => {
    k.box(x - 3.2, 0, z - 2.6, x + 3.2, 3.4, z + 2.6);
    k.box(x - 2.2, 3.4, z - 1.8, x + 1.4, 5.4, z + 1.8);
    k.rect('x', x + 3.21, 1.5, z - 2.1, 2.6, z + 2.1, 'soft');
    k.rect('z', z + 2.61, x - 2.6, 1.5, x + 2.6, 2.6, 'soft');
    k.rect('x', x + 1.41, 3.9, z - 1.4, 4.9, z + 1.4, 'faint');
    k.rect('z', z + 2.61, x - 0.6, 0, x + 0.6, 1.3, 'soft');
    k.cyl(x - 1.4, 5.4, z, 0.1, 3.2, { tier: 'soft', n: 8 });
    k.line(
      [
        [x - 2.2, 7.8, z],
        [x - 0.6, 7.8, z],
      ],
      'soft',
    );
    k.ball(x + 0.4, 5.9, z + 0.6, 0.5);
  });
  return [x - 1.4, 8.7, z];
}

/** The deck the fuel store holds: a card's width and length, and the height of the stack. */
export const DECK = { w: 4.4, l: 6.16, h: 1.4, top: 4.2 } as const;

/** The fuel store, in the middle of the site: a block whose roof is a cradle, four corner posts
 *  and a kerb round a tray, holding the stack of cards everyone draws from. */
export function fuelStore(k: Sketch, [x, , z]: V3): void {
  const [hw, hl, roof] = [DECK.w / 2 + 1.3, DECK.l / 2 + 1.3, DECK.top - DECK.h];
  k.object('store', () => {
    k.box(x - hw, 0, z - hl, x + hw, roof, z + hl);
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      k.box(
        x + sx * hw - (sx > 0 ? 0.6 : 0),
        roof,
        z + sz * hl - (sz > 0 ? 0.6 : 0),
        x + sx * hw + (sx > 0 ? 0 : 0.6),
        roof + 1.5,
        z + sz * hl + (sz > 0 ? 0 : 0.6),
      );
    }
    k.rect('y', roof + 0.01, x - hw + 0.6, z - hl + 0.6, x + hw - 0.6, z + hl - 0.6, 'soft');
    k.box(x - DECK.w / 2, roof, z - DECK.l / 2, x + DECK.w / 2, DECK.top, z + DECK.l / 2);
    // The edges of the cards in the stack, on the two sides that show.
    for (let y = roof + 0.2; y < DECK.top - 0.05; y += 0.2) {
      k.line(
        [
          [x + DECK.w / 2 + 0.01, y, z - DECK.l / 2],
          [x + DECK.w / 2 + 0.01, y, z + DECK.l / 2],
        ],
        'faint',
      );
      k.line(
        [
          [x - DECK.w / 2, y, z + DECK.l / 2 + 0.01],
          [x + DECK.w / 2, y, z + DECK.l / 2 + 0.01],
        ],
        'faint',
      );
    }
    k.rect('z', z + hl + 0.01, x - 1.2, 0, x + 1.2, 1.7, 'soft');
    k.rect('x', x + hw + 0.01, 0.5, z - 1.8, 1.6, z + 1.8, 'faint');
  });
}

/** A cooling tower: wide at the foot, pinched at the waist, open at the top. */
export function coolingTower(k: Sketch, name: string, [x, , z]: V3, s = 1): void {
  k.object(name, () => {
    k.lathe(x, 0, z, [
      [2.6 * s, 0],
      [2.15 * s, 1.8 * s],
      [1.8 * s, 3.8 * s],
      [1.85 * s, 5 * s],
      [2.15 * s, 6.2 * s],
    ]);
    k.circle([x, 0.9 * s, z], 2.38 * s, 'y', 'faint');
    for (const [dy, r] of [
      [7, 0.9],
      [8, 0.7],
      [8.9, 0.5],
    ] as const)
      k.circle([x + (dy - 6.4) * 0.4 * s, dy * s, z], r * s, 'x', 'faint', 14);
  });
}

/** A row of silos, each a drum under a cone, with a walkway across their tops. */
export function silos(k: Sketch, name: string, [x, , z]: V3, count: number): void {
  k.object(name, () => {
    for (let i = 0; i < count; i++) {
      const sz = z + (i - (count - 1) / 2) * 2.5;
      k.cyl(x, 0, sz, 1.05, 4.2, { n: 20 });
      k.cyl(x, 4.2, sz, 1.05, 0.9, { r2: 0.15, n: 20 });
      k.circle([x, 2.1, sz], 1.05, 'y', 'faint', 20);
    }
    k.line(
      [
        [x, 5.2, z - (count - 1) * 1.25],
        [x, 5.2, z + (count - 1) * 1.25],
      ],
      'soft',
    );
  });
}

/** A chimney stack, banded, with a fan house at its foot. */
export function chimney(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    k.cyl(x, 0, z, 0.8, 9, { r2: 0.5, n: 16 });
    for (const y of [3, 6, 8.6]) k.circle([x, y, z], 0.8 - (0.3 * y) / 9, 'y', 'soft', 16);
    k.box(x + 1.2, 0, z - 1.1, x + 3.4, 1.4, z + 1.1);
    k.cyl(x + 2.3, 1.4, z, 0.8, 0.35, { n: 20 });
    for (const a of [0, 1, 2]) {
      const [c, s] = [Math.cos((a * Math.PI) / 3) * 0.7, Math.sin((a * Math.PI) / 3) * 0.7];
      k.line(
        [
          [x + 2.3 - c, 1.76, z - s],
          [x + 2.3 + c, 1.76, z + s],
        ],
        'soft',
      );
    }
  });
}

/** The waste plant: a long shed, three drums of waste beside it and a settling tank. */
export function wastePlant(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    k.box(x - 2.4, 0, z - 1.3, x + 1.2, 2.2, z + 1.3);
    k.rect('x', x + 1.21, 0, z - 0.7, 1.6, z + 0.7, 'soft');
    for (const dz of [-0.9, 0.1, 1.1]) k.cyl(x + 2.1, 0, z + dz, 0.42, 1.1, { n: 14 });
    k.cyl(x - 0.6, 0, z + 2.5, 1.2, 0.5, { n: 20 });
    k.circle([x - 0.6, 0.51, z + 2.5], 0.8, 'y', 'faint', 16);
  });
}

/** The cooling pond: a walled basin of water with its ripples, and the pump house beside it. */
export function coolingPond(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    const [w, d, t] = [2.6, 2, 0.25];
    k.box(x - w, 0, z - d, x + w, 0.4, z - d + t);
    k.box(x - w, 0, z + d - t, x + w, 0.4, z + d);
    k.box(x - w, 0, z - d + t, x - w + t, 0.4, z + d - t);
    k.box(x + w - t, 0, z - d + t, x + w, 0.4, z + d - t);
    for (const dz of [-1, 0, 1])
      k.line(
        [-1.8, -0.9, 0, 0.9, 1.8].map((dx, i): V3 => [x + dx, 0.2, z + dz + (i % 2 ? 0.25 : -0.25)]),
        'faint',
      );
    k.box(x - w - 1.6, 0, z - 0.8, x - w - 0.2, 1.3, z + 0.8);
  });
}

/** An office block, its floors ruled on the two lit walls. */
export function office(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    k.box(x - 1.5, 0, z - 1.8, x + 1.5, 5, z + 1.8);
    for (const y of [1.2, 2.5, 3.8]) {
      k.rect('x', x + 1.51, y, z - 1.4, y + 0.7, z + 1.4, 'faint');
      k.rect('z', z + 1.81, x - 1.1, y, x + 1.1, y + 0.7, 'faint');
    }
  });
}

/** The switchyard: three transformers and a pylon carrying the line off the site. */
export function switchyard(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    for (const dz of [-1.5, 0, 1.5]) {
      k.box(x - 0.5, 0, z + dz - 0.5, x + 0.5, 1.1, z + dz + 0.5);
      k.cyl(x, 1.1, z + dz, 0.12, 0.7, { tier: 'soft', n: 8 });
    }
    const top = 6;
    for (const [dx, dz] of [
      [-0.7, -0.7],
      [0.7, -0.7],
      [0.7, 0.7],
      [-0.7, 0.7],
    ] as const)
      k.line(
        [
          [x + 2.4 + dx, 0, z + dz],
          [x + 2.4, top, z],
        ],
        'soft',
      );
    for (const y of [4.2, 5.2])
      k.line(
        [
          [x + 2.4, y, z - 1.5],
          [x + 2.4, y, z + 1.5],
        ],
        'soft',
      );
  });
}
