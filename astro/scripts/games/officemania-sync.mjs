// Bring Officemania's facts in from its one source, the game's own repository (JuanSync7/officemania):
// shelf/officemania.json, which the game writes from its config and rules (`npm run shelf` there), into
// src/data/games/officemania-shelf.json. The site writes its card and rulebook around those facts
// (src/data/officemania.ts) and never types one of its numbers. The copy's hash is recorded beside it, so
// officemania:check fails when the copy was edited here. A fact changes in the game, then is synced.
//   npm run officemania:sync -- <officemania checkout>          copy, record, then run officemania:check
//   npm run officemania:sync -- <officemania checkout> --check  fail if the copy differs from the game's
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [game, flag] = process.argv.slice(2);
if (!game) {
  console.error('usage: npm run officemania:sync -- <path to officemania> [--check]');
  process.exit(2);
}
const here = (p) => new URL(`../../${p}`, import.meta.url).pathname;
const COPY = 'src/data/games/officemania-shelf.json';
const LOCK = 'scripts/games/officemania.lock.json';
let source;
try {
  source = readFileSync(join(game, 'shelf/officemania.json'));
  const facts = JSON.parse(source.toString('utf8'));
  if (facts.schema !== 'game-shelf/1' || facts.id !== 'officemania') throw new Error('not an Officemania shelf file');
} catch (e) {
  console.error(`officemania: cannot read ${join(game, 'shelf/officemania.json')}: ${e.message}. Nothing was written.`);
  process.exit(1);
}
if (flag === '--check') {
  let same = false;
  try {
    same = source.equals(readFileSync(here(COPY)));
  } catch {
    same = false;
  }
  if (!same) {
    console.error(`officemania: ${COPY} differs from the game's shelf/officemania.json. Run the sync without --check.`);
    process.exit(1);
  }
  console.log(`officemania: ${COPY} matches the game's shelf file`);
} else {
  writeFileSync(here(COPY), source);
  const { version } = JSON.parse(source.toString('utf8'));
  writeFileSync(here(LOCK), `${JSON.stringify({ copy: COPY, from: 'JuanSync7/officemania shelf/officemania.json', version, sha256: createHash('sha256').update(source).digest('hex') }, null, 2)}\n`);
  console.log(`officemania: synced the shelf file for ${version}; now run officemania:check`);
}
