// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Action, Channel, Does } from './part.ts';

/** The closed vocabulary of motion: every way a part of the library may move, what it means as the real thing
 *  does it, the channels it may drive, what the part must name for it to make sense, and how its loop closes.
 *  A mover declares the actions it supports (part.ts `Does`), a scene's track names one, and the checks refuse an
 *  action the mover does not declare or a value outside its range (code `action`). The owner, 11 December 2026:
 *  "the animation are always something sliding, where some components sliding does not make any sense".
 *
 *  How a loop closes (code `loop`): `return`, the track's last key is its first, so it runs out and back;
 *  `period`, it advances by whole periods (a reel a turn, a ratchet a tooth); `drawn`, its lines
 *  are drawn in from none and drawn out to none (or held whole across the wrap). */

export type Loop = 'return' | 'period' | 'drawn';

export interface ActionDef {
  /** What the real thing does, in one line. */
  means: string;
  channels: readonly Channel[];
  /** What `Does.by` names. */
  by: string;
  loop: Loop;
  /** What is wrong with a declared range (or period), or null. */
  bound(d: Does): string | null;
}

const MOVES: readonly Channel[] = ['moveX', 'moveY', 'moveZ'];
const TURNS: readonly Channel[] = ['turnX', 'turnY', 'turnZ'];
const TOL = 1e-6;

const ranged = (d: Does): string | null => {
  const r = d.range;
  if (!r || !(r[0] < r[1])) return 'give it a range [from, to], from less than to';
  return r[0] <= TOL && r[1] >= -TOL ? null : `its range ${r.join('..')} does not hold its rest, 0`;
};
const share = (d: Does): string | null => (d.range && d.range[0] === 0 && d.range[1] === 1 ? null : 'its range is the share drawn, [0, 1]'); // prettier-ignore
/** A level is a share of its column; the marker that rides it moves in metres, by the column's height. */
const level = (d: Does): string | null => (d.channel === 'scaleY' ? share(d) : ranged(d));
const arc = (most: number, what: string) => (d: Does) => ranged(d) ?? ((d.range?.[1] ?? 0) - (d.range?.[0] ?? 0) > most + TOL ? `its ${what} ${((d.range?.[1] ?? 0) - (d.range?.[0] ?? 0)).toFixed(2)} rad is past ${most.toFixed(2)}` : null); // prettier-ignore
const side = (sign: 1 | -1, what: string) => (d: Does) => ranged(d) ?? ((d.range?.[sign > 0 ? 0 : 1] ?? 0) * sign < -TOL ? `it moves ${what} only: its range is ${sign > 0 ? '[0, up]' : '[−down, 0]'}` : null); // prettier-ignore
const stepped = (d: Does): string | null => {
  if (d.range) return 'a spin has no range: it goes on for ever, a period at a time';
  if (!(d.period && d.period > 0)) return 'give it its period: the step after which it looks the same again';
  const n = (2 * Math.PI) / d.period;
  return Math.abs(n - Math.round(n)) > 1e-4 ? `its period ${d.period.toFixed(4)} rad does not divide a turn` : null; // prettier-ignore
};

export const ACTIONS: Readonly<Record<Action, ActionDef>> = {
  slide: { means: 'a drawer, tray, sled or card running out and back along its rail, runners or slot', channels: MOVES, by: 'the guide it runs in', loop: 'return', bound: ranged }, // prettier-ignore
  open: { means: 'a lid, door, flap or arm turning on its hinge edge to its stop and back', channels: TURNS, by: 'the hinge edge', loop: 'return', bound: arc(Math.PI, 'swing to its stop') }, // prettier-ignore
  spin: { means: 'a reel, wheel, fan or dial turning about its axle, a whole period at a time', channels: TURNS, by: 'the axle', loop: 'period', bound: stepped }, // prettier-ignore
  run: { means: 'a belt running on between its rollers and back, its slats staying on the belt', channels: MOVES, by: 'the rollers it runs round', loop: 'return', bound: ranged }, // prettier-ignore
  swing: { means: 'a needle, pointer, pawl or pendulum moving within its arc about its pivot', channels: TURNS, by: 'the pivot', loop: 'return', bound: arc(Math.PI, 'arc') }, // prettier-ignore
  press: { means: 'a ram or stamp coming down its column and back up', channels: ['moveY'], by: 'the column it runs down', loop: 'return', bound: side(-1, 'down') }, // prettier-ignore
  lift: { means: 'raised straight up out of what holds it and set back: a hoist on its mast, a chip out of its socket, a sheet out of its drawer', channels: ['moveY'], by: 'what it is raised out of', loop: 'return', bound: side(1, 'up') }, // prettier-ignore
  stack: { means: 'set down onto a pile or a seat and taken off again', channels: ['moveY'], by: 'the seat it is set on', loop: 'return', bound: side(-1, 'down') }, // prettier-ignore
  travel: { means: 'carried whole along a belt, lane or table and back', channels: ['moveX', 'moveZ'], by: 'what carries it', loop: 'return', bound: (d) => (d.range ? 'a travel has no range of its own: the top that carries it is its range' : null) }, // prettier-ignore
  fill: { means: 'a level rising in its column and falling, and the marker that rides its top', channels: ['scaleY', 'moveY'], by: 'the column it fills', loop: 'return', bound: level }, // prettier-ignore
  type: { means: 'lines of code or text appearing line by line on a screen or sheet', channels: ['reveal'], by: 'the screen or sheet', loop: 'drawn', bound: share }, // prettier-ignore
  tick: { means: 'checklist marks appearing one by one', channels: ['reveal'], by: 'the list they mark', loop: 'drawn', bound: share }, // prettier-ignore
  scribble: { means: 'a hand writing a line or mark with a pen', channels: ['reveal'], by: 'the page it is written on', loop: 'drawn', bound: share }, // prettier-ignore
  trace: { means: 'a pen or a signal drawing along its path', channels: ['reveal'], by: 'the path it follows', loop: 'drawn', bound: share }, // prettier-ignore
  connect: { means: 'a cable or link drawing from port to port', channels: ['reveal'], by: 'the ports it joins', loop: 'drawn', bound: share }, // prettier-ignore
  print: { means: 'an impression appearing where a press or head meets the sheet', channels: ['reveal'], by: 'the head that prints it', loop: 'drawn', bound: share }, // prettier-ignore
  blink: { means: 'a lamp or mark drawn in and out as a pulse', channels: ['reveal'], by: 'the lamp', loop: 'drawn', bound: share }, // prettier-ignore
};

export const ACTION_NAMES = Object.keys(ACTIONS) as Action[];
/** The actions that draw lines in (each drives `reveal`). */
export const DRAWN: readonly Action[] = ACTION_NAMES.filter((a) => ACTIONS[a].loop === 'drawn');
/** The actions that read as something sliding: a scene needs a moving thing that does something else. */
export const SLIDING: readonly Action[] = ['slide', 'travel'];

/** A declared action, written short in a part: `act('slide', 'moveX', [0, 0.55], 'its runners in the cabinet')`. */
export const act = (action: Action, channel: Channel, range: readonly [number, number], by: string): Does => ({ action, channel, range, by }); // prettier-ignore
/** A spin: its period in place of a range. */
export const turns = (action: 'spin', channel: Channel, period: number, by: string): Does => ({ action, channel, period, by }); // prettier-ignore
/** The same action as `host`'s mover does, riding it: `times` its values (a tag `times` its column's height). */
export function rides(d: Does, host: string, times = 1, channel: Channel = d.channel): Does {
  const r = d.range?.map((v) => v * times).sort((a, b) => a - b);
  return { ...d, channel, with: host, times, ...(r ? { range: [r[0] ?? 0, r[1] ?? 0] as const } : {}) };
}
/** How a carried part travels: along either floor axis, on the top that carries it. */
export const CARRIED: readonly Does[] = (['moveX', 'moveZ'] as const).map((channel) => ({ action: 'travel', channel, by: 'the top it stands on' })); // prettier-ignore

/** Every way a declared action does not make sense on its own, with its mechanism; none when it does. */
export function doesIssues(d: Does): string[] {
  const def = ACTIONS[d.action];
  if (!def) return [`'${d.action}' is no action of the vocabulary (${ACTION_NAMES.join(', ')})`];
  const out: string[] = [];
  if (!def.channels.includes(d.channel))
    out.push(`a ${d.action} drives ${def.channels.join(' or ')}, not ${d.channel}`);
  if (d.by.trim().split(/\s+/).length < 2) out.push(`a ${d.action} names ${def.by} (by), in words`);
  const b = def.bound(d);
  if (b) out.push(`${d.action}: ${b}`);
  if (d.times !== undefined && d.with === undefined) out.push('times is for a mover that rides another (with)');
  if (d.with !== undefined && !(d.times !== undefined && d.times !== 0)) out.push(`say how its values follow ${d.with}'s (times, not 0)`); // prettier-ignore
  return out;
}
