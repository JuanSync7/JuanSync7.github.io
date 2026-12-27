#!/usr/bin/env node
// What a table does besides playing cards, in real browsers: a host, a guest on a phone and a guest
// in the dark theme. The custom value can be left empty and typed freely; a vote reshuffles only when
// everyone agrees; the host's new rules wait for the full turn; Take the hit costs the life at once;
// and the music plays, turns uneasy for a meltdown, never reaches full scale, and stops when it is
// switched off.
// Usage: node scripts/games/votes-browser.mjs --url=http://127.0.0.1:4321 [--out=dir]
// Served as pits-browser.mjs says: PUBLIC_PITS_BROKER at a broker this machine can reach.
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const URL_ = arg('url', 'http://127.0.0.1:4321');
const OUT = arg('out', 'games-out');
mkdirSync(OUT, { recursive: true });
const problems = [];
const must = (ok, text) => (ok ? console.log(`votes browser: ok - ${text}`) : problems.push(text));

const browser = await chromium.launch({
  args: ['--autoplay-policy=user-gesture-required'],
  ...(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {}),
});
const looks = [
  { viewport: { width: 1280, height: 900 }, colorScheme: 'light' },
  { ...devices['iPhone 13'] },
  { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' },
];
const pages = [];
for (const [i, look] of looks.entries()) {
  const page = await (await browser.newContext(look)).newPage();
  page.on('console', (m) => m.type() === 'error' && problems.push(`P${i} console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`P${i} error: ${e.message}`));
  pages.push(page);
}
const [host, phone, dark] = pages;
const button = (p, name) => p.getByRole('button', { name, exact: true });
const shot = (page, name) => page.locator('.game-board').screenshot({ path: `${OUT}/${name}.png` });

// Listen in on whatever reaches the host's speakers, and note which files were fetched.
await host.addInitScript(() => {
  const connect = AudioNode.prototype.connect;
  const start = AudioBufferSourceNode.prototype.start;
  window.heard = { peak: 0 };
  window.started = [];
  AudioBufferSourceNode.prototype.start = function (...at) {
    window.started.push(this.buffer.duration > 60 ? 'calm' : this.buffer.duration > 20 ? 'alert' : 'impact');
    return start.apply(this, at);
  };
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to instanceof AudioDestinationNode) {
      const ear = this.context.createAnalyser();
      ear.fftSize = 16384;
      connect.call(this, ear);
      const wave = new Float32Array(ear.fftSize);
      setInterval(() => {
        ear.getFloatTimeDomainData(wave);
        window.heard = { peak: Math.max(window.heard.peak, ...wave.map(Math.abs)), state: this.context.state };
      }, 200);
    }
    return connect.call(this, to, ...rest);
  };
});
const fetched = new Set();
host.on('response', (r) => r.url().includes('/audio/meltdown/') && r.ok() && fetched.add(r.url().split('/').pop()));

await host.goto(`${URL_}/games/meltdown/`);
await host.getByPlaceholder('Name at the table').fill('Host');
await button(host, 'Create room').click();
const code = (await host.locator('.pits-code').textContent({ timeout: 20000 }))?.trim();
for (const [i, g] of [phone, dark].entries()) {
  await g.goto(`${URL_}/games/meltdown/?room=${code}`);
  await g.getByPlaceholder('Name at the table').fill(`Guest ${i + 1}`);
  await button(g, 'Join room').click();
  await g.locator('.pits-lobby').waitFor({ timeout: 20000 });
}

// The custom value.
const timer = host.getByRole('group', { name: 'Turn timer' });
await timer.getByRole('button', { name: 'Custom' }).click();
const field = timer.locator('input');
await field.fill('');
must((await field.inputValue()) === '', 'the custom field can be left empty');
await field.pressSequentially('45', { delay: 60 });
must((await field.inputValue()) === '45', 'a number is typed one key at a time');
await field.press('Backspace');
await field.press('Backspace');
must((await field.inputValue()) === '', 'and rubbed out to nothing');
await host.waitForTimeout(400);
await shot(host, 'v1-custom-empty');
await timer.getByRole('button', { name: 'Off' }).click();
await host.getByRole('group', { name: 'Time to react' }).getByRole('button', { name: 'Off' }).click();

await button(host, 'Sound: off').click();
await host.waitForTimeout(3500);
must((await host.evaluate(() => window.heard.peak)) > 0.01, 'the calm piece is heard once the sound is on');

await host.getByRole('button', { name: /Deal for/ }).click();
for (const p of pages) await p.locator('.pits-plant').first().waitFor({ timeout: 20000 });

const shoe = () => host.locator('.pits-shoe').textContent();
must(await button(phone, 'Vote to reshuffle').isDisabled(), 'with nothing cleared there is nothing to reshuffle');

// New rules: everyone agrees, and they wait.
await button(host, 'Change the rules').click();
await host.getByRole('region', { name: 'Change the rules' }).getByRole('button', { name: 'More lives' }).click();
await shot(host, 'v3-rules-ask');
await button(host, 'Ask everyone to agree').click();
await button(dark, 'Agree').waitFor();
await shot(dark, 'v3-rules-dark');
await button(dark, 'Agree').click();
await button(phone, 'Agree').click();
await host.getByText('// new rules agreed').waitFor({ timeout: 5000 });
await shot(host, 'v3-rules-agreed');

const lives = async () => (await host.locator('.pits-score tbody tr').evaluateAll((rows) => rows.map((r) => Number.parseInt(r.querySelector('td')?.textContent ?? '', 10))));
console.log(`votes browser: lives ${await lives()}`);

let hits = 0;
let turns = 0;
let ruled = false;
let refused = false;
let voted = false;
let seenAlarm = false;
for (const end = Date.now() + 100000; Date.now() < end && !(hits && ruled && voted); ) {
  if (await host.locator('.pits-verdict[role="status"]').count()) break;
  if (!ruled && turns >= 3) {
    ruled = (await host.getByText('// new rules agreed').count()) === 0;
    if (ruled) {
      must(turns >= 3, `the new rules started after ${turns} moves by three players`);
      console.log(`votes browser: lives ${await lives()}`);
    }
  }
  if (ruled && !refused && (await button(phone, 'Vote to reshuffle').isEnabled())) {
    await button(phone, 'Vote to reshuffle').click();
    await button(host, 'Agree').waitFor();
    await shot(host, 'v2-vote-host');
    await shot(phone, 'v2-vote-phone');
    await button(host, 'Disagree').click();
    await host.getByText('// vote').waitFor({ state: 'hidden' });
    must(await button(phone, 'Vote to reshuffle').isDisabled(), 'a refused reshuffle cannot be asked again in the same full turn');
    refused = true;
  } else if (refused && !voted && (await button(host, 'Vote to reshuffle').isEnabled())) {
    const before = await shoe();
    await button(host, 'Vote to reshuffle').click();
    for (const g of [phone, dark]) await button(g, 'Agree').click();
    await host.waitForFunction((was) => document.querySelector('.pits-shoe')?.textContent !== was, before, { timeout: 5000 }).catch(() => undefined);
    voted = / 0 cleared/.test(await shoe());
    must(voted, `everyone agreed and the cleared cards went back in (${before?.split('·').slice(0, 2)} -> ${(await shoe())?.split('·').slice(0, 2)})`);
    if (!voted) break;
  }
  let acted = false;
  for (const p of pages) {
    const take = button(p, 'Take the hit');
    if (await take.count()) {
      if (!seenAlarm) {
        seenAlarm = true;
        await host.waitForTimeout(1500);
        await shot(p, 'v4-under-fire');
      }
      const was = (await lives()).reduce((a, b) => a + b, 0);
      const at = Date.now();
      await take.click();
      await host.waitForFunction((n) => [...document.querySelectorAll('.pits-score tbody tr')].reduce((a, r) => a + Number.parseInt(r.querySelector('td')?.textContent ?? '', 10), 0) < n, was, { timeout: 3000 }).then(
        () => must(true, `the hit cost its life ${Date.now() - at} ms after the press, with no clock running`),
        () => must(false, 'the hit cost its life at once'),
      );
      hits += 1;
      acted = true;
      break;
    }
    const choosing = p.locator('.pits-verdict[role="dialog"] button');
    if (await choosing.count()) {
      await choosing.first().click();
      acted = true;
      break;
    }
    const cards = p.locator('.pits-hand-card:not([disabled])');
    const held = await cards.count();
    if (!held) continue;
    // Aim for a meltdown on somebody, else for the fullest core that holds: the alarm has to be heard.
    let best = { score: -1, card: 0, pit: 0 };
    for (let c = 0; c < held; c++) {
      await cards.nth(c).click();
      const totals = await p.locator('.pits-pit').evaluateAll((all) => all.map((e) => Number(/would make (\d+)/.exec(e.getAttribute('aria-label') ?? '')?.[1] ?? 99)));
      totals.forEach((t, pit) => {
        const score = t > 21 ? 0 : t;
        if (score > best.score) best = { score, card: c, pit };
      });
    }
    await cards.nth(best.card).click();
    if (!(await p.locator('.pits-hand-card[aria-pressed="true"]').count())) await cards.nth(best.card).click();
    await p.locator('.pits-pit').nth(best.pit).click();
    const ace = p.getByRole('button', { name: /11/ });
    await p.waitForTimeout(120);
    if (await ace.count()) await ace.first().click().catch(() => undefined);
    turns += 1;
    acted = true;
    break;
  }
  if (!acted) await host.waitForTimeout(120);
}
must(ruled, 'the new rules came into force');
must(voted, 'a vote reshuffled the shoe');
must(hits > 0, 'a meltdown was aimed at someone and taken');
must(['calm.mp3', 'alert.mp3', 'impact.mp3'].every((f) => fetched.has(f)), 'the three sound files are served');
await host.waitForTimeout(1200);
const heard = await host.evaluate(() => window.heard);
const started = await host.evaluate(() => window.started);
must(started[0] === 'calm' && started.includes('alert') && started.includes('impact'), `the calm piece, the alarm and the blow all played (${started})`);
must(heard.peak < 0.9, `the mix stays clear of full scale (peak ${heard.peak.toFixed(2)})`);
await shot(host, 'v5-end-host');
await shot(phone, 'v5-end-phone');
await button(host, 'Sound: on').click();
await host.waitForTimeout(500);
must((await host.evaluate(() => window.heard.state)) === 'closed', 'switched off, the sound engine is closed');
await browser.close();
for (const p of problems) console.error(`votes browser: FAILED - ${p}`);
process.exit(problems.length ? 1 : 0);
