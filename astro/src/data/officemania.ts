import shelf from './games/officemania-shelf.json';
import type { OfficeArt } from '../figures/kit/office/tutorial';

/** Officemania on the games shelf: its card, its rulebook's steps and every rule in words.
 *  Every number here is read from `games/officemania-shelf.json`, a synced copy of the facts the
 *  game writes from its own config and rules (`npm run officemania:sync`); none is typed in.
 *  `npm run officemania:check` holds that each mini-game the game lists has its line in JOBS. */

const S = shelf;
const { min, max } = S.players;
const usual = S.lengths.find((l) => l.minutes === S.default_minutes) ?? S.lengths[0];
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const word = (n: number): string => WORDS[n] ?? String(n);
const share = (x: number): string => (x === 0.5 ? 'half' : `${Math.round(x * 100)}%`);
const minutes = S.lengths.map((l) => l.minutes);
const list = (xs: readonly (string | number)[]): string => `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}`;

export const OFFICEMANIA = {
  href: '/games/officemania/',
  kind: 'party game',
  title: S.title,
  version: S.version,
  lead: 'You all work at the same made-up company. Your phone is your desk, and nearly every task on it needs a colleague.',
  blurb: `One screen is the office and every player’s phone is a desk. Tasks land in your tray, and most need a colleague: one of you knows the code, the list or the route, and the other has the buttons. Finish them together to fill the CEO meter before each quarter’s clock runs out. Miss ${word(S.missed_quarters_to_fold)} quarters and the company folds.`,
  cta: 'Open a practice office',
  notes: [`${min} to ${max} players`, 'one shared screen, a phone each'],
  description: `Officemania: a co-op party game for ${min} to ${max} players in a made-up office. One shared screen, a phone each, and tasks nobody can finish alone.`,
} as const;

interface Step {
  art: OfficeArt;
  title: string;
  text: string;
}

/** How to play, a drawing a step, in the order a first quarter meets them. */
export const OFFICE_STEPS: readonly Step[] = [
  { art: 'join', title: 'One office screen, a phone each', text: `Open the office on a screen everyone can see: a television or a laptop on the table. It shows a code. Each of you joins on your own phone with that code, and ${min} to ${max} can play.` },
  { art: 'desk', title: 'Your phone is your desk', text: `You are hired under a made-up name, so say it out loud. Your tray holds up to ${word(S.tray_size)} tasks at a time. Mail, chat and the staff list are on the other tabs.` },
  { art: 'pair', title: 'One of you knows, the other does', text: 'Most tasks need a colleague. One phone holds the door code, the coffee order or the route. The other has the keypad, the coffee machine or the wheel. Talk across the room, or use the chat and the mail on your phone.' },
  { art: 'together', title: 'Some tasks want you side by side', text: 'A few tasks put half a picture on each phone. Go and sit with the colleague the card names and hold your phones next to each other.' },
  { art: 'meter', title: 'Fill the CEO meter', text: `You win or fold together. Every finished task adds to the CEO meter on the office screen. Fill it to the target before the quarter’s clock runs out. A usual year is ${word(usual?.quarters ?? 0)} quarters of about ${Math.round((usual?.quarter_seconds ?? 0) / 60)} minutes.` },
  { art: 'timed', title: 'A task with a clock costs you if it runs out', text: `Some tasks are timed, and your phone marks whose move it is. Let one run out and the CEO meter loses ${share(S.timed_fail_cost_share)} of what the task was worth.` },
  { art: 'selfish', title: 'A selfish task helps only you', text: 'Now and then a task adds nothing to the CEO meter. It earns credit for you alone, towards employee of the year, and it leaves a chore in a colleague’s tray. Take it or leave it.' },
  { art: 'fold', title: `Miss ${word(S.missed_quarters_to_fold)} quarters and the company folds`, text: `Each quarter ends with a short review: target met or missed. Miss ${word(S.missed_quarters_to_fold)} and the company folds, for everyone. Last the year and you all keep your jobs, and the office screen hands out the awards.` },
];

/** Every rule the game holds, in words, under the steps. */
export const OFFICE_RULES = [
  { title: 'The company', text: 'Everyone works for one made-up company and wins or loses with it. Nobody is out before the end.' },
  { title: 'What you need', text: `One screen everyone can see, and a phone for each player. ${min} to ${max} play. Nothing is installed and nobody signs up: the office screen shows a code and each phone joins with it.` },
  { title: 'Names', text: 'Each player is hired under a made-up name, task title and desk. The names are how tasks find you, so tell each other who you are.' },
  { title: 'The first day', text: `Unless the host turns it off, the year opens with a first day of up to ${S.first_day_seconds} seconds: each phone names a colleague to find, and you swap staff numbers. Nothing is lost on the first day.` },
  { title: 'The tray', text: `Your phone holds up to ${word(S.tray_size)} tasks. A new one arrives a moment after you finish one. A task names the colleagues it is shared with and what it adds to the CEO meter.` },
  { title: 'Quarters', text: `The host picks a year of about ${list(minutes)} minutes: ${S.lengths.map((l) => `${l.minutes} minutes is ${l.quarters} quarters`).join(', ')}. Each quarter has a target for the CEO meter, and the targets get harder through the year.` },
  { title: 'The review', text: `After each quarter the office screen says whether the target was met, for ${S.review_seconds} seconds. ${share(S.carry_over_share) === 'half' ? 'Half' : share(S.carry_over_share)} of what you made over the target opens the next quarter’s CEO meter. Tasks still open when a quarter ends are cleared.` },
  { title: 'Timed tasks', text: `A timed task shows its clock. If it runs out, the CEO meter loses ${share(S.timed_fail_cost_share)} of the task’s worth and the task is gone. The share of timed tasks grows through the year.` },
  { title: 'Selfish tasks', text: 'A selfish task adds nothing to the CEO meter. Finishing it earns you credit, and leaves a chore for a colleague. The host can turn selfish tasks off.' },
  { title: 'Folding', text: `Miss the target in ${word(S.missed_quarters_to_fold)} quarters and the company folds at once. Otherwise the year runs to its last quarter and the company lasts.` },
  { title: 'The ending', text: 'The office screen gives awards for the year and names an employee of the year. Each phone shows its own awards. The host can open another year with the same staff.' },
  { title: 'A phone that drops', text: `A phone that loses its connection comes back by itself as the same person. Its shared tasks wait ${S.drop_wait_seconds} seconds, then are taken away at no cost to anyone. If the office screen itself goes away, the clock stops until it is back.` },
  { title: 'What the host sets', text: `The length of the year, the difficulty (${list(S.difficulties)}), whether you are all in one place or playing online (online leaves out the side-by-side tasks), selfish tasks, the first day, and the topics for getting to know a colleague.` },
  { title: 'Practice', text: 'The practice office needs no code and no second player: you sit at one desk and bots sit at the others. A host can also put bots at empty desks in a real office.' },
] as const;

/** One line for each mini-game, by the game's own kind. The title comes from the game. */
const JOBS: Record<string, string> = {
  approve: 'A chore a colleague’s selfish task left you: approve their profile change.',
  biscuit_jar: 'One phone holds the biscuit tin and the other the jar. Side by side, hold the tin over the jar and catch the biscuits.',
  cables: 'One phone shows the row each cable leaves at, the other the port each row ends in. Side by side the cables join up, and the second phone plugs them in.',
  coffee_order: 'One of you holds the coffee order. The other works the coffee machine.',
  coffee_run: 'The passenger sees the road and calls the turns. The driver has the wheel and no view.',
  door_code: 'A door code is in one colleague’s mail. The other has the keypad.',
  expense_claim: 'A claim goes from colleague to colleague. Each signs when the one before has.',
  filing: 'One of you has the list of which folder goes in which drawer. The other files them.',
  forklift: 'The spotter sees the stock room from above and calls each move. The driver has four buttons and no view.',
  introduce: 'The first day: find the colleague your phone names and swap staff numbers.',
  meeting_time: 'Each of you has a diary nobody else can see. Say when you are free, then all pick the one time that suits everyone.',
  org_chart: 'One phone has the torn chart’s lines, the other its empty boxes and the names. Side by side, put each name in its box.',
  parcel: 'A parcel goes from desk to desk. Whoever has it says its hand-over code, and the next desk types it.',
  polish_profile: 'A selfish task: polish your own profile. It cannot be hurried.',
  printer: 'Read what the printer says, clear it, and print the page.',
  same_answer: 'Talk to a colleague, then both type the same answer about one of you.',
  send_file: 'Mail the right file to the colleague who asked, and they open it.',
  start_group: 'Start a group chat with the colleagues named, and each of them replies.',
  timesheet: 'A chore: copy the week’s hours into the sheet.',
  water_plants: 'A chore: water the office plants, the driest first.',
  wires: 'One of you can see which cable goes in which port. The other plugs them in.',
};

/** The mini-games as the game lists them, each with its line. A kind with no line is left out here and
 *  fails `officemania:check`. */
export const OFFICE_JOBS = S.minigames.flatMap((m) => {
  const text = JOBS[m.kind];
  return text === undefined ? [] : [{ kind: m.kind, title: m.title, together: m.presence === 'together', text }];
});
export const JOB_KINDS = Object.keys(JOBS);
