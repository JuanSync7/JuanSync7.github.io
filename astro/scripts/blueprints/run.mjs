// Blueprints, measured on their real pages through /lab/blueprints/check/ (it works on the dev
// server and on the built site served by `astro preview`).
//   npm run blueprint:check                every spec against its component or page, every view
//   npm run blueprint:selftest             breaks specs and code on purpose; each must be caught
//   npm run blueprint -- <id> [--store]    the A3 sheets, day and night: figures-out/blueprint-<id>[-phone][-night].png, or
//                                          with --store public/blueprints/ (the design system's copy); a view with
//                                          a problem or no sheet fails the run and is not stored
//   npm run blueprint -- all --store       every sheet
// Options: --url=<server> (default http://127.0.0.1:4321). Needs Playwright's Chromium.
import { chromium } from 'playwright';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const url = (args.find((a) => a.startsWith('--url=')) ?? '--url=http://127.0.0.1:4321').slice(6);
const id = args.find((a) => !a.startsWith('--'));
const browser = await chromium.launch();

// Every blueprint's id, read from its spec file; one page each keeps a run from timing out. A file that declares
// a blueprint this cannot read, or no blueprint at all, ends the run: one that is skipped would count as measured.
const SPECS = 'src/blueprints';
function allIds() {
  const ids = [];
  for (const f of readdirSync(SPECS).filter((n) => n.endsWith('.ts'))) {
    const text = readFileSync(`${SPECS}/${f}`, 'utf8');
    const declared = [...text.matchAll(/\bkind:\s*['"`](?:component|template)['"`]\s*[,}]/g)].length;
    const found = [...text.matchAll(/\bid:\s*(['"`])([\w-]+)\1\s*[,}]/g)].map((m) => m[2]);
    const typed = /:\s*Blueprint\s*=\s*\{/.test(text);
    if (found.length !== declared || (typed && !declared))
      stop(`${SPECS}/${f}: ${declared} blueprint(s) and ${found.length} id(s) read; give each its own \`id\` and \`kind\` as text`);
    ids.push(...found);
  }
  if (!ids.length) stop(`no blueprint found in ${SPECS}; run it from the site's folder`);
  return ids;
}
function stop(why) {
  console.error(`blueprint: ${why}`);
  process.exit(1);
}

async function results(query) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
  await page.goto(`${url}/lab/blueprints/check/?${query}`, { waitUntil: 'load' });
  await page.waitForSelector('#bp-results[data-done]', { timeout: 180000 });
  const r = JSON.parse(await page.textContent('#bp-results'));
  await page.close();
  if (!r.length) stop(`nothing was measured for ?${query}; is the blueprint in ${SPECS}/index.ts?`);
  return r;
}

if (args.includes('--selftest')) {
  const names = [
    'a size set by the wrong token',
    'a part that fills marked hug',
    'a slot that hugs marked fill',
    'a literal that equals the token',
    'a template part that is not there',
    'a fixed column marked fill',
    'tables under the drawing while the foot has room',
  ];
  let missed = 0;
  const target = (name) => (name.includes('template') || name.includes('column') ? 'blog-post' : 'paper-action');
  // Unbroken, each target must match its spec: a problem it already has would pass for the planted one.
  for (const only of new Set(names.map(target)))
    for (const x of await results(`only=${only}`))
      if (x.problems.length) stop(`selftest: ${only} (${x.view}) fails before anything is broken: ${x.problems[0]}`);
  for (const name of names) {
    const only = target(name);
    const sheets = name.startsWith('tables') ? '&sheets' : ''; // a sheet's fault shows only when sheets are drawn
    const r = await results(`only=${only}&break=${encodeURIComponent(name)}${sheets}`);
    const found = r.some((x) => x.problems.length > 0);
    if (!found) missed++;
    console.log(`blueprint selftest: ${found ? 'ok' : 'MISSED'} - ${name}`);
  }
  await browser.close();
  process.exit(missed ? 1 : 0);
}
if (args.includes('--check')) {
  const r = [];
  for (const k of allIds()) r.push(...(await results(`only=${k}`)));
  await browser.close();
  for (const x of r) console.log(`blueprint: ${x.id} (${x.view}) ${x.problems.length ? 'FAILS' : 'matches its spec'}`);
  for (const x of r) for (const p of x.problems) console.error(`  ${x.id} (${x.view}): ${p}`);
  process.exit(r.some((x) => x.problems.length) ? 1 : 0);
}
if (!id) {
  console.error('usage: npm run blueprint -- <id|all> [--store] | blueprint:check | blueprint:selftest');
  process.exit(2);
}
const ids = id === 'all' ? allIds() : [id];
const r = [];
for (const k of ids) r.push(...(await results(`sheets&only=${k}`)));
await browser.close();
// A view with a problem or with no sheet is named and fails the run. Its sheet, if it has one, is written to
// figures-out to be looked at, never over the stored copy.
for (const x of r) {
  const stored = args.includes('--store') && !x.problems.length;
  if (!x.sheet) console.error(`  ${x.id} (${x.view}): no sheet`);
  for (const p of x.problems) console.error(`  ${x.id} (${x.view}): ${p}`);
  if (!x.sheet) continue;
  const dir = stored ? 'public/blueprints' : 'figures-out';
  mkdirSync(dir, { recursive: true });
  const stem = `${stored ? '' : 'blueprint-'}${x.id}${x.view === 'desktop' ? '' : `-${x.view}`}`;
  // the day sheet as <stem>.png, the night sheet as <stem>-night.png
  for (const [name, data] of [
    [`${stem}.png`, x.sheet],
    [`${stem}-night.png`, x.sheetNight],
  ]) {
    if (!data) continue;
    writeFileSync(`${dir}/${name}`, Buffer.from(data.split(',')[1], 'base64'));
    console.log(`wrote ${dir}/${name}${x.problems.length ? ` (with ${x.problems.length} problem(s))` : ''}`);
  }
}
process.exit(r.some((x) => x.problems.length || !x.sheet) ? 1 : 0);
