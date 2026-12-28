// How far Officemania's page jumps while it loads: the layout shift a browser counts (the Layout
// Instability API, the number behind Cumulative Layout Shift) from the page's open until it has drawn,
// its script has taken over the screen the build drew, and its fonts are in (`open` of ui/draw.mjs),
// which is before anything is pressed. A shift is counted when something already in sight moves without
// a press: the door arriving late and pushing down what stands under it was 0.36 at 390 px and went
// unseen, because no check read it.
// What it cannot find: a jump after the first press (a press excuses the next half second, by the API's
// own rule), a jump of something below the window, and a jump on a slower line than this machine's, where
// more of the page is in sight before the script arrives. The page is read at one width and one theme a run.

/** The most the page may shift before its first press. Google's "good" is 0.1; the page as built shifts
 *  under 0.005, from a font arriving, so 0.02 leaves room for that and for nothing a person would see. */
export const MOST_SHIFT = 0.02;

/** Runs in the page before any of its own code: keeps every shift that no press excuses. */
function keep() {
  const kept = { sum: 0, moved: [] };
  const take = (entries) => {
    for (const e of entries) {
      if (e.hadRecentInput) continue;
      kept.sum += e.value;
      const what = (e.sources ?? []).map((s) => (s.node instanceof Element ? `${s.node.tagName.toLowerCase()}.${s.node.className}` : 'a thing since removed'));
      kept.moved.push(`${e.value.toFixed(3)} (${what.slice(0, 3).join(', ')})`);
    }
  };
  const watcher = new PerformanceObserver((list) => take(list.getEntries()));
  watcher.observe({ type: 'layout-shift', buffered: true });
  window.__omShift = () => {
    take(watcher.takeRecords());
    return kept;
  };
}

/** Starts the count on every page this `page` opens from now on. Call it before the page is opened. */
export async function watchShift(page) {
  await page.addInitScript(keep);
}

/** What the open page has shifted so far: the sum, and each shift with what moved. */
export async function shiftSoFar(page) {
  return page.evaluate(() => window.__omShift());
}

/** The fault to report for a page that shifted more than it may, or null. `who` says whose load it was. */
export function shiftFault(shift, who) {
  if (shift.sum <= MOST_SHIFT) return null;
  return `the page jumped while it loaded for ${who}: layout shift ${shift.sum.toFixed(3)}, and the most allowed before the first press is ${MOST_SHIFT}; ${shift.moved.join('; ')}`;
}
