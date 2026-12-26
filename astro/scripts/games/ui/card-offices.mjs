// The offices Officemania's check of the cards opens (officemania-cards.mjs), and how many ends each kind
// of task has. One game deals a phone few kinds of task, so each office leaves only some kinds on in its
// settings, as the game's own scripts/access_browser.cjs does: every tray then fills with those kinds.
// Each office is opened twice, as a practice office (one phone, bots at the other desks) and as a table
// of phones (three phones under one pair of hands, bots at the rest), and every phone is played
// (ui/hand.mjs), so cards close and new ones are dealt until each end of each kind has been met.

/** How many ends each kind of task has: the most people the game deals it to, each holding one role.
 *  officemania:check holds this table to the game's own rules, kind by kind. */
export const ENDS = {
  approve: 1,
  biscuit_jar: 2,
  coffee_order: 2,
  coffee_run: 2,
  door_code: 2,
  expense_claim: 4,
  filing: 2,
  introduce: 2,
  org_chart: 2,
  polish_profile: 1,
  printer: 1,
  same_answer: 2,
  send_file: 2,
  start_group: 4,
  timesheet: 1,
  wires: 2,
};

/**
 * The offices, by what they deal. `patterns` are the kinds of task left on (the engine's names), `staff`
 * is how many sit down (phones first, then bots), `place` where they sit, `length` the year in minutes,
 * `wants` the kinds the office is opened to meet, and `seconds` the longest it is watched. An office is
 * left as soon as every end of what it wants was met on the side it is opened on.
 *   - pairs: the kinds one colleague knows and the other does, with the first day on for `introduce`;
 *   - together: the two kinds played side by side, and the door code;
 *   - single: the work done alone and the selfish task. The staff sit apart, so nothing played side by
 *     side is dealt;
 *   - mess: the chore a selfish task leaves (`approve`). Three sit apart and nobody works with anybody,
 *     so the chore lands on either colleague by the dice. On a table it comes when a phone polishes its
 *     profile. On a practice phone it comes when a bot does, and a bot takes up four in ten of the
 *     selfish tasks it is dealt, at most one a quarter left lying: so the year is the longest, and the
 *     person's hands are kept off the phone (`idle`), since the chore lands whatever the tray holds;
 *   - chains: the claim that passes down a line of up to four and the group chat of up to four. Four ends
 *     are dealt only from the second quarter of a ten-minute year, to an office of eight or more.
 * `draws` are added to the run's draw, one office opened for each, so each side can be given the games
 * that deal what it wants. They were chosen by what they deal on the fixed draw of ui/draw.mjs:
 *   - pairs on a practice phone needs two years: one phone holds one end of one introduction, and no
 *     single year of the seven tried dealt it both ends of all five kinds. Draw 1 deals all but `filing` end 1,
 *     `wires` end 2 and `introduce` end 2, and draw 2 deals those three;
 *   - chains on a practice phone: draw 0 never makes the person the fourth of a group chat, draw 1 does;
 *   - mess on a practice phone: draw 0 brings the chore 322 s in. Of eight draws tried, three never bring it;
 *   - every other office meets all it wants on draw 0.
 * A new copy of the game can deal these draws otherwise. The check then fails by naming the end never met:
 * `--office=<name> --side=<side> --add=<n>` opens that office alone on draw n, to find one that deals it.
 */
export const OFFICES = [
  { name: 'pairs', staff: 4, place: 'room', length: '10', firstDay: true, selfish: false, patterns: ['knower_doer', 'eyes_hands', 'same_answer'], wants: ['coffee_order', 'filing', 'wires', 'coffee_run', 'same_answer', 'introduce'], seconds: 700, draws: { practice: [1, 2], table: [0] }, idle: [] },
  { name: 'together', staff: 4, place: 'room', length: '10', firstDay: false, selfish: false, patterns: ['halves', 'carry'], wants: ['biscuit_jar', 'org_chart', 'door_code'], seconds: 700, draws: { practice: [0], table: [0] }, idle: [] },
  { name: 'single', staff: 3, place: 'online', length: '10', firstDay: false, selfish: true, patterns: ['halves', 'chore'], wants: ['printer', 'timesheet', 'polish_profile'], seconds: 700, draws: { practice: [0], table: [0] }, idle: [] },
  { name: 'mess', staff: 3, place: 'online', length: '30', firstDay: false, selfish: true, patterns: ['halves', 'chore'], wants: ['approve'], seconds: 1900, draws: { practice: [0], table: [0] }, idle: ['practice'] },
  { name: 'chains', staff: 12, place: 'room', length: '10', firstDay: false, selfish: false, patterns: ['chain', 'message'], wants: ['expense_claim', 'send_file', 'start_group'], seconds: 700, draws: { practice: [1], table: [0] }, idle: [] },
];

/** The two sides an office is opened on: which door of the start page, and how many phones the page holds. */
export const SIDES = [
  { name: 'practice', door: 'open-practice', phones: 1 },
  { name: 'table', door: 'open-table', phones: 3 },
];
