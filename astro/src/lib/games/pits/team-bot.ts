import { options, playOf, type Option, type RuleLevel } from './bot-rules';
import { unseen } from './count';
import { cardValue } from './deck';
import type { Intent } from './protocol';
import { healthOf, heals, targets } from './teams';
import { strengths, swing } from './team-worth';
import { LIMITS, type Card, type GameState, type Pit, type Player, type Rng } from './types';

/** How a bot plays in a team battle. It sees what a person in its seat would: its own cards, its
 *  teammates' cards (they play open to each other), every silo's total and everyone's lives.
 *
 *  Everything is measured in one unit, the change in its team's chance of winning (team-worth.ts), so
 *  hitting a rival, saving a teammate and giving a life are weighed against each other.
 *
 *  1. A 21 it can make: a hit on a rival, a life from its own health silo, or an attack through a
 *     rival's. It asks where the hit ends up: a rival may hold the card to pass it on, and a
 *     teammate's cards are known, so it may even aim at a teammate who can pass it on to a rival,
 *     because every pass adds a life to what the chain costs.
 *  2. A quiet card: it looks down the turn order to its own next turn and asks who would get to 21
 *     first from the total it leaves. A teammate who holds the card will; a rival might, as likely as
 *     the cards still out say. A total a teammate finishes is a set-up, one a rival finishes is a gift.
 *  3. A meltdown aimed at it or a choice to make: the outcome worth most, taking it included.
 *
 *  The levels differ by the knobs in TEAM_LEVELS, tuned by `npm run games:teams:tune`. */

export interface TeamLevel {
  /** A random error on every move's worth, as a share of a chance of winning. */
  noise: number;
  /** It looks at its teammates' cards. */
  mates: boolean;
  /** It counts cards: chances come from the cards not seen since the reshuffle, not from a full deck. */
  count: boolean;
  /** How many passes of a meltdown it follows. */
  passes: number;
  /** How much of the turn order it looks down when it judges a total (0 to 1 of the way round). */
  ahead: number;
  /** What a way out is worth: a card left that would pass on a meltdown aimed at it. */
  escape: number;
}

export const TEAM_LEVELS: Record<RuleLevel, TeamLevel> = {
  easy: { noise: 0.12, mates: false, count: false, passes: 0, ahead: 0, escape: 0 },
  medium: { noise: 0, mates: true, count: false, passes: 0, ahead: 1, escape: 0 },
  hard: { noise: 0, mates: true, count: true, passes: 2, ahead: 1, escape: 0.04 },
};
/** How the impossible bot expects everyone to play on the tables it imagines: as a hard bot that
 *  does not count, which would cost it too long. */
export const ROLLOUT: TeamLevel = { ...TEAM_LEVELS.hard, count: false, passes: 0 };

/** The chance that one card out of a full deck, or out of `pool`, takes a silo that needs `need` to 21. */
type Odds = readonly number[];
const FULL: Odds = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1].map((n) => n / 13);
function oddsOf(pool: readonly Card[], aceHigh: boolean): Odds {
  const n = new Array<number>(12).fill(0);
  for (const c of pool) {
    const v = cardValue(c.rank);
    n[v] = (n[v] ?? 0) + 1;
    if (v === 1 && aceHigh) n[11] = (n[11] ?? 0) + 1;
  }
  return n.map((x) => x / Math.max(1, pool.length));
}

const makes = (c: Card, need: number, aceHigh: boolean): boolean =>
  cardValue(c.rank) === need || (c.rank === 'A' && aceHigh && need === 11);

/** Everything a bot works out once for a decision. */
interface Mind {
  s: GameState;
  me: Player;
  team: number;
  level: TeamLevel;
  odds: Odds;
  power: number[];
  aceHigh: boolean;
  /** What a 21 is worth when a team makes it, for each pit: the same whatever card is being judged. */
  gifts: Map<Pit, number[]>;
}

export function mindOf(s: GameState, me: Player, level: TeamLevel): Mind {
  const { aceHigh } = s.settings;
  const full = aceHigh ? FULL : FULL.slice(0, 11);
  const odds = level.count ? oddsOf(unseen(s, me.id), aceHigh) : full;
  return { s, me, team: me.team ?? 0, level, odds, power: strengths(s.players), aceHigh, gifts: new Map() };
}

const isMate = (m: Mind, p: Pick<Player, 'team'>): boolean => p.team === m.team;
const need = (total: number): number => LIMITS.target - total;

/** The chance a player holds a card that takes a silo from `total` to 21: known for a teammate. */
function holds(m: Mind, p: Player, total: number, without?: string): number {
  const n = need(total);
  if (n < 1 || n > 11) return 0;
  if (p === m.me || (isMate(m, p) && m.level.mates)) return p.hand.some((c) => c.id !== without && makes(c, n, m.aceHigh)) ? 1 : 0;
  return 1 - (1 - (m.odds[n] ?? 0)) ** p.hand.length;
}

/** What losing `cost` lives does to this bot's team, for any player. */
const hit = (m: Mind, p: Player, cost: number): number => swing(m.power, p, -Math.min(cost, p.lives), m.team);

/** Where a meltdown aimed at a player ends up, worth to this bot's team. Whoever it is aimed at
 *  passes it to the silo that suits their own side best out of the ones they can finish, or takes it if
 *  that is better for them. `spent` are the silos already used by the chain. */
function aimed(m: Mind, victim: Player, cost: number, spent: readonly string[], deep: number, without?: string): number {
  const lands = hit(m, victim, cost);
  if (deep <= 0) return lands;
  const side = isMate(m, victim) ? 1 : -1;
  const ways: { p: number; to: number }[] = [];
  for (const pit of m.s.pits) {
    if (spent.includes(pit.id) || pit.owner === victim.id || heals(pit, victim.team)) continue;
    const p = holds(m, victim, pit.total, without);
    if (!p) continue;
    const to = passedTo(m, victim, pit, cost + 1, [...spent, pit.id], deep - 1, without);
    if (side * (to - lands) > 0) ways.push({ p, to });
  }
  ways.sort((x, y) => side * (y.to - x.to));
  let [left, sum] = [1, 0];
  for (const { p, to } of ways) {
    sum += left * p * to;
    left *= 1 - p;
  }
  return sum + left * lands;
}

/** A meltdown a player makes at a silo: aimed at its owner, or at whoever suits that player best. */
function passedTo(m: Mind, by: Player, pit: Pit, cost: number, spent: readonly string[], deep: number, without?: string): number {
  const owner = pit.owner === null ? undefined : m.s.players.find((p) => p.id === pit.owner);
  const who = owner ? [owner] : targets(m.s.players, pit).filter((p) => p !== by);
  if (!who.length) return 0;
  const worths = who.filter((p) => owner || isMate(m, by) || p.team !== by.team).map((p) => aimed(m, p, cost, spent, deep, without));
  if (!worths.length) return 0;
  return isMate(m, by) ? Math.max(...worths) : Math.min(...worths);
}

/** What a 21 at a silo is worth to this bot's team when `by` makes it on their turn. */
function made(m: Mind, by: Player, pit: Pit, deep: number, without?: string): number {
  if (heals(pit, by.team)) {
    const gains = targets(m.s.players, pit).map((p) => swing(m.power, p, 1, m.team));
    return isMate(m, by) ? Math.max(...gains) : Math.min(...gains);
  }
  return passedTo(m, by, pit, 1, [pit.id], deep, without);
}

/** What a 21 is worth when this player's team makes it, with nobody passing it on. */
function gift(m: Mind, by: Player, pit: Pit): number {
  const team = by.team ?? 0;
  const known = m.gifts.get(pit) ?? [];
  m.gifts.set(pit, known);
  return (known[team] ??= made(m, by, pit, 0));
}

/** What a silo left on `total` is worth: who gets to 21 first, going round from the next player to
 *  this bot's own next turn. */
function outlook(m: Mind, pit: Pit, total: number, without?: string): number {
  const n = need(total);
  if (n < 1 || n > 11) return 0;
  const { players, turn } = m.s;
  let [left, sum] = [1, 0];
  const steps = Math.round(players.length * m.level.ahead) || 1;
  for (let i = 1; i <= steps && left > 0.02; i++) {
    const p = players[(turn + i) % players.length];
    if (!p || p.out) continue;
    const p21 = holds(m, p, total, without);
    if (!p21) continue;
    const worth = gift(m, p, pit);
    // Nobody makes a 21 that hurts their own side.
    if (isMate(m, p) ? worth <= 0 : worth >= 0) continue;
    sum += left * p21 * worth;
    left *= 1 - p21;
  }
  return sum;
}

/** Whether a card left in the hand would pass on a meltdown aimed at this bot. */
function wayOut(m: Mind, o: Option): boolean {
  return m.s.pits.some((pit) => {
    if (pit.owner === m.me.id || heals(pit, m.team)) return false;
    const n = need(pit.id === o.pit.id ? o.total : pit.total);
    return m.me.hand.some((c) => c.id !== o.card.id && makes(c, n, m.aceHigh));
  });
}

/** What a card on a silo is worth: the change in the team's chance of winning. */
function value(m: Mind, o: Option): number {
  if (o.total > LIMITS.target) return hit(m, m.me, 1);
  if (o.total === LIMITS.target) return o.pit.owner === m.me.id ? hit(m, m.me, 1) : made(m, m.me, o.pit, m.level.passes, o.card.id);
  const change = m.level.ahead ? outlook(m, o.pit, o.total, o.card.id) - outlook(m, o.pit, o.pit.total, o.card.id) : 0;
  return change + (m.level.escape && wayOut(m, o) ? m.level.escape : 0);
}

const jitter = (rng: Rng, amp: number): number => (amp ? ((rng(2001) - 1000) / 1000) * amp : 0);

function best<T>(list: readonly T[], worth: (x: T) => number, rng: Rng): T | undefined {
  let top = -Infinity;
  let pick: T[] = [];
  for (const x of list) {
    const v = worth(x);
    if (v > top + 1e-9) [top, pick] = [v, [x]];
    else if (v > top - 1e-9) pick.push(x);
  }
  return pick[rng(pick.length)];
}

/** Every play open to this player on its turn, best first (no noise). */
export function teamRanked(s: GameState, pid: string, level: TeamLevel): Intent[] {
  const me = s.players.find((p) => p.id === pid);
  if (!me) return [];
  const m = mindOf(s, me, level);
  return options(s, me)
    .map((o) => ({ o, v: value(m, o) }))
    .sort((a, b) => b.v - a.v)
    .map(({ o }) => playOf(o));
}

/** The move a bot playing by rule makes in a team battle, or null when the table is not waiting on it. */
export function teamMove(s: GameState, pid: string, rng: Rng, level: TeamLevel): Intent | null {
  const me = s.players.find((p) => p.id === pid);
  if (!me || me.out) return null;
  const m = mindOf(s, me, level);
  if (s.phase === 'react') {
    const r = s.react;
    if (!r || r.victim !== pid) return null;
    const pass = options(s, me).filter(
      (o) => o.total === LIMITS.target && o.pit.id !== r.pit && o.pit.owner !== pid && !heals(o.pit, me.team),
    );
    const taken = hit(m, me, s.chain);
    const worth = (o: Option): number =>
      passedTo(m, me, o.pit, s.chain + 1, [r.pit, o.pit.id], level.passes, o.card.id) + jitter(rng, level.noise);
    const pick = best(pass, worth, rng);
    return pick && passedTo(m, me, pick.pit, s.chain + 1, [r.pit, pick.pit.id], level.passes, pick.card.id) > taken
      ? playOf(pick)
      : { t: 'yield' };
  }
  if (s.phase === 'choose') {
    if (s.chooser !== pid) return null;
    const pit = s.pits.find((p) => p.owner === null && p.total === LIMITS.target);
    if (!pit) return null;
    const give = healthOf(pit) === m.team;
    const worth = (p: Player): number =>
      (give ? swing(m.power, p, 1, m.team) : p === me ? hit(m, me, s.chain + 1) : aimed(m, p, s.chain + 1, [pit.id], level.passes)) +
      jitter(rng, level.noise);
    return { t: 'choose', victim: best(targets(s.players, pit), worth, rng)?.id ?? pid };
  }
  if (s.phase !== 'play' || s.players[s.turn]?.id !== pid) return null;
  const pick = best(options(s, me), (o) => value(m, o) + jitter(rng, level.noise), rng);
  return pick ? playOf(pick) : null;
}

