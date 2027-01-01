// Compare every synced copy on the site with its original, in one run. Each sync already has a compare
// mode; nothing ran them together, so a copy could fall behind its original for weeks unseen (six had, on
// 28 December 2026). This runs each in compare mode and never writes: a difference is fixed by that sync.
//
//   npm run sync:check -- --vault <experience-vault> --kit <frontend-kit> [--officemania <officemania>]
//   npm run sync:selftest
//
// Exit 0: every sync that was given its source agrees. 1: one differs or could not compare (its own last
// line says which). 2: usage. A source that was not given is listed as not compared and does not pass.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const SITE = fileURLToPath(new URL('../../', import.meta.url));

/** from: which checkout holds the original. args: how that sync is asked to compare, given the checkout. */
const positional = (path) => [path, '--check'];
const flagged = (path) => ['--vault', path];
export const SYNCS = [
  { name: 'figure:sync', from: 'vault', args: positional },
  { name: 'design-system:sync', from: 'vault', args: positional },
  { name: 'library-art:sync', from: 'vault', args: positional },
  { name: 'pen-and-ink:sync', from: 'vault', args: positional },
  { name: 'lettering:sync', from: 'vault', args: positional },
  { name: 'drawing:sync', from: 'vault', args: positional },
  { name: 'blueprint:sync', from: 'vault', args: positional },
  { name: 'skills:sync', from: 'vault', args: positional },
  { name: 'library:sync', from: 'vault', args: flagged },
  { name: 'lessons:sync', from: 'vault', args: flagged },
  { name: 'radar:sync', from: 'vault', args: flagged },
  { name: 'formats:sync', from: 'vault', args: flagged },
  { name: 'playbooks:sync', from: 'vault', args: flagged },
  { name: 'tokens:sync', from: 'kit', args: positional },
  { name: 'lego:sync', from: 'kit', args: positional },
  { name: 'hidden-parts:sync', from: 'kit', args: positional },
  { name: 'officemania:sync', from: 'officemania', args: positional },
];

const lastLine = (text) => text.trim().split('\n').filter(Boolean).pop() ?? '';

/** run(name, args) -> { status, output }. -> one row per sync: same, differs (with the sync's last line) or skipped. */
export function compareAll(sources, syncs, run) {
  return syncs.map(({ name, from, args }) => {
    const path = sources[from];
    if (!path) return { name, from, state: 'skipped', note: `no --${from} given` };
    const { status, output } = run(name, args(path));
    return { name, from, state: status === 0 ? 'same' : 'differs', note: lastLine(output).slice(0, 160) };
  });
}

/** Every "<x>:sync" script of package.json must be in SYNCS, so a new sync cannot be left out of the run. */
export function unlisted(scripts, syncs) {
  const listed = new Set(syncs.map(({ name }) => name));
  return Object.keys(scripts).filter((name) => name.endsWith(':sync') && !listed.has(name));
}

function npmRun(name, args) {
  const result = spawnSync('npm', ['run', '--silent', name, '--', ...args], { cwd: SITE, encoding: 'utf8' });
  return { status: result.status ?? 1, output: `${result.stdout ?? ''}\n${result.stderr ?? ''}` };
}

function selftest() {
  const syncs = [
    { name: 'a:sync', from: 'vault', args: positional },
    { name: 'b:sync', from: 'vault', args: flagged },
    { name: 'c:sync', from: 'kit', args: positional },
  ];
  const calls = [];
  const run = (name, args) => {
    calls.push([name, ...args]);
    return name === 'b:sync' ? { status: 1, output: 'noise\nb differs: x.md\n' } : { status: 0, output: 'ok' };
  };
  const rows = compareAll({ vault: '/v' }, syncs, run);
  assert.deepEqual(rows.map(({ state }) => state), ['same', 'differs', 'skipped']);
  assert.equal(rows[1].note, 'b differs: x.md');
  assert.deepEqual(calls, [
    ['a:sync', '/v', '--check'],
    ['b:sync', '--vault', '/v'],
  ]);
  assert.ok(calls.every((call) => !call.includes('--write')), 'a compare never writes');
  assert.deepEqual(unlisted({ 'a:sync': '', 'z:sync': '', build: '' }, syncs), ['z:sync']);
  const scripts = JSON.parse(readFileSync(`${SITE}package.json`, 'utf8')).scripts;
  assert.deepEqual(unlisted(scripts, SYNCS), [], 'a sync in package.json is missing from SYNCS');
  for (const { name } of SYNCS) assert.ok(scripts[name], `${name} is in SYNCS but not in package.json`);
  console.log(`Sync check selftest: same, differs, a source not given, compare-only calls and ${SYNCS.length} listed syncs passed.`);
}

function main(argv) {
  if (argv.includes('--selftest')) return selftest();
  const sources = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, '');
    if (!['vault', 'kit', 'officemania'].includes(key) || !argv[i + 1]) {
      console.error('usage: npm run sync:check -- --vault <path> --kit <path> [--officemania <path>]');
      process.exit(2);
    }
    sources[key] = argv[i + 1];
  }
  if (!Object.keys(sources).length) {
    console.error('usage: npm run sync:check -- --vault <path> --kit <path> [--officemania <path>]');
    process.exit(2);
  }
  const rows = compareAll(sources, SYNCS, npmRun);
  for (const { name, state, note } of rows) console.log(`${state.padEnd(8)} ${name.padEnd(20)} ${state === 'same' ? '' : note}`);
  const count = (state) => rows.filter((row) => row.state === state).length;
  console.log(`sync check: ${count('same')} the same, ${count('differs')} differ or could not compare, ${count('skipped')} not compared`);
  if (count('differs') || count('skipped')) process.exitCode = 1;
}

main(process.argv.slice(2));
