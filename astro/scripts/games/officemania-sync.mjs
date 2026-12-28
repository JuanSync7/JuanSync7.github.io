// Bring Officemania in from its one source, the game's own repository (JuanSync7/officemania, private,
// so the site cannot install it):
//   1. shelf/officemania.json, the facts the game writes from its config and rules (`npm run shelf`
//      there), into src/data/games/officemania-shelf.json. The site writes its card and rulebook
//      around those facts (src/data/officemania.ts) and never types one of its numbers.
//   2. The game itself, unchanged, into src/lib/games/officemania/: its rules (src/engine), its room
//      (src/room), its bots (src/bots), its config and glossary, the three files of its page that
//      hold no screen (web/src/sessions.ts, lines.ts, read.ts) and every word its page shows
//      (web/src/words/, beside sessions.ts, which imports ./words/start.ts). The site's page draws
//      its own screens around them (src/components/games/officemania/), holds no rule, and types
//      none of the game's sentences: it imports them.
// Every copy's hash is recorded in officemania.lock.json, so officemania:check fails when a copy was
// edited, added or removed here. A rule or a word changes in the game, then is synced.
//   npm run officemania:sync -- <officemania checkout>          copy, record, then run officemania:check
//   npm run officemania:sync -- <officemania checkout> --check  fail if a copy differs from the game's
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [game, flag] = process.argv.slice(2);
if (!game) {
  console.error('usage: npm run officemania:sync -- <path to officemania> [--check]');
  process.exit(2);
}
const here = (p) => new URL(`../../${p}`, import.meta.url).pathname;
const COPY = 'src/data/games/officemania-shelf.json';
const ENGINE = 'src/lib/games/officemania';
const LOCK = 'scripts/games/officemania.lock.json';
/** What is copied: whole folders of source, and single files. Paths are the game's own, kept under ENGINE. */
const FOLDERS = ['src/engine', 'src/room', 'src/bots', 'web/src/words'];
const FILES = ['config/game.json', 'config/names.json', 'config/glossary.json', 'web/src/sessions.ts', 'web/src/lines.ts', 'web/src/read.ts', 'web/src/hooks.ts'];
const NAME = /^[A-Za-z0-9._-]+$/;
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const fail = (why) => {
  console.error(`officemania: ${why}. Nothing was written.`);
  process.exit(1);
};

/** Every file under a folder of the game, as paths from the game's root. A link or an odd name stops the run. */
function walk(rel) {
  const out = [];
  for (const name of readdirSync(join(game, rel)).sort()) {
    const path = `${rel}/${name}`;
    const stat = lstatSync(join(game, path));
    if (!NAME.test(name) || stat.isSymbolicLink()) fail(`${path} is a link or has a name outside letters, digits, ".", "_" and "-"`);
    if (stat.isDirectory()) out.push(...walk(path));
    else if (/\.(ts|json)$/.test(name)) out.push(path);
    else fail(`${path} is neither TypeScript nor JSON`);
  }
  return out;
}

let shelf;
const sources = new Map();
let version;
try {
  shelf = readFileSync(join(game, 'shelf/officemania.json'));
  const facts = JSON.parse(shelf.toString('utf8'));
  if (facts.schema !== 'game-shelf/1' || facts.id !== 'officemania') throw new Error('shelf/officemania.json is not an Officemania shelf file');
  version = JSON.parse(readFileSync(join(game, 'package.json'), 'utf8')).version;
  if (facts.version !== version) throw new Error(`the shelf file is for ${facts.version} and the game is ${version}: run "npm run shelf" in the game first`);
  for (const path of [...FOLDERS.flatMap(walk), ...FILES]) sources.set(path, readFileSync(join(game, path)));
} catch (e) {
  fail(`cannot read the game at ${game}: ${e.message}`);
}

if (flag === '--check') {
  const differs = [];
  const same = (path, bytes) => {
    try {
      return bytes.equals(readFileSync(here(path)));
    } catch {
      return false;
    }
  };
  if (!same(COPY, shelf)) differs.push(COPY);
  for (const [path, bytes] of sources) if (!same(`${ENGINE}/${path}`, bytes)) differs.push(`${ENGINE}/${path}`);
  if (differs.length) {
    console.error(`officemania: ${differs.length} of the copies differ from the game's (${differs.slice(0, 5).join(', ')}). Run the sync without --check.`);
    process.exit(1);
  }
  console.log(`officemania: the shelf file and all ${sources.size} files of the game match ${version}`);
} else {
  let commit = null;
  try {
    commit = execFileSync('git', ['-C', game, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    commit = null;
  }
  writeFileSync(here(COPY), shelf);
  // The folder is the game's alone, so what the game no longer has goes with it.
  rmSync(here(ENGINE), { recursive: true, force: true });
  const files = {};
  for (const [path, bytes] of sources) {
    mkdirSync(dirname(here(`${ENGINE}/${path}`)), { recursive: true });
    writeFileSync(here(`${ENGINE}/${path}`), bytes);
    files[path] = sha(bytes);
  }
  const lock = {
    copy: COPY,
    from: 'JuanSync7/officemania shelf/officemania.json',
    version,
    sha256: sha(shelf),
    engine: { folder: ENGINE, from: 'JuanSync7/officemania', commit, files },
  };
  writeFileSync(here(LOCK), `${JSON.stringify(lock, null, 2)}\n`);
  console.log(`officemania: synced the shelf file and ${sources.size} files of the game for ${version}; now run officemania:check`);
}
