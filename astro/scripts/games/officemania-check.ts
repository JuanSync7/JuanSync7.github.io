// Holds Officemania's place on the games shelf to the game: the synced facts are the copy the sync
// wrote (not edited here), they have the shape the site reads, and every mini-game the game lists has
// its line in the rulebook, with no line left for a mini-game that is gone. The game's own source
// under src/lib/games/officemania/ is held the same way: every file is the one the sync recorded,
// none is missing and none was added here. Words are held too (officemania-words.ts): no screen
// types a sentence the game has in its words modules, the site's own words keep to its glossary, and
// the scripts that play the page find every control by its hook: none holds a label of the game.
// Hooks and facts are held as well (officemania-facts.ts): the site's own hook table holds no name the
// game's table has, no screen types a hook's name, every hook of the game is drawn by a screen here,
// and the play-through reads a fact from the data beside a hook, never out of the page's words.
//   npx tsx scripts/games/officemania-check.ts             check the site
//   npx tsx scripts/games/officemania-check.ts --selftest  plant each breakage and prove it is caught
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { JOB_KINDS } from '../../src/data/officemania';
import { factReads, hookClashes, hookTable, hookUse, type Allowed } from './officemania-facts';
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
const PLAYERS = ['scripts/games/officemania-page.mjs', 'scripts/games/ui/office-table.mjs', 'scripts/games/ui/hooks.mjs', 'scripts/games/ui/access.mjs', 'scripts/games/ui/keys.mjs'];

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
const FACT_READERS = ['scripts/games/officemania-page.mjs', 'scripts/games/ui/office-table.mjs'];
/** The reads of words those scripts keep, each with its reason and how often it stands. */
const ALLOWED: Allowed[] = [
  { file: 'scripts/games/officemania-page.mjs', what: 'textContent', times: 2, why: 'one writes a planted style sheet into the page (--plant); the other names an element wider than the screen in the report, by its first 30 characters' },
];

/** Everything wrong with how the play-through learns a fact. */
export function factProblems(players: ReadonlyMap<string, string>): string[] {
  return factReads(new Map([...players].filter(([path]) => FACT_READERS.includes(path))), ALLOWED);
}

const text = readFileSync(here(COPY), 'utf8');
const lock: unknown = JSON.parse(readFileSync(here(LOCK), 'utf8'));
const engine = engineFiles();
const screens = screenFiles();
const own = new Map(OWN.map((path) => [path, readFileSync(here(path), 'utf8')]));
const players = new Map(PLAYERS.map((path) => [path, readFileSync(here(path), 'utf8')]));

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
  const clean = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock), ...wordProblems(engine, screens, own), ...playerProblems(engine, players), ...hookProblems(engine, screens), ...factProblems(players)];
  if (clean.length) console.log(`MISSED: the site as it stands should pass, but: ${clean.join('; ')}`);
  if (missed || clean.length) {
    console.error('officemania:selftest: exit 1: a breakage was not caught');
    process.exit(1);
  }
  console.log(`officemania:selftest: exit 0 OK: ${cases.length + engineCases.length + wordCases.length + playerCases.length + hookCases.length + factCases.length} breakages caught, and the site as it stands passes`);
} else {
  const found = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock), ...wordProblems(engine, screens, own), ...playerProblems(engine, players), ...hookProblems(engine, screens), ...factProblems(players)];
  for (const p of found) console.error(`officemania: ${p}`);
  if (found.length) process.exit(1);
  console.log(`officemania: exit 0 OK: the shelf copy and the ${engine.size} files of the game are the ones synced, all ${JOB_KINDS.length} mini-games have their line, no screen types a sentence of the game's, the site's own words keep to its glossary, the ${players.size} scripts that play the page hold no label of the game, the site's hook table holds no name of the game's, every hook of the game is drawn by a screen, and the play-through reads every fact as data`);
}
