// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { LIMITS } from './limits.ts';
import { boundsOf, MeasurePen, type Mark } from './measure.ts';
import type { Params, Part } from './part.ts';
import type { Axis, Ink, Tier, V3 } from './pen.ts';

/** The hot thing is a small accent on or in an object, never the object or one of its faces (the owner, 10
 *  December 2026): a file in a drawer, a padlock on a door, a needle, a plotted line, a token on a belt. So a
 *  part draws the same with a piece hot as without, but for the accent's own tier and fill (code `hot-shape`):
 *  - the calls are the same, but for tier and fill, and only the accent's are recoloured;
 *  - the accent is its own piece: everything drawn in it turns hot;
 *  - a signal plate only on a piece the part declares a plain solid (`hotFill`), with no line on it;
 *  - small: its outline at most `tokenArea` (a token, a file, a padlock), or at most `accentShare` of the part's
 *    (`accentLineShare` for an accent of lines only); a declared solid at most `tokenArea` (a cube, a puck);
 *  - never a slab laid on a face: no solid of it touches a face of another solid of the part over more than
 *    `faceCover` of that face (a drawer front, a lid, a stop plate);
 *  - its lines stand a hair proud of the face they are on, so they show. */

const C = Math.SQRT1_2 * Math.cos(Math.PI / 6);
/** The area a box's outline covers seen along the site's view (a 2:1 isometric), square metres. */
export const seenArea = (b: readonly number[]): number => {
  const [w, h, d] = [(b[3] ?? 0) - (b[0] ?? 0), (b[4] ?? 0) - (b[1] ?? 0), (b[5] ?? 0) - (b[2] ?? 0)];
  return C * h * d + 0.5 * w * d + C * w * h;
};

interface Call {
  op: string;
  /** Its arguments with tier and fill taken out: what it draws. */
  shape: string;
  tier: string;
  fill: string;
  /** The mark it made (a drawing call), as an index of the pen's marks. */
  mark: number;
}

/** A measuring pen that also writes down every call, so two drawings of one part can be compared. */
class RecordingPen extends MeasurePen {
  readonly calls: Call[] = [];
  private log(op: string, args: unknown[], ink: { tier?: Tier; fill?: string } = {}, draws = true): void {
    const shape = JSON.stringify(args, (_, v) => (typeof v === 'function' ? 'fn' : v));
    const mark = draws ? this.marks.length - 1 : -1;
    this.calls.push({ op, shape, tier: ink.tier ?? '', fill: ink.fill ?? '', mark });
  }
  private solidOf(op: string, args: unknown[], ink?: Ink & { r2?: number; n?: number; sharp?: boolean }): void {
    const { tier, fill, ...rest } = ink ?? {};
    this.log(op, [...args, rest], { tier, fill });
  }
  override object(name: string, draw: () => void): void {
    this.log('object', [name], {}, false);
    super.object(name, draw);
  }
  override at(at: V3, yaw: number, draw: () => void, pitch = 0, roll = 0): void {
    this.log('at', [at, yaw, pitch, roll], {}, false);
    super.at(at, yaw, draw, pitch, roll);
  }
  override moving(name: string, pivot: V3, draw: () => void): void {
    this.log('moving', [name, pivot], {}, false);
    super.moving(name, pivot, draw);
  }
  override box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, ink?: Ink): void {
    super.box(x0, y0, z0, x1, y1, z1, ink);
    this.solidOf('box', [x0, y0, z0, x1, y1, z1], ink);
  }
  override cyl(x: number, y: number, z: number, r: number, h: number, ink?: Ink & { r2?: number }): void {
    super.cyl(x, y, z, r, h, ink);
    this.solidOf('cyl', [x, y, z, r, h], ink);
  }
  override lathe(x: number, y: number, z: number, profile: [number, number][], ink?: Ink): void {
    super.lathe(x, y, z, profile, ink);
    this.solidOf('lathe', [x, y, z, profile], ink);
  }
  override ball(x: number, y: number, z: number, r: number, ink?: Ink): void {
    super.ball(x, y, z, r, ink);
    this.solidOf('ball', [x, y, z, r], ink);
  }
  override torus(x: number, y: number, z: number, R: number, r: number, ink?: Ink): void {
    super.torus(x, y, z, R, r, ink);
    this.solidOf('torus', [x, y, z, R, r], ink);
  }
  override tube(pts: V3[], r: number, ink?: Ink): void {
    super.tube(pts, r, ink);
    this.solidOf('tube', [pts, r], ink);
  }
  override slab(outline: [number, number][], z0: number, z1: number, ink?: Ink): void {
    super.slab(outline, z0, z1, ink);
    this.solidOf('slab', [outline, z0, z1], ink);
  }
  override line(pts: V3[], tier: Tier = 'soft'): void {
    super.line(pts, tier);
    this.log('line', [pts], { tier });
  }
  override circle(c: V3, r: number, axis: Axis, tier: Tier = 'soft', n?: number): void {
    super.circle(c, r, axis, tier);
    this.log('circle', [c, r, axis, n ?? null], { tier });
  }
  override rect(axis: Axis, at: number, a0: number, b0: number, a1: number, b1: number, tier: Tier = 'soft'): void {
    super.rect(axis, at, a0, b0, a1, b1, tier);
    this.log('rect', [axis, at, a0, b0, a1, b1], { tier });
  }
}

const record = (part: Part, p: Params, hot: string | null): RecordingPen => {
  const pen = new RecordingPen();
  part.build(pen, p, { hot });
  return pen;
};

const isHot = (m: Mark): boolean => m.tier === 'hot' || m.fill === 'signal';
const TOUCH = 0.0015;

/** The share of solid b's face that solid a lies against (a slab on a face), or 0 when they do not touch. */
function faceCover(a: readonly number[], b: readonly number[]): number {
  let most = 0;
  for (let ax = 0; ax < 3; ax++) {
    const [u, v] = [0, 1, 2].filter((i) => i !== ax) as [number, number];
    const meets = Math.abs((a[ax] ?? 0) - (b[ax + 3] ?? 0)) < TOUCH || Math.abs((a[ax + 3] ?? 0) - (b[ax] ?? 0)) < TOUCH; // prettier-ignore
    if (!meets) continue;
    const span = (i: number): number => Math.max(0, Math.min(a[i + 3] ?? 0, b[i + 3] ?? 0) - Math.max(a[i] ?? 0, b[i] ?? 0)); // prettier-ignore
    const face = ((b[u + 3] ?? 0) - (b[u] ?? 0)) * ((b[v + 3] ?? 0) - (b[v] ?? 0));
    if (face > 0) most = Math.max(most, (span(u) * span(v)) / face);
  }
  return most;
}

/** A line flat in one axis that lies on a face of a solid, not a hair proud of it: the plate hides it. */
function onFace(line: Mark, solids: readonly Mark[]): Mark | undefined {
  const ax = [0, 1, 2].find((i) => (line.box[i + 3] ?? 0) - (line.box[i] ?? 0) < 1e-9);
  if (ax === undefined) return undefined;
  const c = line.box[ax] ?? 0;
  const [u, v] = [0, 1, 2].filter((i) => i !== ax) as [number, number];
  const over = (s: Mark, i: number): boolean => (line.box[i] ?? 0) < (s.box[i + 3] ?? 0) - 1e-6 && (line.box[i + 3] ?? 0) > (s.box[i] ?? 0) + 1e-6; // prettier-ignore
  return solids.find((s) => (Math.abs(c - (s.box[ax] ?? 0)) < 0.0004 || Math.abs(c - (s.box[ax + 3] ?? 0)) < 0.0004) && over(s, u) && over(s, v)); // prettier-ignore
}

/** Every way a hot piece of `part` changes its shape or is more than a small accent (code `hot-shape`). */
export function hotShapeIssues(part: Part, p: Params, say: (code: string, m: string) => void): void {
  const off = record(part, p, null);
  const partArea = seenArea(part.box(p));
  for (const piece of part.hot) {
    const on = record(part, p, piece);
    const tell = (m: string): void => say('hot-shape', `${piece}: ${m}`);
    const n = Math.min(on.calls.length, off.calls.length);
    const moved = Array.from({ length: n }, (_, i) => i).find((i) => on.calls[i]?.op !== off.calls[i]?.op || on.calls[i]?.shape !== off.calls[i]?.shape); // prettier-ignore
    if (moved !== undefined || on.calls.length !== off.calls.length) {
      tell(`made hot, it draws ${on.calls.length} calls, not hot ${off.calls.length}, the first apart at call ${moved ?? n} (${on.calls[moved ?? n]?.op ?? 'none'}): the hot tone changes colour, never shape; draw the same thing hot or not`); // prettier-ignore
      continue;
    }
    const changed = on.calls.filter((c, i) => c.tier !== off.calls[i]?.tier || c.fill !== off.calls[i]?.fill);
    const strays = new Set(changed.map((c) => on.marks[c.mark]?.obj).filter((o) => o !== piece));
    if (strays.size) tell(`made hot, it recolours ${[...strays].join(', ')} too: only the accent piece turns hot`);
    const accent = on.marks.filter((m) => m.obj === piece);
    const cold = accent.filter((m) => !isHot(m));
    if (!accent.length) tell('nothing is drawn in a piece of that name');
    else if (cold.length) tell(`${cold.length} of its ${accent.length} marks stay in their tone when it is hot: the hot piece is a whole small accent, its own piece (a file in the drawer, not the drawer)`); // prettier-ignore
    const solid = part.hotFill?.[piece] === 'solid';
    if (accent.some((m) => m.fill === 'signal') && !solid) tell(`it fills a plate with the signal, but the part does not declare it a plain solid (hotFill: { ${piece}: 'solid' }): draw it in the hot tier on the ground`); // prettier-ignore
    if (solid && accent.some((m) => !m.solid)) tell('declared a plain solid, it carries lines on its faces: a piece with detail is drawn in the hot tier, never filled'); // prettier-ignore
    if (!accent.length) continue;
    const area = seenArea(boundsOf(accent));
    const lines = accent.every((m) => !m.solid);
    const most = lines ? LIMITS.accentLineShare : LIMITS.accentShare;
    if (solid && area > LIMITS.tokenArea) tell(`a declared solid whose outline covers ${area.toFixed(4)} m² (at most ${LIMITS.tokenArea}): a signal plate is for a small token, a needle, a lamp`); // prettier-ignore
    if (area > LIMITS.tokenArea && area > most * partArea) tell(`its outline covers ${(area / partArea).toFixed(3)} of the part's (at most ${most}): the hot thing is a small accent on the object, not the object; add one (a file, a tag, a lamp, a needle, a trace) and make it hot`); // prettier-ignore
    const others = on.marks.filter((m) => m.solid && m.obj !== piece);
    for (const a of accent.filter((m) => m.solid)) {
      const slab = others.find((b) => seenArea(b.box) > seenArea(a.box) && faceCover(a.box, b.box) > LIMITS.faceCover);
      if (slab) tell(`it lies against ${slab.obj}'s face over ${(faceCover(a.box, slab.box) * 100).toFixed(0)}% of it (at most ${LIMITS.faceCover * 100}%): a slab on a face (a drawer front, a lid, a plate) is the object, not an accent on it`); // prettier-ignore
    }
    const solids = on.marks.filter((m) => m.solid);
    for (const l of accent.filter((m) => !m.solid)) {
      const s = onFace(l, solids);
      if (s) tell(`a line of it lies on ${s.obj}'s face, not a hair (1 mm) proud of it, so the plate hides it`);
    }
  }
}
