#!/usr/bin/env node
// Plays Meltdown in real browsers: one host and several guests, each its own browser context,
// connected through a broker over WebRTC. They open a room, sit down, deal, and play legal moves
// until the round ends; a guest reloads mid-round and must get the same seat back.
// Usage: node scripts/games/pits-browser.mjs --url=http://127.0.0.1:4321 [--players=4] [--out=dir]
// The site under test must be served with PUBLIC_PITS_BROKER pointing at a broker this machine can
// reach (for a local run: `npx peerjs --port 9000 --path /pits` from the `peer` package).
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const URL_ = arg('url', 'http://127.0.0.1:4321');
const PLAYERS = Number(arg('players', '4'));
const OUT = arg('out', 'games-out');
const EXE = process.env.PITS_CHROME;
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch(EXE ? { executablePath: EXE } : {});
const problems = [];
const pages = [];
for (let i = 0; i < PLAYERS; i++) {
  const phone = i === 1;
  const ctx = await browser.newContext(phone ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 900 }, colorScheme: i === 2 ? 'dark' : 'light' });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`P${i} console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`P${i} error: ${e.message}`));
  pages.push(page);
}
const [host, ...guests] = pages;
const shot = (page, name) => page.locator('.game-board').screenshot({ path: `${OUT}/${name}.png` });

await host.goto(`${URL_}/games/meltdown/`);
// The rulebook opens over the page and closes again.
await host.getByRole('button', { name: 'How to play' }).click();
if (!(await host.locator('dialog#game-manual[open]').count())) problems.push('the rulebook did not open');
await host.screenshot({ path: `${OUT}/0-rules.png` });
await host.getByRole('button', { name: 'Close the rules' }).click();
if (await host.locator('dialog#game-manual[open]').count()) problems.push('the rulebook did not close');
await host.getByPlaceholder('Name at the table').fill('Host');
await shot(host, '1-door');
await host.getByRole('button', { name: 'Create room' }).click();
const code = (await host.locator('.pits-code').textContent({ timeout: 20000 }))?.trim();
console.log(`pits browser: room ${code}`);
// A room seats six until the host makes it bigger.
for (let i = 6; i < PLAYERS; i++) await host.getByRole('button', { name: 'More players' }).click();

for (const [i, g] of guests.entries()) {
  await g.goto(`${URL_}/games/meltdown/?room=${code}`);
  await g.getByPlaceholder('Name at the table').fill(`Guest ${i + 1}`);
  await g.getByRole('button', { name: 'Join room' }).click();
  await g.locator('.pits-lobby').waitFor({ timeout: 20000 });
}
await host.locator('.pits-roster li').nth(PLAYERS - 1).waitFor();
// A short fuse and a turn limit, so the clocks are exercised.
await host.getByRole('group', { name: 'Time to react' }).getByRole('button', { name: '5s' }).click();
await host.getByRole('group', { name: 'Turn timer' }).getByRole('button', { name: '30s' }).click();
await host.getByRole('button', { name: 'More lives' }).click();
await host.getByRole('button', { name: 'Fewer lives' }).click({ clickCount: 3 });
await shot(host, '2-lobby-host');
await shot(guests[0], '2-lobby-phone');
await host.getByRole('button', { name: /Deal for/ }).click();
for (const p of pages) await p.locator('.pits-plant').first().waitFor({ timeout: 20000 });
await shot(host, '3-table-host');
await shot(guests[0], '3-table-phone');
if (guests[1]) await shot(guests[1], '3-table-dark');

let moves = 0;
let reloaded = false;
let drags = 0;
let dragShot = false;
let drainShot = false;
let fired = 0;
let hostReloaded = false;
const started = Date.now();
while (moves < 400 && Date.now() - started < 240000) {
  if (await host.locator('.pits-verdict[role="status"]').count()) break;
  // A core going (an overload is the common one): the cloud, the drained pipes, the waste yard.
  if (!drainShot && (await host.locator('.pits-drain').count())) {
    drainShot = true;
    await host.waitForTimeout(1100);
    await shot(host, '7-overload');
  }
  let acted = false;
  for (const p of pages) {
    // After a reload the plant is fetched again; nothing can be played on it until it is drawn.
    if (!(await p.locator('.pits-plant').count())) continue;
    // A meltdown aimed at this player: take it, and watch it land at once.
    const take = p.getByRole('button', { name: 'Take the hit' });
    if (await take.count()) {
      if (!fired) await shot(p, '6-under-fire');
      await take.click();
      fired += 1;
      if (fired === 1) {
        await p.locator('.pits-fx-burst').waitFor({ timeout: 2500 }).catch(() => problems.push('the meltdown did not land at once when it was taken'));
        await p.waitForTimeout(650);
        await shot(p, '6-blast');
        await p.locator('.pits-drain').waitFor({ timeout: 4000 }).catch(() => problems.push('the drain to the waste yard was not shown'));
        await p.waitForTimeout(1300);
        await shot(p, '6-drain');
      }
      acted = true;
      break;
    }
    const choosing = p.locator('.pits-verdict[role="dialog"] button');
    if (await choosing.count()) {
      await choosing.first().click();
      acted = true;
      break;
    }
    const card = p.locator('.pits-hand-card:not([disabled])');
    if (!(await card.count())) continue;
    const pick = card.nth(moves % (await card.count()));
    if (moves % 3 === 0) {
      // Every third move is a drag: carry the card to a pit and let go over it.
      const all = p.locator('.pits-pit');
      const target = all.nth((moves * 7) % (await all.count()));
      await target.scrollIntoViewIfNeeded();
      // The turn can end between the count above and this line: then look at the table again.
      const from = await pick.boundingBox({ timeout: 2000 }).catch(() => null);
      const to = await target.boundingBox();
      if (!from || !to) continue;
      await p.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await p.mouse.down();
      await p.mouse.move(from.x + from.width / 2, from.y - 30, { steps: 4 });
      await p.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
      if (!dragShot) {
        dragShot = true;
        await p.screenshot({ path: `${OUT}/4-dragging.png` });
      }
      await p.mouse.up();
      drags += 1;
    } else {
      if (!(await pick.click({ timeout: 2000 }).then(() => true, () => false))) continue;
      if (moves === 4) await shot(p, '4-card-picked');
      const pits = p.locator('.pits-pit:not([disabled])');
      await pits.first().waitFor({ timeout: 3000 }).catch(() => {});
      const open = await pits.count();
      if (!open) {
        console.log(`pits browser: no core took the card: ${(await p.locator('.pits-status').first().textContent())?.trim()}`);
        continue;
      }
      await pits.nth((moves * 7) % open).click();
    }
    acted = true;
    break;
  }
  if (acted) moves += 1;
  else await host.waitForTimeout(150);
  if (moves === 12 && !reloaded && guests[0]) {
    reloaded = true;
    await guests[0].reload();
    await guests[0].locator('.pits-stage').waitFor({ timeout: 30000 }).catch(() => problems.push('a guest did not get its seat back after a reload'));
  }
  if (moves === 20 && !hostReloaded) {
    hostReloaded = true;
    await host.reload();
    await host.locator('.pits-stage').waitFor({ timeout: 40000 }).catch(() => problems.push('the host did not get the room back after a reload'));
    await guests[0].locator('.pits-hand-card').first().waitFor({ timeout: 40000 }).catch(() => problems.push('a guest lost the room when the host reloaded'));
    await host.waitForTimeout(4000);
  }
}
await host.waitForTimeout(500);
await shot(host, '5-over-host');
await shot(guests[0], '5-over-phone');
const over = await host.locator('.pits-verdict[role="status"]').count();
if (!over) problems.push(`the round did not end in ${moves} moves`);
// Lives, 21s, busts, rounds lost and won, row by row: the same on every screen.
const scores = await Promise.all(
  pages.map((p) => p.locator('.pits-score tbody tr').evaluateAll((rows) => rows.map((r) => [...r.querySelectorAll('td')].slice(0, 5).map((c) => c.textContent?.trim()).join(' ')).join(' | '))),
);
if (new Set(scores).size !== 1) problems.push(`the players do not see the same score: ${scores.join(' // ')}`);
console.log(`pits browser: ${moves} moves (${drags} by drag, ${fired} meltdowns taken), round ${over ? 'ended' : 'did not end'}`);
if (!drags) problems.push('no card was played by dragging');
console.log(scores[0]);
await browser.close();
for (const p of problems) console.error(`pits browser: FAILED - ${p}`);
process.exit(problems.length ? 1 : 0);
