// Holds Officemania's place on the games shelf to the game: the synced facts are the copy the sync
// wrote (not edited here), they have the shape the site reads, and every mini-game the game lists has
// its line in the rulebook, with no line left for a mini-game that is gone. The game's own source
// under src/lib/games/officemania/ is held the same way: every file is the one the sync recorded,
// none is missing and none was added here.
//   npx tsx scripts/games/officemania-check.ts             check the site
//   npx tsx scripts/games/officemania-check.ts --selftest  plant each breakage and prove it is caught
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { JOB_KINDS } from '../../src/data/officemania';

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

const text = readFileSync(here(COPY), 'utf8');
const lock: unknown = JSON.parse(readFileSync(here(LOCK), 'utf8'));
const engine = engineFiles();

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
  const clean = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock)];
  if (clean.length) console.log(`MISSED: the site as it stands should pass, but: ${clean.join('; ')}`);
  if (missed || clean.length) {
    console.error('officemania:selftest: exit 1: a breakage was not caught');
    process.exit(1);
  }
  console.log(`officemania:selftest: exit 0 OK: ${cases.length + engineCases.length} breakages caught, and the site as it stands passes`);
} else {
  const found = [...problems(text, lock, JOB_KINDS), ...engineProblems(engine, lock)];
  for (const p of found) console.error(`officemania: ${p}`);
  if (found.length) process.exit(1);
  console.log(`officemania: exit 0 OK: the shelf copy and the ${engine.size} files of the game are the ones synced, and all ${JOB_KINDS.length} mini-games have their line`);
}
