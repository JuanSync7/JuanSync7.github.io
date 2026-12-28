import { take } from './auto';
import { playOf, powered, worthSwapping } from './bot-options';
import { ranked, ruleMove, toAct } from './bot-rules';
import { imagine } from './count';
import { cardValue, seededRng } from './deck';
import type { Intent } from './protocol';
import { ROLLOUT, TEAM_LEVELS, teamMove, teamRanked } from './team-bot';
import { teamWorth } from './team-worth';
import { heals, targets } from './teams';
import { LIMITS, type GameState, type Rng } from './types';

/** How the impossible bot decides. It counts cards (count.ts), so it knows which cards are still
 *  out there, and from that it imagines the tables it could be sitting at: the unseen cards dealt
 *  into the other hands and the draw pile in every way that fits what it has seen. For each move
 *  it could make, it plays every imagined table forward, everyone (itself included) playing as a
 *  hard bot plays, for two laps of the table, and scores where it ends up. It makes the move that
 *  comes out best on average over the same set of imagined tables, so moves are compared on the
 *  same luck.
 *
 *  That one loop answers every question the game asks: which card on which core (including
 *  whether to set a core up for the player after it, or leave its own core where nobody holds the
 *  finisher), who a shared core's meltdown should land on (a player who will pass it back is a bad
 *  aim), and whether to pass a meltdown on or take it. It still never looks at a hand or the shoe:
 *  only at what a player with a perfect memory could have seen. */

/** How many tables it imagines for each decision, and how many plays it looks ahead. */
export const THINK = { tables: 40, laps: 2, shortlist: 10 } as const;

/** What a table is worth to this player, from 0 (lost) to 1 (won). Ending the round decides it;
 *  otherwise lives are turned into a chance, each life worth more the fewer a player has left. */
export function worth(s: GameState, me: string): number {
  const first = s.settings.end === 'first-out';
  if (s.settings.teams) return teamWorth(s, s.players.find((p) => p.id === me)?.team ?? 0);
  if (s.phase === 'over') return first ? (s.loser === me ? 0 : 1) : s.winner === me ? 1 : 0;
  const alive = s.players.filter((p) => !p.out);
  const mine = alive.find((p) => p.id === me);
  if (!mine) return 0;
  // First out: the chance of being the one who goes out, as a share of everyone's danger.
  // Last standing: the chance of being the one left, as a share of everyone's strength.
  const danger = (lives: number): number => Math.exp(-1.1 * lives);
  if (first) return 1 - danger(mine.lives) / alive.reduce((a, p) => a + danger(p.lives), 0);
  const strength = (lives: number): number => Math.exp(1.1 * lives);
  return strength(mine.lives) / alive.reduce((a, p) => a + strength(p.lives), 0);
}

/** Play an imagined table forward from just after a move, everyone as a hard bot, until the round
 *  ends or the table has gone round `laps` times. */
function rollout(t: GameState, me: string, seed: number): number {
  const r = seededRng(seed);
  const plays = THINK.laps * t.players.filter((p) => !p.out).length;
  for (let n = 0, guard = 0; t.phase !== 'over' && n < plays && guard < 200; guard++) {
    const pid = toAct(t);
    if (!pid) break;
    if (t.phase === 'play') n += 1;
    const move = t.settings.teams ? teamMove(t, pid, r, ROLLOUT) : ruleMove(t, pid, r, 'hard');
    if (!take(t, pid, move, r).ok) break;
  }
  return worth(t, me);
}

/** Every move open to this player now, without repeats: two cards of the same value on the same
 *  core are one move. */
function moves(s: GameState, me: string): Intent[] {
  const p = s.players.find((x) => x.id === me);
  if (!p) return [];
  if (s.phase === 'choose') {
    const pit = s.pits.find((x) => x.owner === null && x.total === LIMITS.target);
    return pit ? targets(s.players, pit).map((x) => ({ t: 'choose', victim: x.id })) : [];
  }
  const out = new Map<string, Intent>();
  const r = s.react;
  for (const card of p.hand)
    for (const pit of s.pits)
      for (const ace of card.rank === 'A' && s.settings.aceHigh ? ([1, 11] as const) : ([1] as const)) {
        const total = pit.total + cardValue(card.rank, ace);
        // While a meltdown is aimed at it, the only plays are the ones that pass it on.
        if (r && (pit.id === r.pit || pit.owner === me || heals(pit, p.team) || total !== LIMITS.target)) continue;
        const move: Intent = { t: 'play', card: card.id, pit: pit.id, ace };
        if (!out.has(key(move))) out.set(key(move), move);
      }
  if (s.phase === 'play') for (const o of powered(s, p)) if (!out.has(key(playOf(o)))) out.set(key(playOf(o)), playOf(o));
  const list = [...out.values()];
  return r ? [...list, { t: 'yield' }] : list;
}

/** The impossible bot's move, or null when the table is not waiting on it. */
export function thinkMove(s: GameState, me: string, rng: Rng): Intent | null {
  if (toAct(s) !== me || s.phase === 'over') return null;
  let options = moves(s, me);
  if (options.length <= 1) return options[0] ?? null;
  // On a turn, only the hard bot's best few are searched, and any 21 it could land.
  if (s.phase === 'play') options = shortlist(s, me, options);
  const base = rng(1 << 30);
  const mine = s.players.find((p) => p.id === me);
  let best: Intent | null = null;
  let top = -Infinity;
  for (const move of options) {
    let sum = 0;
    for (let k = 0; k < THINK.tables; k++) {
      const t = imagine(s, me, base + k);
      sum += take(t, me, move, seededRng(base + k + 7919)).ok ? rollout(t, me, base + k + 104729) : 0;
    }
    if (sum > top) [top, best] = [sum, move];
  }
  // A power card it is not going to play may be worth swapping first; then it thinks again.
  if (s.phase === 'play' && best?.t === 'play' && best.boost === undefined && mine && worthSwapping(s, mine)) return { t: 'swap' };
  return best;
}

/** The moves worth searching on a turn: every card that lands a meltdown by itself, then the rest in the
 *  order the hard bot ranks them, up to `THINK.shortlist`. */
function shortlist(s: GameState, me: string, options: Intent[]): Intent[] {
  const keep = new Set(options.map(key));
  const all = s.settings.teams ? teamRanked(s, me, TEAM_LEVELS.hard) : ranked(s, me, 'hard');
  const order = all.filter((m) => keep.has(key(m)));
  const hits = options.filter((m) => m.t === 'play' && m.boost === undefined && landsOn(s, me, m) === LIMITS.target);
  const out = new Map<string, Intent>();
  for (const m of hits) out.set(key(m), m);
  for (const m of order) if (out.size < Math.max(THINK.shortlist, hits.length)) out.set(key(m), m);
  return [...out.values()];
}

/** The total a play leaves its core on. */
function landsOn(s: GameState, me: string, m: Intent): number {
  if (m.t !== 'play') return 0;
  const pit = s.pits.find((p) => p.id === m.pit);
  const card = s.players.find((p) => p.id === me)?.hand.find((c) => c.id === m.card);
  return pit && card ? pit.total + cardValue(card.rank, m.ace) : 0;
}

/** A move as the table sees it: the value played and where, not which of two equal cards. */
function key(m: Intent): string {
  if (m.t === 'play')
    return `${m.card
      .split('-')[1]
      ?.replace(/[SHDC]$/, '')
      .replace(/^[JQK]$/, '10')}:${m.ace}@${m.pit}${m.boost === undefined ? '' : `+${m.boost}`}`;
  if (m.t === 'choose') return `choose ${m.victim}`;
  return m.t;
}
