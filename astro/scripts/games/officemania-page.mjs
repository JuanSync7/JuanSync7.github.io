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
// The page's clock is held and driven from here, and its dice are fixed, so every run is dealt the same
// game on a quick machine and a slow one, and a ten-minute game takes about a minute (ui/draw.mjs: the
// one place the draw is held, what it deals, and what a fixed draw cannot find). --draw=fresh plays a
// game nobody has seen and prints the number that plays it again. It follows the
// game's own scripts/solo_browser.cjs and table_browser.cjs. Every control and region is found by its
// hook (`data-om`: the game's own names, and the site's few beside them, read by ui/hooks.mjs), never by
// its words, and every fact it plays by (a code, a plan, a route, the claim, the printer's fault, who
// is at which desk) is read from the data a screen draws beside a hook, never out of a sentence.
// officemania:check fails a label of the game typed here, a regular expression, and a read of the
// page's words anywhere but inside a line that only prints them.
// --plant=wide, error, dim, small, ring, skip, mute or bare plants a fault first, to prove the run fails on it.
// Usage: node scripts/games/officemania-page.mjs [--url=http://127.0.0.1:4400] [--width=390] [--dark] [--shots=<folder>] [--draw=fresh|<number>] [--plant=wide|error|dim|small|ring|skip|mute|bare]
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { access } from './ui/access.mjs';
import { holdDraw, open, startOf } from './ui/draw.mjs';
import { attr, om } from './ui/hooks.mjs';
import { keys } from './ui/keys.mjs';
import { playTable } from './ui/office-table.mjs';
import { serve } from './ui/serve.mjs';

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
const tab = (name) => phone.locator(om(`tab-${name}`)).click();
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

let heardLines = 0;
/** What a colleague last said of one kind (`code`, `staff_no`, `answer`, `plan`, `lane`, `route`): the fact
 *  their line carries beside its words (`data-fact`), or null. They may have said other things since. */
async function heard(partner, kind) {
  await tab('chat');
  const facts = await phone.locator(om('post', attr('data-by', partner))).evaluateAll((els) => els.map((e) => (e.dataset.fact ? JSON.parse(e.dataset.fact) : null)));
  await tab('desk');
  const fact = facts.filter((f) => f !== null && f.f === kind).pop() ?? null;
  if (fact) heardLines += 1;
  return fact;
}
async function post(text) {
  await tab('chat');
  await phone.locator(om('chat-message')).fill(text);
  await phone.locator(om('chat-send')).click();
  await tab('desk');
}

const said = new Set();
/** Lines the person said from a card that reached chat with their fact, and without it. */
let saidWithFact = 0;
let saidBare = 0;
/** A fact's JSON with its keys in one order, so two writings of one fact compare equal. */
const canon = (json) => {
  const fact = JSON.parse(json);
  return JSON.stringify(Object.keys(fact).sort().map((k) => [k, fact[k]]));
};
const waited = {};
const acted = {};
let closedUnderHand = 0;

/** Plays one card of the tray as a person would, from the data the card draws beside its hooks. Returns
 *  whether anything could be done with it. */
async function play(c) {
  const card = phone.locator(om('task', `[data-task="${c.id}"]`));
  const partner = c.partner;
  const has = (hook, more = '') => card.locator(om(hook, more)).count();
  const press = async (hook, more = '') => {
    const b = card.locator(om(hook, more));
    if ((await b.count()) && (await b.first().isEnabled())) {
      await b.first().click();
      return true;
    }
    return false;
  };
  /** Says the card's line once. The first few times, the line is then looked for in chat with the fact
   *  the button promised (`data-fact`) beside it: that fact is what a bot colleague reads. */
  const sayOnce = async (key = c.id) => {
    if (said.has(key)) return;
    const fact = (await has('say')) ? await card.locator(om('say')).first().getAttribute('data-fact') : null;
    if (!(await press('say'))) return;
    said.add(key);
    if (fact === null || saidWithFact + saidBare >= 3) return;
    await tick(200);
    await tab('chat');
    const mine = await phone.locator(om('post', attr('data-by', c.me))).evaluateAll((els) => els.map((e) => e.dataset.fact ?? null));
    await tab('desk');
    if (mine.some((m) => m !== null && canon(m) === canon(fact))) saidWithFact += 1;
    else saidBare += 1;
  };
  const type = async (text) => {
    await card.locator(om('typed')).fill(text);
    return press('typed-send');
  };
  switch (c.kind) {
    case 'approve':
      return press('approve');
    case 'timesheet': {
      // Each row says the hours the notes give that day.
      const hours = await card.locator(om('row')).evaluateAll((rows) => rows.map((r) => Number(r.dataset.noted)));
      const more = card.locator(om('more'));
      for (let i = 0; i < hours.length; i++) for (let k = 0; k < hours[i]; k++) await more.nth(i).click();
      return press('numbers-done');
    }
    case 'send_file':
      if (await has('write-mail')) {
        // The card's button says which file goes to which address.
        const file = (await card.locator(om('write-mail')).first().getAttribute('data-file')) ?? '';
        const to = (await card.locator(om('write-mail')).first().getAttribute('data-to')) ?? '';
        await tab('mail');
        await phone.locator(om('mail-to')).selectOption(to);
        await phone.locator(om('mail-file')).selectOption(file);
        await phone.locator(om('mail-send')).click();
        await tab('desk');
        return true;
      }
      if (await has('open-inbox')) {
        await tab('mail');
        const unread = phone.locator(om('mail-unread'));
        for (let n = await unread.count(); n > 0; n--) {
          await unread.first().click();
          await tick(200);
        }
        await tab('desk');
        return true;
      }
      return false;
    case 'introduce': {
      await sayOnce();
      const code = (await heard(partner, 'staff_no'))?.number;
      if (!code || !(await has('typed')) || said.has(c.id + code)) return false;
      said.add(c.id + code);
      return type(code);
    }
    case 'door_code': {
      if (c.says) return sayOnce().then(() => true);
      const code = (await heard(partner, 'code'))?.code;
      if (!code || said.has(c.id + code)) return false;
      said.add(c.id + code);
      return type(code);
    }
    case 'same_answer': {
      if (!(await has('typed'))) return false;
      // The second role of the card is the one asked: it types its answer in chat by hand, so the line
      // carries no fact and the bot colleague reads it as a person's, then it types the same on the card.
      if (!c.lead) {
        if (!said.has(c.id)) {
          said.add(c.id);
          await post('Chess');
        }
        return type('Chess');
      }
      const answer = (await heard(partner, 'answer'))?.text;
      return answer ? type(answer) : false;
    }
    case 'start_group': {
      if (await has('start-group')) {
        const name = (await card.locator(om('start-group')).first().getAttribute('data-group')) ?? '';
        const members = JSON.parse((await card.locator(om('start-group')).first().getAttribute('data-members')) ?? '[]');
        await tab('chat');
        await phone.locator(om('group-name')).fill(name);
        for (const address of members) await phone.locator(om('group-member', attr('data-address', address))).locator('input').check();
        await phone.locator(om('group-create')).click();
        await tick(200);
        await phone.locator(om('group-tab', attr('data-name', name))).last().click();
        await phone.locator(om('chat-message')).fill('Welcome. Reply here.');
        await phone.locator(om('chat-send')).click();
        await tab('desk');
        return true;
      }
      if (await has('reply-in-chat')) {
        const name = (await card.locator(om('reply-in-chat')).first().getAttribute('data-group')) ?? '';
        await tab('chat');
        const g = phone.locator(om('group-tab', attr('data-name', name)));
        if (await g.count()) {
          await g.last().click();
          const reply = phone.locator(om('post', attr('data-by', partner))).locator(om('post-reply'));
          if (await reply.count()) {
            await reply.first().click();
            await phone.locator(om('chat-message')).fill('Here.');
            await phone.locator(om('chat-send')).click();
          }
        }
        await tab('desk');
        return true;
      }
      return false;
    }
    case 'expense_claim': {
      // The receipts say the claim; the one receipt that says the same amount is the one to hand in.
      const amount = (await has('receipts')) ? await card.locator(om('receipts')).first().getAttribute('data-claim') : null;
      return Boolean((amount && (await press('receipt', attr('data-amount', amount)))) || (await press('sign')));
    }
    case 'polish_profile':
      return press('pick', ':enabled');
    case 'printer': {
      // The printer's screen says, as data, the engine's name for the key that clears it.
      const fix = await card.locator(om('printer-screen')).first().getAttribute('data-state');
      return Boolean(fix && (await press('printer-key', attr('data-key', fix))));
    }
    case 'coffee_order':
    case 'filing':
    case 'wires':
    case 'org_chart': {
      if (c.says) return sayOnce().then(() => true);
      const plan = await heard(partner, 'plan');
      const rows = card.locator(om('row'));
      const items = await rows.evaluateAll((els) => els.map((e) => e.dataset.item));
      const numberFor = (item) => (plan ? (plan.plan[plan.items.indexOf(item)] ?? null) : null);
      if (!items.some((item) => numberFor(item) !== null)) return false;
      if (c.kind === 'coffee_order') {
        const tray = c.id + JSON.stringify(plan.plan);
        if (said.has(tray)) return false;
        said.add(tray);
        for (let i = 0; i < items.length; i++) for (let k = 0; k < (numberFor(items[i]) ?? 0); k++) await rows.nth(i).locator(om('more')).click();
        return press('numbers-done');
      }
      for (let i = 0; i < items.length; i++) {
        const n = numberFor(items[i]);
        const b = rows.nth(i).locator(om('place', attr('data-slot', String(n))));
        if (n !== null && (await b.count())) await b.click();
      }
      return true;
    }
    case 'biscuit_jar': {
      if (await has('pour')) {
        const tin = await card.locator(om('lane')).evaluateAll((ls) => ls.findIndex((l) => l.dataset.on !== undefined));
        if (!said.has(`${c.id}:${tin}`)) {
          said.add(`${c.id}:${tin}`);
          await press('say');
          await tick(2000);
        }
        return press('pour');
      }
      // The lane a colleague calls is counted from 0, as the lanes' own `data-lane` is.
      const called = await heard(partner, 'lane');
      if (!called) return false;
      await card.locator(om('lane', attr('data-lane', String(called.lane)))).click();
      return true;
    }
    case 'coffee_run': {
      if (c.says) return sayOnce().then(() => true);
      const route = (await heard(partner, 'route'))?.route ?? [];
      const move = route[Number((await card.locator(om('junction')).first().getAttribute('data-at')) ?? 0)];
      return Boolean(move && (await press('drive', attr('data-move', move))));
    }
    default:
      return false;
  }
}

let ended = false;
let again = false;
let fault = null;
let table = { problems: ['the table of phones was never reached'], said: '' };
try {
  await holdDraw(page, START);
  // The board is an island: it arrives over the network, in real time, while the game's clock stands still.
  await open(page, `${server.url}/games/officemania/`, om('home'));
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
    const open = page.locator(om('open-office'));
    if (await open.count()) {
      await open.click();
      for (let i = 0; i < 100; i++) await tick();
      again = (await office.locator(om('meter')).count()) > 0 && (await names()) === staff;
    }
  }
} catch (e) {
  fault = e;
} finally {
  await browser.close();
  server.stop();
}

// Waiting on a colleague is part of the game, so only work done alone can be called stuck.
const stuck = ['polish_profile', 'timesheet', 'printer', 'approve'].filter((k) => (waited[k] ?? 0) >= 10 && !acted[k]);
console.log('the person heard a colleague\'s line:', heardLines, 'times; said from a card and found in chat with its fact:', saidWithFact, 'of', saidWithFact + saidBare, 'looked for; acted on:', JSON.stringify(acted));
console.log('kinds of task dealt to the person:', Object.keys(waited).sort().join(', '));
console.log('cards that closed while the person reached for them:', closedUnderHand);
if (table.said) console.log(table.said);
const problems = [];
if (fault) problems.push(`the script stopped: ${fault.message.split('\n')[0]}`);
problems.push(...table.problems);
if (!ended) problems.push('the practice game did not reach its ending');
if (ended && !again) problems.push('another year with the same staff did not open');
if (ended && heardLines === 0) problems.push('the person never heard a colleague in chat');
if (saidBare > 0) problems.push(`${saidBare} line(s) the person said from a card reached chat without the fact the card promised: a bot colleague cannot read them`);
else if (ended && saidWithFact === 0) problems.push('no line the person said from a card was found in chat with its fact');
for (const k of stuck) problems.push(`a ${k} job sat on the desk and could not be played`);
for (const e of errors) problems.push(`console error: ${e}`);
for (const w of wide) problems.push(`wider than ${WIDTH}px, ${w}`);
for (const h of new Set(hard)) problems.push(`access, ${h}`);
for (const p of problems) console.error(`officemania:page: ${p}`);
console.log(problems.length ? `officemania:page: exit 1: ${problems.length} problem(s)` : `officemania:page: exit 0 OK: one person played every phone of the table through the first day and finished a task from both of its ends, and a whole practice game was played on the page at ${WIDTH}px, with no console error, nothing wider than the screen, every screen read in both themes and the door, the lobby and a quarter walked with Tab alone`);
process.exit(problems.length ? 1 : 0);
