#!/usr/bin/env node
// Power cards in real browsers. `play`: a host on a desktop and a guest on a phone in the dark theme turn
// them on and play whole rounds: a card is armed and the gauges say what it would make, the reactor then
// reads exactly that, a blank asks for its number, a swap waits a turn, and each one played shows its
// sign over the reactor. `look`: the setting, the rulebook, and a team battle with a teammate's power card.
// Pictures of every state are left for somebody to look at.
// Usage: node scripts/games/powers-browser.mjs --url=http://127.0.0.1:4321 [--out=dir] [--only=play|look]
// Served as pits-browser.mjs says: PUBLIC_PITS_BROKER at a broker this machine can reach.
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const URL_ = arg('url', 'http://127.0.0.1:4321');
const OUT = arg('out', 'games-out');
const ONLY = arg('only', '');
mkdirSync(OUT, { recursive: true });
const problems = [];
const must = (ok, text) => (ok ? console.log(`powers browser: ok - ${text}`) : problems.push(text));
const browser = await chromium.launch(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {});
const wide = { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 };
const phoneLook = { ...devices['iPhone 13'] };
const open = async (look, who) => {
  const page = await (await browser.newContext(look)).newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`${who} console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`${who} error: ${e.message}`));
  return page;
};
const button = (p, name) => p.getByRole('button', { name, exact: true });
const pick = (p, group, name) => p.getByRole('group', { name: group }).getByRole('button', { name, exact: true }).click();
const shot = (page, name) => page.locator('.game-board').screenshot({ path: `${OUT}/${name}.png` });
const spills = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const seen = { blank: false, swap: false, pop: false, armed: 0, kinds: new Set() };
const once = async (key, page, name) => {
  if (seen[name]) return;
  seen[name] = true;
  await shot(page, `w-${key}`);
};

/** One turn of a person: arm the power card (or swap a minus 1 or a skip once), play the card and core
 *  that stand furthest from trouble, answer what is asked, and hold the page to what it said. */
async function turn(p, who) {
  const slot = p.locator('.pits-power-card');
  const name = (await slot.locator('svg').getAttribute('aria-label')) ?? '';
  if ((await slot.isEnabled()) && /Minus 1|Skip/.test(name) && !seen.swap) {
    await button(p, 'Swap it').click();
    await p.getByText('New: ready on your next turn.').waitFor({ timeout: 3000 });
    must(!(await slot.isEnabled()) && !(await button(p, 'Swap it').isEnabled()), `${who}: a swapped power card waits for the next turn`);
    seen.swap = true;
    await shot(p, `w-swapped-${who}`);
  }
  const armed = await slot.isEnabled();
  if (armed) await slot.click();
  const cards = p.locator('.pits-hand-card:not(.pits-power-card)');
  let best = null;
  for (let c = 0; c < (await cards.count()); c++) {
    await cards.nth(c).click();
    const pits = await p.locator('.pits-pit').evaluateAll((all) =>
      all.map((e) => {
        const l = e.getAttribute('aria-label') ?? '';
        return { id: e.dataset.pit, mine: /^your core/.test(l), blank: /what you choose/.test(l), after: Number(/would make (\d+)/.exec(l)?.[1] ?? 0) };
      }),
    );
    for (const x of pits) {
      const score = x.blank ? 50 : x.after === 21 ? (x.mine ? 0 : 90) : x.after > 21 ? 0 : 40 - x.after;
      if (!best || score > best.score) best = { ...x, score, card: c };
    }
  }
  if ((await cards.nth(best.card).getAttribute('aria-pressed')) !== 'true') await cards.nth(best.card).click();
  if (armed) await once(`armed-${who}`, p, `armed-${who}`);
  await p.locator(`.pits-pit[data-pit="${best.id}"]`).click();
  let want = best.after;
  const ask = p.locator('.pits-verdict[role="dialog"]');
  if (/^Choose what/.test((await ask.count()) ? ((await ask.getAttribute('aria-label')) ?? '') : '')) {
    seen.blank = true;
    await once(`blank-${who}`, p, `blank-${who}`);
    const key = ask.locator('.pits-blank-key').nth(2);
    want = Number(/makes (\d+)/.exec((await key.getAttribute('aria-label')) ?? '')?.[1]);
    await key.click();
  } else if (/ace/.test((await ask.count()) ? ((await ask.getAttribute('aria-label')) ?? '') : '')) {
    await once(`ace-${who}`, p, `ace-${who}`);
    await ask.locator('.pits-actions button').first().click();
  }
  await p.waitForTimeout(60);
  const line = (await p.locator('.pits-log li').allTextContents()).find((t) => /played/.test(t)) ?? '';
  if (armed) {
    seen.armed += 1;
    seen.kinds.add(name.replace('Power card: ', ''));
    if (!/ with /.test(line)) problems.push(`${who} armed ${name} but the log says "${line}"`);
    if (await p.locator('.pits-power-pop').count()) await once(`pop-${who}`, p, `pop-${who}`).then(() => (seen.pop = true));
  }
  if (!line.endsWith(`: ${want}.`)) problems.push(`${who}: the gauge said ${want} with ${armed ? name : 'no power card'}, the log says "${line}"`);
}

async function play() {
  const [host, phone] = await Promise.all([open({ ...wide, colorScheme: 'light' }, 'host'), open({ ...phoneLook, colorScheme: 'dark' }, 'phone')]);
  await host.goto(`${URL_}/games/meltdown/`);
  await host.getByPlaceholder('Name at the table').fill('Host');
  await button(host, 'Create room').click();
  const code = (await host.locator('.pits-code').textContent({ timeout: 20000 }))?.trim();
  await phone.goto(`${URL_}/games/meltdown/?room=${code}`);
  await phone.getByPlaceholder('Name at the table').fill('Ana');
  await button(phone, 'Join room').click();
  await phone.locator('.pits-lobby').waitFor({ timeout: 20000 });
  await pick(host, 'Power cards', 'One each');
  await pick(host, 'Turn timer', 'Off');
  await phone.waitForFunction(() => [...document.querySelectorAll('.pits-setting')].some((r) => /Power cards/.test(r.textContent) && r.querySelector('[aria-pressed="true"]')?.textContent === 'One each'));
  await host.getByRole('button', { name: /^Deal for/ }).click();
  for (const p of [host, phone]) await p.locator('.pits-power').waitFor({ timeout: 20000 });
  must((await spills(phone)) <= 0, 'the phone does not scroll sideways');
  await shot(phone, 'w-table-phone');
  const end = Date.now() + 75000;
  const done = () => seen.armed >= 25 && seen.blank && seen.swap && seen.pop;
  while (Date.now() < end && !done()) {
    if (await host.locator('.pits-verdict[role="status"]').count()) {
      await host.getByRole('button', { name: /again|next round|deal/i }).first().click();
      await host.waitForTimeout(400);
    }
    let acted = false;
    for (const [p, who] of [[host, 'host'], [phone, 'phone']]) {
      const hit = button(p, 'Take the hit');
      const choose = p.locator('.pits-verdict[role="dialog"]');
      if (await hit.count()) {
        must(!(await p.locator('.pits-power-card').isEnabled()), `${who}: no power card under fire`);
        await hit.click();
      } else if (await choose.count()) await choose.locator('button').first().click();
      else if (await p.locator('.pits-hand-card:not(.pits-power-card):not([disabled])').count()) await turn(p, who);
      else continue;
      acted = true;
      break;
    }
    await host.waitForTimeout(acted ? 40 : 100);
  }
  must(seen.armed >= 10, `${seen.armed} power cards played: ${[...seen.kinds].join(', ')}`);
  must(seen.swap && seen.pop, `a swap and a sign over a reactor were seen (${JSON.stringify({ swap: seen.swap, pop: seen.pop, blank: seen.blank })})`);
  if (!seen.blank) console.log('powers browser: note - no blank came up in this run');
}

async function look() {
  await Promise.all(
    [
      ['wide', { ...wide, colorScheme: 'dark' }],
      ['phone', { ...phoneLook, colorScheme: 'light' }],
    ].map(async ([size, how]) => {
      const page = await open(how, size);
      await page.goto(`${URL_}/games/meltdown/`);
      await page.locator('[data-dialog-open]').first().click();
      const legend = page.locator('.power-legend');
      await legend.scrollIntoViewIfNeeded();
      const inside = await legend.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
      must(inside && (await legend.locator('li').count()) === 7, `${size}: the rulebook shows the seven power cards inside its page`);
      await legend.screenshot({ path: `${OUT}/w-legend-${size}.png` });
      for (const word of ['Power cards', 'Swap a power card']) await page.locator('.game-steps > li').filter({ has: page.getByRole('heading', { name: new RegExp(`${word}$`) }) }).first().screenshot({ path: `${OUT}/w-step-${word.split(' ')[0].toLowerCase()}-${size}.png` });
      await page.keyboard.press('Escape');
      await button(page, 'Play the bots').click();
      await page.locator('.pits-lobby .pits-plant').first().waitFor({ timeout: 20000 });
      await pick(page, 'Power cards', 'One each');
      await page.getByRole('button', { name: /power cards/i }).first().click();
      await page.waitForTimeout(500);
      await page.locator('.info-pop-bubble').first().screenshot({ path: `${OUT}/w-info-${size}.png` }).catch(() => undefined);
      await page.keyboard.press('Escape');
      await pick(page, 'Teams', '2');
      await page.getByRole('button', { name: /^Deal for/ }).click();
      await page.locator('.pits-mate-cards[data-power]').waitFor({ timeout: 20000 });
      await page.locator('.pits-stage .pits-plant').first().waitFor({ timeout: 20000 });
      must((await page.locator('.pits-mate-cards svg').count()) === 5, `${size}: a teammate’s four cards and power card show`);
      await page.waitForTimeout(1200);
      await shot(page, `w-team-${size}`);
      if (size === 'wide') {
        await page.locator('.pits-power').evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(300);
        const whole = await page.evaluate(() => ['.pits-stage', '.pits-power'].every((q) => {
          const r = document.querySelector(q).getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight;
        }));
        must(whole, 'on a desk the whole plant and the power card are on the screen together');
        await page.screenshot({ path: `${OUT}/w-desk.png` });
      }
    }),
  );
}

await Promise.all([ONLY !== 'look' && play(), ONLY !== 'play' && look()]);
await browser.close();
for (const p of problems) console.error(`powers browser: FAILED - ${p}`);
console.log(problems.length ? `powers browser: ${problems.length} problem(s)` : 'powers browser: ok');
process.exit(problems.length ? 1 : 0);
