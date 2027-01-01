#!/usr/bin/env node
// Officemania's page in a browser: a whole practice game played as a person would, on a screen 390 px
// wide. It reads the phone's data and presses its buttons, with bots at the other desks, to the year's
// ending and into another year. It fails on a console error, on anything wider than the screen (the
// door, the lobby, each tab of the phone, the office screen, the ending), when the game does not end,
// when the person never heard a colleague, when a line the person said from a card reached chat without
// its fact, or when a kind of job done alone could not be played.
// Every screen it stops on is also read in both themes for contrast (WCAG 2.2 AA), for the size of what
// is pressed, the order of the headings and a meter's words (ui/access.mjs), and the door, the lobby and
// a quarter are walked with Tab alone (ui/keys.mjs). The door and the office are opened from the keyboard.
// Before it, the table of phones is played by one pair of hands (ui/office-table.mjs): every phone
// through its first day, then one task finished from both of its ends, each screen read the same way.
// From the page's open until it has drawn and its script has taken over the door, before anything is
// pressed, it reads how far the page jumped (layout shift, ui/shift.mjs) and fails above 0.02; after the
// game it opens the page again as the returning player it now is, with a practice office kept, and reads
// the same.
// The page's clock is held and driven from here, and its dice are fixed, so every run is dealt the same
// game on a quick machine and a slow one, and a ten-minute game takes about a minute (ui/draw.mjs: the
// one place the draw is held, what it deals, and what a fixed draw cannot find). --draw=fresh plays a
// game nobody has seen and prints the number that plays it again. It follows the
// game's own scripts/solo_browser.cjs and table_browser.cjs. Every control and region is found by its
// hook (`data-om`: the game's own names, and the site's few beside them, read by ui/hooks.mjs), never by
// its words, and every fact it plays by (a code, a plan, a route, the claim, the printer's fault, who
// is at which desk) is read from the data a screen draws beside a hook, never out of a sentence.
// The cards this one game never deals are measured by officemania-cards.mjs (npm run officemania:cards).
// officemania:check fails a label of the game typed here, a regular expression, and a read of the
// page's words anywhere but inside a line that only prints them.
// --plant=wide, error, dim, small, ring, skip, mute, bare or jump plants a fault first, to prove the run fails on it.
// Usage: node scripts/games/officemania-page.mjs [--url=http://127.0.0.1:4400] [--width=390] [--dark] [--shots=<folder>] [--draw=fresh|<number>] [--plant=wide|error|dim|small|ring|skip|mute|bare|jump]
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { access } from './ui/access.mjs';
import { holdDraw, open, startOf } from './ui/draw.mjs';
import { hand } from './ui/hand.mjs';
import { attr, om } from './ui/hooks.mjs';
import { keys } from './ui/keys.mjs';
import { playTable } from './ui/office-table.mjs';
import { serve } from './ui/serve.mjs';
import { shiftFault, shiftSoFar, watchShift } from './ui/shift.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const WIDTH = Number(arg('width') ?? 390);
const shots = arg('shots');
// Read before anything is started, so a draw that cannot be read stops the run with nothing left open.
const START = startOf(arg('draw') ?? process.env.DRAW);
const server = await serve(fileURLToPath(new URL('../..', import.meta.url)), arg('url'));
const browser = await chromium.launch(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {});
const page = await browser.newPage({ viewport: { width: WIDTH, height: WIDTH < 600 ? 844 : 900 }, colorScheme: process.argv.includes('--dark') ? 'dark' : 'light' });
/** Presses a control as a keyboard does: the focus is put on it, then Enter. */
const enter = async (hook) => {
  await page.locator(om(hook)).focus();
  await page.keyboard.press('Enter');
};
/** The first day's length, from the facts the game wrote: the table's phones must end it before its clock does. */
const FIRST_DAY = JSON.parse(readFileSync(new URL('../../src/data/games/officemania-shelf.json', import.meta.url), 'utf8')).first_day_seconds;
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const DARK = process.argv.includes('--dark');
const STYLES = {
  wide: '.om-way { min-width: 600px; }',
  // Text too faint for its ground by night only, a key too small for a thumb, a button with no ring.
  dim: '@media (prefers-color-scheme: dark) { .om-game .om-about { color: #555a62; } }',
  small: '.om-game .om-key { min-height: 30px; }',
  ring: '.om-game .om-key:focus-visible { outline: none; }',
};
const PLANTS = {
  error: () => console.error('a planted console error'),
  // A control the keyboard cannot reach: every key leaves the Tab order as it is drawn.
  skip: () => new MutationObserver(() => document.querySelectorAll('.om-key:not([tabindex])').forEach((b) => b.setAttribute('tabindex', '-1'))).observe(document, { childList: true, subtree: true }),
  // Chat shows every line with no fact beside it, as a page that dropped the facts would.
  bare: () => new MutationObserver(() => document.querySelectorAll('[data-om="post"][data-fact]').forEach((p) => p.removeAttribute('data-fact'))).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-fact'] }),
  // The board gains a tall block at its head one frame after it is first drawn, as a screen that arrives
  // with its script does: what stands under it is pushed down in sight. Nothing here waits on the page's
  // timers, which stand still: the browser's own drawing tells it a frame has gone by.
  jump: () => {
    const after = (el, then) => {
      const seen = new IntersectionObserver(() => {
        seen.disconnect();
        then();
      });
      seen.observe(el);
    };
    const wait = new MutationObserver(() => {
      const board = document.querySelector('.game-board');
      if (!board) return;
      wait.disconnect();
      after(board, () => after(board, () => board.prepend(Object.assign(document.createElement('div'), { style: 'height: 40vh' }))));
    });
    wait.observe(document, { childList: true, subtree: true });
  },
  // The second phone of a table takes nothing typed into it: what it sends never leaves it.
  mute: () =>
    document.addEventListener(
      'submit',
      (e) => {
        if (!(e.target instanceof Element) || !e.target.closest('[data-seat="2"]')) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    ),
};
const plant = arg('plant');
if (plant && !STYLES[plant] && !PLANTS[plant]) throw new Error(`no such plant: ${plant}`);
if (plant && STYLES[plant]) await page.addInitScript((css) => document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: css }))), STYLES[plant]);
else if (plant) await page.addInitScript(PLANTS[plant]);
// The page's clock is driven by hand, so a press that cannot land must give up quickly in real time.
page.setDefaultTimeout(3000);

const tick = (ms = 1000) => page.clock.runFor(ms);
const phone = page.locator(om('phone'));
const office = page.locator(om('office'));
const TABS = ['desk', 'mail', 'chat', 'staff'];
/** The person's own hands on the practice phone (ui/hand.mjs): each card played from its data. */
const person = hand({ phone, tick });
const { play, tab } = person;
/** On a narrow screen the office screen and the phone show one at a time. */
const side = async (hook) => {
  const b = page.locator(om(hook));
  if ((await b.count()) && (await b.isVisible())) await b.click();
};
const wide = [];
const hard = [];
/** Everything in the game that reaches past the screen's edge, and a picture when asked. */
async function measure(where) {
  const found = await page.evaluate((w) => {
    const out = [...document.querySelectorAll('.game-page *')]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.right > w + 1 || r.left < -1);
      })
      .map((e) => `${e.tagName.toLowerCase()}.${e.className} "${(e.textContent ?? '').trim().slice(0, 30)}" right=${Math.round(e.getBoundingClientRect().right)}`);
    return { out: out.slice(0, 4), scroll: document.documentElement.scrollWidth };
  }, WIDTH);
  if (found.out.length || found.scroll > WIDTH) wide.push(`${where}: page ${found.scroll}px wide; ${found.out.join('; ')}`);
  // Both themes are read on every screen, whichever one the pictures are taken in.
  for (const night of [DARK, !DARK]) {
    await page.emulateMedia({ colorScheme: night ? 'dark' : 'light' });
    hard.push(...(await access(page, `${where}, ${night ? 'night' : 'day'}`)));
  }
  await page.emulateMedia({ colorScheme: DARK ? 'dark' : 'light' });
  if (shots) {
    const top = await page.evaluate(() => (document.querySelector('.game-board')?.getBoundingClientRect().top ?? 0) + scrollY);
    const height = await page.evaluate(() => document.querySelector('.game-board .om-game')?.getBoundingClientRect().height ?? 600);
    await page.screenshot({ path: `${shots}/w${WIDTH}-${where}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, top - 16), width: WIDTH, height: Math.min(2200, height + 32) } });
  }
}

const waited = {};
const acted = {};
let closedUnderHand = 0;
let ended = false;
let again = false;
let fault = null;
let table = { problems: ['the table of phones was never reached'], said: '' };
/** How far the page jumped while it loaded, for a new visitor and for a returning one. */
const jumps = [];
try {
  await holdDraw(page, START);
  await watchShift(page);
  // The board is an island: it arrives over the network, in real time, while the game's clock stands still.
  await open(page, `${server.url}/games/officemania/`, om('home'));
  jumps.push(['a new visitor', await shiftSoFar(page)]);
  await measure('start');
  hard.push(...(await keys(page, 'start')));
  // First the table of phones, then back through the door to the practice office.
  try {
    table = await playTable({ page, tick, measure, walk: async (where) => void hard.push(...(await keys(page, where))), firstDaySeconds: FIRST_DAY });
  } catch (e) {
    table = { problems: [`the script stopped at the table: ${e.message.split('\n')[0]}`], said: '' };
  }
  await page.locator(om('back')).click();
  await page.locator(om('home')).waitFor();
  await enter('open-practice');
  for (let i = 0; i < 40 && !(await phone.locator(om('phone-name')).count()); i++) await tick(200);
  await side('side-office');
  await measure('lobby');
  hard.push(...(await keys(page, 'lobby')));
  await enter('open-office');
  await tick(200);

  const seen = new Set();
  for (let second = 0; second < 1500 && !ended; second++) {
    await tick();
    ended = (await office.locator(om('ending')).count()) > 0;
    if (ended) break;
    // Once mail, chat and a full tray are there: every tab of the phone, then the office screen.
    if (second === 150) {
      for (const name of TABS) {
        await tab(name);
        await tick(200);
        await measure(`phone-${name}`);
      }
      await tab('desk');
      hard.push(...(await keys(page, 'a quarter, the desk')));
      await tab('chat');
      hard.push(...(await keys(page, 'a quarter, chat')));
      await tab('desk');
      await side('side-office');
      await measure('office-quarter');
      await side('side-phone');
    }
    // What each card is, from its data: its kind, which role this phone holds, the colleague, and whether it has a line to say.
    const cards = await phone.locator(om('task')).evaluateAll((els, say) => els.map((e) => ({ id: e.dataset.task, kind: e.dataset.kind, lead: e.dataset.role === '0', partner: e.dataset.with ?? '', says: e.querySelector(say) !== null })), om('say'));
    const me = (await phone.locator(om('phone-name')).first().getAttribute('data-name')) ?? '';
    for (const c of cards) {
      c.me = me;
      waited[c.kind] = (waited[c.kind] ?? 0) + 1;
      const shot = `${c.kind}-${c.says ? 'knower' : 'doer'}`;
      const drawn = phone.locator(om('task', `[data-task="${c.id}"]`));
      if (shots && !seen.has(shot) && (await drawn.count())) {
        seen.add(shot);
        await drawn.screenshot({ path: `${shots}/w${WIDTH}-task-${shot}.png` });
      }
      let did = false;
      // A card can close between being read and being pressed (a colleague finished it, or its time ran
      // out). That is the game, not a fault: the press is given up and the next card is taken.
      try {
        did = await play(c);
      } catch (e) {
        if (e.name !== 'TimeoutError' || (await drawn.count())) throw e;
        closedUnderHand += 1;
        await tab('desk');
      }
      if (did) acted[c.kind] = (acted[c.kind] ?? 0) + 1;
      // A card held ten seconds with no move is printed as a person reads it, for whoever reads the run.
      else if (waited[c.kind] === 10 && !acted[c.kind] && (await drawn.count())) console.log(`held ${c.kind} for 10 seconds with no move:`, await drawn.innerText());
    }
  }
  if (ended) {
    await measure('ending-phone');
    await side('side-office');
    await measure('ending-office');
    console.log((await office.innerText()).split('\n').filter((l) => l.trim()).slice(0, 12).join(' | '));
    // Another year: the same staff sit down to company setup, and the office opens again.
    const names = () => office.locator(om('desk')).evaluateAll((els) => els.map((e) => `${e.dataset.desk}: ${e.dataset.name}`).join(' | '));
    const staff = await names();
    await page.locator(om('again')).click();
    await tick();
    await side('side-office');
    const door = page.locator(om('open-office'));
    if (await door.count()) {
      await door.click();
      for (let i = 0; i < 100; i++) await tick();
      again = (await office.locator(om('meter')).count()) > 0 && (await names()) === staff;
    }
    // The same browser comes back: it kept a practice office, so the page must go straight to it.
    await open(page, `${server.url}/games/officemania/`, om('back'));
    jumps.push(['a returning player with a practice office kept', await shiftSoFar(page)]);
  }
} catch (e) {
  fault = e;
} finally {
  await browser.close();
  server.stop();
}

// Waiting on a colleague is part of the game, so only work done alone can be called stuck.
const stuck = ['polish_profile', 'timesheet', 'printer', 'approve', 'water_plants'].filter((k) => (waited[k] ?? 0) >= 10 && !acted[k]);
console.log('the person heard a colleague\'s line:', person.count.heard, 'times; said from a card and found in chat with its fact:', person.count.withFact, 'of', person.count.withFact + person.count.bare, 'looked for; acted on:', JSON.stringify(acted));
console.log('kinds of task dealt to the person:', Object.keys(waited).sort().join(', '));
console.log('cards that closed while the person reached for them:', closedUnderHand);
if (table.said) console.log(table.said);
for (const [who, shift] of jumps) console.log(`layout shift while the page loaded for ${who}: ${shift.sum.toFixed(4)}${shift.moved.length ? ` (${shift.moved.join('; ')})` : ''}`);
const problems = [];
if (fault) problems.push(`the script stopped: ${fault.message.split('\n')[0]}`);
problems.push(...table.problems);
if (!ended) problems.push('the practice game did not reach its ending');
if (ended && !again) problems.push('another year with the same staff did not open');
if (ended && person.count.heard === 0) problems.push('the person never heard a colleague in chat');
if (person.count.bare > 0) problems.push(`${person.count.bare} line(s) the person said from a card reached chat without the fact the card promised: a bot colleague cannot read them`);
else if (ended && person.count.withFact === 0) problems.push('no line the person said from a card was found in chat with its fact');
for (const k of stuck) problems.push(`a ${k} job sat on the desk and could not be played`);
if (jumps.length === 0) problems.push('the layout shift of the page was never read');
for (const [who, shift] of jumps) {
  const jumped = shiftFault(shift, who);
  if (jumped) problems.push(jumped);
}
for (const e of errors) problems.push(`console error: ${e}`);
for (const w of wide) problems.push(`wider than ${WIDTH}px, ${w}`);
for (const h of new Set(hard)) problems.push(`access, ${h}`);
for (const p of problems) console.error(`officemania:page: ${p}`);
console.log(problems.length ? `officemania:page: exit 1: ${problems.length} problem(s)` : `officemania:page: exit 0 OK: one person played every phone of the table through the first day and finished a task from both of its ends, and a whole practice game was played on the page at ${WIDTH}px, with no console error, no jump while the page loaded, nothing wider than the screen, every screen read in both themes and the door, the lobby and a quarter walked with Tab alone`);
process.exit(problems.length ? 1 : 0);
