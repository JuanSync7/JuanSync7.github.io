#!/usr/bin/env node
// Officemania's page in a browser: a whole practice game played as a person would, on a screen 390 px
// wide. It reads the phone's words and presses its buttons, with bots at the other desks, to the year's
// ending and into another year. It fails on a console error, on anything wider than the screen (the
// door, the lobby, each tab of the phone, the office screen, the ending), when the game does not end,
// when the person never heard a colleague, or when a kind of job done alone could not be played.
// Every screen it stops on is also read in both themes for contrast (WCAG 2.2 AA), for the size of what
// is pressed, the order of the headings and a meter's words (ui/access.mjs), and the door, the lobby and
// a quarter are walked with Tab alone (ui/keys.mjs). The door and the office are opened from the keyboard.
// Before it, the table of phones is played by one pair of hands (ui/office-table.mjs): every phone
// through its first day, then one task finished from both of its ends, each screen read the same way.
// The page's clock is driven from here, so a ten-minute game takes about a minute. It follows the
// game's own scripts/solo_browser.cjs and table_browser.cjs. Every control and region is found by its
// hook (`data-om`, named in components/games/officemania/hooks.ts and read by ui/hooks.mjs), never by
// its words: officemania:check fails a label of the game typed here.
// --plant=wide, error, dim, small, ring, skip or mute plants a fault first, to prove the run fails on it.
// Usage: node scripts/games/officemania-page.mjs [--url=http://127.0.0.1:4400] [--width=390] [--dark] [--shots=<folder>] [--plant=wide|error|dim|small|ring|skip|mute]
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { access } from './ui/access.mjs';
import { om } from './ui/hooks.mjs';
import { keys } from './ui/keys.mjs';
import { playTable } from './ui/office-table.mjs';
import { serve } from './ui/serve.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const WIDTH = Number(arg('width') ?? 390);
const shots = arg('shots');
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

const numberFor = (text, item) => {
  const at = text.toLowerCase().lastIndexOf(item.toLowerCase());
  const found = at < 0 ? null : /\d+/.exec(text.slice(at + item.length).split(',')[0] ?? '');
  return found ? Number(found[0]) : null;
};
const tick = (ms = 1000) => page.clock.runFor(ms);
const phone = page.locator(om('phone'));
const office = page.locator(om('office'));
const TABS = ['tabDesk', 'tabMail', 'tabChat', 'tabStaff'];
const tab = (hook) => phone.locator(om(hook)).click();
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
/** A colleague's newest line that is about the job in hand: they may have said other things since. */
async function heard(partner, word = '') {
  await tab('tabChat');
  const posts = await phone.locator(om('chatLine')).evaluateAll((els) => els.map((e) => [e.dataset.by ?? '', [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')]));
  await tab('tabDesk');
  const line = posts.filter(([by, text]) => by === partner && text.toLowerCase().includes(word.toLowerCase())).map(([, text]) => text.trim()).pop() ?? '';
  if (line) heardLines += 1;
  return line;
}
async function post(text) {
  await tab('tabChat');
  await phone.locator(om('chatMessage')).fill(text);
  await phone.locator(om('chatPost')).click();
  await tab('tabDesk');
}

const said = new Set();
const waited = {};
const acted = {};
const idle = {};
let closedUnderHand = 0;

/** Plays one card of the tray as a person would. Returns whether anything could be done with it. */
async function play(c) {
  const card = phone.locator(om('task', `[data-task="${c.id}"]`));
  const partner = c.with[0] ?? '';
  const has = (hook, more = '') => card.locator(om(hook, more)).count();
  const press = async (hook, more = '') => {
    const b = card.locator(om(hook, more));
    if ((await b.count()) && (await b.first().isEnabled())) {
      await b.first().click();
      return true;
    }
    return false;
  };
  const sayOnce = async (key = c.id) => {
    if (!said.has(key) && (await press('say'))) said.add(key);
  };
  const type = async (text) => {
    await card.locator(om('entry')).fill(text);
    return press('enter');
  };
  const knows = c.says;
  switch (c.kind) {
    case 'approve':
      return press('approve');
    case 'timesheet': {
      // The notes list each day with its hours last: "Mon 3, Tue 0".
      const hours = (await card.locator(om('notes')).innerText()).split(', ').map((n) => Number(/(\d+)$/.exec(n.trim())?.[1]));
      for (let i = 0; i < hours.length; i++) for (let k = 0; k < hours[i]; k++) await card.locator(om('more', `[data-at="${i}"]`)).click();
      return press('submitTimesheet');
    }
    case 'send_file':
      if (await has('writeMail')) {
        await tab('tabMail');
        const to = await phone.locator(om('mailTo')).locator('option').evaluateAll((os, p) => os.map((o) => o.value).find((v) => v.startsWith(`${p.toLowerCase().replace(' ', '.')}@`)), partner);
        // The file to send is the one the card names.
        const file = await phone.locator(om('mailAttachment')).locator('option').evaluateAll((os, text) => os.map((o) => o.value).find((v) => v && text.includes(v)), c.text);
        await phone.locator(om('mailTo')).selectOption(to);
        await phone.locator(om('mailAttachment')).selectOption(file);
        await phone.locator(om('mailSend')).click();
        await tab('tabDesk');
        return true;
      }
      if (await has('openInbox')) {
        await tab('tabMail');
        const unread = phone.locator(`${om('mailItem', '[data-unread]')} ${om('mailOpen')}`);
        for (let n = await unread.count(); n > 0; n--) {
          await unread.first().click();
          await tick(200);
        }
        await tab('tabDesk');
        return true;
      }
      return false;
    case 'introduce': {
      await sayOnce();
      const code = /\d{3,}/.exec(await heard(partner, 'staff number'))?.[0];
      if (!code || !(await has('entry')) || said.has(c.id + code)) return false;
      said.add(c.id + code);
      return type(code);
    }
    case 'door_code': {
      if (knows) return sayOnce().then(() => true);
      const code = /\d{3,}/.exec(await heard(partner, ' code is '))?.[0];
      if (!code || said.has(c.id + code)) return false;
      said.add(c.id + code);
      return type(code);
    }
    case 'same_answer': {
      if (!(await has('entry'))) return false;
      // The second end of the card is the one asked about: it tells its answer, then types it.
      if (c.end === 'second') {
        if (!said.has(c.id)) {
          said.add(c.id);
          await post(`${partner}, my answer: Chess`);
        }
        return type('Chess');
      }
      const told = await heard(partner, ':');
      const answer = told.slice(told.lastIndexOf(':') + 1).trim();
      if (!answer || !told.includes(':')) return false;
      return type(answer);
    }
    case 'start_group': {
      const name = /called (.+?)(?: with|\.)/.exec(c.text)?.[1] ?? '';
      if (await has('startGroupInChat')) {
        await tab('tabChat');
        await phone.locator(om('groupName')).fill(name);
        for (const box of await phone.locator(om('groupMember')).all()) if (c.text.includes((await box.innerText()).trim())) await box.locator('input').check();
        await phone.locator(om('groupStart')).click();
        await tick(200);
        await phone.locator(om('chatGroup'), { hasText: name }).last().click();
        await phone.locator(om('chatMessage')).fill('Welcome. Reply here.');
        await phone.locator(om('chatPost')).click();
        await tab('tabDesk');
        return true;
      }
      if (await has('replyInChat')) {
        await tab('tabChat');
        const g = phone.locator(om('chatGroup'), { hasText: name });
        if (await g.count()) {
          await g.last().click();
          const reply = phone.locator(om('chatLine'), { hasText: partner }).locator(om('chatReply'));
          if (await reply.count()) {
            await reply.first().click();
            await phone.locator(om('chatMessage')).fill('Here.');
            await phone.locator(om('chatPost')).click();
          }
        }
        await tab('tabDesk');
        return true;
      }
      return false;
    }
    case 'expense_claim': {
      const amount = /Claim (\d+)/.exec(c.text)?.[1];
      return Boolean((amount && (await press('receipt', `[data-amount="${amount}"]`))) || (await press('signClaim')));
    }
    case 'polish_profile':
      return press('profilePick', ':enabled');
    case 'printer': {
      // What the printer's screen says, and the engine's name for the key that clears it.
      const says = (await card.locator(om('printerSays')).innerText()).trim();
      const key = { 'Paper jam': 'pull_jam', 'Toner empty': 'swap_toner', 'Out of paper': 'load_paper', 'Tray open': 'close_tray', Ready: 'print' }[says];
      return Boolean(key && (await press('printerKey', `[data-key="${key}"]`)));
    }
    case 'coffee_order':
    case 'filing':
    case 'wires':
    case 'org_chart': {
      if (knows) return sayOnce().then(() => true);
      const plan = await heard(partner, { coffee_order: 'Order:', filing: 'Filing:', wires: 'Wiring:', org_chart: 'Chart:' }[c.kind]);
      const labels = await card.locator(om('itemLabel')).allInnerTexts();
      if (!labels.some((l) => numberFor(plan, l) !== null)) return false;
      if (c.kind === 'coffee_order') {
        if (said.has(c.id + plan)) return false;
        said.add(c.id + plan);
        for (const [i, l] of labels.entries()) for (let k = 0; k < (numberFor(plan, l) ?? 0); k++) await card.locator(om('more', `[data-at="${i}"]`)).click();
        return press('serve');
      }
      for (const [i, l] of labels.entries()) {
        const n = numberFor(plan, l);
        if (n !== null) await press('placeItem', `[data-item="${i}"][data-slot="${n}"]`);
      }
      return true;
    }
    case 'biscuit_jar': {
      if (await has('pour')) {
        const tin = await card.locator(om('lane')).evaluateAll((ls) => ls.findIndex((l) => l.hasAttribute('data-on')));
        if (!said.has(`${c.id}:${tin}`)) {
          said.add(`${c.id}:${tin}`);
          await press('say');
          await tick(2000);
        }
        return press('pour');
      }
      const lane = numberFor(await heard(partner, 'lane'), 'lane');
      if (lane === null) return false;
      await card.locator(om('lane', `[data-lane="${lane}"]`)).click();
      return true;
    }
    case 'coffee_run': {
      if (knows) return sayOnce().then(() => true);
      const route = (await heard(partner, 'Route:')).replace(/^.*Route:/, '').trim().split(/\s+/);
      const move = route[Number(/Junction (\d+)/.exec(c.text)?.[1] ?? 0)];
      return Boolean(/^[LSR]$/.test(move ?? '') && (await press('drive', `[data-move="${move}"]`)));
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
  await page.clock.install();
  await page.goto(`${server.url}/games/officemania/`);
  // The board is an island: it arrives over the network, in real time.
  await page.locator(om('door')).waitFor({ timeout: 30000 });
  await measure('start');
  hard.push(...(await keys(page, 'start')));
  // First the table of phones, then back through the door to the practice office.
  try {
    table = await playTable({ page, tick, measure, walk: async (where) => void hard.push(...(await keys(page, where))), firstDaySeconds: FIRST_DAY });
  } catch (e) {
    table = { problems: [`the script stopped at the table: ${e.message.split('\n')[0]}`], said: '' };
  }
  await page.locator(om('back')).click();
  await page.locator(om('door')).waitFor();
  await enter('openPractice');
  for (let i = 0; i < 40 && !(await phone.locator(om('phoneName')).count()); i++) await tick(200);
  await side('sideOffice');
  await measure('lobby');
  hard.push(...(await keys(page, 'lobby')));
  await enter('openOffice');
  await tick(200);

  const seen = new Set();
  for (let second = 0; second < 1500 && !ended; second++) {
    await tick();
    ended = (await office.locator(om('outcome')).count()) > 0;
    if (ended) break;
    // Once mail, chat and a full tray are there: every tab of the phone, then the office screen.
    if (second === 150) {
      for (const hook of TABS) {
        await tab(hook);
        await tick(200);
        await measure(`phone-${hook.slice(3).toLowerCase()}`);
      }
      await tab('tabDesk');
      hard.push(...(await keys(page, 'a quarter, the desk')));
      await tab('tabChat');
      hard.push(...(await keys(page, 'a quarter, chat')));
      await tab('tabDesk');
      await side('sideOffice');
      await measure('office-quarter');
      await side('sidePhone');
    }
    const cards = await phone.locator(om('task')).evaluateAll((els) => els.map((e) => ({ id: e.dataset.task, kind: e.dataset.kind, text: e.innerText, with: (e.dataset.with ?? '').split('|'), says: e.dataset.says !== undefined, end: e.dataset.end })));
    for (const c of cards) {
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
        await tab('tabDesk');
      }
      if (did) acted[c.kind] = (acted[c.kind] ?? 0) + 1;
      else idle[c.kind] = c.text.replace(/\n+/g, ' | ');
    }
  }
  if (ended) {
    await measure('ending-phone');
    await side('sideOffice');
    await measure('ending-office');
    console.log((await office.innerText()).split('\n').filter((l) => l.trim()).slice(0, 12).join(' | '));
    // Another year: the same staff sit down to company setup, and the office opens again.
    const staff = (await office.locator(om('desk')).allTextContents()).join(' | ');
    await page.locator(om('anotherYear')).click();
    await tick();
    await side('sideOffice');
    const open = page.locator(om('openOffice'));
    if (await open.count()) {
      await open.click();
      for (let i = 0; i < 100; i++) await tick();
      const now = (await office.locator(om('desk')).allTextContents()).join(' | ');
      again = (await office.locator(om('ceoMeter')).count()) > 0 && now === staff;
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
console.log('the person heard a colleague\'s line:', heardLines, 'times; acted on:', JSON.stringify(acted));
console.log('cards that closed while the person reached for them:', closedUnderHand);
if (table.said) console.log(table.said);
for (const k of stuck) console.log(`stuck ${k}: ${idle[k]}`);
const problems = [];
if (fault) problems.push(`the script stopped: ${fault.message.split('\n')[0]}`);
problems.push(...table.problems);
if (!ended) problems.push('the practice game did not reach its ending');
if (ended && !again) problems.push('another year with the same staff did not open');
if (ended && heardLines === 0) problems.push('the person never heard a colleague in chat');
for (const k of stuck) problems.push(`a ${k} job sat on the desk and could not be played`);
for (const e of errors) problems.push(`console error: ${e}`);
for (const w of wide) problems.push(`wider than ${WIDTH}px, ${w}`);
for (const h of new Set(hard)) problems.push(`access, ${h}`);
for (const p of problems) console.error(`officemania:page: ${p}`);
console.log(problems.length ? `officemania:page: exit 1: ${problems.length} problem(s)` : `officemania:page: exit 0 OK: one person played every phone of the table through the first day and finished a task from both of its ends, and a whole practice game was played on the page at ${WIDTH}px, with no console error, nothing wider than the screen, every screen read in both themes and the door, the lobby and a quarter walked with Tab alone`);
process.exit(problems.length ? 1 : 0);
