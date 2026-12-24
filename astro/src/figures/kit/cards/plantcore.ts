import type { Sketch, V3 } from '../drawing/monoline';
import { HAIR, ladder } from './plantdetail';

/** A player's reactor, drawn as a real one reads (the pen-and-ink playbook's identity rule, R-INK-8,
 *  carried into the hidden-line pen): a glass vessel the game fills, held in a cage of six posts
 *  tied by two hoops, seated in a collar on a bevelled foot, under a bolted head whose dome carries
 *  the control-rod drives, with the mast its name tag hangs from on the middle drive. Every part
 *  sits on the part below it (R-INK-5), and the shape is built in levels, not added lines (R-INK-9). */

/** The vessel's radius and height, the foot it stands on and the foot's radius. The foot stands
 *  taller than a feed pipe, so every feed enters its wall. */
export const CORE = { r: 3.2, h: 4.6, foot: 0.9, footR: 4.1 } as const;

/** Where the cage, the head and the drives stand, about the vessel's axis. */
const CAGE = { r: CORE.r + 0.22, posts: 6, hoops: [2.1, 3.7] } as const;
const HEAD = { flange: 0.35, dome: 1.05 } as const;
/** The drives are drawn a little over true size, so four read as four at a phone's width (R-INK-13). */
const DRIVE = { r: 0.3, h: 0.95, ring: 0.78, deck: 1.35 } as const;

/** How high the head's dome stands at a radius from the axis (its profile, read back). */
const DOME: [number, number][] = [
  [CORE.r + 0.05, 0],
  [CORE.r - 0.35, 0.42],
  [2.3, 0.78],
  [1.3, 0.98],
  [0, HEAD.dome],
];
function domeAt(r: number): number {
  for (let i = 1; i < DOME.length; i++) {
    const [r0, y0] = DOME[i - 1] ?? [0, 0];
    const [r1, y1] = DOME[i] ?? [0, 0];
    if (r <= r0 && r >= r1) return y0 + ((r0 - r) / (r0 - r1 || 1)) * (y1 - y0);
  }
  return HEAD.dome;
}

/** The height of the top of the mast above the vessel's top: the name tag hangs just above it. */
export const MAST_TOP = HEAD.flange + HEAD.dome + 0.18 + DRIVE.h + 0.75;

/** A reactor: a glass vessel on a foot, in a cage, under a domed head with its drives. The glass
 *  has no plate, so what is behind it shows through, and the game fills it with its fluid. A shared
 *  reactor stands on a wider plinth. */
/** An arc of a horizontal ring at height y, `from` to `to` degrees in the frame it is drawn in. */
function arc(x: number, y: number, z: number, r: number, from: number, to: number, n = 24): V3[] {
  return Array.from({ length: n + 1 }, (_, i): V3 => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  });
}

/** `view` is the angle, in the frame the reactor is drawn in, that faces the viewer: the hoops are
 *  drawn on that half only (the back half would only cross the glass), and the ladder climbs the
 *  side just left of it, clear of the gauge on the foot. */
export function reactor(k: Sketch, name: string, [x, , z]: V3, shared: boolean, view = 45): void {
  const top = CORE.foot + CORE.h;
  k.object(name, () => {
    const base = shared ? 0.25 : 0;
    if (shared) k.cyl(x, 0, z, CORE.footR + 0.2, base, { n: 32 });
    // The foot, and the collar the glass is seated in: two rings, not five.
    k.cyl(x, base, z, CORE.footR, CORE.foot - base, { n: 32 });
    k.cyl(x, CORE.foot, z, CAGE.r + 0.2, 0.26, { n: 32 });
    k.cyl(x, CORE.foot, z, CORE.r, CORE.h, { fill: 'none', n: 32 });
    // The cage: posts from the collar to the head, tied by two hoops on the front half. A post is
    // one line: drawn as a solid, its two edges sat so close they read as a black bar.
    for (let i = 0; i < CAGE.posts; i++) {
      const a = ((i + 0.5) / CAGE.posts) * Math.PI * 2;
      const [px, pz] = [x + CAGE.r * Math.cos(a), z + CAGE.r * Math.sin(a)];
      k.line(
        [
          [px, CORE.foot + 0.26, pz],
          [px, top, pz],
        ],
        'soft',
      );
    }
    for (const y of CAGE.hoops) k.line(arc(x, y, z, CAGE.r, view - 90, view + 90), 'soft');
    // The ladder up to the head, a hand's width off the cage, with its safety hoops above head height.
    const la = ((view + 62) * Math.PI) / 180;
    const lr = CAGE.r + 0.32;
    const [lx, lz] = [x + lr * Math.cos(la), z + lr * Math.sin(la)];
    const across: V3 = [-Math.sin(la), 0, Math.cos(la)];
    ladder(k, [lx, CORE.foot + 0.26, lz], [lx, top, lz], across, 0.42);
    for (let y = CORE.foot + 2.2; y < top; y += 0.9)
      k.line(
        arc(
          x + (lr + 0.1) * Math.cos(la),
          y,
          z + (lr + 0.1) * Math.sin(la),
          0.38,
          (la * 180) / Math.PI - 95,
          (la * 180) / Math.PI + 95,
          10,
        ),
        'faint',
      );
    // The head: a bolted flange, then the dome.
    k.cyl(x, top, z, CAGE.r + 0.2, HEAD.flange, { n: 32 });
    k.circle([x, top + HEAD.flange + 0.01, z], CAGE.r - 0.02, 'y', 'faint', 32);
    k.lathe(x, top + HEAD.flange, z, DOME, { n: 32 });
    // The control-rod drives: a deck on the crown of the dome, four drives standing on it, each
    // capped, set square to the site so the front one stands clear of the others.
    const crown = top + HEAD.flange;
    const deck = crown + domeAt(DRIVE.deck) - 0.02;
    k.cyl(x, deck, z, DRIVE.deck, crown + HEAD.dome + 0.18 - deck, { n: 24 });
    const on = crown + HEAD.dome + 0.18;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const [dx, dz] = [Math.cos(a) * DRIVE.ring, Math.sin(a) * DRIVE.ring];
      k.cyl(x + dx, on, z + dz, DRIVE.r, DRIVE.h, { n: 24 });
      k.cyl(x + dx, on + DRIVE.h, z + dz, DRIVE.r + 0.07, 0.12, { n: 24 });
    }
    // The mast in the middle of the drives, with its lamp ring.
    k.cyl(x, on, z, 0.07, top + MAST_TOP - on, { tier: 'soft', n: 6 });
    k.circle([x, top + MAST_TOP - 0.25, z], 0.4, 'y', 'soft', 14);
  });
}

/** The valve on a reactor's feed, just outside its foot: a stem on the pipe and its handwheel.
 *  Drawn in the reactor's own frame (the feed runs along x, out by `out`). */
export function feedValve(k: Sketch, out: 1 | -1, at: number, pipe: { r: number; y: number }): void {
  const [x, y] = [out * at, pipe.y + pipe.r];
  k.circle([out * (CORE.footR + 0.05), pipe.y, 0], pipe.r + 0.08, 'x', 'soft', 14);
  k.cyl(x, y, 0, 0.08, 0.45, { n: 6, tier: 'soft' });
  k.circle([x, y + 0.45 + HAIR, 0], 0.26, 'y', 'soft', 14);
  k.line(
    [
      [x - 0.26, y + 0.45 + HAIR, 0],
      [x + 0.26, y + 0.45 + HAIR, 0],
    ],
    'faint',
  );
}
