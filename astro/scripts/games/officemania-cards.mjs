#!/usr/bin/env node
// Every card of Officemania on the built page: each kind of task, from each of its ends, on a practice
// phone and on a phone of the table, at one width, in both themes. The play-through (officemania-page.mjs)
// plays one game and measures the cards that game deals, so a card it never meets is never measured.
// This check opens offices that leave only some kinds of task on (ui/card-offices.mjs), plays every phone
// (ui/hand.mjs) so cards close and others are dealt, and measures each card the first time it is met in a
// new state (its kind, its end, the controls it shows, whether it is timed or late):
//   fit       nothing of the card reaches past its phone, and the phone not past the window
//   contrast  every text against its ground, WCAG 2.2 AA, by day and by night (ui/access.mjs)
//   size      everything pressed is at least --nt-hit both ways (ui/access.mjs)
// It prints a table of kind, end, width and where each was met, and fails when a kind or an end an
// office was opened for was never met. The clock and the dice are held as the play-through's are
// (ui/draw.mjs), so every run is dealt the same games: it cannot fail on the draw.
// --plant=lane, wide, back, dim or blind plants a fault first, to prove the run fails on it:
//   lane   a lane of the biscuit jar 43 px wide          wide   a card wider than its phone
//   back   the lanes' gap as it was before the fix        dim    a card's words too faint by night
//   blind  the biscuit jar is passed over as if never dealt (a fault of the run, not of the page)
// Usage: node scripts/games/officemania-cards.mjs [--url=http://127.0.0.1:4400] [--width=390] [--office=pairs|together|single|mess|chains] [--side=practice|table] [--add=<n>] [--seconds=<n>] [--draw=fresh|<number>] [--plant=lane|wide|back|dim|blind]
// With --office or --side only that part is opened, and only what it was opened for is held to be met.
// --add opens each office once, on the run's draw plus n, and --seconds watches no longer than n: the two
// are for finding a draw that deals an office what it wants (ui/card-offices.mjs says which were chosen).
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { access } from './ui/access.mjs';
import { ENDS, OFFICES, SIDES } from './ui/card-offices.mjs';
import { holdDraw, open, startOf } from './ui/draw.mjs';
import { hand } from './ui/hand.mjs';
import { attr, om } from './ui/hooks.mjs';
import { serve } from './ui/serve.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const WIDTH = Number(arg('width') ?? 390);
const STYLES = {
  lane: '.om-game .om-lane { flex: none; width: 43px; }',
  wide: '.om-game .om-task { min-width: 40rem; }',
  back: '.om-game .om-lanes { gap: var(--hf-space-2); }',
  dim: '@media (prefers-color-scheme: dark) { .om-game .om-task > p { color: #555a62; } }',
};
const plant = arg('plant');
if (plant && !STYLES[plant] && plant !== 'blind') throw new Error(`no such plant: ${plant}`);
const offices = OFFICES.filter((o) => !arg('office') || o.name === arg('office'));
const sides = SIDES.filter((s) => !arg('side') || s.name === arg('side'));
if (offices.length === 0 || sides.length === 0) throw new Error(`no such office or side: the offices are ${OFFICES.map((o) => o.name).join(', ')}, the sides ${SIDES.map((s) => s.name).join(', ')}`);
// The kinds the game lists, from the facts it wrote: every one must be wanted by some office, with its ends.
const KINDS = JSON.parse(readFileSync(new URL('../../src/data/games/officemania-shelf.json', import.meta.url), 'utf8')).minigames.map((m) => m.kind);
const unowned = KINDS.filter((k) => !ENDS[k] || !OFFICES.some((o) => o.wants.includes(k)));
if (unowned.length) throw new Error(`no office of ui/card-offices.mjs is opened for: ${unowned.join(', ')}`);
// Read before anything is started, so a draw that cannot be read stops the run with nothing left open.
const START = startOf(arg('draw') ?? process.env.DRAW);
const server = await serve(fileURLToPath(new URL('../..', import.meta.url)), arg('url'));
const browser = await chromium.launch(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {});

const errors = [];
const problems = [];
/** Each end met: `side kind role` to where it was first met and how many states of it were measured. */
const met = new Map();
let measured = 0;

/** Runs in the page: what of a card reaches past its phone, and whether the phone reaches past the window. */
function fit([phoneSel, cardSel, width]) {
  const phone = document.querySelector(phoneSel);
  const card = document.querySelector(cardSel);
  if (!phone || !card) return ['the card is not on its phone'];
  const p = phone.getBoundingClientRect();
  const say = (e) => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? `.${e.className.split(' ')[0]}` : ''}${e.dataset.om ? `[${e.dataset.om}]` : ''}`;
  const out = [];
  if (p.width === 0) out.push('its phone is not shown');
  if (p.right > width + 1 || p.left < -1 || document.documentElement.scrollWidth > width) out.push(`its phone reaches past the window (${Math.round(p.left)} to ${Math.round(p.right)} of ${width}, the page ${document.documentElement.scrollWidth} wide)`);
  for (const e of [card, ...card.querySelectorAll('*')]) {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && (r.right > p.right + 1 || r.left < p.left - 1)) out.push(`wider than its phone: ${say(e)} runs ${Math.round(r.left - p.left)} to ${Math.round(r.right - p.left)} of ${Math.round(p.width)}`);
  }
  return out.slice(0, 3);
}

/** Runs in the page, on a phone's cards: what each is, from its data, and the state it is drawn in. */
function cardsOf(els, say) {
  return els.map((e) => ({
    id: e.dataset.task,
    kind: e.dataset.kind,
    role: Number(e.dataset.role),
    lead: e.dataset.role === '0',
    partner: e.dataset.with ?? '',
    says: e.querySelector(say) !== null,
    state: [[...new Set([...e.querySelectorAll('[data-om]')].map((x) => x.dataset.om))].sort().join('+'), e.querySelectorAll('button, input, select').length, e.querySelectorAll('p').length, e.dataset.timed === undefined ? '' : 'timed', e.dataset.late === undefined ? '' : 'late'].join(' '),
  }));
}

/** Opens one office on one side, plays it, and measures each card in each state the first time it is met. */
async function play(side, o, draw) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: WIDTH < 600 ? 844 : 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(`${side.name}, ${o.name}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${side.name}, ${o.name}: ${e}`));
  // The page's clock is driven by hand, so a press that cannot land must give up quickly in real time.
  page.setDefaultTimeout(3000);
  const tick = (ms = 1000) => page.clock.runFor(ms);
  const phones = page.locator(om('phone'));
  /** Shows the office screen (0) or a phone (from 1) where the page holds one side at a time. */
  const show = async (n) => {
    const b = page.locator(n === 0 ? om('side-office') : om('side-phone', side.phones > 1 ? attr('data-seat', String(n)) : ''));
    if ((await b.count()) && (await b.isVisible())) await b.click();
  };
  const seen = new Set();
  const left = () => o.wants.flatMap((k) => Array.from({ length: ENDS[k] }, (_x, role) => `${side.name} ${k} ${role}`)).filter((key) => !met.has(key));
  let second = 0;
  try {
    await holdDraw(page, START + draw);
    await open(page, `${server.url}/games/officemania/`, om('home'));
    if (STYLES[plant]) await page.addStyleTag({ content: STYLES[plant] });
    await page.locator(om(side.door)).click();
    for (let i = 0; i < 40 && (await page.locator(om('phone-name')).count()) < side.phones; i++) await tick(200);
    const count = await phones.count();
    if (count !== side.phones) throw new Error(`the page holds ${count} phone(s), and ${side.phones} were looked for`);
    await show(0);
    // Company setup: who sits down, how long the year is, and the kinds of task left on.
    for (let n = await page.locator(om('desk')).count(); n !== o.staff; n = await page.locator(om('desk')).count()) {
      await page.locator(om(n < o.staff ? 'add-bot' : 'remove-bot')).click();
      await tick(200);
      if ((await page.locator(om('desk')).count()) === n) throw new Error(`the office would not seat ${o.staff}: it stays at ${n}`);
    }
    for (const [setting, value] of [['length', o.length], ['difficulty', 'chill'], ['place', o.place], ['pace', 'quick']]) await page.locator(om('setting', attr('data-setting', setting))).selectOption(value);
    await page.locator(om('first-day')).setChecked(o.firstDay);
    await page.locator(om('selfish')).setChecked(o.selfish);
    // On before off: the office refuses to be left with fewer than two kinds of task.
    const kinds = await page.locator(om('kind')).evaluateAll((els) => els.map((e) => e.dataset.pattern));
    for (const on of [true, false]) for (const k of kinds) if (o.patterns.includes(k) === on) await page.locator(om('kind', attr('data-pattern', k))).setChecked(on);
    await tick(200);
    await page.locator(om('open-office')).click();
    await tick(200);
    const hands = [];
    const names = [];
    for (let i = 0; i < count; i++) {
      hands.push(hand({ phone: phones.nth(i), tick }));
      names.push((await phones.nth(i).locator(om('phone-name')).first().getAttribute('data-name')) ?? '');
    }
    for (; second < Number(arg('seconds') ?? o.seconds) && left().length > 0 && !(await page.locator(om('ending')).count()); second++) {
      await tick();
      for (let i = 0; i < count; i++) {
        const phone = phones.nth(i);
        const cards = await phone.locator(om('task')).evaluateAll(cardsOf, om('say'));
        if (cards.length) await show(i + 1);
        for (const c of cards) {
          if (plant === 'blind' && c.kind === 'biscuit_jar') continue;
          const end = `${side.name} ${c.kind} ${c.role}`;
          const state = `${end} ${c.state}`;
          if (seen.has(state)) continue;
          seen.add(state);
          const where = `${side.name} phone${count > 1 ? ` ${i + 1}` : ''}, ${c.kind} end ${c.role + 1}`;
          const phoneSel = om('phone', attr('data-seat', String(i + 1)));
          const cardSel = `${phoneSel} ${om('task', attr('data-task', c.id))}`;
          for (const f of await page.evaluate(fit, [phoneSel, cardSel, WIDTH])) problems.push(`${where}: ${f}`);
          for (const night of [false, true]) {
            await page.emulateMedia({ colorScheme: night ? 'dark' : 'light' });
            problems.push(...(await access(page, `${where}, ${night ? 'night' : 'day'}`, cardSel)));
          }
          await page.emulateMedia({ colorScheme: 'light' });
          measured += 1;
          const first = met.get(end) ?? { kind: c.kind, role: c.role, side: side.name, where: `office "${o.name}"${draw ? ` +${draw}` : ''}, ${second + 1} s${count > 1 ? `, phone ${i + 1}` : ''}`, states: 0 };
          first.states += 1;
          met.set(end, first);
        }
        for (const c of o.idle.includes(side.name) ? [] : cards) {
          // A card can close between being read and being pressed (a colleague finished it, or its time
          // ran out). That is the game, not a fault: the press is given up and the next card is taken.
          const drawn = phone.locator(om('task', attr('data-task', c.id)));
          try {
            // Two phones of one table that must type the same answer: the same word goes in on both.
            if (c.kind === 'same_answer' && names.includes(c.partner)) {
              if (await drawn.locator(om('typed')).count()) {
                await drawn.locator(om('typed')).fill('tea');
                await drawn.locator(om('typed-send')).click();
              }
            } else await hands[i].play({ ...c, me: names[i] });
          } catch (e) {
            if (e.name !== 'TimeoutError' || (await drawn.count())) throw e;
            await hands[i].tab('desk');
          }
        }
      }
    }
  } catch (e) {
    problems.push(`${side.name}, office "${o.name}": the script stopped at ${second} s: ${e.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
  console.log(`${side.name}, office "${o.name}"${draw ? `, draw +${draw}` : ''}: watched ${second} s`);
  return left();
}

try {
  for (const side of sides)
    for (const o of offices) {
      // An office is opened once for each of its draws, and left out once nothing it wants is still to meet.
      let left = [];
      for (const draw of arg('add') ? [Number(arg('add'))] : o.draws[side.name]) left = await play(side, o, draw);
      for (const key of left) {
        const [, kind, role] = key.split(' ');
        problems.push(`never met on a ${side.name} phone: ${kind}, end ${Number(role) + 1} of ${ENDS[kind]} (office "${o.name}")`);
      }
    }
} finally {
  await browser.close();
  server.stop();
}

console.log('kind             end     width  side      first met                                states');
for (const m of [...met.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.role - b.role || a.side.localeCompare(b.side))) console.log(`${m.kind.padEnd(16)} ${`${m.role + 1} of ${ENDS[m.kind]}`.padEnd(7)} ${String(WIDTH).padEnd(6)} ${m.side.padEnd(9)} ${m.where.padEnd(40)} ${m.states}`);
for (const e of errors) problems.push(`console error: ${e}`);
const all = [...new Set(problems)];
for (const p of all) console.error(`officemania:cards: ${p}`);
const part = offices.length < OFFICES.length || sides.length < SIDES.length ? ` (a part run: ${sides.map((s) => s.name).join(', ')}; ${offices.map((o) => o.name).join(', ')})` : '';
console.log(all.length ? `officemania:cards: exit 1: ${all.length} problem(s) at ${WIDTH}px${part}` : `officemania:cards: exit 0 OK: ${met.size} ends of ${new Set([...met.values()].map((m) => m.kind)).size} kinds of task were met at ${WIDTH}px, and ${measured} states of their cards fit their phone, read at WCAG 2.2 AA by day and by night, and press at --nt-hit${part}`);
process.exit(all.length ? 1 : 0);
