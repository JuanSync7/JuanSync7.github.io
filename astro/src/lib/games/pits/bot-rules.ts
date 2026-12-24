import { cardValue } from './deck';
import type { Intent } from './protocol';
import { LIMITS, type BotLevel, type Card, type GameState, type Pit, type Player, type Rng } from './types';

/** How a bot plays. It is given what a person in its seat could see and nothing more: its own
 *  hand, every core's total, and everyone's lives. It never reads
 *  another hand or the shoe.
 *
 *  The thinking, in order:
 *  1. A meltdown aimed at it: pass it on if a card takes another core to exactly 21, else take it.
 *  2. Choosing who a shared core lands on: whoever has the fewest lives left.
 *  3. Its turn: score every card on every core and play the best.
 *     - exactly 21 on someone else's core is the best move there is, better on a player nearly out;
 *     - going over 21, or 21 on its own core, costs it a life, so only when nothing else is left;
 *     - otherwise a core is judged by how easy it is to finish from where the card leaves it:
 *       its own core should be hard to finish, an opponent's easy, a shared one hard (anyone
 *       may aim a shared core at the bot).
 *
 *  The levels differ only by the knobs in LEVELS, so a level is tuned by changing a number and
 *  running the tournament (`npm run games:bots:tune`). */

/** What makes a level. */
export interface Level {
  /** How wide the random error added to every move's score is. 0 always plays the best move it
   *  sees; at 70 it often misses a meltdown it could land and sometimes overloads a core. */
  noise: number;
  /** How often it passes a meltdown on when it holds the card to (0 to 1). */
  pass: number;
  /** Who a shared core's meltdown is aimed at, and who a passed one goes to. */
  aim: 'weakest' | 'random';
  /** How much more it likes setting up a player with few lives (0 is no more). */
  press: number;
  /** It judges a quiet move by what the move changes (how much easier or harder the core becomes
   *  to finish) rather than by where the core is left. A medium bot never sees that taking its own
   *  easy core to a hard total is a good move. */
  change: boolean;
  /** How much it fears leaving its own core easy to finish, a shared one, and how much it likes
   *  leaving a rival's core easy to finish. */
  weights: { own: number; shared: number; rival: number };
}

/** The levels played by rule. The impossible bot thinks instead (think.ts). */
export type RuleLevel = Exclude<BotLevel, 'impossible'>;

export const LEVELS: Record<RuleLevel, Level> = {
  easy: { noise: 70, pass: 0.5, aim: 'random', press: 0, change: false, weights: { own: 6, shared: 2, rival: 3 } },
  medium: { noise: 0, pass: 1, aim: 'weakest', press: 0, change: false, weights: { own: 6, shared: 2, rival: 3 } },
  hard: { noise: 0, pass: 1, aim: 'weakest', press: 1, change: true, weights: { own: 6, shared: 2, rival: 3 } },
};

interface Option {
  card: Card;
  pit: Pit;
  ace: 1 | 11;
  total: number;
}

/** How many of the thirteen ranks take a core from this total to exactly 21 in one card. */
export function finishers(total: number, aceHigh: boolean): number {
  const need = LIMITS.target - total;
  if (need === 10) return 4;
  if (need === 1 || (need === 11 && aceHigh)) return 1;
  return need >= 2 && need <= 9 ? 1 : 0;
}

function options(s: GameState, me: Player): Option[] {
  const out: Option[] = [];
  for (const card of me.hand)
    for (const pit of s.pits) {
      const faces: (1 | 11)[] = card.rank === 'A' && s.settings.aceHigh ? [1, 11] : [1];
      for (const ace of faces) out.push({ card, pit, ace, total: pit.total + cardValue(card.rank, ace) });
    }
  return out;
}

const livesOf = (s: GameState, id: string | null): number => s.players.find((p) => p.id === id)?.lives ?? 0;

function target(s: GameState, me: Player, level: Level, rng: Rng): Player | undefined {
  const others = s.players.filter((p) => !p.out && p.id !== me.id);
  if (level.aim === 'random') return others[rng(others.length)];
  const least = Math.min(...others.map((p) => p.lives));
  const pick = others.filter((p) => p.lives === least);
  return pick[rng(pick.length)];
}

function score(s: GameState, me: Player, o: Option, level: Level): number {
  const mine = o.pit.owner === me.id;
  if (o.total > LIMITS.target) return -80;
  if (o.total === LIMITS.target) {
    if (mine) return -100;
    // A shared core lands on whoever the bot then picks; an owned one on its owner.
    return o.pit.owner === null ? 90 : 100 - livesOf(s, o.pit.owner);
  }
  const easy = finishers(o.total, s.settings.aceHigh) - (level.change ? finishers(o.pit.total, s.settings.aceHigh) : 0);
  const low = (id: string | null): number => 1 - livesOf(s, id) / Math.max(1, s.settings.lives);
  const w = level.weights;
  if (mine) return -w.own * easy;
  if (o.pit.owner === null) return -w.shared * easy;
  return w.rival * easy * (1 + level.press * low(o.pit.owner));
}

const playOf = (o: Option): Intent => ({ t: 'play', card: o.card.id, pit: o.pit.id, ace: o.ace });

/** Every play open to this player on its turn, best first as a level judges them (no noise). */
export function ranked(s: GameState, pid: string, at: RuleLevel): Intent[] {
  const me = s.players.find((p) => p.id === pid);
  if (!me) return [];
  return options(s, me)
    .map((o) => ({ o, v: score(s, me, o, LEVELS[at]) }))
    .sort((a, b) => b.v - a.v)
    .map(({ o }) => playOf(o));
}
/** A random error in [-amp, amp], from the game's random source. */
const jitter = (rng: Rng, amp: number): number => (amp ? ((rng(2001) - 1000) / 1000) * amp : 0);

/** The move a bot playing by rule makes now, or null when the table is not waiting on it. */
export function ruleMove(s: GameState, pid: string, rng: Rng, at: RuleLevel): Intent | null {
  const level = LEVELS[at];
  const me = s.players.find((p) => p.id === pid);
  if (!me || me.out) return null;
  if (s.phase === 'react') {
    const r = s.react;
    if (!r || r.victim !== pid || r.yielded) return null;
    const pass = options(s, me).filter((o) => o.total === LIMITS.target && o.pit.id !== r.pit && o.pit.owner !== pid);
    if (!pass.length || rng(1000) >= level.pass * 1000) return { t: 'yield' };
    // Passed on to the weakest player it can reach, or anyone, as the level aims.
    const aimed = level.aim === 'weakest' ? Math.min(...pass.map((o) => livesOf(s, o.pit.owner))) : null;
    const pick = aimed === null ? pass : pass.filter((o) => livesOf(s, o.pit.owner) === aimed);
    const best = pick[rng(pick.length)];
    return best ? playOf(best) : { t: 'yield' };
  }
  if (s.phase === 'choose') {
    if (s.chooser !== pid) return null;
    return { t: 'choose', victim: target(s, me, level, rng)?.id ?? pid };
  }
  if (s.phase !== 'play' || s.players[s.turn]?.id !== pid) return null;
  let best: Option[] = [];
  let top = -Infinity;
  for (const o of options(s, me)) {
    const v = score(s, me, o, level) + jitter(rng, level.noise);
    if (v > top) [top, best] = [v, [o]];
    else if (v === top) best.push(o);
  }
  const pick = best[rng(best.length)];
  return pick ? playOf(pick) : null;
}

/** Who the table is waiting on, or null between rounds. */
export function toAct(s: GameState): string | null {
  if (s.phase === 'react') return s.react && !s.react.yielded ? s.react.victim : null;
  if (s.phase === 'choose') return s.chooser;
  return s.phase === 'play' ? (s.players[s.turn]?.id ?? null) : null;
}
