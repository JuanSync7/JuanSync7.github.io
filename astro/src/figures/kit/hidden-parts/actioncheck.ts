// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { ACTIONS, SLIDING } from './actions.ts';
import { doesOf, splitRef, worldBox, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import { axisOf, valueAt, type Track } from './motion.ts';
import type { Does } from './part.ts';
import { nameIn } from './place.ts';
import { fmt, within } from './spans.ts';

/** A scene's tracks against the vocabulary of motion (actions.ts) and against the loop. Code `action`: a mover
 *  does only what its part declares, within the range its mechanism allows, a travelling part is carried by a
 *  top, and a rider stays on what it rides. Code `loop`: every track closes, so the frame at the cycle's end
 *  sits beside the frame at its start. Code `lead`: the scene names the action it is about, and not everything
 *  in it slides. (The owner, 11 December 2026: "it should not suddenly restart"; "some components sliding does
 *  not make any sense".) */

type Say = (code: string, m: string) => void;
const TOL = 1e-6;
const ends = (tr: Track): [[number, number], [number, number]] => [tr.keys[0] ?? [0, 0], tr.keys[tr.keys.length - 1] ?? [0, 0]]; // prettier-ignore

/** Code `loop`: track tr closes as its action closes (return, whole periods, drawn in and out), in value and
 *  in rate across the wrap. */
export function loopIssues(tr: Track, d: Does, cycle: number, say: Say): void {
  const [[t0, v0], [t1, v1]] = ends(tr);
  const how = tr.ease ?? 'smooth';
  const loop = ACTIONS[d.action].loop;
  if (loop === 'period') {
    const n = (v1 - v0) / (d.period ?? 1);
    if (Math.abs(n) < 1 - TOL || Math.abs(n - Math.round(n)) > 1e-4) say('loop', `${tr.mover}: a ${d.action} closes on whole periods, but it ends ${(v1 - v0).toFixed(3)} on, ${n.toFixed(2)} of its period ${(d.period ?? 0).toFixed(3)}: end it one or more whole periods on, so the wrap shows the same drawing`); // prettier-ignore
    if (how === 'steady' && (tr.keys.length !== 2 || t0 !== 0 || t1 !== cycle)) say('loop', `${tr.mover}: a steady ${d.action} runs at one rate the whole cycle: two keys, at 0 and at ${cycle} s`); // prettier-ignore
  } else {
    if (how === 'steady') say('loop', `${tr.mover}: only a spin is steady; a ${d.action} eases out and back`);
    if (Math.abs(v1 - v0) > TOL) say('loop', `${tr.mover}: its ${d.action} starts at ${v0} and ends at ${v1}, so the loop jumps back at the wrap: ${loop === 'drawn' ? 'draw it out again (or hold it whole across the wrap)' : 'bring it back'}, the last key’s value the first’s`); // prettier-ignore
  }
  const e = LIMITS.loopEps;
  const at = (u: number): number => valueAt(tr.keys, u, how);
  const [before, after] = [(at(cycle) - at(cycle - e)) / e, (at(e) - at(0)) / e];
  if (Math.abs(before - after) > LIMITS.loopRate) say('loop', `${tr.mover}: it moves at ${before.toFixed(3)} a second before the wrap and ${after.toFixed(3)} after it (at most ${LIMITS.loopRate} apart): the speed must meet across the wrap too`); // prettier-ignore
}

/** An area (x0, z0, x1, z1) of p's own frame, flat in the world. */
const flat = (p: Placed, a: readonly number[]): number[] => {
  const b = worldBox(p.at, p.yaw, [a[0] ?? 0, 0, a[1] ?? 0, a[2] ?? 0, 0, a[3] ?? 0]);
  return [b[0], 0, b[2], b[3], 0, b[5]];
};

/** A travel is carried: the part stands on a top, and stays on it at every key. */
function travelIssues(tr: Track, d: Does, placedMap: ReadonlyMap<string, Placed>, say: Say): void {
  const p = placedMap.get(tr.mover);
  if (!p) return;
  const [hostId, top] = splitRef(p.inst.on ?? '');
  const host = placedMap.get(hostId);
  const area = host?.part.tops(host.params)[top]?.area;
  if (!host || !area) return void say('action', `${tr.mover}: a travel is carried by something (a lane, a belt, a table): stand it on a top (on: '<instance>.<top>'); nothing slides across the bare floor`); // prettier-ignore
  const ax = axisOf(d.channel.slice(-1) as 'X' | 'Z', p.yaw);
  const [foot, room] = [flat(p, p.part.foot(p.params)), flat(host, area)];
  for (const [, v] of tr.keys) {
    const moved = foot.map((x, i) => x + (ax[i % 3] ?? 0) * v);
    if (!within(moved, room, LIMITS.overlapTol)) say('action', `${tr.mover}: at ${v} it travels off ${p.inst.on} ${fmt(room)}: what carries it is its range`); // prettier-ignore
  }
}

/** Code `action`: every track's mover declares its action, and its values stay in the declared range. */
export function actionIssues(spec: Spec, placedMap: ReadonlyMap<string, Placed>, say: Say): Map<Track, Does> {
  const known = new Map<Track, Does>();
  for (const tr of spec.motion.tracks) {
    const d = doesOf(placedMap, tr);
    if (typeof d === 'string') {
      say(d.startsWith('no mover') ? 'motion' : 'action', `${tr.mover}: ${d}`);
      continue;
    }
    known.set(tr, d);
    const r = d.range;
    const out = r ? tr.keys.map(([, v]) => v).filter((v) => v < r[0] - TOL || v > r[1] + TOL) : [];
    if (r && out.length) say('action', `${tr.mover}: ${[...new Set(out)].join(', ')} is outside its ${d.action}’s range ${r.join('..')} (${d.by})`); // prettier-ignore
    if (d.action === 'travel') travelIssues(tr, d, placedMap, say);
  }
  riderIssues(placedMap, known, say);
  return known;
}

/** A rider (`Does.with`) moves exactly as what it rides, and is never left behind by it. */
function riderIssues(placedMap: ReadonlyMap<string, Placed>, known: ReadonlyMap<Track, Does>, say: Say): void {
  const tracks = [...known];
  for (const [id, p] of placedMap) {
    if (p.inst.carried) continue;
    for (const m of p.part.movers(p.params))
      for (const d of m.does) {
        if (d.with === undefined) continue;
        const [rider, host] = [nameIn(id, m.name), nameIn(id, d.with)];
        const mine = tracks.find(
          ([t, k]) => t.mover === rider && k.action === d.action && k.channel === d.channel,
        )?.[0];
        const theirs = tracks.filter(([t, k]) => t.mover === host && k.action === d.action);
        const its = (theirs.find(([, k]) => k.channel === d.channel) ?? theirs[0])?.[0];
        if (!mine && !its) continue;
        if (!mine || !its) say('action', `${rider}: it rides ${host} (${d.by}); ${mine ? `${host} has no ${d.action} track, so it would leave it` : `${host} ${d.action}s and would leave it behind`}: give both the track, its values ${d.times ?? 1} times ${host}’s`); // prettier-ignore
        else if (mine.keys.length !== its.keys.length || mine.keys.some(([t, v], i) => t !== its.keys[i]?.[0] || Math.abs(v - (its.keys[i]?.[1] ?? 0) * (d.times ?? 1)) > TOL) || (mine.ease ?? 'smooth') !== (its.ease ?? 'smooth')) say('action', `${rider}: it rides ${host}: its keys are ${host}’s, each value ${d.times ?? 1} times`); // prettier-ignore
      }
  }
}

/** Code `return` (`returnFrom`, in limits.ts): from that day a track comes back by its own action, not by its
 *  first half run backwards; a carried thing or a belt, which can only come back by reversing, does not move;
 *  and a drawn thing is cleared at once, not un-drawn. */
export function returnIssues(spec: Spec, known: ReadonlyMap<Track, Does>, say: Say): void {
  if (spec.day < LIMITS.returnFrom) return;
  const half = spec.motion.cycle / 2;
  for (const [tr, d] of known) {
    const loop = ACTIONS[d.action].loop;
    if (loop === 'period') continue;
    if (d.action === 'travel' || d.action === 'run') {
      say('return', `${tr.mover}: a ${d.action} can close its loop only by running backwards: leave the carried thing and its belt still, and let another beat tell the motion (R-SC-35)`); // prettier-ignore
      continue;
    }
    const k = tr.keys;
    const mirrored = k.length >= 3 && k.every(([t, v], i) => { const [t2, v2] = k[k.length - 1 - i] ?? [0, 0]; return Math.abs(t + t2 - 2 * half) < 1e-6 && Math.abs(v - v2) < TOL; }); // prettier-ignore
    if (mirrored) say('return', `${tr.mover}: its second half is its first played backwards (thereAndBack): bring it back by its own ${d.action}, at its own time, after a hold (thenBack, R-SC-35)`); // prettier-ignore
    if (loop !== 'drawn' || d.action === 'blink') continue;
    for (let i = 1; i < k.length; i++) {
      const [[ta, va], [tb, vb]] = [k[i - 1] ?? [0, 0], k[i] ?? [0, 0]];
      if (vb < va - TOL && tb - ta > LIMITS.clearMax + TOL) say('return', `${tr.mover}: it is un-drawn over ${(tb - ta).toFixed(2)} s (${ta} to ${tb}): clear it within ${LIMITS.clearMax} s, as a screen clears or a page turns (R-SC-35)`); // prettier-ignore
    }
  }
}

/** Code `lead`: the scene names the action it is about, a track does it, and something in it does not slide. */
export function leadIssues(spec: Spec, known: ReadonlyMap<Track, Does>, say: Say): void {
  const { lead, tracks } = spec.motion;
  if (!ACTIONS[lead]) return void say('lead', `'${lead}' is no action: name the one the scene is about (lead), one of ${Object.keys(ACTIONS).join(', ')}`); // prettier-ignore
  const doing = tracks.filter((t) => t.action === lead && known.has(t));
  if (!doing.length) say('lead', `no track does the lead '${lead}': the lead is the action a reader would name the scene by`);
  else if (ACTIONS[lead].loop !== 'period' && !doing.some((t) => Math.max(...t.keys.map(([, v]) => v)) - Math.min(...t.keys.map(([, v]) => v)) >= LIMITS.motionMin)) say('lead', `the lead '${lead}' barely moves (under ${LIMITS.motionMin}): the lead is what a reader sees the scene do`); // prettier-ignore
  if (tracks.length && tracks.every((t) => SLIDING.includes(t.action))) say('lead', 'every track is a slide or a travel: give the thing the scene is about the action the real thing has (open, spin, swing, press, lift, type, tick …; actions.ts)'); // prettier-ignore
}
