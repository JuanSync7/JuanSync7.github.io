import { ruleMove } from './bot-rules';
import type { Intent } from './protocol';
import { TEAM_LEVELS, teamMove } from './team-bot';
import { thinkMove } from './think';
import type { BotLevel, GameState, Rng } from './types';

/** A bot's move. Easy, medium and hard play by rule (bot-rules.ts, and team-bot.ts in
 *  a team battle); impossible counts cards and
 *  searches (think.ts). None of them looks at the shoe or at a hand its
 *  seat could not see: in a team battle teammates' cards are open to it. */
export { finishers, LEVELS, toAct, type Level, type RuleLevel } from './bot-rules';

/** The move a bot in this seat makes now, or null when the table is not waiting on it. The level
 *  is the table's unless one is given (the tournament seats different levels together). */
export function botMove(s: GameState, pid: string, rng: Rng, at: BotLevel = s.settings.botLevel): Intent | null {
  if (at === 'impossible') return thinkMove(s, pid, rng);
  return s.settings.teams ? teamMove(s, pid, rng, TEAM_LEVELS[at]) : ruleMove(s, pid, rng, at);
}
