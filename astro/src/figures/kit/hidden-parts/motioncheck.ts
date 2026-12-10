// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { restOf, splitRef, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import type { Aabb, Mark } from './measure.ts';
import { axisOf, isShown, valueAt } from './motion.ts';
import { nameIn } from './place.ts';
import { screenChange } from './screen.ts';
import { inside, within } from './spans.ts';

/** The scene's one motion: movers that exist and may move so, keys that rise within the cycle, a change the
 *  audit's two frames can see, movers kept in the frame, and the hot thing the one the motion works.
 *  `measured` is each mover's drawn box at rest, `marks` everything the measuring pen drew. */
export function motionIssues(
  spec: Spec,
  placedMap: Map<string, Placed>,
  measured: Map<string, Aabb>,
  marks: readonly Mark[],
  say: (c: string, m: string) => void,
): void {
  const { motion } = spec;
  const rest = restOf(placedMap);
  if (!inside(motion.cycle, LIMITS.cycle)) say('motion', `the cycle ${motion.cycle} s is outside ${LIMITS.cycle.join('..')} s`); // prettier-ignore
  if (!motion.says.trim()) say('motion', 'say what the motion shows the thing doing (says)');
  if (!motion.tracks.length) say('motion', 'a scene has one motion: give it at least one track');
  const frame: Aabb = [0, -LIMITS.floorT, 0, spec.floor, LIMITS.height, spec.floor];
  let changes = false;
  for (const tr of motion.tracks) {
    const [id, piece] = splitRef(tr.mover);
    const p = placedMap.get(id);
    const allowed = p?.inst.carried && piece === 'body' ? p.part.carried : p?.part.movers(p.params).find((m) => nameIn(id, m.name) === tr.mover)?.motions; // prettier-ignore
    if (!p || !rest.has(tr.mover) || !allowed) {
      say('motion', `${tr.mover}: no mover of that name (a part's mover is <instance>.<mover>; a carried part is <instance>)`); // prettier-ignore
      continue;
    }
    if (!allowed.includes(tr.channel))
      say('motion', `${tr.mover}: it cannot ${tr.channel}; it can ${allowed.join(', ')}`);
    const ts = tr.keys.map(([k]) => k);
    if (tr.keys.length < 2 || ts.some((k, i) => !inside(k, [0, motion.cycle]) || (i > 0 && k < (ts[i - 1] ?? 0)))) say('motion', `${tr.mover}: keys need two or more times, rising, within the cycle`); // prettier-ignore
    const [f0, f1] = LIMITS.frozen;
    if (Math.abs(valueAt(tr.keys, f0) - valueAt(tr.keys, f1)) >= LIMITS.motionMin || isShown(tr, f0) !== isShown(tr, f1)) changes = true; // prettier-ignore
    const box = measured.get(tr.mover);
    if (box && tr.channel.startsWith('move')) {
      const ax = axisOf(tr.channel.slice(-1) as 'X' | 'Y' | 'Z', rest.get(tr.mover)?.yaw ?? 0);
      for (const v of tr.keys.map(([, x]) => x)) {
        const moved = box.map((x, i) => x + (ax[i % 3] ?? 0) * v);
        if (!within(moved, frame, LIMITS.overlapTol)) say('frame', `${tr.mover}: at ${v} along ${tr.channel} it leaves the frame`); // prettier-ignore
      }
    }
  }
  if (motion.tracks.length && motion.tracks.every((t) => t.channel === 'reveal')) say('motion', 'every track is a reveal: lines drawn in on a still drawing barely change the card; add a mover that moves, turns or grows, or carry a part (R-SC-14)'); // prettier-ignore
  if (motion.tracks.length && !changes) say('motion', `nothing changes between ${LIMITS.frozen.join(' s and ')} s, the frames the figure audit compares`); // prettier-ignore
  const need = LIMITS.auditMotion * LIMITS.motionMargin;
  const seen = changes ? screenChange(spec, marks, rest) : 0;
  if (changes && seen < need) say('motion', `between ${LIMITS.frozen.join(' s and ')} s the card changes by about ${seen.toFixed(5)}, under ${need.toFixed(4)} (the figure audit's ${LIMITS.auditMotion} with a margin): a lone needle or a small reveal is too little; move a larger piece too, or carry a part`); // prettier-ignore
  const [hotId, hotPiece] = splitRef(spec.hot);
  const hot = placedMap.get(hotId);
  if (!hot || !hot.part.hot.includes(hotPiece)) say('hot', `'${spec.hot}' is not a piece ${hot ? hot.part.id : 'a placed part'} may make hot (${hot?.part.hot.join(', ') || 'none'})`); // prettier-ignore
  else if (!motion.tracks.some((t) => t.mover === (hot.inst.carried ? hotId : nameIn(hotId, hotPiece)))) say('hot', `'${spec.hot}' is the working thing, so the motion moves it`); // prettier-ignore
}
