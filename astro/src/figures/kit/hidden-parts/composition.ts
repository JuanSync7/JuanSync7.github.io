// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { restOf, splitRef, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import type { Mark } from './measure.ts';
import { coverOf, shotsAt } from './screen.ts';

/** How a scene fills its floor and its card at rest, and how much of the card its signature and its hot
 *  piece take, measured from the spec before anything is drawn (R-SC-16, R-SC-17). The floor is read from
 *  above: a cell of it is covered when a solid stands over it. The card is read as the site's camera frames it,
 *  every mover posed at the audit's first frame (0.8 s): a part's share is the area its outlines cover. */

export interface Composition {
  /** The share of the floor a part stands over. */
  floor: number;
  /** Each quarter of the floor (back, right, left, front as the camera sees them): the share a part stands
   *  over. */
  quarters: { back: number; right: number; left: number; front: number };
  /** The share of the card the parts cover at rest. */
  card: number;
  /** The share of the card the signature part covers at rest; null with no signature. */
  signature: number | null;
  /** The share of the card the hot piece covers at rest, and how many pixels of it are whole on the phone's
   *  card (`LIMITS.phoneCard` wide: a pixel all of whose neighbours are the piece too). */
  hot: number;
  hotPhone: number;
}

/** The marks of an instance (`only` absent) or of one of its pieces. */
const ofInstance = (marks: readonly Mark[], id: string, only?: string): Mark[] =>
  marks.filter((m) => (only ? m.obj === only : m.obj === id || m.obj.startsWith(`${id}.`)));

/** The floor's cells (`LIMITS.floorCell` a side) a solid stands over, quarter by quarter. */
function floorCover(spec: Spec, marks: readonly Mark[]): Pick<Composition, 'floor' | 'quarters'> {
  const n = Math.max(1, Math.round(spec.floor / LIMITS.floorCell));
  const cell = spec.floor / n;
  const covered = new Uint8Array(n * n);
  for (const m of marks) {
    if (!m.solid || m.obj === 'floor') continue;
    const [i0, i1] = [Math.max(0, Math.floor(m.box[0] / cell)), Math.min(n, Math.ceil(m.box[3] / cell))];
    const [j0, j1] = [Math.max(0, Math.floor(m.box[2] / cell)), Math.min(n, Math.ceil(m.box[5] / cell))];
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) covered[j * n + i] = 1;
  }
  const share = (x0: number, x1: number, z0: number, z1: number): number => {
    let [c, all] = [0, 0];
    for (let i = x0; i < x1; i++)
      for (let j = z0; j < z1; j++) {
        all++;
        c += covered[j * n + i] ?? 0;
      }
    return all ? c / all : 0;
  };
  const h = Math.floor(n / 2);
  return {
    floor: share(0, n, 0, n),
    quarters: { back: share(0, h, 0, h), right: share(h, n, 0, h), left: share(0, h, h, n), front: share(h, n, h, n) },
  };
}

/** How the scene fills its floor and card, and what share of the card its signature and hot piece take. */
export function compositionOf(spec: Spec, placedMap: ReadonlyMap<string, Placed>, marks: readonly Mark[]): Composition {
  const shots = shotsAt(spec, marks, restOf(placedMap), LIMITS.frozen[0]);
  const area = LIMITS.card[0] * LIMITS.card[1];
  const outlines = (list: Mark[], set = new Set(list)): [number, number][][] =>
    shots.filter((s) => set.has(s.m)).map((s) => s.outline);
  const share = (list: Mark[]): number => coverOf(spec, outlines(list)).cells / area;
  const [hotId, piece] = splitRef(spec.hot);
  const hot = ofInstance(marks, hotId, piece === 'body' ? hotId : `${hotId}.${piece}`);
  return {
    ...floorCover(spec, marks),
    card: share(marks.filter((m) => m.solid && m.obj !== 'floor')),
    signature: spec.signature ? share(ofInstance(marks, spec.signature.part)) : null,
    hot: share(hot),
    hotPhone: coverOf(spec, outlines(hot), LIMITS.phoneCard / LIMITS.card[0]).core,
  };
}

/** Every number of the composition against its limit, in one line: the floor, each quarter, the card, the
 *  signature, the hot piece and its whole pixels on the phone card. */
export function compositionLine(c: Composition): string {
  const q = Object.entries(c.quarters).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '); // prettier-ignore
  const sig = c.signature === null ? 'no signature' : `signature ${c.signature.toFixed(4)} (≥ ${LIMITS.signatureMin})`;
  return `floor ${c.floor.toFixed(3)} (${LIMITS.floorFill.join(' to ')}), quarters ${q} (each ≥ ${LIMITS.quarterMin}), card ${c.card.toFixed(3)} (≥ ${LIMITS.cardFill}), ${sig}, hot ${c.hot.toFixed(4)} (≥ ${LIMITS.hotMin}), ${c.hotPhone} whole px on the ${LIMITS.phoneCard} px phone card (≥ ${LIMITS.hotPhoneMin})`; // prettier-ignore
}

/** Every way the scene leaves its floor or card empty, or makes its signature or hot piece too small to read
 *  (codes `compose` and `prominence`); none when it fills and reads. With any, one more line under the first
 *  code gives every number at once (`compositionLine`), so a fix is made against all of them, not one a run. */
export function compositionIssues(c: Composition, spec: Spec, sayTo: (code: string, m: string) => void): void {
  const codes: string[] = [];
  const say = (code: string, m: string): void => void (codes.push(code), sayTo(code, m));
  report(c, spec, say);
  if (codes[0]) sayTo(codes[0], `every number at rest: ${compositionLine(c)}`);
}

function report(c: Composition, spec: Spec, say: (code: string, m: string) => void): void {
  const pct = (x: number): string => `${(x * 100).toFixed(x < 0.01 ? 2 : 1)}%`;
  if (c.floor < LIMITS.floorFill[0]) say('compose', `parts stand over ${pct(c.floor)} of the floor (at least ${pct(LIMITS.floorFill[0])}): the floor is mostly empty; bring the parts together on a smaller floor (floor 2 to 3 m) or spread them over it`); // prettier-ignore
  if (c.floor > LIMITS.floorFill[1]) say('compose', `parts stand over ${pct(c.floor)} of the floor (at most ${pct(LIMITS.floorFill[1])}): leave floor between them, or a larger floor`); // prettier-ignore
  for (const [q, v] of Object.entries(c.quarters))
    if (v < LIMITS.quarterMin) say('compose', `the ${q} quarter of the floor is ${pct(1 - v)} empty (a part over at least ${pct(LIMITS.quarterMin)} of each): stand a part there, or shrink the floor to the parts`); // prettier-ignore
  if (c.card < LIMITS.cardFill) say('compose', `the parts cover ${pct(c.card)} of the card at rest (at least ${pct(LIMITS.cardFill)}): the scene is small in its frame; larger parts, more of the floor, or a smaller floor`); // prettier-ignore
  if (c.signature !== null && c.signature < LIMITS.signatureMin) say('prominence', `the signature ${spec.signature?.part} covers ${pct(c.signature)} of the card at rest (at least ${pct(LIMITS.signatureMin)}): the day's own object must read in one look; a larger part or param, nearer the front, or on a top at eye height`); // prettier-ignore
  if (c.hot < LIMITS.hotMin) say('prominence', `the hot ${spec.hot} covers ${pct(c.hot)} of the card at rest (at least ${pct(LIMITS.hotMin)}): the eye must land on it; make the working piece larger (a param, a larger part) or make a larger piece hot`); // prettier-ignore
  if (c.hotPhone < LIMITS.hotPhoneMin) say('prominence', `the hot ${spec.hot} keeps ${c.hotPhone} whole pixels on the ${LIMITS.phoneCard} px phone card (at least ${LIMITS.hotPhoneMin}): too thin or small to see there; thicken it or make a larger piece hot`); // prettier-ignore
}
