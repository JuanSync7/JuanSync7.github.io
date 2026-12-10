/**
 * What a radar piece is on the site: the fields it may carry, what its body may hold, and the file the
 * sync writes for it. The sync (sync.mjs) judges a vault note with these rules before it writes; the check
 * (check.mjs) judges the written files with the same rules, with no vault. A refusal names a piece and a
 * field, never the text it stopped.
 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { validateClassification } from '../lessons/taxonomy.mjs';

export const KINDS = ['main', 'search', 'sub'];
export const VERDICTS = ['use', 'study', 'watch', 'skip'];
/** A main piece's figure is its own hidden-line scene, named by the piece's id: the file
 *  src/figures/kit/radar/<id>.ts (the owner's ruling of 9 December 2026, a fresh scene each day; every day back
 *  to the first has had its own since 10 December 2026). The six shared scenes of the home page's cards (the
 *  experience-icon figure), which main pieces named before, are refused by name, on any day. A search report
 *  and a further article have no figure: the site shows none for them. */
export const SHARED_FIGURES = ['adoption', 'knowledge', 'measurement', 'agents', 'platform', 'visibility'];
export const SCENES = ['src', 'figures', 'kit', 'radar'];
export const STATUSES = ['draft', 'published', 'withdrawn'];
/** The first frontmatter line of a file the sync wrote: it replaces no file without it. */
export const SYNCED = '# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.';
/** What reaches the site file, in order. id is the file name, status the selection. */
export const EMITTED = ['title', 'summary', 'date', 'day', 'kind', 'category', 'tags', 'repo', 'verdict', 'figure'];
const REPO_FIELDS = ['repo', 'verdict'];
/** The fields a piece of each kind may leave out. */
export const OPTIONAL = { main: [], search: [...REPO_FIELDS, 'figure'], sub: ['figure'] };

export const FENCE = '```';
export const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const PIECE_ID = /^(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MARKUP = /[<>&]/;
// Characters a reader cannot see (the rule of scripts/playbooks/cards.mjs): controls, formats, half of a
// pair, the ones a browser draws as nothing, and any white space but the plain space.
const UNSEEN = /[\p{Cc}\p{Cf}\p{Cs}\p{Default_Ignorable_Code_Point}\u2800]|(?! )\s/u;
const PRIVATE_MARKS = /\[\[|%%|\]\(/;
// What only the vault's reader could follow: the vault by name, a rule id, a folder of notes.
const PRIVATE_NAMES = [/(?<![\p{L}\p{N}_])vault(?![\p{L}\p{N}_])/iu, /(?<![\w-])R-[A-Z]+-\d+(?![\w-])/, /(?<!\w)(?:Notes|Chats|System|Dashboards|_scripts|_sources)\//];

export const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
export const isDay = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
export const namesPrivate = (value) => PRIVATE_NAMES.some((rule) => rule.test(value));

/** What is wrong with one line of plain text, or nothing: trimmed, one line, no markup, link or comment mark. */
export function plainText(value) {
  if (typeof value !== 'string' || !value || value !== value.trim()) return 'is not text';
  if (PRIVATE_MARKS.test(value)) return 'holds a link or a comment mark';
  if (MARKUP.test(value) || UNSEEN.test(value)) return 'holds markup or a character a reader cannot see';
  return undefined;
}

/** What is wrong with one public line of text, or nothing: plain text that is readable on its own. */
export function plain(value) {
  return plainText(value) ?? (namesPrivate(value) ? 'names what the site\'s reader cannot see' : undefined);
}

/** JSON.parse keeps the last of two fields with one name, which would repair the text by dropping the other.
 *  A value holds a known number of strings (its keys and its texts), so one more means a field came twice. */
export function strictJson(text) {
  const data = JSON.parse(text);
  const count = (value) => {
    if (typeof value === 'string') return 1;
    if (Array.isArray(value)) return value.reduce((sum, item) => sum + count(item), 0);
    if (isRecord(value)) return Object.entries(value).reduce((sum, [, item]) => sum + 1 + count(item), 0);
    return 0;
  };
  if ((text.match(/"(?:[^"\\]|\\.)*"/g) ?? []).length !== count(data)) throw new SyntaxError('a field is given twice');
  return data;
}

/** The ids of the radar scenes the site holds: each file of src/figures/kit/radar named by a piece id.
 *  hidden-line:check holds every one to be listed in that folder's list.ts, so the build bakes it. */
export async function readScenes(site) {
  let names = [];
  try { names = await readdir(join(site, ...SCENES)); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return new Set(names.filter((name) => name.endsWith('.ts')).map((name) => name.slice(0, -3)).filter((id) => PIECE_ID.test(id)));
}

/** What a piece's figure must be: see SHARED_FIGURES. scenes: readScenes. */
function checkFigure(data, id, scenes) {
  if (data.kind !== 'main') {
    if ('figure' in data) throw new Error(id + ': only a main piece has a figure');
    return;
  }
  if (!('figure' in data)) throw new Error(id + ': missing figure');
  if (data.figure === id) {
    if (!scenes.has(id)) throw new Error(id + ': its figure names no scene in src/figures/kit/radar');
    return;
  }
  if (SHARED_FIGURES.includes(data.figure)) throw new Error(id + ': its figure is a shared scene of the home page; a main piece names its own scene, its id');
  throw new Error(id + ': its figure is not its own scene, its id');
}

/** The fields of one piece, as the note's record gives them or as the site file holds them. */
export function checkFields(data, id, registry, scenes) {
  const search = data.kind === 'search';
  for (const key of ['title', 'summary']) {
    const wrong = plain(data[key]);
    if (wrong) throw new Error(id + ': ' + key + ' ' + wrong);
  }
  if (!KINDS.includes(data.kind)) throw new Error(id + ': unknown kind');
  const match = PIECE_ID.exec(id);
  if (!isDay(data.day) || !match || match[1] !== data.day) throw new Error(id + ': the name is not its day, a hyphen and lower-case words');
  if ((id === data.day + '-search') !== search) throw new Error(id + ': only a search report is named <day>-search, and it always is');
  validateClassification(data, registry, id);
  if (search && REPO_FIELDS.some((key) => key in data)) throw new Error(id + ': a search report names no repo and no verdict');
  if (!search && (typeof data.repo !== 'string' || !REPO.test(data.repo))) throw new Error(id + ': repo is not owner/name');
  if (!search && !VERDICTS.includes(data.verdict)) throw new Error(id + ': unknown verdict');
  checkFigure(data, id, scenes);
}

// A code fence as CommonMark reads one: up to three spaces, then three or more backticks or tildes.
const FENCE_OPEN = /^( {0,3})(`{3,}|~{3,})([\s\S]*)$/;
// An address the renderer turns into a link by itself.
const BARE_LINK = /(?<![\p{L}\p{N}_])http:\/\/|(?<![\p{L}\p{N}_./-])www\./iu;
const LINK_TARGET = /\]\(\s*<?([^)\s>]*)/g;
const REFERENCE_TARGET = /^\s*\[[^\]]*\]:\s*<?(\S*)/g;
const PRIVATE_HEADING = /^ {0,3}#+\s*PRIVATE(?![\p{L}\p{N}_])/iu;

/** [indent, fence] when the line opens a code fence; a backtick fence whose info string holds a backtick is prose. */
function opensFence(line) {
  const found = FENCE_OPEN.exec(line);
  if (!found || (found[2][0] === '`' && found[3].includes('`'))) return undefined;
  return [found[1], found[2]];
}

/** Up to three spaces, at least as many of the open fence's character, then only spaces or tabs. */
function closesFence(line, fence) {
  const found = FENCE_OPEN.exec(line);
  return Boolean(found) && found[2][0] === fence[0] && found[2].length >= fence.length && /^[ \t]*$/.test(found[3]);
}

/** The line with its code spans blanked, read as CommonMark does: a run of n backticks opens a span that the
 *  next run of exactly n closes, and a backslash-escaped backtick opens nothing. Undefined when a run is not
 *  closed on the line, since Markdown may close it on a later one and what follows could be either. */
function prose(line) {
  let out = '';
  let i = 0;
  while (i < line.length) {
    if (line[i] === '\\' && i + 1 < line.length) { out += line.slice(i, i + 2); i += 2; continue; }
    if (line[i] !== '`') { out += line[i]; i += 1; continue; }
    let j = i;
    while (line[j] === '`') j += 1;
    let k = j;
    let close;
    while (k < line.length && close === undefined) {
      if (line[k] !== '`') { k += 1; continue; }
      let m = k;
      while (line[m] === '`') m += 1;
      if (m - k === j - i) close = m;
      k = m;
    }
    if (close === undefined) return undefined;
    out += ' ';
    i = close;
  }
  return out;
}

/** The public body: plain Markdown that stands on its own. No vault link or comment, nothing the page would
 *  run, no markup, and every link out goes to the web. Fences and code spans are read the way the Markdown
 *  renderer reads them (and the vault's kernel), so nothing it shows as markup or a link is taken for code. */
export function checkBody(body, id) {
  let fence;
  let words = 0;
  for (const line of body.split('\n')) {
    if (fence !== undefined && closesFence(line, fence)) { fence = undefined; continue; }
    if (line.includes('[[')) throw new Error(id + ': a vault link in the public body');
    if (line.includes('%%')) throw new Error(id + ': a vault comment in the public body');
    if (namesPrivate(line)) throw new Error(id + ': the public body names what the site\'s reader cannot see');
    if (fence !== undefined) continue;
    const opened = opensFence(line);
    if (opened) {
      if (opened[0]) throw new Error(id + ': an indented code fence in the public body');
      fence = opened[1];
      continue;
    }
    words += line.split(/\s+/).filter(Boolean).length;
    const text = prose(line);
    if (text === undefined) throw new Error(id + ': a code span not closed on its line in the public body');
    if (PRIVATE_HEADING.test(line)) throw new Error(id + ': a private heading in the public body');
    if (/^\s*(import|export)\s/.test(text)) throw new Error(id + ': an import or export line in the public body');
    if (/[{}]/.test(text)) throw new Error(id + ': a brace outside code in the public body');
    const targets = [...text.matchAll(LINK_TARGET), ...text.matchAll(REFERENCE_TARGET)].map((found) => found[1]);
    if (targets.some((target) => !target.startsWith('https://')) || BARE_LINK.test(text)) throw new Error(id + ': a link that does not point at the web over https');
    if (/<[A-Za-z/!?]/.test(text)) throw new Error(id + ': markup in the public body');
  }
  if (fence !== undefined) throw new Error(id + ': an unclosed code block in the public body');
  if (!words) throw new Error(id + ': an empty public body');
}

/** The site file of one piece: the mark, each field as JSON (which YAML reads as written), then the body. */
export function render({ data, body }) {
  const front = EMITTED.filter((key) => key in data).map((key) => key + ': ' + JSON.stringify(data[key]));
  return ['---', SYNCED, ...front, '---', '', body, ''].join('\n');
}

/** A file of src/content/radar back into its fields and body; it must be exactly what render writes. */
export function parseSiteFile(text, id, registry, scenes) {
  const lines = text.split('\n');
  if (lines[0] !== '---' || lines[1] !== SYNCED) throw new Error(id + ': the site file was not written by the sync');
  const end = lines.indexOf('---', 2);
  if (end < 0) throw new Error(id + ': the site file has no closed front matter');
  const data = {};
  for (const line of lines.slice(2, end)) {
    const cut = line.indexOf(': ');
    const key = line.slice(0, cut);
    if (cut < 1 || !EMITTED.includes(key) || key in data) throw new Error(id + ': a front-matter line the sync does not write');
    try { data[key] = JSON.parse(line.slice(cut + 2)); }
    catch { throw new Error(id + ': a front-matter value that is not JSON'); }
  }
  for (const key of EMITTED) if (!(key in data) && !Object.values(OPTIONAL).flat().includes(key)) throw new Error(id + ': missing ' + key);
  if (data.date !== data.day) throw new Error(id + ': the date is not the day');
  checkFields(data, id, registry, scenes);
  const body = lines.slice(end + 2, -1).join('\n');
  checkBody(body, id);
  // The sync drops the blank lines at either end of a body, so a file that keeps one was changed by hand.
  if (body !== body.trim() || render({ data, body }) !== text) throw new Error(id + ': the site file is not as the sync writes it');
  return { data, body };
}

/** Do the pieces and the ledger tell one story? pieces: Map of id -> fields; ledger: the parsed payload. */
export function crossCheck(pieces, ledger) {
  const named = new Map();
  for (const day of ledger.days) {
    const roles = [['main', [day.main]], ['search', day.search === null ? [] : [day.search]], ['sub', day.subs]];
    for (const [kind, ids] of roles) {
      for (const id of ids) {
        const piece = pieces.get(id);
        if (!piece) throw new Error('day ' + day.day + ': the ledger names a ' + kind + ' piece that is not published');
        if (piece.kind !== kind || piece.day !== day.day) throw new Error('day ' + day.day + ': its ' + kind + ' piece is of another kind or another day');
        named.set(id, day.day);
      }
    }
    const main = pieces.get(day.main);
    const featured = day.picks.find((pick) => pick.featured);
    if (main.repo !== featured.repo || main.verdict !== featured.verdict) throw new Error('day ' + day.day + ': the main piece\'s repo and verdict are not the featured pick\'s');
  }
  const mains = new Set();
  for (const [id, piece] of pieces) {
    if (piece.kind === 'main' && mains.has(piece.day)) throw new Error(id + ': its day has more than one main piece');
    if (piece.kind === 'main') mains.add(piece.day);
  }
  const days = new Set(ledger.days.map((day) => day.day));
  for (const [id, piece] of pieces) {
    if (!mains.has(piece.day)) throw new Error(id + ': its day has no main piece');
    if (!days.has(piece.day)) throw new Error(id + ': the ledger has no day for it');
    if (named.get(id) !== piece.day) throw new Error(id + ': the ledger\'s day does not name it');
  }
}
