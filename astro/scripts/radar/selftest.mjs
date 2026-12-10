/**
 * Proves that the radar sync and the radar check still refuse what they must (npm run radar:selftest), with an
 * invented vault and site in a temporary folder: no vault is read. Each case is refused by its own rule, the
 * refusal quotes nothing of the note, and a refusal writes nothing.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { LEGACY, OLD_PLACES, checkSite, distProblems, main as check } from './check.mjs';
import { SCHEMA, publicLedger } from './ledger.mjs';
import { FENCE, SCENES, SYNCED, checkBody } from './rules.mjs';
import { BODY, LEDGER, MARKER, PIECES, PRIVATE, fromVault, synchronize } from './sync.mjs';

// D1 is before the ruling of 9 December 2026 that gave every main piece its own scene, D2 after it: both name
// their own, as every day has since the back days were drawn.
const [D1, D2] = ['2026-11-21', '2026-12-10'];
const SECRET = 'Made from a private experiment note';
const shared = { category: 'software-engineering', tags: ['testing'], status: 'published' };
const main = { id: D1 + '-weld', kind: 'main', day: D1, title: 'Weld: joins two plates', summary: 'Weld joins two plates with one bead.', ...shared, repo: 'acme/weld', verdict: 'study', figure: D1 + '-weld' };
const later = { ...main, id: D2 + '-rivet', day: D2, title: 'Rivet', summary: 'Rivet fixes a plate.', repo: 'acme/rivet', verdict: 'watch', figure: D2 + '-rivet' };
const search = { id: D2 + '-search', kind: 'search', day: D2, title: 'What the search found', summary: 'Two sources gave three candidates.', ...shared };
const body = ['Read the [project](https://example.org/acme/weld) first.', '', '## How it works', '', FENCE, 'import x from "y"; const a = { b: 1 };', FENCE, '', 'Use `{braces}` and `<tags>` in code only.'].join('\n');
const note = (record = main, text = body, tail = SECRET) => ['---', 'status: draft', '---', SECRET, MARKER, JSON.stringify(record), FENCE, '', BODY, '', text, '', PRIVATE, tail, ''].join('\n');

const pick = (repo, extra = {}) => ({ repo, url: 'https://github.com/' + repo, what: 'Joins two plates.', language: 'Rust', license: 'MIT', stars: 12, lastActivity: D1, area: 'Metalwork', fit: 3, fitWhy: 'Close to the bench.', verdict: 'skip', featured: false, ...extra });
const sources = [{ name: 'github search', reached: true, candidates: 3, picks: 2 }, { name: 'hacker news', reached: false, candidates: 0, picks: 0 }];
const days = () => [
  { day: D1, focus: 'joining', main: main.id, search: null, subs: [], sources, picks: [pick('acme/weld', { verdict: 'study', caution: 'Runs as root.', featured: true }), pick('acme/glue')], followUps: [] },
  { day: D2, focus: 'fixing', main: later.id, search: search.id, subs: [], sources, picks: [pick('acme/rivet', { verdict: 'watch', featured: true }), pick('Acme/Weld', { verdict: 'use' })], followUps: [{ repo: 'acme/weld', note: 'A new release.' }] },
];
/** The ledger the vault would print for these days: its lists follow from the days, as the vault derives them. */
function ledgerOf(list = days(), change = () => {}) {
  const first = new Map();
  const featured = [];
  for (const day of list) for (const p of day.picks) {
    const key = String(p.repo).toLowerCase();
    if (!first.has(key)) first.set(key, { repo: p.repo, day: day.day });
    first.get(key).latest = p;
    if (p.featured) featured.push({ repo: p.repo, day: day.day, id: day.main });
  }
  const seen = [...first.values()].map(({ repo, day }) => ({ repo, day }));
  const catalogue = [...first.values()].filter(({ latest }) => ['use', 'study'].includes(latest.verdict))
    .map(({ repo, day, latest }) => ({ repo, url: latest.url, what: latest.what, area: latest.area, verdict: latest.verdict, firstSeen: day }));
  const ledger = { schema: SCHEMA, days: list, catalogue, seen, featured };
  change(ledger);
  return JSON.stringify(ledger);
}
const changed = (change) => ledgerOf(days(), change);
const daysWith = (change) => { const list = days(); change(list); return ledgerOf(list); };

export async function selftest() {
  const root = await mkdtemp(join(tmpdir(), 'radar-sync-'));
  const vault = join(root, 'vault');
  const site = join(root, 'site');
  const source = join(vault, 'Site', 'Radar');
  const target = join(site, ...PIECES);
  const ledgerPath = join(site, ...LEDGER);
  const sceneFile = join(site, ...SCENES, later.id + '.ts');
  const mainScene = join(site, ...SCENES, main.id + '.ts');
  const put = (text, id = main.id) => writeFile(join(source, id + '.md'), text);
  const out = (id = main.id) => readFile(join(target, id + '.md'), 'utf8');
  let given = ledgerOf();
  const run = (write) => synchronize(async () => given, vault, site, write);
  // Each case is refused by its own rule (a later rule that would also refuse does not count), without a word of the note.
  const byRule = (name, message) => (error) => {
    assert.ok(error.message.includes(message), name + ': refused by another rule: ' + error.message);
    assert.ok(!error.message.includes('Made from') && !error.message.includes('Notes/') && !error.message.includes('plates'), name + ': the refusal quotes the note');
    return true;
  };
  try {
    for (const dir of [source, join(site, 'src', 'config'), join(site, 'src', 'data'), join(site, ...SCENES)]) await mkdir(dir, { recursive: true });
    await writeFile(sceneFile, 'export default {};\n');
    await writeFile(mainScene, 'export default {};\n');
    await writeFile(join(site, ...SCENES, D1 + '-extra.ts'), 'export default {};\n');
    const registryText = await readFile(new URL('../../src/config/lesson-taxonomy.json', import.meta.url), 'utf8');
    await writeFile(join(vault, 'Site', 'lesson-taxonomy.json'), registryText);
    await writeFile(join(site, 'src', 'config', 'lesson-taxonomy.json'), registryText);
    await writeFile(join(source, 'README.md'), 'The index of the folder is not a piece.\n');
    const legacy = { forwards: [{ from: '/trackers/releases/repo-radar/' + main.id + '/', to: '/radar/' + main.id + '/' }] };
    await writeFile(join(site, ...LEGACY), JSON.stringify(legacy));

    // Nothing published is an empty check, not a pass.
    await assert.rejects(run(false), /empty check/);
    await put(note({ ...main, status: 'draft' }));
    await assert.rejects(run(false), /empty check/);
    // A good batch: compared without a write, written once, then at rest.
    await put(note());
    await put(note(later, 'Rivets hold.'), later.id);
    await put(note(search, 'Two sources were read.'), search.id);
    const all = [main.id, later.id, search.id, 'ledger'];
    assert.deepEqual((await run(false)).drift, all);
    await assert.rejects(readdir(target), { code: 'ENOENT' });
    assert.deepEqual(await run(true), { selected: 3, skipped: [], days: 2, drift: all, written: 4 });
    const first = await out();
    assert.equal(first.split('\n')[1], SYNCED);
    assert.ok(!first.includes('Made from') && !first.includes('status') && !first.includes('piece-') && !first.includes('"id"'));
    assert.ok(first.includes('\ndate: "' + D1 + '"\nday: "' + D1 + '"\nkind: "main"\n') && first.includes('\nrepo: "acme/weld"\nverdict: "study"\nfigure: "' + main.id + '"\n---\n\nRead the'));
    assert.ok(first.endsWith('in code only.\n'));
    assert.ok(!(await out(search.id)).includes('repo:') && !(await out(search.id)).includes('verdict:'), 'a search report writes no repo and no verdict');
    const kept = await readFile(ledgerPath, 'utf8');
    assert.deepEqual(Object.keys(JSON.parse(kept)), ['schema', 'days', 'catalogue', 'seen', 'featured']);
    assert.deepEqual(JSON.parse(kept).catalogue.map((entry) => [entry.repo, entry.verdict, entry.firstSeen]), [['acme/weld', 'use', D1]]);
    assert.deepEqual((await run(true)).written, 0);
    assert.deepEqual((await run(false)).drift, []);
    assert.deepEqual(await checkSite(site), { pieces: 3, days: 2, forwards: 1 });
    await put(note(main, body, 'A different private trail'));
    assert.deepEqual((await run(false)).drift, []);

    // A site file changed by hand is drift, and one without the mark is never replaced.
    await writeFile(join(target, main.id + '.md'), first.replace('Read the', 'Edited on the site:'));
    assert.deepEqual((await run(false)).drift, [main.id]);
    await writeFile(join(target, main.id + '.md'), '---\ntitle: by hand\n---\n');
    await assert.rejects(run(true), /reviewed migration/);
    await writeFile(join(target, main.id + '.md'), first);
    // The sync deletes nothing: a piece the vault withdrew, or never had, is removed in a reviewed change.
    await writeFile(join(target, D1 + '-stray.md'), first);
    await assert.rejects(run(false), /not a piece of the vault/);
    await put(note({ ...main, id: D1 + '-stray', kind: 'sub', figure: undefined, status: 'withdrawn' }), D1 + '-stray');
    assert.deepEqual(await run(false).catch((error) => error.message), D1 + '-stray: not published in the vault but present on the site; remove it there in a reviewed change');
    await rm(join(target, D1 + '-stray.md'));
    assert.deepEqual((await run(false)).skipped, [D1 + '-stray']);
    // One bad note refuses the whole batch, a draft included, and nothing is written.
    await put(note({ ...main, id: D1 + '-stray', kind: 'sub', figure: undefined, status: 'draft', title: 7 }), D1 + '-stray');
    await put(note(main, body.replace('first', 'second')));
    await assert.rejects(run(true), /stray: title is not text/);
    assert.equal(await out(), first, 'a refused batch writes nothing');
    await rm(join(source, D1 + '-stray.md'));

    const notes = {
      'private field': [note({ ...main, madeFrom: 'Notes/x' }), 'unknown public field'],
      'a Library id': [note({ ...main, library: 'abc' }), 'unknown public field'],
      'missing field': [note({ ...main, category: undefined }), 'missing category'],
      'main without a repo': [note({ ...main, repo: undefined }), 'missing repo'],
      'main without a verdict': [note({ ...main, verdict: undefined }), 'missing verdict'],
      'id is not the file name': [note({ ...main, id: D1 + '-other' }), 'not the file name'],
      'day of another date': [note({ ...main, day: D2 }), 'not its day'],
      'impossible day': [note({ ...main, day: '2026-02-30' }), 'not its day'],
      'kind search under another name': [note({ ...main, kind: 'search', repo: undefined, verdict: undefined }), 'named <day>-search'],
      'unknown kind': [note({ ...main, kind: 'essay' }), 'unknown kind'],
      'unknown status': [note({ ...main, status: 'live' }), 'unknown status'],
      'unregistered category': [note({ ...main, category: 'silicon' }), 'unknown category'],
      'unregistered tag': [note({ ...main, tags: ['Testing'] }), 'unknown tag'],
      'no tags': [note({ ...main, tags: [] }), 'one to five distinct tags'],
      'six tags': [note({ ...main, tags: ['testing', 'validation', 'evidence', 'review', 'delivery', 'debugging'] }), 'one to five distinct tags'],
      'repo that is a link': [note({ ...main, repo: 'https://github.com/acme/weld' }), 'repo is not owner/name'],
      'unknown verdict': [note({ ...main, verdict: 'adopt' }), 'unknown verdict'],
      'unknown figure': [note({ ...main, figure: 'no-such-figure' }), 'not its own scene'],
      'another piece\'s scene': [note({ ...main, figure: later.id }), 'not its own scene'],
      'a shared scene of the home page, on a day before the ruling': [note({ ...main, figure: 'platform' }), 'a shared scene'],
      'title that is not text': [note({ ...main, title: ['Weld'] }), 'title is not text'],
      'summary with a space at the end': [note({ ...main, summary: 'Weld joins. ' }), 'summary is not text'],
      'vault link in the title': [note({ ...main, title: 'From [[Notes/Research/x]]' }), 'title holds a link or a comment mark'],
      'comment in the summary': [note({ ...main, summary: 'Weld %% hidden %% joins.' }), 'summary holds a link or a comment mark'],
      'link in the summary': [note({ ...main, summary: 'See [x](Notes/y.md).' }), 'summary holds a link or a comment mark'],
      'markup in the title': [note({ ...main, title: 'Weld <b>now</b>' }), 'title holds markup'],
      'entity in the summary': [note({ ...main, summary: 'Tack &amp; run.' }), 'summary holds markup'],
      'line break in the summary': [note({ ...main, summary: 'Weld joins.\nAnd more.' }), 'summary holds markup or a character'],
      'unseen character in the title': [note({ ...main, title: 'We\u200bld' }), 'title holds markup or a character'],
      'the vault in the title': [note({ ...main, title: 'Weld, from my vault' }), 'title names what'],
      'a rule id in the summary': [note({ ...main, summary: 'Weld follows R-WELD-3.' }), 'summary names what'],
      'a note folder in the summary': [note({ ...main, summary: 'Weld is in Chats/Wiki.' }), 'summary names what'],
      'two records': [note() + note(), 'exactly one public record'],
      'unclosed record': [MARKER + '\n{', 'unclosed public record'],
      'no private marker': [note().replace(PRIVATE, ''), 'then one private marker'],
      'body before the record': [[BODY, body, MARKER, JSON.stringify(main), FENCE, PRIVATE].join('\n'), 'then one private marker'],
      'text between record and body': [note().replace(BODY, 'stray\n' + BODY), 'text between'],
      'record that is not JSON': [note().replace(JSON.stringify(main), '{oops'), 'not JSON'],
      'record that is a list': [note([]), 'expected an object'],
      'field given twice': [note().replace('"kind":"main"', '"kind":"sub","kind":"main"'), 'field twice'],
      'vault link': [note(main, body + '\nSee [[Notes/Research/x]].'), 'vault link'],
      'vault link in code': [note(main, body.replace('const a', '[[x]] const a')), 'vault link'],
      'vault comment': [note(main, body + '\n%% step 2 %%'), 'vault comment'],
      'private heading': [note(main, body + '\n## PRIVATE: evidence'), 'private heading'],
      'import line': [note(main, 'import X from "../x";\n' + body), 'import or export'],
      'brace expression': [note(main, body + '\nThe answer is {secret}.'), 'brace outside code'],
      'component': [note(main, body + '\n<Diagram id="input-path" />'), 'markup in the public body'],
      'html': [note(main, body + '\n<script>x</script>'), 'markup in the public body'],
      'unclosed code block': [note(main, body + '\n' + FENCE), 'unclosed code block'],
      'empty body': [note(main, ''), 'empty public body'],
      'link to a file': [note(main, body + '\nSee [the source](../../Research/x.md).'), 'over https'],
      'link to a page of the site': [note(main, body + '\nSee [the library](/library/older-post).'), 'over https'],
      'link to a heading': [note(main, body + '\nSee [above](#how-it-works).'), 'over https'],
      'link without transport security': [note(main, body + '\nSee [it](http://example.org/a).'), 'over https'],
      'image from a file': [note(main, body + '\n![a chart](Assets/x.png)'), 'over https'],
      'link by reference': [note(main, body + '\n\n[source]: Research/x.md'), 'over https'],
      // The reviewer's three ways round a line-by-line reading, and each CommonMark rule that closes them.
      'escaped backticks around markup': [note(main, body + '\nWords \\` <img src=x onerror=alert(1)> \\` more.'), 'markup in the public body'],
      'inline code that looks like a fence': [note(main, body + '\n``` a ``` <b onmouseover=alert(1)>bold</b>\nSee [a note](../x.md) and <script>alert(2)</script>\n``` b ``` end'), 'markup in the public body'],
      'bare http address': [note(main, body + '\nSee http://example.org/a for more.'), 'over https'],
      'bare www address': [note(main, body + '\nSee www.example.org/b for more.'), 'over https'],
      'indented code fence': [note(main, body + '\n  ' + FENCE + '\nconst a = 1;\n  ' + FENCE), 'indented code fence'],
      'a closing fence with words after it': [note(main, body + '\n' + FENCE + '\nconst a = 1;\n' + FENCE + ' end\n<b>x</b>'), 'unclosed code block'],
      'a fence closed by a shorter run': [note(main, body + '\n````\nconst a = 1;\n' + FENCE + '\n<b>x</b>'), 'unclosed code block'],
      'a fence closed by the other character': [note(main, body + '\n~~~\nconst a = 1;\n' + FENCE), 'unclosed code block'],
      'a code span not closed on its line': [note(main, body + '\nUse `this <b> and more.'), 'not closed on its line'],
      'a code span closed by a run of another length': [note(main, body + '\nUse ``this` <b>`.'), 'not closed on its line'],
      'a processing instruction': [note(main, body + '\n<?php echo 1 ?>'), 'markup in the public body'],
      'an indented private heading': [note(main, body + '\n   ## PRIVATE notes'), 'private heading'],
      'the vault in the body': [note(main, body + '\nThis came out of my vault.'), 'body names what'],
      'a note folder in a code block': [note(main, body.replace('const a', 'open("System/Map.md"); const a')), 'body names what'],
      'a rule id in the body': [note(main, body + '\nThat is R-POST-11.'), 'body names what'],
    };
    for (const [name, [text, message]] of Object.entries(notes)) {
      await put(text);
      await assert.rejects(run(true), byRule(name, message), name);
      assert.equal(await out(), first, name + ': a refusal wrote the site file');
    }
    // A piece's own scene the site lacks: its file removed, then put back.
    await rm(mainScene);
    await put(note());
    await assert.rejects(run(true), byRule('its own scene, which the site lacks', 'names no scene'));
    assert.equal(await out(), first, 'a refusal wrote the site file');
    await writeFile(mainScene, 'export default {};\n');
    // What CommonMark reads as code stays code: these bodies pass.
    const code = {
      'a tilde fence': '~~~\n<b>{x}</b>\n~~~',
      'a longer fence closed by a longer run': '````\n' + FENCE + '\n<b>{x}</b>\n`````',
      'a closing fence indented and followed by spaces': FENCE + '\n<b>{x}</b>\n   ' + FENCE + ' \t',
      'a code span of two backticks holding one': 'Use `` a ` <b>{x}</b> `` here.',
      'an escaped backtick in prose': 'A \\` is a backtick.',
      'an https address': 'See https://example.org/a for more.',
    };
    for (const [name, text] of Object.entries(code)) assert.doesNotThrow(() => checkBody('Words.\n' + text, 'x'), name);
    await put(note());
    const searches = {
      'search report with a repo': [{ ...search, repo: 'acme/rivet' }, 'no repo and no verdict'],
      'search report with a verdict': [{ ...search, verdict: 'watch' }, 'no repo and no verdict'],
      'search report with a figure': [{ ...search, figure: 'visibility' }, 'only a main piece has a figure'],
      'search report of another kind': [{ ...search, kind: 'sub', repo: 'acme/rivet', verdict: 'watch' }, 'named <day>-search'],
    };
    for (const [name, [record, message]] of Object.entries(searches)) {
      await put(note(record, 'Two sources were read.'), search.id);
      await assert.rejects(run(true), byRule(name, message), name);
    }
    await put(note(search, 'Two sources were read.'), search.id);
    // A main piece names its own scene, on any day; a further article names none.
    const figures = {
      'a main piece with a shared scene': [{ ...later, figure: 'platform' }, 'a shared scene'],
      'a main piece before the ruling with a shared scene': [{ ...main, figure: 'visibility' }, 'a shared scene'],
      'a main piece with no figure': [{ ...later, figure: undefined }, 'missing figure'],
      'a further article with a figure': [{ ...later, id: D2 + '-extra', kind: 'sub' }, 'only a main piece has a figure'],
    };
    for (const [name, [record, message]] of Object.entries(figures)) {
      await put(note(record, 'Rivets hold.'), record.id);
      await assert.rejects(run(true), byRule(name, message), name);
      await rm(join(source, D2 + '-extra.md'), { force: true });
      await put(note());
    }
    await put(note(later, 'Rivets hold.'), later.id);

    // The ledger is read a second time: only the public fields, plain text, and lists its days bear out.
    const [before, after] = ledgerOf().split('Close to');
    const ledgers = {
      'not JSON': ['', 'not JSON'],
      'a byte order mark': [Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(ledgerOf())]), 'not JSON'],
      'bytes that are not UTF-8': [Buffer.concat([Buffer.from(before), Buffer.from([0xed, 0xa0, 0x80]), Buffer.from(after)]), 'not UTF-8'],
      'a list': ['[]', 'the ledger is not a record'],
      'one more list': [changed((l) => { l.notes = []; }), 'the ledger does not hold exactly'],
      'another schema': [changed((l) => { l.schema = 'radar-public/2'; }), 'is not radar-public/1'],
      'no day': [ledgerOf([]), 'the ledger holds no day'],
      'days that are not a list': [changed((l) => { l.days = 'today'; }), 'the ledger holds no day'],
      'days out of order': [ledgerOf(days().reverse()), 'not in order'],
      'a day twice': [ledgerOf([days()[0], days()[0]]), 'not in order'],
      'a field given twice': [ledgerOf().replace('"focus":"joining"', '"focus":"x","focus":"joining"'), 'field twice'],
      'a day with its queries': [daysWith((d) => { d[0].queries = ['welding']; }), 'day 1 does not hold exactly'],
      'a day without its focus': [daysWith((d) => { delete d[0].focus; }), 'day 1 does not hold exactly'],
      'an impossible day': [daysWith((d) => { d[0].day = '2026-02-30'; }), 'day is not a day'],
      'markup in the focus': [daysWith((d) => { d[0].focus = 'join <b>'; }), 'day 1: focus holds markup'],
      'main of another day': [daysWith((d) => { d[0].main = later.id; }), 'main is not a piece of the day'],
      'main that is the search report': [daysWith((d) => { d[1].main = search.id; }), 'main is not a piece of the day'],
      'search of another name': [daysWith((d) => { d[1].search = later.id; }), 'neither null nor'],
      'subs that repeat the main piece': [daysWith((d) => { d[0].subs = [main.id]; }), 'subs is not a list'],
      'subs that is not a list': [daysWith((d) => { d[0].subs = main.id; }), 'subs is not a list'],
      'no source': [daysWith((d) => { d[0].sources = []; }), 'no source'],
      'a source with its queries': [daysWith((d) => { d[0].sources = [{ ...sources[0], queries: ['welding'] }]; }), 'source 1 does not hold exactly'],
      'an unreached source without counts': [daysWith((d) => { d[0].sources = [{ name: 'x', reached: false }]; }), 'source 1 does not hold exactly'],
      'a source twice': [daysWith((d) => { d[0].sources = [sources[0], sources[0]]; }), 'source 2: the source is listed twice'],
      'reached as a word': [daysWith((d) => { d[0].sources = [{ ...sources[0], reached: 'yes' }]; }), 'neither true nor false'],
      'more picks than candidates': [daysWith((d) => { d[0].sources = [{ ...sources[0], picks: 4 }]; }), 'picks at most candidates'],
      'half a candidate': [daysWith((d) => { d[0].sources = [{ ...sources[0], candidates: 2.5 }]; }), 'not counts'],
      'an unreached source with candidates': [daysWith((d) => { d[0].sources = [{ ...sources[1], candidates: 1 }]; }), 'was not reached'],
      'no pick': [daysWith((d) => { d[0].picks = []; }), 'no pick'],
      'a pick with its Library id': [daysWith((d) => { d[0].picks[1].library = 'abc'; }), 'pick 2 does not hold exactly'],
      'a pick with where it was found': [daysWith((d) => { d[0].picks[1].foundVia = ['github search']; }), 'pick 2 does not hold exactly'],
      'a pick without its area': [daysWith((d) => { delete d[0].picks[1].area; }), 'pick 2 does not hold exactly'],
      'a pick that is a name': [daysWith((d) => { d[0].picks[1] = 'acme/glue'; }), 'pick 2 is not a record'],
      'a repo that is not owner/name': [daysWith((d) => { d[0].picks[1].repo = 'glue'; }), 'repo is not owner/name'],
      'a repo picked twice in a day': [daysWith((d) => { d[0].picks[1].repo = 'ACME/weld'; }), 'picked twice'],
      'an address without transport security': [daysWith((d) => { d[0].picks[1].url = 'http://github.com/acme/glue'; }), 'not an https address'],
      'an address that carries a script': [daysWith((d) => { d[0].picks[1].url = 'javascript:alert(1)'; }), 'not an https address'],
      'an address with a name and password': [daysWith((d) => { d[0].picks[1].url = 'https://me:pw@github.com/acme/glue'; }), 'not an https address'],
      'an address with a space': [daysWith((d) => { d[0].picks[1].url = 'https://github.com/acme/ glue'; }), 'not an https address'],
      'an address with a comment mark': [daysWith((d) => { d[0].picks[1].url = 'https://github.com/acme/glue%%x'; }), 'not an https address'],
      'an address with an entity mark': [daysWith((d) => { d[0].picks[1].url = 'https://github.com/acme/glue?a=1&b=2'; }), 'not an https address'],
      'an address with a link mark': [daysWith((d) => { d[0].picks[1].url = 'https://github.com/acme/glue](x'; }), 'not an https address'],
      'markup in what a pick is': [daysWith((d) => { d[0].picks[1].what = 'Glue <i>fast</i>.'; }), 'pick 2: what holds markup'],
      'a link in why it fits': [daysWith((d) => { d[0].picks[1].fitWhy = 'See [[Notes/x]].'; }), 'fitWhy holds a link'],
      'an unseen character in a caution': [daysWith((d) => { d[0].picks[0].caution = 'Runs\u200bas root.'; }), 'caution holds markup or a character'],
      'a caution that is nothing': [daysWith((d) => { d[0].picks[0].caution = null; }), 'caution is not text'],
      'the vault in what a pick is': [daysWith((d) => { d[0].picks[1].what = 'Like my vault.'; }), 'pick 2: what names what'],
      'stars as text': [daysWith((d) => { d[0].picks[1].stars = '12'; }), 'stars is not a count'],
      'last activity that is no day': [daysWith((d) => { d[0].picks[1].lastActivity = 'yesterday'; }), 'lastActivity is not a day'],
      'a fit of six': [daysWith((d) => { d[0].picks[1].fit = 6; }), 'fit is not a whole number'],
      'an unknown verdict': [daysWith((d) => { d[0].picks[1].verdict = 'adopt'; }), 'unknown verdict'],
      'featured as a word': [daysWith((d) => { d[0].picks[1].featured = 'no'; }), 'featured is neither'],
      'two featured picks': [daysWith((d) => { d[0].picks[1].featured = true; }), 'not exactly one featured pick'],
      'no featured pick': [daysWith((d) => { d[0].picks[0].featured = false; }), 'not exactly one featured pick'],
      'follow-ups that are not a list': [daysWith((d) => { d[1].followUps = {}; }), 'followUps is not a list'],
      'a follow-up with a private note': [daysWith((d) => { d[1].followUps[0].trail = 'x'; }), 'follow-up 1 does not hold exactly'],
      'a follow-up on no repo': [daysWith((d) => { d[1].followUps[0].repo = 'weld'; }), 'follow-up 1: repo is not owner/name'],
      'markup in a follow-up': [daysWith((d) => { d[1].followUps[0].note = 'A <b>new</b> release.'; }), 'follow-up 1: note holds markup'],
      'a seen list that misses a repo': [changed((l) => { l.seen.pop(); }), 'seen list is not what its days say'],
      'a seen list with another first day': [changed((l) => { l.seen[0].day = D2; }), 'seen list is not what its days say'],
      'a seen entry with more': [changed((l) => { l.seen[0].note = 'x'; }), 'seen 1 does not hold exactly'],
      'a seen list that is not a list': [changed((l) => { l.seen = 'acme/weld'; }), 'seen is not a list'],
      'a featured list of another piece': [changed((l) => { l.featured[0].id = later.id; }), 'featured list is not what its days say'],
      'a catalogue that is not a list': [changed((l) => { l.catalogue = {}; }), 'catalogue is not a list'],
      'a catalogue entry with a note': [changed((l) => { l.catalogue[0].note = 'kept'; }), 'catalogue 1 does not hold exactly'],
      'a catalogue repo no day picked': [changed((l) => { l.catalogue[0].repo = 'acme/nail'; }), 'not a repo of the days'],
      'a catalogue repo listed twice': [changed((l) => { l.catalogue.push(l.catalogue[0]); }), 'catalogue 2: not a repo of the days, or listed twice'],
      'a catalogue verdict the days do not give': [changed((l) => { l.catalogue[0].verdict = 'study'; }), 'not what the days say of the repo'],
      'a catalogue first day the days do not give': [changed((l) => { l.catalogue[0].firstSeen = D2; }), 'not what the days say of the repo'],
    };
    for (const [name, [text, message]] of Object.entries(ledgers)) {
      given = text;
      await assert.rejects(run(true), byRule(name, message), name);
      assert.equal(await readFile(ledgerPath, 'utf8'), kept, name + ': a refusal wrote the ledger');
    }
    // The pieces and the ledger tell one story, or nothing is written.
    const stories = {
      'a ledger day whose main piece is not published': [() => put(note({ ...later, status: 'draft' }), later.id), ledgerOf(), 'names a main piece that is not published', async () => { await rm(join(target, later.id + '.md')); }],
      'a ledger that names a search report still in draft': [() => put(note({ ...search, status: 'draft' }, 'Two sources were read.'), search.id), ledgerOf(), 'names a search piece that is not published', async () => { await rm(join(target, search.id + '.md')); }],
      'a published search report its day does not name': [() => {}, daysWith((d) => { d[1].search = null; }), 'the ledger\'s day does not name it'],
      'a published day the ledger lacks': [() => {}, ledgerOf([days()[0]]), 'the ledger has no day for it'],
      'a search report whose main piece is in draft': [() => put(note({ ...later, status: 'draft' }, 'Rivets hold.'), later.id), ledgerOf([days()[0]]), 'its day has no main piece', async () => { await rm(join(target, later.id + '.md')); }],
      'a further article its day does not name': [() => put(note({ ...main, id: D1 + '-extra', kind: 'sub', figure: undefined }), D1 + '-extra'), ledgerOf(), 'the ledger\'s day does not name it'],
      'two main pieces on one day': [() => put(note({ ...main, id: D1 + '-extra', figure: D1 + '-extra' }), D1 + '-extra'), ledgerOf(), 'more than one main piece'],
      'a further article filed as the main piece': [() => put(note({ ...main, kind: 'sub', figure: undefined })), ledgerOf(), 'of another kind or another day'],
      'a main piece about another repo': [() => put(note({ ...main, repo: 'acme/glue' })), ledgerOf(), 'not the featured pick\'s'],
      'a main piece with another verdict': [() => put(note({ ...main, verdict: 'use' })), ledgerOf(), 'not the featured pick\'s'],
    };
    const siteFiles = async () => Object.fromEntries(await Promise.all((await readdir(target)).map(async (name) => [name, await readFile(join(target, name), 'utf8')])));
    const whole = await siteFiles();
    const restore = async () => {
      for (const name of await readdir(target)) await rm(join(target, name), { recursive: true });
      for (const [name, text] of Object.entries(whole)) await writeFile(join(target, name), text);
      await writeFile(ledgerPath, kept);
      await writeFile(join(site, ...LEGACY), JSON.stringify(legacy));
      await writeFile(sceneFile, 'export default {};\n');
    };
    for (const [name, [change, text, message, removeFromSite = async () => {}]] of Object.entries(stories)) {
      await change();
      await removeFromSite();
      given = text;
      await assert.rejects(run(true), byRule(name, message), name);
      await rm(join(source, D1 + '-extra.md'), { force: true });
      await put(note());
      await put(note(later, 'Rivets hold.'), later.id);
      await put(note(search, 'Two sources were read.'), search.id);
      await restore();
      assert.equal(await readFile(ledgerPath, 'utf8'), kept, name + ': a refusal wrote the ledger');
    }
    given = ledgerOf();
    assert.equal((await run(true)).written, 0);

    // A search report published later is the next run's drift: its file and the ledger, nothing else.
    await rm(join(target, search.id + '.md'));
    await writeFile(ledgerPath, publicLedger(daysWith((d) => { d[1].search = null; })).text);
    assert.deepEqual((await run(false)).drift, [search.id, 'ledger']);
    assert.equal((await run(true)).written, 2);
    assert.equal(await readFile(ledgerPath, 'utf8'), kept);

    // Around the notes: a link for a note, a taxonomy that moved, a bad name, a ledger file that is not ours.
    await writeFile(join(root, 'outside.md'), note({ ...main, id: D1 + '-linked', kind: 'sub' }));
    const around = {
      'file name that is not a slug': [() => put(note({ ...main, id: 'Weld_1' }), 'Weld_1'), 'Invalid piece file name'],
      'note that is a link': [() => symlink(join(root, 'outside.md'), join(source, D1 + '-linked.md')), 'regular file'],
      'taxonomy copy differs': [() => writeFile(join(site, 'src', 'config', 'lesson-taxonomy.json'), registryText + ' '), 'lessons:sync'],
      'ledger file that is not a ledger': [() => writeFile(ledgerPath, 'export default [];\n'), 'not a ledger this sync wrote'],
      'ledger file of another schema': [() => writeFile(ledgerPath, JSON.stringify({ schema: 'radar-public/0', days: [] })), 'not a ledger this sync wrote'],
      'ledger that is a folder': [async () => { await rm(ledgerPath); await mkdir(ledgerPath); }, 'regular file'],
      'ledger that is a link': [async () => { await rm(ledgerPath); await writeFile(join(root, 'elsewhere.json'), kept); await symlink(join(root, 'elsewhere.json'), ledgerPath); }, 'regular file'],
    };
    for (const [name, [change, message]] of Object.entries(around)) {
      await change();
      await assert.rejects(run(true), (error) => error.message.includes(message), name);
      for (const stray of ['Weld_1', D1 + '-linked']) await rm(join(source, stray + '.md'), { force: true });
      await writeFile(join(site, 'src', 'config', 'lesson-taxonomy.json'), registryText);
      await rm(ledgerPath, { recursive: true, force: true });
      await writeFile(ledgerPath, kept);
    }
    // A write goes to a draft beside the file first; a link planted at the draft's name is not followed.
    await put(note(main, body.replace('first', 'again')));
    const blocked = join(target, main.id + '.md.' + process.pid + '.tmp');
    await writeFile(join(root, 'elsewhere.json'), 'not ours\n');
    await symlink(join(root, 'elsewhere.json'), blocked);
    await assert.rejects(run(true), { code: 'EEXIST' });
    await rm(blocked);
    assert.equal(await readFile(join(root, 'elsewhere.json'), 'utf8'), 'not ours\n');
    assert.equal(await out(), first);
    assert.equal((await lstat(join(target, main.id + '.md'))).isSymbolicLink(), false);
    await put(note());

    // The vault's command: its ledger is taken when it ends well and refused when it does not, whatever it printed.
    const gate = async (exit, bytes = Buffer.from(ledgerOf())) => {
      const fake = join(root, 'vault' + exit);
      await mkdir(join(fake, '_scripts'), { recursive: true });
      await writeFile(join(fake, '_scripts', 'repo_radar.py'), 'import sys\nsys.stdout.buffer.write(bytes.fromhex("' + bytes.toString('hex') + '"))\nsys.exit(' + exit + ')\n');
      return synchronize(() => fromVault(fake), vault, site, true);
    };
    assert.equal((await gate(0)).written, 0);
    await assert.rejects(gate(1), /did not give a ledger \(exit 1\)/);
    await assert.rejects(synchronize(() => fromVault(join(root, 'no-vault')), vault, site, true), { code: 'ENOENT' });
    await mkdir(join(root, 'folder-vault', '_scripts', 'repo_radar.py'), { recursive: true });
    await assert.rejects(synchronize(() => fromVault(join(root, 'folder-vault')), vault, site, true), /no repo_radar.py/);
    // Called wrongly, the script says how it is called and writes nothing.
    const cli = (...args) => promisify(execFile)(process.execPath, [fileURLToPath(new URL('./sync.mjs', import.meta.url)), ...args]);
    await assert.rejects(cli(), /A vault checkout is required/);
    await assert.rejects(cli('--vault', vault, '--write', '--write'), /Usage: /);
    assert.equal(await readFile(ledgerPath, 'utf8'), kept);

    // The check, with no vault: the files are what the sync writes, and every day has its pieces.
    const edit = (id, change) => async () => writeFile(join(target, id + '.md'), change(whole[id + '.md']));
    const setLegacy = (value) => () => writeFile(join(site, ...LEGACY), JSON.stringify(value));
    const forward = legacy.forwards[0];
    const checks = {
      'file without the mark': [edit(main.id, (t) => t.replace(SYNCED + '\n', '')), 'not written by the sync'],
      'front matter left open': [edit(main.id, (t) => t.replace('figure: "' + main.id + '"\n---', 'figure: "' + main.id + '"')), 'no closed front matter'],
      'line the sync does not write': [edit(main.id, (t) => t.replace('day:', 'featured: true\nday:')), 'front-matter line the sync does not write'],
      'line written twice': [edit(main.id, (t) => t.replace('kind: "main"\n', 'kind: "sub"\nkind: "main"\n')), 'front-matter line the sync does not write'],
      'value that is not JSON': [edit(main.id, (t) => t.replace('kind: "main"', 'kind: main')), 'not JSON'],
      'missing line': [edit(main.id, (t) => t.replace('figure: "' + main.id + '"\n', '')), 'missing figure'],
      'date that is not the day': [edit(main.id, (t) => t.replace('date: "' + D1, 'date: "' + D2)), 'date is not the day'],
      'tag the taxonomy lacks': [edit(main.id, (t) => t.replace('["testing"]', '["welding"]')), 'unknown tag'],
      'figure the site lacks': [edit(main.id, (t) => t.replace('figure: "' + main.id + '"', 'figure: "no-such-figure"')), 'not its own scene'],
      'a shared scene written in': [edit(main.id, (t) => t.replace('figure: "' + main.id + '"', 'figure: "platform"')), 'a shared scene'],
      'a piece\'s own scene file removed': [() => rm(sceneFile), 'names no scene'],
      'search report given a figure': [edit(search.id, (t) => t.replace('\n---\n\n', '\nfigure: "visibility"\n---\n\n')), 'only a main piece has a figure'],
      'markup added to the body': [edit(main.id, (t) => t + '<b>now</b>\n'), 'markup in the public body'],
      'one more blank line': [edit(main.id, (t) => t + '\n'), 'not as the sync writes it'],
      'fields in another order': [edit(main.id, (t) => t.replace('kind: "main"\ncategory: "software-engineering"\n', 'category: "software-engineering"\nkind: "main"\n')), 'not as the sync writes it'],
      'file that is not a piece': [() => writeFile(join(target, 'notes.txt'), 'x'), 'not a piece'],
      'piece that is a link': [async () => { await rm(join(target, main.id + '.md')); await symlink(join(root, 'outside.md'), join(target, main.id + '.md')); }, 'regular file'],
      'ledger written another way': [() => writeFile(ledgerPath, JSON.stringify(JSON.parse(kept))), 'ledger.json is not as the sync writes it'],
      'ledger with a private field': [() => writeFile(ledgerPath, kept.replace('"focus": "joining",', '"focus": "joining",\n      "queries": [],')), 'day 1 does not hold exactly'],
      'ledger day without its search report': [() => rm(join(target, search.id + '.md')), 'names a search piece that is not published'],
      'piece its day does not name': [() => writeFile(join(target, D1 + '-extra.md'), whole[main.id + '.md'].replace('"main"', '"sub"').replace('figure: "' + main.id + '"\n', '')), 'the ledger\'s day does not name it'],
      'search report with no main piece that day': [() => writeFile(join(target, '2026-12-04-search.md'), whole[search.id + '.md'].replaceAll(D2, '2026-12-04')), 'its day has no main piece'],
      'second main piece on a day': [() => writeFile(join(target, D1 + '-extra.md'), whole[main.id + '.md'].replace('figure: "' + main.id + '"', 'figure: "' + D1 + '-extra"')), 'more than one main piece'],
      'old write-ups back': [() => mkdir(join(site, ...OLD_PLACES[0]), { recursive: true }), 'is back'],
      'old snapshots back': [() => mkdir(join(site, ...OLD_PLACES[1]), { recursive: true }), 'is back'],
      'old address that no longer forwards': [setLegacy({ forwards: [] }), 'no longer forwards'],
      'forward for a piece that never had the address': [setLegacy({ forwards: [forward, { from: forward.from.replace(main.id, later.id), to: forward.to.replace(main.id, later.id) }] }), 'an address no write-up had'],
      'forward for a search report': [setLegacy({ forwards: [forward, { from: forward.from.replace(main.id, search.id), to: forward.to.replace(main.id, search.id) }] }), 'an address no write-up had'],
      'forward to another page': [setLegacy({ forwards: [{ ...forward, to: '/radar/' }] }), 'does not forward to its page'],
      'forward given twice': [setLegacy({ forwards: [forward, forward] }), 'forwarded twice'],
      'forward with a note': [setLegacy({ forwards: [{ ...forward, note: 'x' }] }), 'not one from and one to'],
      'forwards that are not a list': [setLegacy({ forwards: {} }), 'no list of forwards'],
    };
    for (const [name, [change, message]] of Object.entries(checks)) {
      await restore();
      assert.deepEqual(await checkSite(site), { pieces: 3, days: 2, forwards: 1 });
      await change();
      await assert.rejects(checkSite(site), byRule(name, message), name);
      for (const place of OLD_PLACES) await rm(join(site, ...place), { recursive: true, force: true });
    }
    await restore();
    // The built site: every piece has its page, and the old address forwards to one that was built.
    const dist = join(root, 'dist');
    const page = (at, html) => [join(dist, at, 'index.html'), html];
    const forwarder = '<!doctype html><meta http-equiv="refresh" content="0;url=https://example.org' + forward.to + '">';
    const sound = Object.fromEntries([...[main, later, search].map((piece) => page('/radar/' + piece.id + '/', '<a href="/radar/">all</a>')), page(forward.from, forwarder), [join(dist, 'sitemap-0.xml'), '<loc>https://example.org' + forward.to + '</loc>'], [join(dist, '_astro', 'RadarTimeline.js'), 'const href=(id)=>"/radar/"+id+"/";']]);
    const builds = {
      'piece without its page': [{ [page('/radar/' + search.id + '/')[0]]: null }, 'was not built'],
      'old address that no longer answers': [{ [page(forward.from)[0]]: null }, 'no longer answers'],
      'old address that is a page again': [{ [page(forward.from)[0]]: '<h1>Weld</h1>' }, 'does not forward to'],
      'old address that forwards elsewhere': [{ [page(forward.from)[0]]: forwarder.replace(forward.to, '/radar/') }, 'does not forward to'],
      'forward to a page that was not built': [{ [page(forward.to)[0]]: null }, 'which was not built'],
      'forwarder in the sitemap': [{ [join(dist, 'sitemap-0.xml')]: '<loc>https://example.org' + forward.from + '</loc>' }, 'is in the sitemap'],
      'no sitemap': [{ [join(dist, 'sitemap-0.xml')]: null }, 'sitemap-0.xml was not built'],
      'page that links to an old address': [{ [page('/radar/')[0]]: '<a href="' + forward.from + '">Weld</a>' }, 'links to an old radar address'],
      'script that carries the ledger': [{ [join(dist, '_astro', 'RadarCard.js')]: 'const ledger={schema:"radar-public/1",days:[]};' }, 'carries the radar ledger to the reader'],
    };
    const build = async (files) => {
      await rm(dist, { recursive: true, force: true });
      for (const [path, html] of Object.entries(files)) if (html !== null) { await mkdir(join(path, '..'), { recursive: true }); await writeFile(path, html); }
      return distProblems(dist, [main.id, later.id, search.id], legacy);
    };
    assert.deepEqual(await build(sound), []);
    for (const [name, [change, message]] of Object.entries(builds)) {
      const problems = await build({ ...sound, ...change });
      assert.ok(problems.some((problem) => problem.includes(message)), 'built rule "' + name + '" caught nothing');
    }
    // The command itself: sound with no argument, the built site by --dist, and nothing else.
    assert.match(await check([], site), /^Radar: 3 pieces over 2 days/);
    await build(sound);
    assert.match(await check(['--dist', dist], site), /^Radar pages: 3 pieces built, 1 old addresses forward/);
    await build({ ...sound, [page(forward.to)[0]]: null });
    await assert.rejects(check(['--dist', dist], site), /was not built/);
    await assert.rejects(check(['--write'], site), /Usage: /);
    for (const name of Object.keys(whole)) await rm(join(target, name));
    await assert.rejects(checkSite(site), /No radar piece checked/);
    await rm(source, { recursive: true });
    await writeFile(source, 'not a folder');
    await assert.rejects(run(true), /piece directory/);
    const count = [notes, searches, figures, ledgers, stories, around, checks, builds].reduce((sum, cases) => sum + Object.keys(cases).length, 0) + 17;
    console.log('Radar selftest: empty, drift, read-only, repeat write, private trail, hand-written file, whole-batch refusal, a later search report, a planted link, a vault that refuses and ' + count + ' refusals passed.');
  } finally { await rm(root, { recursive: true, force: true }); }
}
