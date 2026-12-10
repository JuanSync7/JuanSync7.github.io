/** A raised or sunken bevel drawn in pen and ink, for a box of any size: the four sloped faces round
 *  its edge, each hatched by the tone one light gives it, and, for a raised box, the shadow it casts
 *  on the page. The shading follows the pen-and-ink playbook's kernel (shade.py): a face's tone comes
 *  from its normal, the tone sets the stroke spacing, weight and ink, a lit face stays bare, strokes
 *  run across each bevel and step along it, darker toward the edge that meets the page, with a bare
 *  strip at the lit end, and each stroke tapers where the pen lifts (R-INK-1 to 4).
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
const LIGHT = norm([-0.38, -0.48, 0.79]);
const T_MIN = 0.15;
const T_CROSS = 0.86;
/** Tone levels a stroke's ink is rounded to, so strokes group into few paths. */
const LEVELS = 8;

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

/** Pixels between strokes at a tone, and a stroke's half-width at its root. */
const spacing = (t: number): number => 8.5 - 6.6 * t;
const width = (t: number): number => 0.3 + 0.55 * t;

/** A repeatable wobble from a seed, so a box draws the same strokes every time it is drawn. */
function wobble(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32 - 0.5;
  };
}

const lerp = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const fmt = (p: V2): string => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** One tapered stroke from a to b: a thin triangle, wide at its root. */
function taper(a: V2, b: V2, t: number): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const w = width(t);
  const [nx, ny] = [(-dy / len) * w, (dx / len) * w];
  return `M${fmt([a[0] + nx, a[1] + ny])} L${fmt([a[0] - nx, a[1] - ny])} L${fmt([a[0] + dx * 0.97, a[1] + dy * 0.97])} Z`;
}

/** Hatch a quadrilateral face at tone t: strokes from its outer edge (o0 to o1), the one that meets the
 *  page, across toward its inner edge (i0 to i1), stepping along it. A stroke is widest at its root, so
 *  the face is darkest where it meets the page; `gap` pixels stay bare at the inner end, which on a
 *  raised bevel is the lit edge. Past the cross-hatch tone, a second stroke falls between each pair. */
function face(
  out: Map<number, string[]>,
  rnd: () => number,
  [o0, o1, i1, i0]: readonly [V2, V2, V2, V2],
  t: number,
  gap: number,
): void {
  const along = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
  if (t < T_MIN || along === 0) return;
  const step = spacing(t);
  for (let u = step / 2; u < along; u += step * (1 + rnd() * 0.2)) {
    const tk = Math.max(T_MIN, Math.min(1, t + rnd() * 0.08));
    const level = Math.round(tk * LEVELS) / LEVELS;
    const list = out.get(level) ?? [];
    for (const k of tk > T_CROSS ? [u / along, (u + step / 2) / along] : [u / along]) {
      if (k >= 1) continue;
      const a = lerp(o0, o1, k);
      const b = lerp(i0, i1, k);
      const across = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      list.push(taper(a, lerp(a, b, Math.max(0, 1 - gap / across)), tk));
    }
    out.set(level, list);
  }
}

/** The strokes of a box `w` by `h` with a bevel `b` wide, raised out of the page (or sunk into it),
 *  and for a raised box the shadow it casts `drop` pixels down and to the right. */
export function inkBevel(w: number, h: number, b: number, sunk = false, drop = 0, seed = 7): Bevel {
  const rnd = wobble(seed + Math.round(w) * 31 + Math.round(h));
  const out = new Map<number, string[]>();
  // The bevel slopes at 60 degrees from the face, so its shaded sides turn well away from the light.
  const s = Math.sin(Math.PI / 3) * (sunk ? -1 : 1);
  const c = Math.cos(Math.PI / 3);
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
  // Top, right, bottom, left: each face from its outer edge in to the bevel's inner edge.
  const sides: readonly [readonly [V2, V2, V2, V2], readonly number[]][] = [
    [
      [o[0]!, o[1]!, i[1]!, i[0]!],
      [0, -s, c],
    ],
    [
      [o[1]!, o[2]!, i[2]!, i[1]!],
      [s, 0, c],
    ],
    [
      [o[2]!, o[3]!, i[3]!, i[2]!],
      [0, s, c],
    ],
    [
      [o[3]!, o[0]!, i[0]!, i[3]!],
      [-s, 0, c],
    ],
  ];
  for (const [quad, n] of sides) face(out, rnd, quad, tone(n), b * 0.25);
  if (!sunk && drop > 0) {
    // The cast shadow: the box's outline moved down and right by `drop`, where the box does not cover it,
    // hatched from the edge it leaves (darkest there) out to its far edge.
    const t = 0.62;
    face(
      out,
      rnd,
      [
        [0, h],
        [w, h],
        [w + drop, h + drop],
        [drop, h + drop],
      ],
      t,
      0,
    );
    face(
      out,
      rnd,
      [
        [w, 0],
        [w, h],
        [w + drop, h + drop],
        [w + drop, drop],
      ],
      t,
      0,
    );
  }
  const strokes = [...out.entries()].sort(([a], [b2]) => a - b2).map(([t, ds]) => ({ tone: t, d: ds.join(' ') }));
  const loop = (pts: readonly V2[]): string => `M${pts.map(fmt).join(' L')} Z`;
  return { strokes, outline: loop(o), crease: loop(i) };
}
