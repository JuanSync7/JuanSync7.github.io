// A game's screen under a keyboard alone: Tab is pressed from the top of the game until the focus leaves
// it, and what it landed on is compared with what is there to press. It fails on a control Tab never
// reaches, on one that shows no ring when it is reached, on an order that is not the order of the page
// (a tabindex above 0), and on a game the focus cannot get out of.

const MOST = 400;

/** Runs in the page: everything in the game a person could press, in the page's order. */
function controls(root) {
  const game = document.querySelector(root);
  if (!game) return null;
  return [...game.querySelectorAll('button, a[href], select, input, summary, [tabindex]')]
    .filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !e.disabled && getComputedStyle(e).visibility !== 'hidden';
    })
    .map((e, i) => {
      e.dataset.keysAt = String(i);
      return { at: i, off: e.tabIndex < 0, first: e.tabIndex > 0, name: `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 28)}"` };
    });
}

/** Runs in the page: where the focus is, and whether it shows. */
function focused(root) {
  const e = document.activeElement;
  if (!e || e === document.body || !e.closest(root)) return null;
  const s = getComputedStyle(e);
  const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  return { at: Number(e.dataset.keysAt ?? -1), ring: ring || s.boxShadow !== 'none' };
}

/** Tabs through the game as it stands and returns what is wrong, each named by `where`. */
export async function keys(page, where, root = '.om-game') {
  const all = await page.evaluate(controls, root);
  if (!all) return [`${where}: ${root} is not on the page`];
  const out = [];
  for (const c of all) {
    if (c.off) out.push(`taken out of the Tab order: ${c.name}`);
    if (c.first) out.push(`a tabindex above 0 puts it before the page's order: ${c.name}`);
  }
  // Start just above the game: the focus is put on its box, which Tab then leaves for the first control.
  await page.evaluate((r) => {
    const g = document.querySelector(r);
    g.setAttribute('tabindex', '-1');
    g.focus({ preventScroll: true });
  }, root);
  const reached = [];
  let left = false;
  for (let i = 0; i < Math.min(MOST, all.length + 8); i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(focused, root);
    if (!f) {
      left = true;
      break;
    }
    reached.push(f);
  }
  await page.evaluate((r) => {
    document.querySelector(r).removeAttribute('tabindex');
    for (const e of document.querySelectorAll('[data-keys-at]')) delete e.dataset.keysAt;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, root);
  if (!left) out.push(`the focus never left the game in ${reached.length} presses of Tab`);
  const order = reached.map((f) => f.at);
  for (const c of all) if (!c.off && !order.includes(c.at)) out.push(`Tab never reaches: ${c.name}`);
  if (order.some((at, i) => i > 0 && at <= order[i - 1])) out.push('Tab does not follow the order of the page');
  for (const f of reached) if (!f.ring) out.push(`no ring when the focus is on: ${all[f.at]?.name ?? 'something unnamed'}`);
  return [...new Set(out)].map((p) => `${where}: ${p}`);
}
