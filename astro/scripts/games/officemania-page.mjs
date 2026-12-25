#!/usr/bin/env node
// Officemania's page in a browser: a whole practice game played as a person would, on a screen 390 px
// wide. It reads the phone's words and presses its buttons, with bots at the other desks, to the year's
// ending and into another year. It fails on a console error, on anything wider than the screen (the
// door, the lobby, each tab of the phone, the office screen, the ending), when the game does not end,
// when the person never heard a colleague, or when a kind of job done alone could not be played.
// Every screen it stops on is also read in both themes for contrast (WCAG 2.2 AA), for the size of what
// is pressed, the order of the headings and a meter's words (ui/access.mjs), and the door, the lobby and
// a quarter are walked with Tab alone (ui/keys.mjs). The door and the office are opened from the keyboard.
// The page's clock is driven from here, so a ten-minute game takes about a minute. It follows the
// game's own scripts/solo_browser.cjs, with this site's names for the parts.
// --plant=wide, error, dim, small, ring or skip plants a fault first, to prove the run fails on it.
// Usage: node scripts/games/officemania-page.mjs [--url=http://127.0.0.1:4400] [--width=390] [--dark] [--shots=<folder>] [--plant=wide|error|dim|small|ring|skip]
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { access } from './ui/access.mjs';
import { keys } from './ui/keys.mjs';
import { serve } from './ui/serve.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const WIDTH = Number(arg('width') ?? 390);
const shots = arg('shots');
const server = await serve(fileURLToPath(new URL('../..', import.meta.url)), arg('url'));
const browser = await chromium.launch(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {});
const page = await browser.newPage({ viewport: { width: WIDTH, height: WIDTH < 600 ? 844 : 900 }, colorScheme: process.argv.includes('--dark') ? 'dark' : 'light' });
/** Presses a button as a keyboard does: the focus is put on it, then Enter. */
const enter = async (name) => {
  await page.getByRole('button', { name, exact: true }).focus();
  await page.keyboard.press('Enter');
};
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
const phone = page.locator('.om-phone');
const office = page.locator('.om-office');
const tab = (name) => phone.locator('nav.om-tabs button', { hasText: name }).click();
/** On a narrow screen the office screen and the phone show one at a time. */
const side = async (word) => {
  const b = page.locator('.om-sides button', { hasText: word });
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
  await tab('Chat');
  const posts = await phone.locator('.om-posts > li').evaluateAll((els) => els.map((e) => [e.querySelector('strong')?.textContent ?? '', [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')]));
  await tab('Desk');
  const line = posts.filter(([by, text]) => by === partner && text.toLowerCase().includes(word.toLowerCase())).map(([, text]) => text.trim()).pop() ?? '';
  if (line) heardLines += 1;
  return line;
}
async function post(text) {
  await tab('Chat');
  await phone.getByLabel('Message').fill(text);
  await phone.getByRole('button', { name: 'Post', exact: true }).click();
  await tab('Desk');
}

const said = new Set();
const waited = {};
const acted = {};
const idle = {};
let closedUnderHand = 0;

/** Plays one card of the tray as a person would. Returns whether anything could be done with it. */
async function play(c) {
  const card = phone.locator(`.om-task[data-task="${c.id}"]`);
  const partner = /with ([^\n,]+?)(?:\n|,|\s{2})/.exec(`${c.text}\n`)?.[1]?.trim() ?? '';
  const press = async (name) => {
    const b = card.getByRole('button', { name, exact: true });
    if ((await b.count()) && (await b.first().isEnabled())) {
      await b.first().click();
      return true;
    }
    return false;
  };
  const sayOnce = async (key = c.id) => {
    if (!said.has(key) && (await press('Say it in chat'))) said.add(key);
  };
  const knows = c.text.includes('Say it in chat');
  switch (c.kind) {
    case 'approve':
      return press('Approve');
    case 'timesheet': {
      const hours = (/Your notes: (.*)/.exec(c.text)?.[1] ?? '').split(', ').map((n) => Number(/(\d+)$/.exec(n)?.[1]));
      const more = card.locator('.om-stepper button[aria-label^="More"]');
      for (let i = 0; i < hours.length; i++) for (let k = 0; k < hours[i]; k++) await more.nth(i).click();
      return press('Submit timesheet');
    }
    case 'send_file':
      if (await card.getByRole('button', { name: 'Write the mail' }).count()) {
        const file = /Mail the (.+) to /.exec(c.text)?.[1] ?? '';
        await tab('Mail');
        const to = await phone.getByLabel('To').locator('option').evaluateAll((os, p) => os.map((o) => o.value).find((v) => v.startsWith(`${p.toLowerCase().replace(' ', '.')}@`)), partner);
        await phone.getByLabel('To').selectOption(to);
        await phone.getByLabel('Attachment').selectOption(file);
        await phone.getByRole('button', { name: 'Send', exact: true }).click();
        await tab('Desk');
        return true;
      }
      if (await card.getByRole('button', { name: 'It is in your inbox' }).count()) {
        await tab('Mail');
        for (let n = await phone.locator('.om-mails [data-unread] button').count(); n > 0; n--) {
          await phone.locator('.om-mails [data-unread] button').first().click();
          await tick(200);
        }
        await tab('Desk');
        return true;
      }
      return false;
    case 'introduce': {
      await sayOnce();
      const code = /\d{3,}/.exec(await heard(partner, 'staff number'))?.[0];
      if (!code || !(await card.getByLabel('Enter their number').count()) || said.has(c.id + code)) return false;
      said.add(c.id + code);
      await card.getByLabel('Enter their number').fill(code);
      return press('Enter their number');
    }
    case 'door_code': {
      if (knows) return sayOnce().then(() => true);
      const code = /\d{3,}/.exec(await heard(partner, ' code is '))?.[0];
      if (!code || said.has(c.id + code)) return false;
      said.add(c.id + code);
      await card.getByLabel('Enter code').fill(code);
      return press('Enter code');
    }
    case 'same_answer': {
      if (!(await card.getByLabel('Answer').count())) return false;
      if (c.text.includes('Tell ')) {
        if (!said.has(c.id)) {
          said.add(c.id);
          await post(`${partner}, my answer: Chess`);
        }
        await card.getByLabel('Answer').fill('Chess');
        return press('Answer');
      }
      const told = await heard(partner, ':');
      const answer = told.slice(told.lastIndexOf(':') + 1).trim();
      if (!answer || !told.includes(':')) return false;
      await card.getByLabel('Answer').fill(answer);
      return press('Answer');
    }
    case 'start_group': {
      const name = /called (.+?)(?: with|\.)/.exec(c.text)?.[1] ?? '';
      if (await card.getByRole('button', { name: 'Start the group in chat' }).count()) {
        await tab('Chat');
        await phone.getByLabel('Group name').fill(name);
        for (const box of await phone.locator('.om-compose label').all()) if (c.text.includes((await box.innerText()).trim())) await box.locator('input').check();
        await phone.getByRole('button', { name: 'Start group' }).click();
        await tick(200);
        await phone.locator('.om-tabs-small button', { hasText: name }).last().click();
        await phone.getByLabel('Message').fill('Welcome. Reply here.');
        await phone.getByRole('button', { name: 'Post', exact: true }).click();
        await tab('Desk');
        return true;
      }
      if (await card.getByRole('button', { name: 'Reply in chat' }).count()) {
        await tab('Chat');
        const g = phone.locator('.om-tabs-small button', { hasText: name });
        if (await g.count()) {
          await g.last().click();
          const reply = phone.locator('.om-posts > li', { hasText: partner }).getByRole('button', { name: 'Reply' });
          if (await reply.count()) {
            await reply.first().click();
            await phone.getByLabel('Message').fill('Here.');
            await phone.getByRole('button', { name: 'Reply', exact: true }).last().click();
          }
        }
        await tab('Desk');
        return true;
      }
      return false;
    }
    case 'expense_claim': {
      const amount = /Claim (\d+)/.exec(c.text)?.[1];
      return Boolean((amount && (await press(`Receipt ${amount}`))) || (await press('Sign')) || (await press('Pay')));
    }
    case 'polish_profile': {
      const pick = card.locator('.om-picks button:enabled');
      if (!(await pick.count())) return false;
      await pick.first().click();
      return true;
    }
    case 'printer': {
      const says = (await card.locator('.om-printer-screen').innerText()).trim();
      const fix = { 'Paper jam': 'Pull out the jam', 'Toner empty': 'Swap the toner', 'Out of paper': 'Load paper', 'Tray open': 'Close the tray', Ready: 'Print' }[says];
      return Boolean(fix && (await press(fix)));
    }
    case 'coffee_order':
    case 'filing':
    case 'wires':
    case 'org_chart': {
      if (knows) return sayOnce().then(() => true);
      const plan = await heard(partner, { coffee_order: 'Order:', filing: 'Filing:', wires: 'Wiring:', org_chart: 'Chart:' }[c.kind]);
      const labels = await card.locator('.om-row > span:first-child').allInnerTexts();
      if (!labels.some((l) => numberFor(plan, l) !== null)) return false;
      if (c.kind === 'coffee_order') {
        if (said.has(c.id + plan)) return false;
        said.add(c.id + plan);
        for (const l of labels) for (let k = 0; k < (numberFor(plan, l) ?? 0); k++) await card.getByLabel(`More ${l}`).click();
        return press('Serve the tray');
      }
      for (const l of labels) {
        const n = numberFor(plan, l);
        const b = card.getByLabel(`${l} to ${n}`, { exact: true });
        if (n !== null && (await b.count())) await b.click();
      }
      return true;
    }
    case 'biscuit_jar': {
      if (await card.getByRole('button', { name: 'Pour' }).count()) {
        const tin = await card.locator('.om-lane').evaluateAll((ls) => ls.findIndex((l) => l.hasAttribute('data-on')));
        if (!said.has(`${c.id}:${tin}`)) {
          said.add(`${c.id}:${tin}`);
          await press('Say it in chat');
          await tick(2000);
        }
        return press('Pour');
      }
      const lane = numberFor(await heard(partner, 'lane'), 'lane');
      if (lane === null) return false;
      await card.locator('.om-lane').nth(lane - 1).click();
      return true;
    }
    case 'coffee_run': {
      if (knows) return sayOnce().then(() => true);
      const route = (await heard(partner, 'Route:')).replace(/^.*Route:/, '').trim().split(/\s+/);
      const move = { L: 'Left', S: 'Straight', R: 'Right' }[route[Number(/Junction (\d+)/.exec(c.text)?.[1] ?? 0)]];
      return Boolean(move && (await press(move)));
    }
    default:
      return false;
  }
}

let ended = false;
let again = false;
let fault = null;
try {
  await page.clock.install();
  await page.goto(`${server.url}/games/officemania/`);
  // The board is an island: it arrives over the network, in real time.
  await page.locator('.om-start').waitFor({ timeout: 30000 });
  await measure('start');
  hard.push(...(await keys(page, 'start')));
  await enter('Open a practice office');
  for (let i = 0; i < 40 && !(await phone.locator('.om-phone-head h2').count()); i++) await tick(200);
  await side('Office screen');
  await measure('lobby');
  hard.push(...(await keys(page, 'lobby')));
  await enter('Open the office');
  await tick(200);

  const seen = new Set();
  for (let second = 0; second < 1500 && !ended; second++) {
    await tick();
    ended = (await office.locator('.om-outcome').count()) > 0;
    if (ended) break;
    // Once mail, chat and a full tray are there: every tab of the phone, then the office screen.
    if (second === 150) {
      for (const name of ['Desk', 'Mail', 'Chat', 'Staff']) {
        await tab(name);
        await tick(200);
        await measure(`phone-${name.toLowerCase()}`);
      }
      await tab('Desk');
      hard.push(...(await keys(page, 'a quarter, the desk')));
      await tab('Chat');
      hard.push(...(await keys(page, 'a quarter, chat')));
      await tab('Desk');
      await side('Office screen');
      await measure('office-quarter');
      await side('Your phone');
    }
    const cards = await phone.locator('.om-task').evaluateAll((els) => els.map((e) => ({ id: e.dataset.task, kind: e.dataset.kind, text: e.innerText })));
    for (const c of cards) {
      waited[c.kind] = (waited[c.kind] ?? 0) + 1;
      const shot = `${c.kind}-${c.text.includes('Say it in chat') ? 'knower' : 'doer'}`;
      if (shots && !seen.has(shot) && (await phone.locator(`.om-task[data-task="${c.id}"]`).count())) {
        seen.add(shot);
        await phone.locator(`.om-task[data-task="${c.id}"]`).screenshot({ path: `${shots}/w${WIDTH}-task-${shot}.png` });
      }
      let did = false;
      // A card can close between being read and being pressed (a colleague finished it, or its time ran
      // out). That is the game, not a fault: the press is given up and the next card is taken.
      try {
        did = await play(c);
      } catch (e) {
        if (e.name !== 'TimeoutError' || (await phone.locator(`.om-task[data-task="${c.id}"]`).count())) throw e;
        closedUnderHand += 1;
        await tab('Desk');
      }
      if (did) acted[c.kind] = (acted[c.kind] ?? 0) + 1;
      else idle[c.kind] = c.text.replace(/\n+/g, ' | ');
    }
  }
  if (ended) {
    await measure('ending-phone');
    await side('Office screen');
    await measure('ending-office');
    console.log((await office.innerText()).split('\n').filter((l) => l.trim()).slice(0, 12).join(' | '));
    // Another year: the same staff sit down to company setup, and the office opens again.
    const staff = (await office.locator('.om-desks li').allTextContents()).join(' | ');
    await page.getByRole('button', { name: 'Another year with the same staff' }).click();
    await tick();
    await side('Office screen');
    const open = page.getByRole('button', { name: 'Open the office', exact: true });
    if (await open.count()) {
      await open.click();
      for (let i = 0; i < 100; i++) await tick();
      const now = (await office.locator('.om-desks li').allTextContents()).join(' | ');
      again = (await office.locator('.om-meter-words').count()) > 0 && now === staff;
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
for (const k of stuck) console.log(`stuck ${k}: ${idle[k]}`);
const problems = [];
if (fault) problems.push(`the script stopped: ${fault.message.split('\n')[0]}`);
if (!ended) problems.push('the practice game did not reach its ending');
if (ended && !again) problems.push('another year with the same staff did not open');
if (ended && heardLines === 0) problems.push('the person never heard a colleague in chat');
for (const k of stuck) problems.push(`a ${k} job sat on the desk and could not be played`);
for (const e of errors) problems.push(`console error: ${e}`);
for (const w of wide) problems.push(`wider than ${WIDTH}px, ${w}`);
for (const h of new Set(hard)) problems.push(`access, ${h}`);
for (const p of problems) console.error(`officemania:page: ${p}`);
console.log(problems.length ? `officemania:page: exit 1: ${problems.length} problem(s)` : `officemania:page: exit 0 OK: a whole practice game was played on the page at ${WIDTH}px, with no console error, nothing wider than the screen, every screen read in both themes and the door, the lobby and a quarter walked with Tab alone`);
process.exit(problems.length ? 1 : 0);
