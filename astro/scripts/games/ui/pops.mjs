/** R-WEB (pop-ups): every pop-up is whole in the window, on a desk and on a phone, wherever the
 *  thing that opened it stands: each "i" is put near the window's foot, then near its top, and
 *  tapped; its bubble must keep the token's edge from every side. The rulebook dialog too. */
export const WINDOWS = [
  { name: 'desk', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
];

async function inside(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return 'it did not open';
    const r = el.getBoundingClientRect();
    const edge = Number.parseFloat(getComputedStyle(el).getPropertyValue('--pp-pop-edge')) || 0;
    const w = document.documentElement.clientWidth;
    const h = window.innerHeight;
    const out = [];
    if (r.top < edge - 0.5) out.push(`its top is ${Math.round(edge - r.top)}px past the window's edge`);
    if (r.bottom > h - edge + 0.5) out.push(`its foot is ${Math.round(r.bottom - h + edge)}px past the window's edge`);
    if (r.left < edge - 0.5) out.push('it is cut on the left');
    if (r.right > w - edge + 0.5) out.push('it is cut on the right');
    return out.join(', ');
  }, selector);
}

export async function popProblems(open, url, enter) {
  const out = [];
  for (const win of WINDOWS) {
    const { name, ...size } = win;
    const page = await open({
      viewport: { width: size.width, height: size.height },
      isMobile: size.isMobile,
      hasTouch: size.hasTouch,
    });
    await enter(page, url);
    const infos = page.locator('.info-pop-i');
    const n = await infos.count();
    for (const i of [...new Set([0, Math.floor(n / 2), n - 1])]) {
      for (const [where, from] of [
        ['near the foot', size.height - 40],
        ['near the top', 90],
      ]) {
        await infos.nth(i).evaluate((el, y) => window.scrollBy(0, el.getBoundingClientRect().top - y), from);
        await infos.nth(i).click();
        await page.waitForTimeout(120);
        const bad = await inside(page, '.info-pop-bubble');
        if (bad) out.push(`${name}: the "i" of ${await infos.nth(i).getAttribute('aria-label')} ${where}: ${bad}`);
        await infos.nth(i).click();
      }
    }
    await page.goto(`${url}/games/meltdown/`);
    await page.getByRole('button', { name: 'How to play' }).click();
    await page.waitForTimeout(200);
    const r = await page.locator('dialog[open]').boundingBox();
    if (!r || r.y < 0 || r.y + r.height > size.height || r.x < 0 || r.x + r.width > size.width)
      out.push(`${name}: the rulebook is not whole in the window`);
  }
  return out;
}
