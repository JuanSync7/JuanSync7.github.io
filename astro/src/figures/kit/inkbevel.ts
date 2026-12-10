/** A raised or sunken bevel drawn in pen and ink, for a box of any size: the four sloped faces round
 *  its edge, each hatched by the tone one light gives it, and, for a raised box, the shadow it casts
 *  on the page. The shading follows the pen-and-ink playbook's kernel (shade.py), as the graphics card
 *  on the lab is drawn: one tone per face from its normal; the tone sets the stroke spacing, weight and
 *  ink; a lit face stays bare; strokes run across each face from the edge it stands on, stepping evenly
 *  along it, each the same length with a bare strip left on the lit side; and each stroke tapers where
 *  the pen lifts (R-INK-1 to 4). No jitter: the strokes of a face are evenly laid, as on the card.
 *
 *  The light is a key light: one point in the scene, above the page and up to the left of what it
 *  lights. Each stroke takes its tone from how its face turns to the key from where the stroke is, and
 *  from how far it is from the key, so a face darkens along its length away from the key, the far side
 *  of a scene is darker than the near, and a shadow falls away from the key. Every box in one scene
 *  (the panel and the keys on it) is lit by the same key.
 *
 *  Screen axes: x right, y down, z out of the page. Sizes are CSS pixels. */

export interface Stroke {
  /** Path data of tapered strokes, all at one tone. */
  d: string;
  /** 0 is lit, 1 the darkest: the ink blends from the soft ink to the strong one. */
  tone: number;
  /** How much ink the stroke carries: the strokes of a face lighten one after the next toward the key,
   *  down to nothing where the face is lit, while their spacing stays even. */
  fade: number;
}

export interface Bevel {
  strokes: Stroke[];
  /** The box's outline, drawn heavier, and the crease where the bevel meets the face. */
  outline: string;
  crease: string;
}

type V2 = readonly [number, number];

/** The scene a box is lit in: where the key light stands, in the scene's pixels (z out of the page), and
 *  where the box's top-left corner is in the scene. */
export interface Scene {
  key: readonly [number, number, number];
  at: V2;
  /** The scene's own size, which sets how far its far corner is from the key. */
  size: V2;
}

/** The key for a scene `w` by `h`: up and to the left of it, low enough that the bevels facing it
 *  catch it fully (bare) and the ones facing away fall into shade. */
export function keyFor(w: number, h: number): Scene['key'] {
  const m = Math.max(w, h);
  return [-0.3 * w, -0.5 * h, 0.8 * m];
}

/** How much darker a stroke grows from the key's side of a scene to its far corner. */
const FALLOFF = 0.12;
/** The fill light: it lifts the deepest shade so no face goes solid and its strokes still read. */
const FILL = 0.78;
const T_MIN = 0.15;
/** The bevel slopes at 60 degrees from the face, so its shaded sides turn well away from the light. */
const SLOPE = Math.PI / 3;

function norm(v: readonly number[]): readonly [number, number, number] {
  const m = Math.hypot(...v) || 1;
  return [(v[0] ?? 0) / m, (v[1] ?? 0) / m, (v[2] ?? 0) / m];
}

/** A face's tone at point p (scene pixels, on the page) from its normal and the key: a wrapped Lambert
 *  term, as the kernel's shade.tone, plus the falloff with distance from the key. */
export function tone(n: readonly number[], p: V2, scene: Scene): number {
  const [kx, ky, kz] = scene.key;
  const l = norm([kx - p[0], ky - p[1], kz]);
  const u = norm(n);
  const d = u[0] * l[0] + u[1] * l[1] + u[2] * l[2];
  const lambert = 1 - (d + 0.5) / 1.5;
  return Math.max(0, Math.min(FILL, lambert + FALLOFF * reach(p, scene)));
}

/** How far a point is from the key, from 0 under it to 1 at the far corner of the scene. */
function reach(p: V2, scene: Scene): number {
  const [kx, ky] = scene.key;
  const far = Math.hypot(Math.abs(kx) + scene.size[0], Math.abs(ky) + scene.size[1]);
  return Math.min(1, Math.hypot(p[0] - kx, p[1] - ky) / far);
}

/** Screen pixels per kernel unit. The kernel's spacing is in world units, and the card on the lab is
 *  shown at a little over half a pixel per unit, which is what makes its hatching read as shading; the
 *  bevels are laid at the same density. */
const PX_PER_UNIT = 0.5;

/** Pixels between strokes at a tone, and a stroke's half-width at its root, as the kernel's. */
const spacing = (t: number): number => (8.5 - 6.6 * t) * PX_PER_UNIT;
const width = (t: number): number => 0.3 + 0.55 * t;

const fmt = (p: V2): string => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;

/** One stroke from a to b, `w` wide at its root and narrowing to a third of that where the pen lifts. */
function taper(a: V2, b: V2, w: number): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / len, dx / len];
  const tip = w / 3;
  const pts: V2[] = [
    [a[0] + nx * w, a[1] + ny * w],
    [b[0] + nx * tip, b[1] + ny * tip],
    [b[0] - nx * tip, b[1] - ny * tip],
    [a[0] - nx * w, a[1] - ny * w],
  ];
  return `M${pts.map(fmt).join(' L')} Z`;
}

/** How much ink a stroke at tone t carries: none on a lit face, rising smoothly to full by mid tone, so
 *  a run of strokes lightens into the paper toward the key instead of stopping. */
function inkAt(t: number): number {
  const k = Math.max(0, Math.min(1, (t - T_MIN * 0.5) / 0.35));
  return k * k * (3 - 2 * k);
}

/** Past this tone a face takes a second layer of strokes crossing the first, over its darker half (the
 *  half nearest the edge it stands on), as the card's deepest pockets do. The kernel crosses at 0.86 of
 *  its range; the fill light here caps the tone at FILL, so the crossing tone sits inside that range. */
const CROSS = 0.6;

/** The widest the strokes of a face may open, as the spacing at this tone: lighter than that, strokes
 *  set further apart stop reading as shade, so the lit end fades by ink instead (inkAt). */
const OPEN = 0.45;

/** The strokes of one face, stepping along it from one end to the other. Each stroke takes the tone
 *  `toneAt(k)` gives where it stands (k from 0 to 1 along the face): in shade the tone tightens the
 *  spacing and darkens the ink, and toward the key the spacing stops opening at OPEN while the ink keeps
 *  lightening, so the run fades into the paper instead of spreading out. `across(k)` gives the point on
 *  the edge the face stands on (where the stroke starts, at its heaviest) and the point on its opposite
 *  edge. A quarter of each stroke's way stays bare at the far end, the lit side. */
function face(
  length: number,
  toneAt: (k: number) => number,
  across: (k: number) => [V2, V2],
): [number, number, string][] {
  const out: [number, number, string][] = [];
  if (length <= 0) return out;
  const step = (t: number): number => spacing(Math.max(t, OPEN));
  for (let u = step(toneAt(0)) / 2; u < length; ) {
    const k = u / length;
    const t = toneAt(k);
    const ink = inkAt(t);
    if (ink >= 0.04) {
      const [a, b] = across(k);
      out.push([t, ink, taper(a, [a[0] + (b[0] - a[0]) * 0.75, a[1] + (b[1] - a[1]) * 0.75], width(t))]);
    }
    u += step(t);
  }
  // The cross layer: strokes along the face, over the half nearest its edge, wherever it is past CROSS.
  // Each runs from the darkest end of that stretch toward the lighter end, tapering as it goes.
  const ks = Array.from({ length: 41 }, (_, i) => i / 40);
  const dark = ks.filter((k) => toneAt(k) > CROSS);
  if (dark.length > 1) {
    const [k0, k1] = [dark[0] ?? 0, dark[dark.length - 1] ?? 1];
    const deepAt1 = toneAt(k1) >= toneAt(k0);
    const t = Math.max(toneAt(k0), toneAt(k1));
    for (let f = 0.12; f < 0.5; f += step(t) / Math.max(1, Math.hypot(...diff(across(0.5))))) {
      const at = (k: number): V2 => {
        const [a, b] = across(k);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      };
      const [from, to] = deepAt1 ? [at(k1), at(k0)] : [at(k0), at(k1)];
      out.push([t, inkAt(t) * (1 - f), taper(from, to, width(t) * 0.8)]);
    }
  }
  return out;
}

const diff = ([a, b]: [V2, V2]): [number, number] => [b[0] - a[0], b[1] - a[1]];

const mix = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** The strokes of a box `w` by `h` with a bevel `b` wide, raised out of the page (or sunk into it),
 *  lit by its scene's key, and for a raised box the shadow it casts `drop` pixels away from the key. */
export function inkBevel(w: number, h: number, b: number, sunk = false, drop = 0, lit?: Scene): Bevel {
  const scene: Scene = lit ?? { key: keyFor(w, h), at: [0, 0], size: [w, h] };
  const s = Math.sin(SLOPE) * (sunk ? -1 : 1);
  const c = Math.cos(SLOPE);
  const groups = new Map<string, string[]>();
  const add = (list: [number, number, string][]): void => {
    for (const [t, ink, d] of list) {
      const key = `${Math.round(t * 50) / 50}|${Math.round(ink * 25) / 25}`;
      groups.set(key, [...(groups.get(key) ?? []), d]);
    }
  };
  const world = (p: V2): V2 => [p[0] + scene.at[0], p[1] + scene.at[1]];
  // Each face runs from its outer edge in to the bevel's crease; the mitres at the corners keep the
  // four faces apart. A raised face stands on the page at its outer edge, a sunken one on the floor at
  // its inner edge, so that is where its strokes start.
  const o: V2[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const i: V2[] = [
    [b, b],
    [w - b, b],
    [w - b, h - b],
    [b, h - b],
  ];
  const normals = [
    [0, -s, c],
    [s, 0, c],
    [0, s, c],
    [-s, 0, c],
  ];
  normals.forEach((n, k) => {
    const [o0, o1, i0, i1] = [o[k]!, o[(k + 1) % 4]!, i[k]!, i[(k + 1) % 4]!];
    const length = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
    add(
      face(
        length,
        (f) => tone(n, world(mix(o0, o1, f)), scene),
        (f) => (sunk ? [mix(i0, i1, f), mix(o0, o1, f)] : [mix(o0, o1, f), mix(i0, i1, f)]),
      ),
    );
  });
  if (!sunk && drop > 0) {
    // The cast shadow: the box's outline moved `drop` pixels away from the key, where the box does not
    // cover it, hatched from the box's edge out along the light's way, darkest where it leaves the box.
    const mid = world([w / 2, h / 2]);
    const away = norm([mid[0] - scene.key[0], mid[1] - scene.key[1], 0]);
    const [dx, dy] = [away[0] * drop, away[1] * drop];
    const ground = (p: V2): number => Math.min(FILL, 0.45 + FALLOFF * reach(world(p), scene));
    add(
      face(
        w,
        (f) => ground([w * f, h]),
        (f) => [
          [w * f, h],
          [w * f + dx, h + dy],
        ],
      ),
    );
    add(
      face(
        h,
        (f) => ground([w, h * f]),
        (f) => [
          [w, h * f],
          [w + dx, h * f + dy],
        ],
      ),
    );
  }
  const strokes = [...groups.entries()].map(([key, ds]) => {
    const [t, ink] = key.split('|').map(Number);
    return { tone: t ?? 0, fade: ink ?? 1, d: ds.join(' ') };
  });
  const loop = (pts: readonly V2[]): string => `M${pts.map(fmt).join(' L')} Z`;
  return {
    strokes,
    outline: loop([
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ]),
    crease: loop([
      [b, b],
      [w - b, b],
      [w - b, h - b],
      [b, h - b],
    ]),
  };
}
