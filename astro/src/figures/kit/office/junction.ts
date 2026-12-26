import type { Drawing } from '../cards/tutorial';
import type { Mark } from '../cards/geometry';
import { arrow } from '../cards/tutorialparts';

/** The junction of Officemania's coffee run, from above, on the rulebook's sheet (100 wide, 56
 *  tall): a crossroads, and for the colleague who holds the route the turn to take, in the signal. */

const ROAD: Mark = { d: 'M40 56V34H8V16H40V0H60V16H92V34H60V56', role: 'line' };
const FROM = [50, 50] as const;
const TURNS: Record<string, Mark[]> = {
  L: arrow(FROM, [16, 25], true, 0.5),
  S: arrow(FROM, [50, 6], true, 0),
  R: arrow(FROM, [84, 25], true, -0.5),
};

/** The junction, with the turn `turn` names (L, S or R) drawn on it, or bare for the driver. */
export function junction(turn: string | null): Drawing {
  return { art: [ROAD, ...((turn !== null && TURNS[turn]) || [])], labels: [] };
}
