// Holds Officemania's place on the games shelf to the game: the synced facts are the copy the sync
// wrote (not edited here), they have the shape the site reads, and every mini-game the game lists has
// its line in the rulebook, with no line left for a mini-game that is gone. The game's own source
// under src/lib/games/officemania/ is held the same way: every file is the one the sync recorded,
// none is missing and none was added here. Words are held too (officemania-words.ts): no screen
// types a sentence the game has in its words modules, the site's own words keep to its glossary, and
// the scripts that play the page find every control by its hook: none holds a label of the game.
// Hooks and facts are held as well (officemania-facts.ts): the site's own hook table holds no name the
// game's table has, no screen types a hook's name, every hook of the game is drawn by a screen here,
// and the play-through reads a fact from the data beside a hook, never out of the page's words. Its
// scripts read no time of day, throw no dice, wait in no real time and set no clock of their own: the
// draw is held in ui/draw.mjs alone, and the selftest also proves what that file does with a draw. The
// check of the cards (officemania-cards.mjs) is held the same way, and its count of the ends of each
// kind of task is held to the game's own rules.
//   npx tsx scripts/games/officemania-check.ts             check the site
//   npx tsx scripts/games/officemania-check.ts --selftest  plant each breakage and prove it is caught
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { JOB_KINDS } from '../../src/data/officemania';
import { CONFIG } from '../../src/lib/games/officemania/src/engine/config';
import { GAMES, KINDS } from '../../src/lib/games/officemania/src/engine/minigames/index';
import { endFaults, factReads, hookClashes, hookTable, hookUse, steadyFaults, type Allowed, type CardPlan } from './officemania-facts';
import { gameWords, glossaryTerms, labelled, labels, offGlossary, retyped } from './officemania-words';

const here = (p: string): string => new URL(`../../${p}`, import.meta.url).pathname;
const COPY = 'src/data/games/officemania-shelf.json';
const LOCK = 'scripts/games/officemania.lock.json';

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isCount = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x > 0;
const isShare = (x: unknown): x is number => typeof x === 'number' && x > 0 && x <= 1;

/** Everything wrong with the copy `text`, against the hash the sync recorded and the lines the rulebook has. */
export function problems(text: string, recorded: unknown, lines: readonly string[]): string[] {
  const out: string[] = [];
  const sha = createHash('sha256').update(text).digest('hex');
  if (!isRecord(recorded) || recorded.sha256 !== sha) out.push(`${COPY} is not the copy the sync wrote: change the game, then run officemania:sync`);
  let facts: unknown;
  try {
    facts = JSON.parse(text);
  } catch {
    return [...out, `${COPY} is not JSON`];
  }
  if (!isRecord(facts) || facts.schema !== 'game-shelf/1' || facts.id !== 'officemania') return [...out, `${COPY} is not an Officemania shelf file (game-shelf/1)`];
  const players = facts.players;
  if (!isRecord(players) || !isCount(players.min) || !isCount(players.max) || players.min > players.max) out.push('players: needs a min and a max');
  for (const key of ['missed_quarters_to_fold', 'tray_size', 'review_seconds', 'first_day_seconds', 'drop_wait_seconds', 'default_minutes'])
    if (!isCount(facts[key])) out.push(`${key}: needs a whole number above 0`);
  for (const key of ['carry_over_share', 'timed_fail_cost_share']) if (!isShare(facts[key])) out.push(`${key}: needs a share above 0, at most 1`);
  const lengths = Array.isArray(facts.lengths) ? facts.lengths : [];
  if (lengths.length === 0 || !lengths.every((l) => isRecord(l) && isCount(l.minutes) && isCount(l.quarters) && isCount(l.quarter_seconds))) out.push('lengths: needs minutes, quarters and quarter_seconds for each');
  else if (!lengths.some((l) => isRecord(l) && l.minutes === facts.default_minutes)) out.push('default_minutes: is not one of the lengths');
  const games = Array.isArray(facts.minigames) ? facts.minigames : [];
  const kinds = games.flatMap((m) => (isRecord(m) && typeof m.kind === 'string' && typeof m.title === 'string' ? [m.kind] : []));
  if (kinds.length === 0 || kinds.length !== games.length) out.push('minigames: each needs a kind and a title');
  for (const kind of kinds) if (!lines.includes(kind)) out.push(`the rulebook has no line for the mini-game "${kind}": add it to JOBS in src/data/officemania.ts`);
  for (const kind of lines) if (!kinds.includes(kind)) out.push(`the rulebook has a line for "${kind}", which the game no longer lists: remove it from JOBS`);
  return out;
}

const ENGINE = 'src/lib/games/officemania';
const hash = (t: string): string => createHash('sha256').update(t).digest('hex');

/** Everything wrong with the game's source as it stands here (`files`: path under ENGINE to text), against what the sync recorded. */
export function engineProblems(files: ReadonlyMap<string, string>, recorded: unknown): string[] {
  const engine = isRecord(recorded) ? recorded.engine : null;
  const want = isRecord(engine) && isRecord(engine.files) ? engine.files : null;
  if (!want || Object.keys(want).length === 0) return [`${LOCK} records no copy of the game: run officemania:sync`];
  const out: string[] = [];
  const fix = 'change the game, then run officemania:sync';
  for (const [path, sha] of Object.entries(want)) {
    const found = files.get(path);
    if (found === undefined) out.push(`${ENGINE}/${path} is missing: ${fix}`);
    else if (hash(found) !== sha) out.push(`${ENGINE}/${path} was edited here: ${fix}`);
  }
  for (const path of files.keys()) if (!(path in want)) out.push(`${ENGINE}/${path} is not the game's: the folder holds only what the sync wrote`);
  return out;
}

function engineFiles(dir = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const entry of readdirSync(here(`${ENGINE}/${dir}`), { withFileTypes: true })) {
    const path = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) for (const [k, v] of engineFiles(path)) out.set(k, v);
    else out.set(path, readFileSync(here(`${ENGINE}/${path}`), 'utf8'));
  }
  return out;
}

const SCREENS = 'src/components/games/officemania';
/** The site's own words: what its screens say that the game does not, and the rulebook. */
const OWN = [`${SCREENS}/words.ts`, 'src/data/officemania.ts'];

function screenFiles(dir = SCREENS): Map<string, string> {
  const out = new Map<string, string>();
  for (const entry of readdirSync(here(dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) for (const [k, v] of screenFiles(path)) out.set(k, v);
    else if (/\.tsx?$/.test(entry.name)) out.set(path, readFileSync(here(path), 'utf8'));
  }
  return out;
}

/** Everything wrong with the words: a game's sentence typed into a screen, a banned word in the site's own. */
export function wordProblems(game: ReadonlyMap<string, string>, screens: ReadonlyMap<string, string>, own: ReadonlyMap<string, string>): string[] {
  const modules = new Map([...game].filter(([path]) => path.startsWith('web/src/words/')));
  let glossary: unknown = null;
  try {
    glossary = JSON.parse(game.get('config/glossary.json') ?? '');
  } catch {
    glossary = null;
  }
  const terms = glossaryTerms(glossary);
  if (modules.size === 0 || !terms) return [`${ENGINE} holds no words modules or no glossary: run officemania:sync`];
  return [
    ...retyped(
      screens,
      gameWords(
        modules,
        terms.map((t) => t.use),
      ),
    ),
    ...offGlossary(own, terms),
  ];
}

/** The scripts that play the page in a browser. They find a control by its hook, never by its words. */
const PLAYERS = ['scripts/games/officemania-page.mjs', 'scripts/games/officemania-cards.mjs', 'scripts/games/ui/office-table.mjs', 'scripts/games/ui/hand.mjs', 'scripts/games/ui/card-offices.mjs', 'scripts/games/ui/hooks.mjs', 'scripts/games/ui/access.mjs', 'scripts/games/ui/keys.mjs', 'scripts/games/ui/shift.mjs'];

/** Everything wrong with the scripts that play the page: a label of the game held in one of them. */
export function playerProblems(game: ReadonlyMap<string, string>, players: ReadonlyMap<string, string>): string[] {
  const names = labels(new Map([...game].filter(([path]) => path.startsWith('web/src/words/'))));
  if (names.size === 0) return [`${ENGINE} holds no BUTTON, HEAD or LABEL words: run officemania:sync`];
  return labelled(players, names);
}

const GAME_HOOKS = 'web/src/hooks.ts';
const SITE_HOOKS = `${SCREENS}/hooks.ts`;

/** Everything wrong with the hooks: a name held twice, a name typed into a screen, a hook of the game drawn nowhere. */
export function hookProblems(game: ReadonlyMap<string, string>, screens: ReadonlyMap<string, string>): string[] {
  const table = hookTable(GAME_HOOKS, game.get(GAME_HOOKS) ?? '');
  if (table.size === 0) return [`${ENGINE}/${GAME_HOOKS} holds no hook: run officemania:sync`];
  return [...hookClashes(table, hookTable(SITE_HOOKS, screens.get(SITE_HOOKS) ?? ''), SITE_HOOKS), ...hookUse(table, screens)];
}

/** The scripts that play by what the page says, held to reading it as data. access.mjs and keys.mjs read
 *  words only to name what they report, and hooks.mjs reads the two hook tables, so they are not here. */
const FACT_READERS = ['scripts/games/officemania-page.mjs', 'scripts/games/officemania-cards.mjs', 'scripts/games/ui/office-table.mjs', 'scripts/games/ui/hand.mjs'];
/** The reads of words those scripts keep, each with its reason and how often it stands. */
const ALLOWED: Allowed[] = [
  { file: 'scripts/games/officemania-page.mjs', what: 'textContent', times: 2, why: 'one writes a planted style sheet into the page (--plant); the other names an element wider than the screen in the report, by its first 30 characters' },
];

/** Everything wrong with how the play-through learns a fact. */
export function factProblems(players: ReadonlyMap<string, string>): string[] {
  return factReads(new Map([...players].filter(([path]) => FACT_READERS.includes(path))), ALLOWED);
}

const DRAW = 'scripts/games/ui/draw.mjs';
const SERVE = 'scripts/games/ui/serve.mjs';
/** The scripts the play-through and the check of the cards are made of, held to the one place the draw is held. */
const STEADY = [...PLAYERS, DRAW, SERVE];
/** What those scripts keep of the clock, the dice and real time, each with its reason and how often it stands. */
const HELD: Allowed[] = [
  { file: DRAW, what: 'Date', times: 1, why: 'where a fresh draw starts: the time of day, read once' },
  { file: DRAW, what: 'getRandomValues', times: 1, why: "the page's dice are replaced by ones that give the same numbers for one draw" },
  { file: DRAW, what: 'random', times: 1, why: 'the same, for anything on the page that throws Math.random' },
  { file: DRAW, what: 'install', times: 1, why: "the page's clock is put at the draw" },
  { file: DRAW, what: 'pauseAt', times: 1, why: 'and stopped there' },
  { file: DRAW, what: 'goto', times: 1, why: 'open: the page is opened and waited for until it has drawn' },
  { file: SERVE, what: 'Date', times: 2, why: 'a bounded wait for the preview server it starts, before any page is opened' },
  { file: SERVE, what: 'setTimeout', times: 1, why: 'the same wait' },
  { file: SERVE, what: 'goto', times: 1, why: "lobby is Meltdown's, and this play-through never calls it" },
];

/** Everything wrong with how the play-through holds its draw. */
export function steadyProblems(scripts: ReadonlyMap<string, string>): string[] {
  return steadyFaults(scripts, HELD, ['scripts/games/officemania-page.mjs', CARDS]);
}

const CARDS = 'scripts/games/officemania-cards.mjs';
const CARD_OFFICES = 'scripts/games/ui/card-offices.mjs';
/** The two kinds the dealer never picks in a quarter (they ask for nobody), and how many it seats at each
 *  when it deals them itself: the chore a selfish task leaves goes to one colleague (`dealMess`), and a
 *  first-day introduction to two (`dealIntro`). */
const DEALT_APART: Readonly<Record<string, number>> = { approve: 1, introduce: 2 };

/** The most people the game deals each kind of task to, over every tier and every size of office. */
export function mostDealt(): Map<string, number> {
  const out = new Map<string, number>();
  for (const kind of KINDS) {
    let most = 0;
    for (const tier of [1, 2, 3] as const) for (let staff = CONFIG.players.min; staff <= CONFIG.players.max; staff++) most = Math.max(most, GAMES[kind].people(tier, staff));
    out.set(kind, most > 0 ? most : (DEALT_APART[kind] ?? 0));
  }
  return out;
}

const isCardPlan = (x: unknown): x is { ENDS: Record<string, number>; OFFICES: { wants: string[] }[] } =>
  isRecord(x) && isRecord(x.ENDS) && Object.values(x.ENDS).every((n) => typeof n === 'number') && Array.isArray(x.OFFICES) && x.OFFICES.every((o) => isRecord(o) && Array.isArray(o.wants) && o.wants.every((w) => typeof w === 'string'));

/** Everything wrong with how the check of the cards counts the game's kinds of task and their ends. */
export function endProblems(plan: CardPlan): string[] {
  return endFaults(mostDealt(), plan, CARD_OFFICES);
}

interface Draw {
  FIXED: number;
  startOf: (draw: string | undefined, wall?: number) => number;
  holdDraw: (page: unknown, at: number) => Promise<void>;
}
const isDraw = (x: unknown): x is Draw => isRecord(x) && typeof x.FIXED === 'number' && typeof x.startOf === 'function' && typeof x.holdDraw === 'function';

/** What ui/draw.mjs does with a draw, tried on a page that only writes down what is asked of it. Each line is a fault. */
export async function drawProblems(d: Draw): Promise<string[]> {
  const out: string[] = [];
  const must = (ok: boolean, what: string): void => void (ok || out.push(`${DRAW}: ${what}`));
  must(d.startOf(undefined, 1) === d.FIXED && d.startOf('', 2) === d.FIXED, 'a run that names no draw does not start at FIXED');
  must(d.startOf('fresh', 1234) === 1234, 'a fresh draw does not start at the time of day');
  must(d.startOf('1767603600123', 5) === 1767603600123, 'a number does not play that draw again');
  for (const junk of ['soon', '-1', '1.5', '1e400']) {
    let refused = false;
    try {
      d.startOf(junk, 5);
    } catch {
      refused = true;
    }
    must(refused, `the draw "${junk}" is not refused`);
  }
  const asked: string[] = [];
  const dice: { fn: unknown; seed: unknown }[] = [];
  const page = {
    clock: { install: async (o?: { time?: number }) => void asked.push(`install ${o?.time}`), pauseAt: async (at: number) => void asked.push(`pauseAt ${at}`) },
    addInitScript: async (fn: unknown, seed: unknown) => void (asked.push('dice'), dice.push({ fn, seed })),
  };
  const lines: string[] = [];
  const log = console.log;
  console.log = (...args: unknown[]) => void lines.push(args.map(String).join(' '));
  try {
    await d.holdDraw(page, 4242);
  } finally {
    console.log = log;
  }
  must(asked.join(', ') === 'install 4242, pauseAt 4242, dice', `the clock is not put at the draw, stopped, and the dice fixed, in that order (${asked.join(', ')})`);
  must(lines.some((l) => l.includes('--draw=4242')), 'the run does not print the number that plays its game again');
  // The dice: one draw gives one run of numbers, another draw another. This process's own dice are put back after.
  const fix = dice[0]?.fn;
  const seed = dice[0]?.seed;
  if (typeof fix !== 'function' || typeof seed !== 'number') return [...out, `${DRAW}: the dice are not fixed from the draw`];
  const bytes = Object.getOwnPropertyDescriptor(crypto, 'getRandomValues');
  const random = Math.random;
  const thrown = (from: number): string => {
    fix(from);
    return [...crypto.getRandomValues(new Uint8Array(16)), Math.random(), Math.random()].join(',');
  };
  try {
    const a = thrown(seed);
    must(thrown(seed) === a, 'one draw gives two runs of numbers');
    must(thrown(seed + 1) !== a, 'another draw gives the same numbers');
    must(new Set(a.split(',')).size > 8, 'the numbers are all alike');
  } finally {
    Math.random = random;
    if (bytes) Object.defineProperty(crypto, 'getRandomValues', bytes);
    else Reflect.deleteProperty(crypto, 'getRandomValues');
  }
  return out;
}
const loaded: unknown = await import(here(DRAW));
if (!isDraw(loaded)) throw new Error(`${DRAW} does not export FIXED, startOf and holdDraw`);
const draw = loaded;
const offices: unknown = await import(here(CARD_OFFICES));
if (!isCardPlan(offices)) throw new Error(`${CARD_OFFICES} does not export ENDS and OFFICES`);
const cardPlan: CardPlan = { ends: offices.ENDS, wants: offices.OFFICES.flatMap((o) => o.wants) };

const text = readFileSync(here(COPY), 'utf8');
const lock: unknown = JSON.parse(readFileSync(here(LOCK), 'utf8'));
const engine = engineFiles();
const screens = screenFiles();
const own = new Map(OWN.map((path) => [path, readFileSync(here(path), 'utf8')]));
const players = new Map(PLAYERS.map((path) => [path, readFileSync(here(path), 'utf8')]));
const steady = new Map(STEADY.map((path) => [path, readFileSync(here(path), 'utf8')]));

if (process.argv.includes('--selftest')) {
  const facts: Record<string, unknown> = JSON.parse(text);
  const lockFor = (t: string): unknown => ({ sha256: createHash('sha256').update(t).digest('hex') });
  const planted = (change: (f: Record<string, unknown>) => void): string => {
    const f = structuredClone(facts);
    change(f);
    return JSON.stringify(f);
  };
  const games = Array.isArray(facts.minigames) ? facts.minigames : [];
  const cases: [string, string, unknown, readonly string[], string][] = [
    ['a copy edited here', text.replace('"min": 3', '"min": 2'), lock, JOB_KINDS, 'not the copy the sync wrote'],
    ['a file that is not the shelf', planted((f) => void (f.schema = 'other/1')), null, JOB_KINDS, 'not an Officemania shelf file'],
    ['a new mini-game with no line', planted((f) => void (f.minigames = [...games, { kind: 'stapler', title: 'Find the stapler', pattern: 'chore', presence: 'anywhere' }])), null, JOB_KINDS, 'no line for the mini-game "stapler"'],
    ['a line for a mini-game that is gone', text, lock, [...JOB_KINDS, 'fax'], 'a line for "fax"'],
    ['a share that is not a share', planted((f) => void (f.timed_fail_cost_share = 5)), null, JOB_KINDS, 'timed_fail_cost_share'],
    ['a default length the game does not offer', planted((f) => void (f.default_minutes = 7)), null, JOB_KINDS, 'default_minutes: is not one of the lengths'],
    ['players the wrong way round', planted((f) => void (f.players = { min: 9, max: 3 })), null, JOB_KINDS, 'players: needs a min and a max'],
  ];
  let missed = 0;
  for (const [name, t, recorded, lines, want] of cases) {
    const found = problems(t, recorded ?? lockFor(t), lines);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}`);
  }
  const RULES = 'src/engine/game.ts';
  const changed = (change: (m: Map<string, string>) => void): Map<string, string> => {
    const m = new Map(engine);
    change(m);
    return m;
  };
  const engineCases: [string, Map<string, string>, unknown, string][] = [
    ['a rule of the game edited here', changed((m) => void m.set(RULES, `${m.get(RULES) ?? ''}\n// a local fix\n`)), lock, `${RULES} was edited here`],
    ['a number of the game edited here', changed((m) => void m.set('config/game.json', (m.get('config/game.json') ?? '').replace('"tray_size": ', '"tray_size": 1'))), lock, 'config/game.json was edited here'],
    ['a file of the game removed here', changed((m) => void m.delete(RULES)), lock, `${RULES} is missing`],
    ['a file added to the game\'s folder here', changed((m) => void m.set('src/engine/local.ts', 'export {};\n')), lock, 'src/engine/local.ts is not the game\'s'],
    ['a lock that records no copy of the game', engine, { sha256: '' }, 'records no copy of the game'],
  ];
  for (const [name, files, recorded, want] of engineCases) {
    const ok = engineProblems(files, recorded).some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}`);
  }
  const START = `${SCREENS}/Start.tsx`;
  const WORDS = `${SCREENS}/words.ts`;
  const with_ = (files: Map<string, string>, path: string, change: (t: string) => string): Map<string, string> => new Map(files).set(path, change(files.get(path) ?? ''));
  const wordCases: [string, Map<string, string>, Map<string, string>, Map<string, string>, string][] = [
    ['a button of the game typed into a screen', engine, with_(screens, START, (t) => t.replace('{W.BUTTON.solo}', 'Open a practice office')), own, 'types "Open a practice office"'],
    ['a sentence with a value typed into a screen', engine, with_(screens, `${SCREENS}/OfficeLobby.tsx`, (t) => `${t}\nexport const said = (why: string): string => \`Not done: \${why}.\`;\n`), own, 'types "Not done:"'],
    ['a one-word label of the game typed into an attribute', engine, with_(screens, `${SCREENS}/PhoneMail.tsx`, (t) => t.replace('aria-label={W.LABEL.subject}', 'aria-label="Subject"')), own, 'types "Subject"'],
    ['a banned word in the site\'s own words', engine, screens, with_(own, WORDS, (t) => t.replace("'practice office'", "'practice lobby'")), 'holds the banned word "lobby" (the word is "office")'],
    ['a banned word in the rulebook', engine, screens, with_(own, 'src/data/officemania.ts', (t) => t.replace('Fill the CEO meter', 'Fill the meter')), 'holds the banned word "meter" (the word is "CEO meter")'],
    ['a copy of the game with no words modules', new Map([...engine].filter(([path]) => !path.startsWith('web/src/words/'))), screens, own, 'holds no words modules or no glossary'],
  ];
  for (const [name, game, shown, mine, want] of wordCases) {
    const found = wordProblems(game, shown, mine);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const PAGE = 'scripts/games/officemania-page.mjs';
  const playerCases: [string, Map<string, string>, Map<string, string>, string][] = [
    ['a button of the game found by its words in the play-through', engine, with_(players, PAGE, (t) => `${t}\nawait page.getByRole('button', { name: 'Post', exact: true }).click();\n`), 'holds "Post", the game\'s phone.ts BUTTON.post'],
    ['a field of the game found by its label in the table\'s play', engine, with_(players, 'scripts/games/ui/office-table.mjs', (t) => `${t}\nexport const pad = (card) => card.getByLabel('Enter code');\n`), 'holds "Enter code", the game\'s tasks.ts LABEL.code'],
    ['a heading of the game inside a longer string', engine, with_(players, PAGE, (t) => `${t}\nconst news = page.locator('section:has-text("Office news") li');\n`), 'holds "Office news", the game\'s office.ts HEAD.news'],
    ['a button of the game inside a pattern', engine, with_(players, 'scripts/games/ui/keys.mjs', (t) => `${t}\nexport const OPEN = /^Open the office$/;\n`), 'holds "Open the office", the game\'s office.ts BUTTON.open'],
    ['a copy of the game with no words to name a control', new Map([...engine].filter(([path]) => !path.startsWith('web/src/words/'))), players, 'holds no BUTTON, HEAD or LABEL words'],
  ];
  for (const [name, game, scripts, want] of playerCases) {
    const found = playerProblems(game, scripts);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const TABLE = 'scripts/games/ui/office-table.mjs';
  const hookCases: [string, Map<string, string>, Map<string, string>, string][] = [
    ['a name of the game\'s hook table held again in the site\'s', engine, with_(screens, SITE_HOOKS, (t) => t.replace("side_office: 'side-office',", "side_office: 'side-office',\n  openOffice: 'open-office',")), 'holds "open-office", which the game\'s hook table already names (open_office)'],
    ['a key of the game\'s hook table given another value in the site\'s', engine, with_(screens, SITE_HOOKS, (t) => t.replace("side_office: 'side-office',", "side_office: 'side-office',\n  office: 'office-screen',")), 'names a hook office, a name the game\'s hook table holds (as "office")'],
    ['a hook\'s name typed into a screen', engine, with_(screens, `${SCREENS}/OfficeLobby.tsx`, (t) => t.replace('hook={H.open_office}', 'hook="open-office"')), 'types the hook "open-office"'],
    ['a hook of the game no screen of the site draws', engine, with_(screens, `${SCREENS}/NewsLine.tsx`, (t) => t.replace('data-om={H.news_line}', '')), 'no screen of the site draws the game\'s hook "news-line" (news_line)'],
    ['a copy of the game with no hook table', new Map([...engine].filter(([path]) => path !== GAME_HOOKS)), screens, 'holds no hook'],
  ];
  for (const [name, game, shown, want] of hookCases) {
    const found = hookProblems(game, shown);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const factCases: [string, Map<string, string>, string][] = [
    ['a door code cut out of a chat line with a pattern', with_(players, PAGE, (t) => `${t}\nexport const code = async (post) => /\\d{3,}/.exec(await post.innerText())?.[0];\n`), 'writes the regular expression /\\d{3,}/'],
    ['the printer\'s fault read off its screen', with_(players, PAGE, (t) => `${t}\nexport const says = async (card) => (await card.locator(om('printer-screen')).innerText()).trim();\n`), 'reads the page\'s words with innerText'],
    ['a staff number read from the words of a card', with_(players, TABLE, (t) => `${t}\nexport const number = (card, own) => card.evaluate((e, sel) => e.querySelector(sel)?.textContent ?? '', own);\n`), 'reads the page\'s words with textContent'],
    ['the newest line of the office news compared as words', with_(players, TABLE, (t) => `${t}\nexport const newest = (office) => office.locator(om('news-line')).allTextContents();\n`), 'reads the page\'s words with allTextContents'],
    ['a chat group found by the words on its tab', with_(players, PAGE, (t) => `${t}\nexport const group = (name) => phone.locator(om('group-tab'), { hasText: name });\n`), 'reads the page\'s words with hasText'],
    ['a fact read from a label', with_(players, PAGE, (t) => `${t}\nexport const label = (b) => b.getAttribute('aria-label');\n`), 'reads an attribute that is not a data- attribute written out'],
    ['a pattern made from a string', with_(players, TABLE, (t) => `${t}\nexport const amount = (teach) => new RegExp('Claim (\\\\d+)').exec(teach);\n`), 'makes a regular expression'],
  ];
  for (const [name, scripts, want] of factCases) {
    const found = factProblems(scripts);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const HOLD = 'await holdDraw(page, START);';
  const steadyCases: [string, Map<string, string>, string][] = [
    ['the play-through reads the time of day', with_(steady, PAGE, (t) => `${t}\nconst began = Date.now();\n`), `reads the time of day (Date)`],
    ['a part measures how long a walk took', with_(steady, 'scripts/games/ui/keys.mjs', (t) => `${t}\nexport const took = () => performance.now();\n`), 'reads the time of day (performance.now)'],
    ['the table throws dice for the word it types', with_(steady, TABLE, (t) => `${t}\nexport const word = () => ['tea', 'chess'][Math.floor(Math.random() * 2)];\n`), 'throws dice of its own (random)'],
    ['the play-through makes a key from the dice', with_(steady, PAGE, (t) => `${t}\nconst key = crypto.randomUUID();\n`), 'throws dice of its own (randomUUID)'],
    ['the table waits in real time for a card', with_(steady, TABLE, (t) => `${t}\nexport const settle = (page) => page.waitForTimeout(500);\n`), 'waits in real time (waitForTimeout)'],
    ['the play-through installs a clock of its own', with_(steady, PAGE, (t) => t.replace(HOLD, 'await page.clock.install();')), "sets the page's clock itself (install)"],
    ['the play-through never holds its draw', with_(steady, PAGE, (t) => t.replace(HOLD, '')), 'never holds its draw'],
    ['the play-through lets its clock run again', with_(steady, PAGE, (t) => `${t}\nawait page.clock.resume();\n`), "sets the page's clock itself (resume)"],
    ['the play-through opens the page itself', with_(steady, PAGE, (t) => `${t}\nawait page.goto(server.url);\n`), 'opens a page without waiting for it to draw (goto)'],
    ['the page is opened before the draw is held', with_(steady, PAGE, (t) => t.replace(HOLD, "await open(page, server.url, om('home'));\n  await holdDraw(page, START);")), 'opens a page before its draw is held'],
    ['the one place reads the time of day a second time', with_(steady, DRAW, (t) => `${t}\nexport const seed = () => Date.now() % 97;\n`), 'reads the time of day (Date)'],
    ['an allowance the scripts no longer use', with_(steady, DRAW, (t) => t.replace('wall = Date.now()', 'wall = 0')), 'is allowed Date 1 more time(s) than it uses it'],
    ["the play-through's own script not read", new Map([...steady].filter(([path]) => path !== PAGE)), 'was not handed in'],
    ['the check of the cards throws dice for the office it opens', with_(steady, CARDS, (t) => `${t}\nconst first = Math.floor(Math.random() * 4);\n`), `${CARDS}:`],
    ['the check of the cards never holds its draw', with_(steady, CARDS, (t) => t.replace('await holdDraw(page, START + draw);', '')), `${CARDS} never holds its draw`],
    ["a hand waits in real time for a colleague's line", with_(steady, 'scripts/games/ui/hand.mjs', (t) => `${t}\nexport const settle = (page) => page.waitForTimeout(500);\n`), 'scripts/games/ui/hand.mjs:'],
    ['the check of the cards not read', new Map([...steady].filter(([path]) => path !== CARDS)), `${CARDS} was not handed in`],
  ];
  for (const [name, scripts, want] of steadyCases) {
    const found = steadyProblems(scripts);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const endCases: [string, CardPlan, string][] = [
    ['a claim counted with three ends', { ...cardPlan, ends: { ...cardPlan.ends, expense_claim: 3 } }, 'counts 3 end(s) for "expense_claim", and the game deals it to 4'],
    ['a kind of task with no count of ends', { ...cardPlan, ends: Object.fromEntries(Object.entries(cardPlan.ends).filter(([k]) => k !== 'approve')) }, 'counts no ends for "approve"'],
    ['a kind of task no office is opened for', { ...cardPlan, wants: cardPlan.wants.filter((k) => k !== 'biscuit_jar') }, 'opens no office for "biscuit_jar"'],
    ['an office opened for a kind the game does not have', { ...cardPlan, wants: [...cardPlan.wants, 'fax'] }, 'names "fax"'],
  ];
  for (const [name, plan, want] of endCases) {
    const found = endProblems(plan);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const drawCases: [string, Draw, string][] = [
    ['a draw that starts at the time of day when none is named', { ...draw, startOf: (d, wall) => (d === undefined || d === '' ? (wall ?? 0) : draw.startOf(d, wall)) }, 'does not start at FIXED'],
    ['a draw that takes any word for a number', { ...draw, startOf: (d, wall) => (d === 'soon' ? 7 : draw.startOf(d, wall)) }, 'the draw "soon" is not refused'],
    ['a clock put at the draw and left running', { ...draw, holdDraw: (page, at) => draw.holdDraw(isRecord(page) && isRecord(page.clock) ? { ...page, clock: { ...page.clock, pauseAt: async () => undefined } } : page, at) }, 'the clock is not put at the draw, stopped, and the dice fixed'],
    ['dice left as the browser throws them', { ...draw, holdDraw: (page, at) => draw.holdDraw(isRecord(page) ? { ...page, addInitScript: async () => undefined } : page, at) }, 'the clock is not put at the draw, stopped, and the dice fixed'],
  ];
  for (const [name, broken, want] of drawCases) {
    const found = await drawProblems(broken);
    const ok = found.some((p) => p.includes(want));
    if (!ok) missed++;
    console.log(`${ok ? 'caught' : 'MISSED'}: ${name}${ok ? ` (${found.find((p) => p.includes(want))})` : ''}`);
  }
  const clean = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock), ...wordProblems(engine, screens, own), ...playerProblems(engine, players), ...hookProblems(engine, screens), ...factProblems(players), ...steadyProblems(steady), ...endProblems(cardPlan), ...(await drawProblems(draw))];
  if (clean.length) console.log(`MISSED: the site as it stands should pass, but: ${clean.join('; ')}`);
  if (missed || clean.length) {
    console.error('officemania:selftest: exit 1: a breakage was not caught');
    process.exit(1);
  }
  console.log(`officemania:selftest: exit 0 OK: ${cases.length + engineCases.length + wordCases.length + playerCases.length + hookCases.length + factCases.length + steadyCases.length + endCases.length + drawCases.length} breakages caught, and the site as it stands passes`);
} else {
  const found = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock), ...wordProblems(engine, screens, own), ...playerProblems(engine, players), ...hookProblems(engine, screens), ...factProblems(players), ...steadyProblems(steady), ...endProblems(cardPlan), ...(await drawProblems(draw))];
  for (const p of found) console.error(`officemania: ${p}`);
  if (found.length) process.exit(1);
  console.log(`officemania: exit 0 OK: the shelf copy and the ${engine.size} files of the game are the ones synced, all ${JOB_KINDS.length} mini-games have their line, no screen types a sentence of the game's, the site's own words keep to its glossary, the ${players.size} scripts that play the page hold no label of the game, the site's hook table holds no name of the game's, every hook of the game is drawn by a screen, the play-through reads every fact as data, its ${steady.size} scripts and those of the check of the cards hold the draw in ${DRAW} alone, and that check counts the ends of all ${cardPlan.wants.length} kinds as the game deals them`);
}
