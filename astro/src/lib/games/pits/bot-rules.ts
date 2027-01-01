import { options, playOf, powered, worthSwapping, type Option } from './bot-options';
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
 *       may aim a shared core at the bot);
 *     - a hard bot also plans its way out: it builds a core that is not its own, a shared one or
 *       a rival's, up to a total a card it is still holding would finish. If a meltdown is then
 *       aimed at it, it has somewhere to send it. It builds sooner the easier its own core is
 *       to finish, and it plays its big cards first, because small ones finish cores.
 *     - a power card is judged the same way, by where it leaves the core. A hard bot
 *       swaps a poor one when it does not play it.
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
   *  to finish) rather than by where the core is left, so it sees that taking its own easy core to a
   *  hard total is a good move. An easy bot does not. */
  change: boolean;
  /** How much it fears leaving its own core easy to finish, a shared one, and how much it likes
   *  leaving a rival's core easy to finish. */
  weights: { own: number; shared: number; rival: number };
  /** How much it wants a way out: a card left in its hand that takes some other core, shared or
   *  a rival's, to exactly 21, so that it can pass on a meltdown aimed at it. It wants one more the
   *  easier its own core is to finish. */
  escape: number;
  /** How much it would rather play a big card than a small one: small cards finish cores. */
  keep: number;
  /** How it plays power cards, at a table with them: how often it looks at the one it holds (0 to 1),
   *  and whether it swaps a poor one it is not playing. */
  powers: { look: number; swap: boolean };
}

/** The levels played by rule. The impossible bot thinks instead (think.ts). */
export type RuleLevel = Exclude<BotLevel, 'impossible'>;

export const LEVELS: Record<RuleLevel, Level> = {
  easy: { noise: 70, pass: 0.5, aim: 'random', press: 0, change: false, weights: { own: 6, shared: 2, rival: 3 }, escape: 0, keep: 0, powers: { look: 0.5, swap: false } },
  medium: { noise: 0, pass: 1, aim: 'weakest', press: 1, change: true, weights: { own: 6, shared: 2, rival: 3 }, escape: 0, keep: 0, powers: { look: 1, swap: false } },
  hard: { noise: 0, pass: 1, aim: 'weakest', press: 1, change: true, weights: { own: 6, shared: 2, rival: 3 }, escape: 10, keep: 3, powers: { look: 1, swap: true } },
};

/** How many of the thirteen ranks take a core from this total to exactly 21 in one card. */
export function finishers(total: number, aceHigh: boolean): number {
  const need = LIMITS.target - total;
  if (need === 10) return 4;
  if (need === 1 || (need === 11 && aceHigh)) return 1;
  return need >= 2 && need <= 9 ? 1 : 0;
}

const livesOf = (s: GameState, id: string | null): number => s.players.find((p) => p.id === id)?.lives ?? 0;

function target(s: GameState, me: Player, level: Level, rng: Rng): Player | undefined {
  const others = s.players.filter((p) => !p.out && p.id !== me.id);
  if (level.aim === 'random') return others[rng(others.length)];
  const least = Math.min(...others.map((p) => p.lives));
  const pick = others.filter((p) => p.lives === least);
  return pick[rng(pick.length)];
}

/** Whether a play leaves a way out: a card still in hand that takes a rival's core, or a shared one,
 *  to exactly 21. It counts for more the easier the bot's own core is to finish. A second way out
 *  is worth nothing: the tournament showed no difference. */
function escape(s: GameState, me: Player, o: Option): number {
  const { aceHigh } = s.settings;
  const totalOf = (pit: Pit): number => (pit.id === o.pit.id ? o.total : pit.total);
  const makes = (c: Card, need: number): boolean => cardValue(c.rank) === need || (c.rank === 'A' && aceHigh && need === 11);
  const out = s.pits.some(
    (pit) => pit.owner !== me.id && me.hand.some((c) => c.id !== o.card.id && makes(c, LIMITS.target - totalOf(pit))),
  );
  const own = s.pits.find((p) => p.owner === me.id);
  return out ? 1 + finishers(own ? totalOf(own) : 0, aceHigh) : 0;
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
  const extra = (level.escape && level.escape * escape(s, me, o)) + (level.keep * cardValue(o.card.rank, o.ace)) / 10;
  if (mine) return extra - w.own * easy;
  if (o.pit.owner === null) return extra - w.shared * easy;
  return extra + w.rival * easy * (1 + level.press * low(o.pit.owner));
}

/** What a power card adds to a play besides where it leaves the core: a life gained, or a turn the next
 *  player misses, which is worth a little more the easier the bot's own core is to finish. */
function extra(s: GameState, me: Player, o: Option): number {
  if (o.power?.kind === 'life') return 80;
  if (o.power?.kind !== 'skip') return 0;
  const own = o.pit.owner === me.id ? o.total : (s.pits.find((p) => p.owner === me.id)?.total ?? 0);
  return 2 * (1 + finishers(own, s.settings.aceHigh));
}

/** Every play open to this player on its turn, best first as a level judges them (no noise). */
export function ranked(s: GameState, pid: string, at: RuleLevel): Intent[] {
  const me = s.players.find((p) => p.id === pid);
  if (!me) return [];
  return [...options(s, me), ...powered(s, me)]
    .map((o) => ({ o, v: score(s, me, o, LEVELS[at]) + extra(s, me, o) }))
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
    if (!r || r.victim !== pid) return null;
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
  const look = level.powers.look >= 1 || (Boolean(s.powers) && rng(1000) < level.powers.look * 1000);
  for (const o of look ? [...options(s, me), ...powered(s, me)] : options(s, me)) {
    const v = score(s, me, o, level) + extra(s, me, o) + jitter(rng, level.noise);
    if (v > top) [top, best] = [v, [o]];
    else if (v === top) best.push(o);
  }
  const pick = best[rng(best.length)];
  if (pick && !pick.power && level.powers.swap && worthSwapping(s, me)) return { t: 'swap' };
  return pick ? playOf(pick) : null;
}

/** Who the table is waiting on, or null between rounds. */
export function toAct(s: GameState): string | null {
  if (s.phase === 'react') return s.react?.victim ?? null;
  if (s.phase === 'choose') return s.chooser;
  return s.phase === 'play' ? (s.players[s.turn]?.id ?? null) : null;
}
