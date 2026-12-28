import { drawingProblems } from './art.mjs';
import { lobbyProblems } from './lobby.mjs';
import { popProblems, WINDOWS } from './pops.mjs';
import { lobby } from './serve.mjs';
import { deal, nameOf, TABLES, tableProblems } from './table.mjs';

const PROBE =
  '.rule-step-art[data-ink-probe] { border-color: transparent !important; } astro-dev-toolbar { display: none !important; }';

/** Each part of the check: given `open(options)` for a fresh page and the site's address, the
 *  problems it finds. */
export const PARTS = {
  async art(open, url) {
    const out = [];
    const page = await open({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
    await lobby(page, url);
    await page.addStyleTag({ content: PROBE });
    const infos = page.locator('.info-pop-i');
    for (let i = 0; i < (await infos.count()); i++) {
      const name = (await infos.nth(i).getAttribute('aria-label')) ?? `setting ${i}`;
      await infos.nth(i).click();
      out.push(...(await drawingProblems(page.locator('.info-pop-bubble .rule-step-art'), name, 2)));
      await infos.nth(i).click();
    }
    await page.goto(`${url}/games/meltdown/`);
    await page.addStyleTag({ content: PROBE });
    await page.getByRole('button', { name: 'How to play' }).click();
    const figs = page.locator('.paper-dialog .rule-step-art');
    for (let i = 0; i < (await figs.count()); i++) {
      await figs.nth(i).scrollIntoViewIfNeeded();
      out.push(...(await drawingProblems(figs.nth(i), `How to play, step ${i + 1}`, 2)));
    }
    // Officemania's rulebook is drawn in the same hand and held to the same rules.
    await page.goto(`${url}/games/officemania/`);
    await page.addStyleTag({ content: PROBE });
    await page.getByRole('button', { name: 'How to play' }).click();
    const office = page.locator('.paper-dialog .rule-step-art');
    if ((await office.count()) === 0) out.push('Officemania: its rulebook shows no drawing');
    for (let i = 0; i < (await office.count()); i++) {
      await office.nth(i).scrollIntoViewIfNeeded();
      out.push(...(await drawingProblems(office.nth(i), `Officemania, how to play, step ${i + 1}`, 2)));
    }
    return out;
  },
  pops: (open, url) => popProblems(open, url, lobby),
  async lobby(open, url) {
    const out = [];
    for (const { name, width, height } of WINDOWS) {
      const page = await open({ viewport: { width, height } });
      await lobby(page, url);
      await page.waitForTimeout(400);
      out.push(...(await lobbyProblems(page, name)));
    }
    return out;
  },
  async table(open, url) {
    const out = [];
    for (const { name, width, height } of WINDOWS)
      for (const t of TABLES) {
        const page = await open({ viewport: { width, height } });
        await lobby(page, url);
        await deal(page, t);
        out.push(...(await tableProblems(page, `${name}, ${nameOf(t)}`)));
      }
    return out;
  },
};

/** The selftest's faults: each plants one breakage, and its part must name it. */
export const FAULTS = [
  {
    part: 'art',
    css: '.rule-step-art { background: repeating-linear-gradient(0deg, #000 0 2px, transparent 2px 7px) !important; }',
    finds: [/a line runs under/, /meets its frame/],
  },
  { part: 'pops', css: '.info-pop-bubble { translate: 0 1600px; }', finds: [/past the window's edge/] },
  {
    part: 'lobby',
    js: "addEventListener('click', () => { const f = document.querySelector('.pits-preview-frame'); if (f) { f.style.display = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => (f.style.display = ''))); } }, true);",
    finds: [/changed the plant's frame/, /flickers/],
  },
  {
    part: 'lobby',
    css: '.pits-key { --ink-drop: 6px !important; } .pits-key > .ink-bevel { overflow: visible !important; }',
    finds: [/hatching outside it/],
  },
  { part: 'lobby', css: '.pits-preview-tag { font-size: 24px !important; }', finds: [/preview tags .* overlap/] },
  { part: 'lobby', css: '.pits-pick, .pits-stepper { gap: 2px !important; }', finds: [/px apart/] },
  { part: 'lobby', css: '.pits-add { padding-top: 0 !important; margin-top: -2px; }', finds: [/from a rule line/] },
  { part: 'table', css: '.pits-plate[data-side] { translate: -45cqw 0; }', finds: [/runs off the drawing|overlap/] },
];
