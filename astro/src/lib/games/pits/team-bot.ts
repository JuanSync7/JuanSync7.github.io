import { options, playOf, powered, worthSwapping, type Option } from './bot-options';
import type { Intent } from './protocol';
import { aimed, extra, hit, mindOf, passedTo, value, type TeamLevel } from './team-mind';
import { swing } from './team-worth';
import { healthOf, heals, targets } from './teams';
import { LIMITS, type GameState, type Player, type Rng } from './types';

export { ROLLOUT, TEAM_LEVELS, type TeamLevel } from './team-mind';

/** How a bot plays in a team battle. It sees what a person in its seat would: its own cards, its
 *  teammates' cards (they play open to each other), every silo's total and everyone's lives.
 *
 *  Everything is measured in one unit, the change in its team's chance of winning (team-worth.ts, team-mind.ts), so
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
 *  A power card is judged with the play it goes with: where it leaves the silo, a life or a turn missed.
 *  A rival's turn is the more dangerous for the one it may hold.
 *
 *  The levels differ by the knobs in TEAM_LEVELS, tuned by `npm run games:teams:tune`. */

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
  return [...options(s, me), ...powered(s, me)]
    .map((o) => ({ o, v: value(m, o) + extra(m, o) }))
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
  const look = level.powers.look >= 1 || (Boolean(s.powers) && rng(1000) < level.powers.look * 1000);
  const open = look ? [...options(s, me), ...powered(s, me)] : options(s, me);
  const pick = best(open, (o) => value(m, o) + extra(m, o) + jitter(rng, level.noise), rng);
  if (pick && !pick.power && level.powers.swap && worthSwapping(s, me)) return { t: 'swap' };
  return pick ? playOf(pick) : null;
}

