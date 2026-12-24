/**
 * The repo radar is written in the experience vault and reaches the site through this script, which copies
 * only what the vault marks public and refuses anything else.
 *
 *   node scripts/radar/sync.mjs --vault PATH           compare; exit 1 when the site differs
 *   node scripts/radar/sync.mjs --vault PATH --write   write the differing pieces and the ledger
 *   node scripts/radar/sync.mjs --selftest             each refusal still refuses (selftest.mjs)
 *
 * A piece is the vault's Site/Radar/<id>.md: one fenced "json radar-public" record, the body between the
 * "%% piece-body %%" and "%% piece-private %%" lines, then the private trail, which is never copied. Only a
 * published piece is selected; it becomes src/content/radar/<id>.md. The ledger (the days, their sources and
 * picks) is src/data/radar/ledger.json: the vault's own command prints it (repo_radar.py public) and
 * ledger.mjs reads it a second time. The pieces and the ledger must tell one story, and all of it is valid
 * before anything is written. Nothing is repaired, stripped or deleted, a file the sync did not write is
 * never replaced, and a refusal does not quote the note. Run it again whenever the vault publishes a piece.
 */
import { execFile } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { lstat, mkdir, open, readFile, readdir, rename, rm } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { readRegistry } from '../lessons/taxonomy.mjs';
import { SCHEMA, publicLedger } from './ledger.mjs';
import { EMITTED, FENCE, OPTIONAL, STATUSES, SYNCED, checkBody, checkFields, crossCheck, isRecord, readScenes, render, strictJson } from './rules.mjs';

export const MARKER = FENCE + 'json radar-public';
export const BODY = '%% piece-body %%';
export const PRIVATE = '%% piece-private %%';
export const FIELDS = ['id', 'kind', 'day', 'title', 'summary', 'category', 'tags', 'repo', 'verdict', 'figure', 'status'];
export const PIECES = ['src', 'content', 'radar'];
export const LEDGER = ['src', 'data', 'radar', 'ledger.json'];
const NOTES = ['Site', 'Radar'];
const FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parsePiece(source, id, registry, scenes) {
  if (!FILE.test(id)) throw new Error('Invalid piece file name: ' + id);
  const lines = source.split('\n');
  const at = (marker) => lines.flatMap((line, i) => (line === marker ? [i] : []));
  const [starts, bodies, privates] = [at(MARKER), at(BODY), at(PRIVATE)];
  if (starts.length !== 1) throw new Error(id + ': expected exactly one public record');
  const end = lines.indexOf(FENCE, starts[0] + 1);
  if (end < 0) throw new Error(id + ': unclosed public record');
  if (bodies.length !== 1 || privates.length !== 1 || !(end < bodies[0] && bodies[0] < privates[0])) {
    throw new Error(id + ': expected the record, then one body marker, then one private marker');
  }
  if (lines.slice(end + 1, bodies[0]).some((line) => line.trim())) throw new Error(id + ': text between the record and the body');
  let record;
  try { record = strictJson(lines.slice(starts[0] + 1, end).join('\n')); }
  catch (error) { throw new Error(id + (error.message.includes('twice') ? ': the public record gives a field twice' : ': the public record is not JSON')); }
  if (!isRecord(record)) throw new Error(id + ': expected an object');
  if (Object.keys(record).some((key) => !FIELDS.includes(key))) throw new Error(id + ': unknown public field');
  for (const key of FIELDS) if (!(key in record) && !(Object.hasOwn(OPTIONAL, record.kind) ? OPTIONAL[record.kind] : []).includes(key)) throw new Error(id + ': missing ' + key);
  if (record.id !== id) throw new Error(id + ': the id is not the file name');
  if (!STATUSES.includes(record.status)) throw new Error(id + ': unknown status');
  checkFields(record, id, registry, scenes);
  const body = lines.slice(bodies[0] + 1, privates[0]);
  while (body.length && !body[0].trim()) body.shift();
  while (body.length && !body[body.length - 1].trim()) body.pop();
  checkBody(body.join('\n'), id);
  const data = Object.fromEntries(EMITTED.filter((key) => key === 'date' || key in record).map((key) => [key, record[key === 'date' ? 'day' : key]]));
  return { data, body: body.join('\n'), status: record.status };
}

async function regularText(path) {
  if (!(await lstat(path)).isFile()) throw new Error('Expected a regular file: ' + path);
  return readFile(path, 'utf8');
}

async function existing(path) {
  try { return await regularText(path); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return undefined;
}

/** Written beside the file and moved over it, so a write that fails half way leaves the old file whole. The
 *  draft is made new ('wx'): anything already standing at its name, a link included, stops the write. */
async function put(target, text) {
  await mkdir(dirname(target), { recursive: true });
  const draft = target + '.' + process.pid + '.tmp';
  const handle = await open(draft, 'wx');
  try {
    try { await handle.writeFile(text, 'utf8'); }
    finally { await handle.close(); }
    await rename(draft, target);
  } finally { await rm(draft, { force: true }); }
}

/** Runs the vault's own command. Its messages name notes and fields, never the text it stopped, so they are shown. */
export async function fromVault(vault) {
  const script = join(vault, '_scripts', 'repo_radar.py');
  if (!(await lstat(script)).isFile()) throw new Error('no repo_radar.py in ' + vault);
  try {
    const { stdout } = await promisify(execFile)('python3', ['-B', script, 'public'], { maxBuffer: 1 << 26, encoding: 'buffer' });
    return stdout;
  } catch (error) {
    const said = String(error.stderr ?? '').trim().split('\n').slice(-3).join(' | ');
    throw new Error('the vault did not give a ledger (exit ' + error.code + '): ' + said);
  }
}

/** read() gives the vault's ledger. -> what was selected, what differs, what was written. */
export async function synchronize(read, vault, site, write) {
  const registryPath = join(vault, 'Site', 'lesson-taxonomy.json');
  const registry = await readRegistry(registryPath);
  if (await existing(join(site, 'src', 'config', 'lesson-taxonomy.json')) !== await regularText(registryPath)) {
    throw new Error('The site copy of the taxonomy differs from the vault: run lessons:sync first');
  }
  const scenes = await readScenes(site);
  const source = join(vault, ...NOTES);
  const target = join(site, ...PIECES);
  if (!(await lstat(source)).isDirectory()) throw new Error('Expected a piece directory: ' + source);
  const selected = new Map();
  const skipped = [];
  for (const name of (await readdir(source)).filter((file) => file.endsWith('.md') && file !== 'README.md').sort()) {
    const id = basename(name, '.md');
    const piece = parsePiece(await regularText(join(source, name)), id, registry, scenes);
    if (piece.status === 'published') selected.set(id, piece);
    else skipped.push(id);
  }
  let onSite = [];
  try { onSite = (await readdir(target)).filter((file) => file.endsWith('.md')).map((file) => basename(file, '.md')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  for (const id of onSite) {
    if (skipped.includes(id)) throw new Error(id + ': not published in the vault but present on the site; remove it there in a reviewed change');
    if (!selected.has(id)) throw new Error(id + ': on the site but not a piece of the vault; remove it there in a reviewed change');
  }
  if (!selected.size) throw new Error('No published piece selected; refusing an empty check');
  const { ledger, text } = publicLedger(await read());
  crossCheck(new Map([...selected].map(([id, piece]) => [id, piece.data])), ledger);
  const drift = [];
  for (const [id, piece] of selected) {
    const expected = render(piece);
    const actual = await existing(join(target, id + '.md'));
    if (actual === expected) continue;
    if (write && actual !== undefined && actual.split('\n')[1] !== SYNCED) throw new Error(id + ': the site file was written by hand and needs a reviewed migration before replacement');
    drift.push({ path: join(target, id + '.md'), id, expected });
  }
  const ledgerPath = join(site, ...LEDGER);
  const held = await existing(ledgerPath);
  if (held !== undefined) {
    let old;
    try { old = JSON.parse(held); } catch { old = null; }
    if (!isRecord(old) || old.schema !== SCHEMA) throw new Error('src/data/radar/ledger.json is not a ledger this sync wrote; it is not replaced');
  }
  if (held !== text) drift.push({ path: ledgerPath, id: 'ledger', expected: text });
  // The whole batch is valid before anything is written. The ledger goes last, so a write cut short leaves a
  // ledger that names no piece the site lacks.
  if (write) for (const { path, expected } of drift) await put(path, expected);
  return { selected: selected.size, skipped, days: ledger.days.length, drift: drift.map(({ id }) => id), written: write ? drift.length : 0 };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--selftest') return (await import('./selftest.mjs')).selftest();
  let vault;
  let write = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--vault' && args[i + 1] && !vault) vault = resolve(args[++i]);
    else if (args[i] === '--write' && !write) write = true;
    else throw new Error('Usage: node scripts/radar/sync.mjs --vault PATH [--write] | --selftest');
  }
  if (!vault) throw new Error('A vault checkout is required: --vault PATH');
  const result = await synchronize(() => fromVault(vault), vault, fileURLToPath(new URL('../../', import.meta.url)), write);
  console.log(JSON.stringify(result));
  if (!write && result.drift.length) process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main().catch((error) => { console.error('Radar sync refused: ' + error.message); process.exitCode = 1; });
}
