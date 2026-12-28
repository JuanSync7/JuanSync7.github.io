#!/usr/bin/env node
// A team battle in real browsers: a host on a desktop, a guest on a phone and a guest in the dark theme, with a
// bot to make two teams of two. Teams are picked and must be level to deal; a player sees their
// teammate's cards and nobody else's; a health silo gives a life or is aimed; the last team standing
// wins; and every shape of battle is drawn at both sizes for somebody to look at.
// Usage: node scripts/games/teams-browser.mjs --url=http://127.0.0.1:4321 [--out=dir] [--only=play|look]
// Served as pits-browser.mjs says: PUBLIC_PITS_BROKER at a broker this machine can reach.
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
import { deal, nameOf, TABLES } from './ui/table.mjs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const URL_ = arg('url', 'http://127.0.0.1:4321');
const OUT = arg('out', 'games-out');
const ONLY = arg('only', '');
mkdirSync(OUT, { recursive: true });
const problems = [];
const must = (ok, text) => (ok ? console.log(`teams browser: ok - ${text}`) : problems.push(text));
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
const shot = (page, name) => page.locator('.game-board').screenshot({ path: `${OUT}/${name}.png` });

async function look() {
  const battles = TABLES.filter((t) => t.teams);
  await Promise.all(
    [
      ['wide', { ...wide, colorScheme: 'light' }],
      ['phone', { ...phoneLook, colorScheme: 'dark' }],
    ].map(async ([size, how]) => {
      for (const t of battles) {
        const page = await open(how, `${size} ${nameOf(t)}`);
        await page.goto(`${URL_}/games/meltdown/`);
        await button(page, 'Play the bots').click();
        await page.locator('.pits-lobby .pits-plant').first().waitFor({ timeout: 20000 });
        const name = `t-${t.teams}x${t.seats / t.teams}-${size}`;
        if (t.teams === 4) {
          await page.getByRole('group', { name: 'Teams' }).getByRole('button', { name: '4', exact: true }).click();
          await page.waitForTimeout(1500);
          await shot(page, `${name}-lobby`);
        }
        await deal(page, t);
        await page.waitForTimeout(1200);
        await shot(page, name);
        await page.context().close();
      }
    }),
  );
  must(true, `${battles.length} shapes of battle drawn at two sizes`);
}

async function round() {
  const [host, phone, dark] = await Promise.all([
    open({ ...wide, colorScheme: 'light' }, 'host'),
    open(phoneLook, 'phone'),
    open({ ...wide, colorScheme: 'dark' }, 'dark'),
  ]);
  await host.goto(`${URL_}/games/meltdown/`);
  await host.getByPlaceholder('Name at the table').fill('Host');
  await button(host, 'Create room').click();
  const code = (await host.locator('.pits-code').textContent({ timeout: 20000 }))?.trim();
  for (const [p, name] of [
    [phone, 'Ana'],
    [dark, 'Ben'],
  ]) {
    await p.goto(`${URL_}/games/meltdown/?room=${code}`);
    await p.getByPlaceholder('Name at the table').fill(name);
    await button(p, 'Join room').click();
    await p.locator('.pits-lobby').waitFor({ timeout: 20000 });
  }
  await host.getByRole('group', { name: 'Teams' }).getByRole('button', { name: '2', exact: true }).click();
  const dealing = host.locator('.pits-lobby > .pits-actions button').first();
  must(await dealing.isDisabled(), 'two against one cannot be dealt');
  await button(host, 'Add a bot').click();
  await host.waitForFunction(() => !document.querySelector('.pits-lobby > .pits-actions button')?.disabled);
  must(/2 teams of 2/.test((await dealing.textContent()) ?? ''), 'with a bot the teams are level and it can be dealt');
  // Ana joins the host's team, whatever team she was given; the bot makes room.
  await phone.getByLabel('Your team').selectOption('0');
  await host.waitForTimeout(400);
  must(await phone.getByLabel(/’s team/).count().then((n) => n === 0), 'a guest can only move themselves');
  for (const name of ['Ben', 'Bot 1']) await host.getByLabel(`${name}’s team`).selectOption('1');
  await host.waitForTimeout(500);
  must(!(await dealing.isDisabled()), 'the host has moved the others and the teams are level');
  await shot(host, 't-lobby-host');
  await shot(phone, 't-lobby-phone');
  for (let i = 0; i < 3; i++) await button(host, 'Fewer lives').click({ timeout: 800 }).catch(() => undefined);
  await host.getByRole('group', { name: 'Turn timer' }).getByRole('button', { name: 'Off' }).click();
  await dealing.click();
  for (const p of [host, phone, dark]) await p.locator('.pits-stage .pits-plate').first().waitFor({ timeout: 20000 });
  const mates = (p) => p.locator('.pits-mate').evaluateAll((all) => all.map((m) => [m.querySelector('.pits-mate-name')?.textContent?.trim(), m.querySelectorAll('svg').length]));
  const [h, a, b] = [await mates(host), await mates(phone), await mates(dark)];
  must(h.length === 1 && /^Ana/.test(h[0][0]) && h[0][1] === 4, `the host sees Ana's four cards and no one else's (${JSON.stringify(h)})`);
  must(a.length === 1 && /^Host/.test(a[0][0]), 'and Ana the host’s');
  must(b.length === 1 && /^Bot 1/.test(b[0][0]), 'Ben sees only the bot’s, on his team');

  const seen = { heal: false, strike: false, fire: false };
  const people = [host, phone, dark];
  const end = Date.now() + 200000;
  while (Date.now() < end && !(await host.locator('.pits-verdict[role="status"]').count())) {
    let acted = false;
    for (const p of people) {
      const pick = p.locator('.pits-verdict[role="dialog"]');
      if (await pick.count()) {
        const what = (await pick.locator('.pits-kicker').textContent()) ?? '';
        const kind = /your health silo/.test(what) ? 'heal' : /health silo/.test(what) ? 'strike' : null;
        if (kind && !seen[kind]) {
          seen[kind] = true;
          await shot(p, `t-choose-${kind}`);
        }
        // Give to the first; aim at the first who is not on your own side.
        const to = kind ? pick.locator('button') : pick.locator('button:not([class*="outline"])');
        await ((await to.count()) ? to : pick.locator('button')).first().click();
        acted = true;
        break;
      }
      if (await button(p, 'Take the hit').count()) {
        if (!seen.fire) {
          seen.fire = true;
          await shot(p, 't-under-fire');
        }
        await button(p, 'Take the hit').click();
        acted = true;
        break;
      }
      const cards = p.locator('.pits-hand-card:not([disabled])');
      const held = await cards.count();
      if (!held) continue;
      // Anything to 21 but your own reactor, a health silo first; else build a health silo; else the lowest.
      let best = { score: -1, card: 0, pit: '' };
      for (let c = 0; c < held; c++) {
        await cards.nth(c).click();
        const pits = await p.locator('.pits-pit').evaluateAll((all) =>
          all.map((e) => ({ id: e.dataset.pit, health: 'health' in e.dataset, ours: /^your team's health/.test(e.getAttribute('aria-label') ?? ''), mine: /^your core/.test(e.getAttribute('aria-label') ?? ''), after: Number(/would make (\d+)/.exec(e.getAttribute('aria-label') ?? '')?.[1] ?? 99) })),
        );
        for (const x of pits) {
          const score = x.after === 21 ? (x.mine ? 0 : x.ours ? 120 : x.health ? 100 : 80) : x.after > 21 ? 0 : x.health ? (x.ours ? 40 : 20) + x.after : 21 - x.after;
          if (score > best.score) best = { score, card: c, pit: x.id };
        }
      }
      const chosen = cards.nth(best.card);
      if ((await chosen.getAttribute('aria-pressed')) !== 'true') await chosen.click();
      await p.locator(`.pits-pit[data-pit="${best.pit}"]`).click();
      await p.waitForTimeout(100);
      const ace = p.locator('.pits-ace button, .pits-side button').filter({ hasText: /^(As )?1$|counts? 1$|Count(s)? it as 1$/i });
      if (await ace.count()) await ace.first().click().catch(() => undefined);
      acted = true;
      break;
    }
    if (!acted) await host.waitForTimeout(120);
  }
  const line = (await host.locator('.pits-verdict[role="status"] p').first().textContent().catch(() => '')) ?? '';
  must(/last one standing/.test(line), `a team won the round (${line})`);
  must(seen.heal, `a team filled its own health silo and gave a life (${JSON.stringify(seen)})`);
  await host.waitForTimeout(2500);
  await shot(host, 't-over-host');
  await shot(phone, 't-over-phone');
  await shot(dark, 't-over-dark');
}

if (ONLY !== 'play') await look();
if (ONLY !== 'look') await round();
await browser.close();
for (const p of problems) console.error(`teams browser: FAILED - ${p}`);
console.log(problems.length ? `teams browser: ${problems.length} problem(s)` : 'teams browser: ok');
process.exit(problems.length ? 1 : 0);
