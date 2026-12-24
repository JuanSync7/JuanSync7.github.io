import { ruleMove } from './bot-rules';
import type { Intent } from './protocol';
import { thinkMove } from './think';
import type { BotLevel, GameState, Rng } from './types';

/** A bot's move. Easy, medium and hard play by rule (bot-rules.ts); impossible counts cards and
 *  searches (think.ts). None of them looks at another hand or the shoe. */
export { finishers, LEVELS, toAct, type Level, type RuleLevel } from './bot-rules';

/** The move a bot in this seat makes now, or null when the table is not waiting on it. The level
 *  is the table's unless one is given (the tournament seats different levels together). */
export function botMove(s: GameState, pid: string, rng: Rng, at: BotLevel = s.settings.botLevel): Intent | null {
  return at === 'impossible' ? thinkMove(s, pid, rng) : ruleMove(s, pid, rng, at);
}
