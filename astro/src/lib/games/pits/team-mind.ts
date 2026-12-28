import type { Option } from './bot-options';
import type { RuleLevel } from './bot-rules';
import { unseen, unseenPowers } from './count';
import { cardValue } from './deck';
import { reaches, surges, type Odds } from './power-odds';
import { heals, targets } from './teams';
import { strengths, swing } from './team-worth';
import { LIMITS, type Card, type GameState, type Pit, type Player } from './types';

/** How a bot judges a team battle: what each level looks at (TEAM_LEVELS), and what a play, a meltdown and
 *  a life are worth to its team. team-bot.ts says how the parts fit together and makes the move. */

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
  /** At a table with power cards: whether it plays them, whether it allows for the ones rivals hold,
   *  and whether it swaps a poor one it is not playing. */
  powers: { look: number; fear: boolean; swap: boolean };
}

export const TEAM_LEVELS: Record<RuleLevel, TeamLevel> = {
  easy: { noise: 0.12, mates: false, count: false, passes: 0, ahead: 0, escape: 0, powers: { look: 0.5, fear: false, swap: false } },
  medium: { noise: 0, mates: true, count: false, passes: 0, ahead: 1, escape: 0, powers: { look: 1, fear: false, swap: false } },
  hard: { noise: 0, mates: true, count: true, passes: 2, ahead: 1, escape: 0.04, powers: { look: 1, fear: true, swap: true } },
};
/** How the impossible bot expects everyone to play on the tables it imagines: as a hard bot that
 *  does not count, which would cost it too long. */
export const ROLLOUT: TeamLevel = { ...TEAM_LEVELS.hard, count: false, passes: 0 };

/** The chance that one card out of a full deck, or out of `pool`, takes a silo that needs `need` to 21. */
const FULL: Odds = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1].map((n) => n / 13);
const FULL_LOW: Odds = FULL.slice(0, 11);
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
export interface Mind {
  s: GameState;
  me: Player;
  team: number;
  level: TeamLevel;
  odds: Odds;
  /** The chance a rival's power card, with four cards of these odds, finishes a silo from each total. */
  surge: Odds;
  power: number[];
  aceHigh: boolean;
  /** What a 21 is worth when a team makes it, for each pit: the same whatever card is being judged. */
  gifts: Map<Pit, number[]>;
}

export function mindOf(s: GameState, me: Player, level: TeamLevel): Mind {
  const { aceHigh } = s.settings;
  const full = aceHigh ? FULL : FULL_LOW;
  const odds = level.count ? oddsOf(unseen(s, me.id), aceHigh) : full;
  const surge = s.powers && level.powers.fear ? surges(odds, level.count ? unseenPowers(s, me.id) : undefined) : [];
  return { s, me, team: me.team ?? 0, level, odds, surge, power: strengths(s.players), aceHigh, gifts: new Map() };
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

/** The chance a player finishes a silo on their own turn, when a power card may help. */
function finishes(m: Mind, p: Player, total: number, without?: string): number {
  const plain = holds(m, p, total, without);
  if (plain === 1 || !m.s.powers) return plain;
  if (isMate(m, p) && m.level.mates && p !== m.me) return reaches(p.power ?? undefined, p.hand, total) ? 1 : 0;
  return 1 - (1 - plain) * (1 - (m.surge[total] ?? 0));
}

/** What losing `cost` lives does to this bot's team, for any player. */
export const hit = (m: Mind, p: Player, cost: number): number => swing(m.power, p, -Math.min(cost, p.lives), m.team);

/** Where a meltdown aimed at a player ends up, worth to this bot's team. Whoever it is aimed at
 *  passes it to the silo that suits their own side best out of the ones they can finish, or takes it if
 *  that is better for them. `spent` are the silos already used by the chain. */
export function aimed(m: Mind, victim: Player, cost: number, spent: readonly string[], deep: number, without?: string): number {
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
export function passedTo(m: Mind, by: Player, pit: Pit, cost: number, spent: readonly string[], deep: number, without?: string): number {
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
function outlook(m: Mind, pit: Pit, total: number, without?: string, from = 1): number {
  if (total >= LIMITS.target || (need(total) > 11 && !m.s.powers)) return 0;
  const { players, turn } = m.s;
  let [left, sum] = [1, 0];
  const steps = Math.round(players.length * m.level.ahead) || 1;
  for (let i = from; i <= steps && left > 0.02; i++) {
    const p = players[(turn + i) % players.length];
    if (!p || p.out) continue;
    const p21 = finishes(m, p, total, without);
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
export function value(m: Mind, o: Option): number {
  if (o.total > LIMITS.target) return hit(m, m.me, 1);
  if (o.total === LIMITS.target) return o.pit.owner === m.me.id ? hit(m, m.me, 1) : made(m, m.me, o.pit, m.level.passes, o.card.id);
  const change = m.level.ahead ? outlook(m, o.pit, o.total, o.card.id) - outlook(m, o.pit, o.pit.total, o.card.id) : 0;
  return change + (m.level.escape && wayOut(m, o) ? m.level.escape : 0);
}

/** What a power card adds to a play besides where it leaves the silo: a life for the bot, or a turn the
 *  next player misses (every silo is out of their reach for a turn). */
export function extra(m: Mind, o: Option): number {
  if (o.power?.kind === 'life') return swing(m.power, m.me, 1, m.team);
  if (o.power?.kind !== 'skip') return 0;
  const { players, turn } = m.s;
  let from = 1;
  while (from < players.length && players[(turn + from) % players.length]?.out) from += 1;
  const left = (pit: Pit): number => (pit !== o.pit ? pit.total : o.total >= LIMITS.target ? 0 : o.total);
  return m.s.pits.reduce((sum, pit) => sum + outlook(m, pit, left(pit), o.card.id, from + 1) - outlook(m, pit, left(pit), o.card.id), 0);
}

