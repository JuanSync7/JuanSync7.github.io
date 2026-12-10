/** A raised or sunken bevel drawn in pen and ink, for a box of any size: the four sloped faces round
 *  its edge, each hatched by the tone one light gives it, and, for a raised box, the shadow it casts
 *  on the page. The shading follows the pen-and-ink playbook's kernel (shade.py), as the graphics card
 *  on the lab is drawn: one tone per face from its normal; the tone sets the stroke spacing, weight and
 *  ink; a lit face stays bare; strokes run across each face from the edge it stands on, stepping evenly
 *  along it, each the same length with a bare strip left on the lit side; and each stroke tapers where
 *  the pen lifts (R-INK-1 to 4). No jitter: the strokes of a face are evenly laid, as on the card.
 *
 *  Screen axes: x right, y down, z out of the page. The light is above, left and in front, so the top
 *  and left bevels of a raised box are bare and its bottom and right ones shaded; a sunken box turns
 *  the other way. Sizes are CSS pixels. */

export interface Stroke {
  /** Path data of tapered strokes, all at one tone. */
  d: string;
  /** 0 is lit, 1 the darkest: the ink blends from the soft ink to the strong one. */
  tone: number;
}

export interface Bevel {
  strokes: Stroke[];
  /** The box's outline, drawn heavier, and the crease where the bevel meets the face. */
  outline: string;
  crease: string;
}

type V2 = readonly [number, number];

/** Toward the light: above (−y), left (−x) and in front (+z). */
const LIGHT = norm([-0.45, -0.5, 0.74]);
const T_MIN = 0.15;
/** The bevel slopes at 60 degrees from the face, so its shaded sides turn well away from the light. */
const SLOPE = Math.PI / 3;

function norm(v: readonly number[]): readonly [number, number, number] {
  const m = Math.hypot(...v) || 1;
  return [(v[0] ?? 0) / m, (v[1] ?? 0) / m, (v[2] ?? 0) / m];
}

/** A face's tone from its normal: a wrapped Lambert term, as the kernel's shade.tone. */
export function tone(n: readonly number[]): number {
  const u = norm(n);
  const d = u[0] * LIGHT[0] + u[1] * LIGHT[1] + u[2] * LIGHT[2];
  return Math.max(0, Math.min(1, 1 - (d + 0.5) / 1.5));
}

/** Pixels between strokes at a tone, and a stroke's half-width at its root, as the kernel's. */
const spacing = (t: number): number => 8.5 - 6.6 * t;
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

/** The strokes of one face at tone t, stepping evenly along it from one end to the other: `across(k)`
 *  gives, for k from 0 to 1 along the face, the point on the edge the face stands on (where each stroke
 *  starts, at its heaviest) and the point on its opposite edge. A quarter of each stroke's way stays
 *  bare at the far end, the lit side. */
function face(t: number, length: number, across: (k: number) => [V2, V2]): string[] {
  if (t < T_MIN || length <= 0) return [];
  const step = spacing(t);
  const n = Math.max(1, Math.round(length / step));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = across((i + 0.5) / n);
    out.push(taper(a, [a[0] + (b[0] - a[0]) * 0.75, a[1] + (b[1] - a[1]) * 0.75], width(t)));
  }
  return out;
}

const mix = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** The strokes of a box `w` by `h` with a bevel `b` wide, raised out of the page (or sunk into it),
 *  and for a raised box the shadow it casts `drop` pixels down and to the right. */
export function inkBevel(w: number, h: number, b: number, sunk = false, drop = 0): Bevel {
  const s = Math.sin(SLOPE) * (sunk ? -1 : 1);
  const c = Math.cos(SLOPE);
  const groups = new Map<number, string[]>();
  const add = (t: number, ds: string[]): void => {
    if (!ds.length) return;
    const key = Math.round(t * 100) / 100;
    groups.set(key, [...(groups.get(key) ?? []), ...ds]);
  };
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
    const t = tone(n);
    const length = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
    add(
      t,
      face(t, length, (f) => (sunk ? [mix(i0, i1, f), mix(o0, o1, f)] : [mix(o0, o1, f), mix(i0, i1, f)])),
    );
  });
  if (!sunk && drop > 0) {
    // The cast shadow: the box's outline moved down and right by `drop`, where the box does not cover it,
    // hatched from the box's edge out along the light's way, darkest where it leaves the box.
    const t = 0.62;
    add(
      t,
      face(t, w, (f) => [
        [w * f, h],
        [w * f + drop, h + drop],
      ]),
    );
    add(
      t,
      face(t, h - drop, (f) => [
        [w, drop + (h - drop) * f],
        [w + drop, 2 * drop + (h - drop) * f],
      ]),
    );
  }
  const strokes = [...groups.entries()].sort(([a], [z]) => a - z).map(([t, ds]) => ({ tone: t, d: ds.join(' ') }));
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
