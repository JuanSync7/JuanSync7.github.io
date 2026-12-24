/**
 * The radar as the site holds it, checked with no vault (CI never reads one): every file of
 * src/content/radar is exactly what the sync writes and classified in the taxonomy; src/data/radar/ledger.json
 * is exactly a ledger the sync writes; each day has one main piece, every search report and further article
 * has a main piece that day, every ledger day has its pieces and every piece its ledger day; and the old
 * addresses forward to pieces that exist.
 *
 *   node scripts/radar/check.mjs               npm run radar:check
 *   node scripts/radar/check.mjs --dist [DIR]  npm run radar:pages, after a build: every piece has its page,
 *                                              every old address forwards to one, and no script carries the
 *                                              ledger to the reader (DIR defaults to dist)
 *
 * The refusals of both are proved by radar:selftest.
 *
 * src/data/radar-legacy.json is frozen: the addresses the radar's write-ups had under /trackers/releases/
 * before the radar had pages of its own, each built as a forwarding page (astro.config.mjs). Every main piece
 * up to LAST_OLD_DAY has one, and no later piece ever gets one.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRegistry } from '../lessons/taxonomy.mjs';
import { SCHEMA, publicLedger } from './ledger.mjs';
import { crossCheck, isRecord, parseSiteFile, readScenes } from './rules.mjs';

/** The last day a write-up was published at its old address. */
export const LAST_OLD_DAY = '2026-12-02';
export const LEGACY = ['src', 'data', 'radar-legacy.json'];
/** Where the write-ups and the daily snapshots were before the vault owned them; they must not come back. */
export const OLD_PLACES = [['src', 'content', 'releases', 'repo-radar'], ['src', 'data', 'trackers', 'radar']];
const OLD = '/trackers/releases/repo-radar/';
const oldAddress = (id) => OLD + id + '/';
const address = (id) => '/radar/' + id + '/';

async function text(path) {
  if (!(await lstat(path)).isFile()) throw new Error('Expected a regular file: ' + path);
  return readFile(path, 'utf8');
}

function checkLegacy(legacy, pieces) {
  if (!isRecord(legacy) || !Array.isArray(legacy.forwards)) throw new Error('radar-legacy.json holds no list of forwards');
  const forwarded = new Set();
  for (const forward of legacy.forwards) {
    if (!isRecord(forward) || Object.keys(forward).sort().join() !== 'from,to') throw new Error('radar-legacy.json: a forward is not one from and one to');
    const id = [...pieces.keys()].find((piece) => oldAddress(piece) === forward.from);
    const piece = pieces.get(id);
    if (!piece || piece.kind !== 'main' || piece.day > LAST_OLD_DAY) throw new Error('radar-legacy.json: a forward from an address no write-up had');
    if (forward.to !== address(id)) throw new Error(id + ': its old address does not forward to its page');
    if (forwarded.has(id)) throw new Error(id + ': its old address is forwarded twice');
    forwarded.add(id);
  }
  for (const [id, piece] of pieces) {
    if (piece.kind === 'main' && piece.day <= LAST_OLD_DAY && !forwarded.has(id)) throw new Error(id + ': its old address no longer forwards');
  }
  return forwarded.size;
}

/** -> the pieces by id and the ledger of a sound radar; throws on the first thing that is not. */
async function readSite(site) {
  const registry = await readRegistry(join(site, 'src', 'config', 'lesson-taxonomy.json'));
  const scenes = await readScenes(site);
  const folder = join(site, 'src', 'content', 'radar');
  const pieces = new Map();
  for (const name of (await readdir(folder)).sort()) {
    if (!name.endsWith('.md')) throw new Error('src/content/radar holds a file that is not a piece');
    const id = basename(name, '.md');
    pieces.set(id, parseSiteFile(await text(join(folder, name)), id, registry, scenes).data);
  }
  if (!pieces.size) throw new Error('No radar piece checked');
  const held = await text(join(site, 'src', 'data', 'radar', 'ledger.json'));
  const { ledger, text: expected } = publicLedger(held);
  if (held !== expected) throw new Error('src/data/radar/ledger.json is not as the sync writes it');
  crossCheck(pieces, ledger);
  for (const place of OLD_PLACES) {
    const found = await lstat(join(site, ...place)).catch((error) => { if (error.code !== 'ENOENT') throw error; });
    if (found) throw new Error(place.join('/') + ' is back: the radar is written in the vault and synced');
  }
  const legacy = JSON.parse(await text(join(site, ...LEGACY)));
  checkLegacy(legacy, pieces);
  return { pieces, ledger, legacy };
}

/** -> the counts of a sound radar; throws on the first thing that is not. */
export async function checkSite(site) {
  const { pieces, ledger, legacy } = await readSite(site);
  return { pieces: pieces.size, days: ledger.days.length, forwards: legacy.forwards.length };
}

const built = (dist, at) => join(dist, at, 'index.html');
const filesOf = (dir, end) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? filesOf(path, end) : name.endsWith(end) ? [path] : [];
});

/** The built site -> [what is wrong]: a piece without its page, an old address that does not forward to one,
 *  a page that still points a reader at an old address, or a script that carries the whole ledger to the
 *  reader (a module an island imports has imported src/data/radar-ledger.ts: the ledger grows every day, and
 *  a page needs only the rows it is given). The ledger is known in a script by its schema name. */
export function distProblems(dist, ids, legacy) {
  const problems = [];
  for (const id of ids) if (!existsSync(built(dist, address(id)))) problems.push(address(id) + ' was not built');
  const sitemap = existsSync(join(dist, 'sitemap-0.xml')) ? readFileSync(join(dist, 'sitemap-0.xml'), 'utf8') : null;
  if (sitemap === null) problems.push('sitemap-0.xml was not built');
  const forwarders = new Set();
  for (const { from, to } of legacy.forwards) {
    forwarders.add(built(dist, from));
    if (!existsSync(built(dist, from))) { problems.push(from + ' no longer answers'); continue; }
    const html = readFileSync(built(dist, from), 'utf8');
    // Astro writes the forwarding address in full (the configured site, then the path).
    const refresh = html.match(/<meta http-equiv="refresh" content="0; ?url=([^"]+)"/)?.[1];
    if (!refresh || new URL(refresh, 'https://site.invalid').pathname !== to) problems.push(from + ' does not forward to ' + to);
    if (!existsSync(built(dist, to))) problems.push(from + ' forwards to ' + to + ', which was not built');
    if (sitemap?.includes(from + '</loc>')) problems.push(from + ' is a forwarder but is in the sitemap');
  }
  for (const file of existsSync(dist) ? filesOf(dist, '.html') : []) {
    if (!forwarders.has(file) && readFileSync(file, 'utf8').includes('href="' + OLD)) problems.push(file.slice(dist.length) + ' links to an old radar address');
  }
  for (const file of existsSync(dist) ? filesOf(dist, '.js') : []) {
    if (readFileSync(file, 'utf8').includes(SCHEMA)) problems.push(file.slice(dist.length) + ' carries the radar ledger to the reader');
  }
  return problems;
}

/** What a run says when all is sound; throws with what is not. args are the command line's. */
export async function main(args, site) {
  if (args[0] === '--dist' && args.length <= 2) {
    const { pieces, legacy } = await readSite(site);
    const problems = distProblems(resolve(args[1] ?? join(site, 'dist')), [...pieces.keys()], legacy);
    if (problems.length) throw new Error(problems.join('\n  '));
    return 'Radar pages: ' + pieces.size + ' pieces built, ' + legacy.forwards.length + ' old addresses forward, no old links.';
  }
  if (args.length) throw new Error('Usage: node scripts/radar/check.mjs [--dist [DIR]]');
  const { pieces, days, forwards } = await checkSite(site);
  return 'Radar: ' + pieces + ' pieces over ' + days + ' days, each day with its main piece and its ledger; ' + forwards + ' old addresses forward.';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(await main(process.argv.slice(2), fileURLToPath(new URL('../../', import.meta.url))));
  } catch (error) {
    console.error('Radar check refused: ' + error.message);
    process.exitCode = 1;
  }
}
