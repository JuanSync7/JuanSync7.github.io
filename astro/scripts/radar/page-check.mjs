#!/usr/bin/env node
/**
 * The radar page (/radar/), proved in a browser on the built site.
 *
 *   npm run build && npx astro preview --port 4321
 *   npm run radar:page -- --url=http://127.0.0.1:4321
 *
 * At each window size in page-check.json (a 1280 by 800 laptop and a 390 by 844 phone) it proves:
 *   - nothing runs past the window's sides (the page does not scroll sideways, and no drawn box of the
 *     block is cut off by the page's own clipping), in either theme, and no page writes a console error;
 *   - the first laptop window holds at most `mainCardsInFirstWindow` article cards;
 *   - each filter narrows the list to the pieces it should, and reset brings every piece back;
 *   - Motion off holds still a figure that was seen to move, and stops the cards' CSS transitions;
 *     Simple view removes every figure;
 *   - the rail minimises and is still minimised after a reload (laptop), or opens from its bar (phone);
 *   - a click on a card's figure reaches the card's article;
 *   - through a list of `fixtureDays` days, scrolled to its end, no more than `liveFigures` figures
 *     ever exist at once, and a figure far from the window is removed.
 *
 * The bound. A card's figure exists while its slot is within a window and a half of the screen, a zone
 * four windows tall. A card is never shorter than --pp-radar-card-h (236 px) and a slot is 203 px tall,
 * so at most (4 x 844 + 203) / 236 = 15.2 slots can touch the zone at once: 16 is the bound.
 *
 * The long list is made in the browser by the page's test-only flag (?radar-fixture=N, see
 * components/radar/fixture.ts); the check also proves the flag leaves the page's shipped index as it is,
 * and that on a page a visitor reaches (any host but this machine's: `visitorHost`, routed in the browser
 * to the served build) the flag does nothing and the test list's code is never fetched.
 * What a filter should keep is worked out here from that index, apart from the page's own code.
 *
 * Screenshots go to radar-out/ (both sizes, both themes, and each state). Read them: this check
 * measures, it does not judge the look.
 *
 * Exit: 0 every check passed; 1 the page failed a check; 2 wrong usage; 3 it could not run
 * (no browser, or nothing answers at the address).
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const SITE = fileURLToPath(new URL('../..', import.meta.url));
const EXITS = { 0: 'pass', 1: 'fail', 2: 'usage', 3: 'cannot run' };
function finish(code, what) {
  console.log(`radar:page exit ${code} (${EXITS[code]}): ${what}`);
  process.exit(code);
}

/** The check's settings, read once here: one that is missing or wrong stops the run before a page is opened. */
function settings() {
  const read = JSON.parse(readFileSync(new URL('./page-check.json', import.meta.url), 'utf8'));
  const count = (value) => Number.isInteger(value) && value > 0;
  const counts = ['mainCardsInFirstWindow', 'fixtureDays', 'liveFigures', 'scrollStepWindows', 'scrollSteps', 'stillMs', 'movingPairs', 'stillTries', 'waitMs'];
  const texts = ['route', 'out', 'chromiumFallback', 'fixtureParam', 'visitorHost'];
  const views = Object.values(read.views ?? {});
  const wrong = [
    ...counts.filter((key) => !count(read[key])),
    ...texts.filter((key) => typeof read[key] !== 'string' || read[key] === ''),
    ...(views.length && views.every((view) => count(view?.width) && count(view?.height)) ? [] : ['views']),
    ...(Array.isArray(read.themes) && read.themes.length ? [] : ['themes']),
    // A figure is held still over `movingPairs` pictures, so fewer tries than that could never pass.
    ...(read.stillTries >= read.movingPairs ? [] : ['stillTries (below movingPairs)']),
  ];
  if (wrong.length) finish(3, `scripts/radar/page-check.json has no usable ${wrong.join(', ')}: set them and run again`);
  return read;
}

const cfg = settings();
const base = process.argv.find((arg) => arg.startsWith('--url='))?.slice('--url='.length);
if (!base) finish(2, 'give the served build: npm run radar:page -- --url=http://127.0.0.1:4321');
const address = new URL(cfg.route, base).href;
const out = join(SITE, cfg.out);

const problems = [];
const errors = [];
const measured = {};

function need(holds, message) {
  if (!holds) throw new Error(message);
}

const piecesOf = (row) => [row.main, row.report, ...row.subs].filter(Boolean);
const pathOf = (piece) => `${cfg.route}${piece.id}/`;

/** The page's own index of every day, as it shipped. */
const indexText = (page) => page.evaluate(() => document.querySelector('script[data-radar-index]')?.textContent ?? '');

/** What the page shows now: its counts, the pieces drawn, and how far (in px) it runs past the window's sides. */
const state = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-radar]');
    const rail = document.querySelector('[data-radar-filters]');
    const inWindow = (el) => el.getBoundingClientRect().bottom > 0 && el.getBoundingClientRect().top < window.innerHeight;
    // The page clips what runs past its edge, so nothing scrolls sideways even when a part is cut off:
    // every box of the block that is drawn (a closed <details> still lays its content out) is held
    // inside the window as well.
    const drawn = [root, ...root.querySelectorAll('*')].filter((el) => el.checkVisibility());
    const boxes = drawn.map((el) => el.getBoundingClientRect()).filter((box) => box.width > 1 && box.height > 1);
    return {
      shown: Number(root.dataset.radarShown),
      pieces: Number(root.dataset.radarPieces),
      drawn: [...root.querySelectorAll('[data-radar-card]')].map((card) => new URL(card.querySelector(':scope > a').href).pathname),
      mainInWindow: [...root.querySelectorAll('[data-radar-day] > [data-radar-card="main"]')].filter(inWindow).length,
      figures: root.querySelectorAll('[data-radar-figure]').length,
      canvases: root.querySelectorAll('canvas').length,
      overflow: Math.ceil(Math.max(document.documentElement.scrollWidth - window.innerWidth, ...boxes.map((box) => Math.max(box.right - window.innerWidth, -box.left)))),
      railOpen: rail.open,
      railWidth: rail.getBoundingClientRect().width,
      railMin: document.documentElement.dataset.radarRail === 'min',
    };
  });

/** Waits until `test` holds in the page, and says what was waited for when it never does. */
async function until(page, what, test, arg = null) {
  await page.waitForFunction(test, arg, { timeout: cfg.waitMs }).catch((error) => {
    throw new Error(`${what}: not within ${cfg.waitMs} ms (${error instanceof Error ? error.name : 'error'})`);
  });
}

/** Resolves once the island has woken: the rail is no longer hidden and the block carries its counts. */
const awake = (page) =>
  until(page, 'the island wakes (the rail shows and the block carries its counts)', () => {
    const root = document.querySelector('[data-radar]');
    const rail = document.querySelector('[data-radar-filters]');
    return Boolean(root?.dataset.radarPieces && rail && !rail.hidden);
  });

const shows = (page, count) => until(page, `the list shows ${count} pieces`, (n) => Number(document.querySelector('[data-radar]')?.dataset.radarShown) === n, count);

const rootHas = (page, name, value) =>
  until(page, `<html> carries ${name} = ${value}`, ([key, want]) => (document.documentElement.dataset[key] ?? null) === want, [name, value]);

/** A screenshot worth reading: every figure near the window is built and has drawn itself in (a figure
 *  is whole by its rest time, which `stillMs` covers). */
async function pictured(page, shot, name) {
  await until(page, 'every live figure is built', () => [...document.querySelectorAll('[data-radar-figure="live"] canvas')].every((canvas) => canvas.getAttribute('role') === 'img'));
  await page.waitForTimeout(cfg.stillMs);
  await shot(name);
}

async function openRail(page) {
  if ((await state(page)).railOpen) return;
  await page.click('[data-radar-filters] > summary');
  await until(page, 'the rail opens', () => document.querySelector('[data-radar-filters]').open);
}

/** The id fewest pieces carry, and those pieces: the choice of a filter that narrows the most. */
function rarest(pieces, idsOf) {
  const held = new Map();
  for (const piece of pieces) for (const id of idsOf(piece)) held.set(id, [...(held.get(id) ?? []), piece]);
  const [first] = [...held].sort((a, b) => a[1].length - b[1].length || a[0].localeCompare(b[0]));
  return first ? { id: first[0], pieces: first[1] } : { id: '', pieces: [] };
}

/** One case for each filter of the rail: how to set it, and the pieces it must leave. */
function filterCases(rows) {
  const all = rows.flatMap(piecesOf);
  const dayOf = new Map(rows.flatMap((row) => piecesOf(row).map((piece) => [piece.id, row.day])));
  const month = rarest(all, (piece) => [dayOf.get(piece.id).slice(0, 7)]);
  const category = rarest(all, (piece) => [piece.category]);
  const tag = rarest(all, (piece) => piece.tags);
  const verdict = rarest(all, (piece) => (piece.verdict ? [piece.verdict] : []));
  const newest = rows[0].main;
  const form = '[data-radar-filters]';
  return [
    { name: 'search text', must: newest, set: (page) => page.fill(`${form} input[name="text"]`, newest.repo.split('/').pop()) },
    {
      name: `month ${month.id}`,
      keeps: month.pieces,
      option: `${form} select[name="month"] option[value="${month.id}"]`,
      set: (page) => page.selectOption(`${form} select[name="month"]`, month.id),
    },
    {
      name: `category ${category.id}`,
      keeps: category.pieces,
      option: `${form} select[name="category"] option[value="${category.id}"]`,
      picture: 'filter-category',
      set: (page) => page.selectOption(`${form} select[name="category"]`, category.id),
    },
    {
      name: `tag ${tag.id}`,
      keeps: tag.pieces,
      set: async (page) => {
        await page.click(`${form} details > summary`);
        await page.check(`${form} input[name="tag"][value="${tag.id}"]`);
      },
    },
    { name: 'no articles', keeps: all.filter((piece) => piece.kind === 'search'), set: (page) => page.uncheck(`${form} input[name="kind"][value="articles"]`) },
    { name: 'no search reports', keeps: all.filter((piece) => piece.kind !== 'search'), set: (page) => page.uncheck(`${form} input[name="kind"][value="reports"]`) },
    { name: `verdict ${verdict.id}`, keeps: verdict.pieces, set: (page) => page.check(`${form} input[name="verdict"][value="${verdict.id}"]`) },
  ];
}

async function filterHolds(page, rows, test, shot) {
  const total = rows.flatMap(piecesOf).length;
  if (test.keeps) need(test.keeps.length > 0 && test.keeps.length < total, `it keeps ${test.keeps.length} of ${total} pieces, so it cannot be seen to narrow`);
  if (test.option) {
    // An option counts pieces, as the status line does: "(2)" beside a choice that shows 2.
    const label = await page.locator(test.option).textContent();
    const counted = Number(/\((\d+)\)\s*$/.exec(label ?? '')?.[1]);
    need(counted === test.keeps.length, `its option counts ${counted}, the choice keeps ${test.keeps.length} pieces`);
  }
  await test.set(page);
  if (test.keeps) await shows(page, test.keeps.length);
  else await until(page, `the list shows fewer than ${total} pieces`, (n) => Number(document.querySelector('[data-radar]').dataset.radarShown) < n, total);
  const now = await state(page);
  const allowed = new Set((test.keeps ?? rows.flatMap(piecesOf)).map(pathOf));
  need(now.shown > 0 && now.drawn.length > 0, 'it leaves nothing');
  need(now.drawn.every((path) => allowed.has(path)), 'it draws a piece it should hide');
  if (test.must) need(now.drawn.includes(pathOf(test.must)), 'it hides the piece that was searched for');
  if (test.picture) await pictured(page, shot, test.picture);
  await page.click('[data-radar-reset]');
  await shows(page, total);
  need(await page.isDisabled('[data-radar-reset]'), 'reset is still offered after it ran');
}

/** A text no piece holds shows the empty state, whose button brings the list back. */
async function emptyHolds(page, rows, shot) {
  await page.fill('[data-radar-filters] input[name="text"]', rows.flatMap(piecesOf).map((piece) => piece.id).join(''));
  await until(page, 'the empty state shows', () => Boolean(document.querySelector('[data-radar-empty]')));
  need((await state(page)).shown === 0, 'the empty state shows while pieces are counted as shown');
  await shot('filter-empty');
  await page.click('[data-radar-empty] button');
  await shows(page, rows.flatMap(piecesOf).length);
}

/** How many of `pairs` pictures of the canvas, each taken `stillMs` after the last, differ from the one before. */
async function changes(page, canvas, pairs) {
  let last = await canvas.screenshot();
  let changed = 0;
  for (let at = 0; at < pairs; at++) {
    await page.waitForTimeout(cfg.stillMs);
    const now = await canvas.screenshot();
    if (!now.equals(last)) changed++;
    last = now;
  }
  return changed;
}

/** True once `pairs` pictures in a row are the same, within `stillTries` pictures. */
async function settles(page, canvas, pairs) {
  let last = await canvas.screenshot();
  let run = 0;
  for (let at = 0; at < cfg.stillTries && run < pairs; at++) {
    await page.waitForTimeout(cfg.stillMs);
    const now = await canvas.screenshot();
    run = now.equals(last) ? run + 1 : 0;
    last = now;
  }
  return run >= pairs;
}

/** Motion off must stop a figure that was moving. The first live figure seen to change twice over
 *  `movingPairs` pictures is the one held to it (its drawing-in can account for one change, and a scene
 *  may rest between moves); with Motion off it must then stay the same over as many pictures. A scene
 *  that is still of itself is passed over and counted, because it could prove nothing. */
async function motionHolds(page, viewName) {
  const live = page.locator('[data-radar-figure="live"] canvas');
  await until(page, 'every live figure is built', () => {
    const canvases = [...document.querySelectorAll('[data-radar-figure="live"] canvas')];
    return canvases.length > 0 && canvases.every((canvas) => canvas.getAttribute('role') === 'img');
  });
  const count = await live.count();
  let at = 0;
  while (at < count && (await changes(page, live.nth(at), cfg.movingPairs)) < 2) at++;
  measured[`${viewName} figures passed over as still with Motion on`] = `${at} of ${count} live`;
  need(at < count, `none of the ${count} live figures moves with Motion on, so holding still proves nothing`);
  await page.uncheck('[data-radar-filters] input[name="motion"]');
  await rootHas(page, 'radarMotion', 'off');
  need(await settles(page, live.nth(at), cfg.movingPairs), 'a figure still moves with Motion off');
  const moving = await page.evaluate(() =>
    [...document.querySelectorAll('[data-radar-card] :is(h2, h3), [data-radar-card] a')].filter((el) =>
      getComputedStyle(el).transitionDuration.split(',').some((time) => Number.parseFloat(time) > 0),
    ).length,
  );
  need(moving === 0, `${moving} card parts still have a CSS transition with Motion off`);
  await page.check('[data-radar-filters] input[name="motion"]');
  await rootHas(page, 'radarMotion', null);
}

async function simpleHolds(page, shot) {
  need((await state(page)).figures > 0, 'the page has no figure before Simple view is on');
  await page.check('[data-radar-filters] input[name="simple"]');
  await rootHas(page, 'radarSimple', 'on');
  await until(page, 'no figure slot or canvas is left', () => !document.querySelector('[data-radar] [data-radar-figure], [data-radar] canvas'));
  need((await state(page)).overflow <= 0, 'the simple view overflows sideways');
  await shot('simple');
  await page.uncheck('[data-radar-filters] input[name="simple"]');
  await until(page, 'the figures come back', () => Boolean(document.querySelector('[data-radar] [data-radar-figure]')));
}

/** Laptop: the rail minimises to a narrower tab and stays so after a reload. */
async function railRemembers(page, shot) {
  const open = await state(page);
  need(open.railOpen && !open.railMin, 'the rail is not open on a first visit');
  await page.click('[data-radar-filters] > summary');
  await rootHas(page, 'radarRail', 'min');
  const min = await state(page);
  need(!min.railOpen && min.railWidth < open.railWidth, `minimised, the rail is ${min.railWidth}px wide, open it was ${open.railWidth}px`);
  await page.reload();
  await awake(page);
  const again = await state(page);
  need(again.railMin && !again.railOpen, 'the rail is open again after a reload');
  need(again.overflow <= 0, 'the page overflows sideways with the rail minimised');
  await pictured(page, shot, 'rail-min');
  await page.click('[data-radar-filters] > summary');
  await rootHas(page, 'radarRail', null);
}

/** Phone: the rail is a closed bar above the list, and opens to the form. */
async function railOpens(page, shot) {
  need(!(await state(page)).railOpen, 'the rail is open on arrival on a phone');
  await openRail(page);
  need(await page.isVisible('[data-radar-filters] input[name="text"]'), 'the open rail shows no search box');
  need((await state(page)).overflow <= 0, 'the page overflows sideways with the rail open');
  await shot('rail-open');
}

async function clickReaches(page, rows, shot) {
  const card = page.locator('[data-radar-day] > [data-radar-card="main"]').first();
  const slot = card.locator('[data-radar-figure]');
  await slot.scrollIntoViewIfNeeded();
  const box = await slot.boundingBox();
  need(box, 'the first card has no figure slot to click');
  // The link's layer covers the figure, so the click is made at a point of the window, as a reader's is.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const piece = rows[0].main;
  await until(page, `the address becomes ${pathOf(piece)}`, (path) => window.location.pathname === path, pathOf(piece));
  await until(page, 'the article shows its title', (title) => document.querySelector('h1')?.textContent.trim() === title, piece.title);
  // The page turns over while the article arrives (layout/page-curl.ts marks <html> for as long).
  await until(page, 'the page turn ends', () => !('ppTurn' in document.documentElement.dataset));
  await shot('article');
}

/** Scrolls the long list to its end, counting at every change of the list how many figures exist. */
async function longListHolds(page, plainIndex, shot) {
  const days = cfg.fixtureDays;
  await page.goto(`${address}?${cfg.fixtureParam}=${days}`);
  await until(page, `the test list of ${days} days is made`, (n) => Number(document.querySelector('[data-radar]')?.dataset.radarFixture) === n, days);
  need((await indexText(page)) === plainIndex, 'the test flag changed the index the page ships');
  await page.evaluate(() => {
    const root = document.querySelector('[data-radar]');
    const peak = { figures: 0, canvases: 0, farKept: 0 };
    const count = () => {
      peak.figures = Math.max(peak.figures, root.querySelectorAll('[data-radar-figure="live"]').length);
      peak.canvases = Math.max(peak.canvases, root.querySelectorAll('canvas').length);
      peak.farKept = Math.max(peak.farKept, root.querySelectorAll('[data-radar-figure="far"] > *').length);
    };
    new MutationObserver(count).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-radar-figure'] });
    count();
    window.radarPeak = peak;
  });
  let reached = false;
  let over = false;
  for (let step = 0; step < cfg.scrollSteps && !reached && !over; step++) {
    reached = await page.evaluate((windows) => {
      const end = document.querySelector('[data-radar-end]');
      if (end.dataset.radarEnd === 'first' && end.getBoundingClientRect().top < window.innerHeight) return true;
      window.scrollBy({ top: windows * window.innerHeight, behavior: 'instant' });
      return false;
    }, cfg.scrollStepWindows);
    // Past the bound there is nothing more to learn, and a page that keeps every figure would take very long to scroll.
    over = await page.evaluate((bound) => window.radarPeak.figures > bound || window.radarPeak.canvases > bound, cfg.liveFigures);
    if (over) break;
    await until(page, 'the list settles after a scroll (older days added, every slot on screen has its figure)', () => {
      const onScreen = (el) => el.getBoundingClientRect().bottom > 0 && el.getBoundingClientRect().top < window.innerHeight;
      const end = document.querySelector('[data-radar-end]');
      if (end.dataset.radarEnd === 'more' && onScreen(end)) return false;
      return [...document.querySelectorAll('[data-radar-figure]')].filter(onScreen).every((slot) => slot.dataset.radarFigure === 'live' && slot.querySelector('canvas'));
    });
  }
  const end = await page.evaluate(() => {
    const slots = [...document.querySelectorAll('[data-radar-figure]')];
    return {
      days: document.querySelectorAll('[data-radar-day]').length,
      far: slots.filter((slot) => slot.dataset.radarFigure === 'far').length,
      firstGone: slots[0]?.dataset.radarFigure === 'far' && slots[0].childElementCount === 0,
      peak: window.radarPeak,
    };
  });
  await pictured(page, shot, 'long-list-end');
  need(!over, `${end.peak.figures} figures (${end.peak.canvases} canvases) existed at once with ${end.days} days drawn, the bound is ${cfg.liveFigures}`);
  need(reached, `the end of the list was not reached in ${cfg.scrollSteps} steps (${end.days} of ${days} days drawn)`);
  need(end.days === days, `${end.days} days are drawn at the end, the list has ${days}`);
  need(end.peak.figures > 0, 'no figure was ever counted, so the bound proves nothing');
  need(end.peak.farKept === 0, 'a far slot kept its figure');
  need(end.far > 0 && end.firstGone, 'the first card is far from the window and still has its figure');
  return end.peak;
}

/** Runs one named check on a fresh page of the radar (its own context, so no setting carries over). */
async function check(browser, viewName, theme, name, run) {
  const label = `${viewName}, ${theme}: ${name}`;
  const context = await browser.newContext({ viewport: cfg.views[viewName], colorScheme: theme });
  context.setDefaultTimeout(cfg.waitMs);
  const page = await context.newPage();
  page.on('console', (message) => message.type() === 'error' && errors.push(`${label}: ${message.text()}`));
  page.on('pageerror', (error) => errors.push(`${label}: ${error.message}`));
  const shot = (what) => page.screenshot({ path: join(out, `check-${viewName}-${theme}-${what}.png`) });
  try {
    await page.goto(address);
    await awake(page);
    await run(page, shot);
    console.log(`ok    ${label}`);
  } catch (error) {
    problems.push(`${label}: ${error instanceof Error ? error.message.split('\n')[0] : 'an unknown failure'}`);
    console.log(`FAILS ${label}`);
    await shot('failed').catch(() => undefined);
  } finally {
    await context.close();
  }
}

/** The page as a visitor gets it: the same build under another host name, with the test flag asked for. */
async function visitorHolds(browser, rows) {
  const label = 'visitor: the test flag does nothing';
  const visitor = `http://${cfg.visitorHost}`;
  const context = await browser.newContext({ viewport: cfg.views.desktop });
  context.setDefaultTimeout(cfg.waitMs);
  const fetched = [];
  await context.route(`${visitor}/**`, async (route) => {
    const asked = new URL(route.request().url());
    fetched.push(asked.pathname);
    await route.fulfill({ response: await route.fetch({ url: new URL(asked.pathname + asked.search, base).href }) });
  });
  const page = await context.newPage();
  page.on('console', (message) => message.type() === 'error' && errors.push(`${label}: ${message.text()}`));
  page.on('pageerror', (error) => errors.push(`${label}: ${error.message}`));
  try {
    await page.goto(new URL(`${cfg.route}?${cfg.fixtureParam}=${cfg.fixtureDays}`, visitor).href);
    await awake(page);
    await page.waitForLoadState('networkidle');
    const seen = await page.evaluate(() => {
      const root = document.querySelector('[data-radar]');
      return { fixture: root.dataset.radarFixture ?? null, pieces: Number(root.dataset.radarPieces), note: Boolean(root.querySelector('.radar-note')) };
    });
    need(seen.fixture === null && !seen.note, 'a visitor\'s page made the test list');
    need(seen.pieces === rows.flatMap(piecesOf).length, `a visitor's page counts ${seen.pieces} pieces, the index holds ${rows.flatMap(piecesOf).length}`);
    need(!fetched.some((path) => /fixture/i.test(path)), 'a visitor\'s page fetched the test list\'s code');
    need(fetched.some((path) => path.endsWith('.js')), 'no script was fetched through the visitor\'s host, so the check proves nothing');
    console.log(`ok    ${label}`);
  } catch (error) {
    problems.push(`${label}: ${error instanceof Error ? error.message.split('\n')[0] : 'an unknown failure'}`);
    console.log(`FAILS ${label}`);
  } finally {
    await context.close();
  }
}

async function checkView(browser, viewName) {
  let rows = [];
  let plainIndex = '';
  for (const theme of cfg.themes) {
    await check(browser, viewName, theme, 'first window', async (page, shot) => {
      plainIndex = await indexText(page);
      rows = JSON.parse(plainIndex);
      const first = await state(page);
      need(first.pieces === rows.flatMap(piecesOf).length && first.shown === first.pieces, `the page counts ${first.shown} of ${first.pieces} pieces, its index holds ${rows.flatMap(piecesOf).length}`);
      need(first.overflow <= 0, `the page overflows sideways by ${first.overflow}px`);
      need(first.mainInWindow >= 1, 'the first window holds no article card');
      if (viewName === 'desktop') need(first.mainInWindow <= cfg.mainCardsInFirstWindow, `the first window holds ${first.mainInWindow} article cards, at most ${cfg.mainCardsInFirstWindow} may`);
      measured[`${viewName} article cards in the first window`] = first.mainInWindow;
      await until(page, 'the first figure is built', () => Boolean(document.querySelector('[data-radar-figure="live"] canvas[role="img"]')));
      await pictured(page, shot, 'first-window');
    });
  }
  const [theme] = cfg.themes;
  if (!rows.length) return void problems.push(`${viewName}: the page's index could not be read, so nothing else was checked`);
  const on = (name, run) => check(browser, viewName, theme, name, run);
  await on(viewName === 'desktop' ? 'the rail minimises and remembers' : 'the rail opens', viewName === 'desktop' ? railRemembers : railOpens);
  for (const test of filterCases(rows)) {
    await on(`filter, ${test.name}`, async (page, shot) => {
      await openRail(page);
      await filterHolds(page, rows, test, shot);
    });
  }
  await on('filter, a text nothing holds', async (page, shot) => {
    await openRail(page);
    await emptyHolds(page, rows, shot);
  });
  await on('Motion off holds figures still', async (page) => {
    await openRail(page);
    await motionHolds(page, viewName);
  });
  await on('Simple view removes figures', async (page, shot) => {
    await openRail(page);
    await simpleHolds(page, shot);
  });
  await on('a click on a card reaches its article', (page, shot) => clickReaches(page, rows, shot));
  await on(`a list of ${cfg.fixtureDays} days keeps at most ${cfg.liveFigures} figures`, async (page, shot) => {
    const peak = await longListHolds(page, plainIndex, shot);
    measured[`${viewName} most figures at once`] = `${peak.figures} (${peak.canvases} canvases)`;
  });
  if (viewName === 'desktop') await visitorHolds(browser, rows);
}

const answers = await fetch(address).then(
  (reply) => reply.ok,
  () => false,
);
if (!answers) finish(3, `nothing answers at ${address}: serve the build first (npx astro preview)`);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { executablePath: cfg.chromiumFallback }).catch(() => null);
if (!browser) finish(3, `no Chromium to run: neither Playwright's own nor ${cfg.chromiumFallback}`);
for (const viewName of Object.keys(cfg.views)) await checkView(browser, viewName);
await browser.close();

for (const [name, value] of Object.entries(measured)) console.log(`measured: ${name} = ${value}`);
for (const error of errors) console.error(`console error, ${error}`);
for (const problem of problems) console.error(`problem, ${problem}`);
const failed = problems.length + errors.length;
if (failed) finish(1, `${problems.length} failed check(s) and ${errors.length} console error(s) on ${address}`);
finish(0, `the radar page holds at ${Object.keys(cfg.views).join(' and ')}; screenshots in ${cfg.out}/`);
