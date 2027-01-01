// The draw of Officemania's play-through: the one place its chance is held.
// The page has three sources of chance, and a check that leaves them alone is dealt another game on
// every run and fails, once in a while, with nothing wrong in the page:
//   - the clock's start. The page seeds each game, and makes each office code, from its clock;
//   - the browser's dice. Each phone makes the key of its seat from them, and the dealer pairs
//     colleagues by their seats' keys, so other keys are another game;
//   - a clock left running. A slow machine then gives the game more seconds between two presses than a
//     quick one, so cards close and quarters end at other moments of the script.
// So the play-through holds all three here, as the game's own scripts/clock.cjs does:
//   - the clock starts at one fixed moment (FIXED), is stopped before the page is opened, and moves
//     only by the seconds the script gives it (`page.clock.runFor`);
//   - the dice (`crypto.getRandomValues`, and `Math.random` for anything else on the page) give the
//     same numbers for one draw;
//   - the page is opened with `open`, which waits in real time for the page to draw, for its script to
//     take over the screen the build drew, and for its fonts, while the game's clock stands still.
// `--draw=fresh` (or DRAW=fresh) starts the clock at the time of day, for a game nobody has seen. Every
// run prints where its clock started, and `--draw=<that number>` plays the same game again.
//
// What a fixed draw cannot find. One game is played, so only what it deals is pressed and measured:
//   - the practice game deals the person 15 of the 21 kinds of task (game 0.33.0), never `approve`, `cables`,
//     `filing`, `polish_profile`, `printer` or `wires`. The company lasts the year, so the folded ending is
//     not drawn;
//   - the table finishes one `same_answer` from both of its phones, and meets no other task between two
//     of them;
//   - widths, contrast, sizes and the Tab walk are read on the cards the person holds 150 seconds into
//     the first quarter, and on the table's cards after its two-ended task, and on no other card;
//   - a fault that needs another order of seat keys, or real time passing between two presses, is not met.
// The cards that game never deals are met by officemania-cards.mjs, which opens offices with only some kinds
// of task left on (ui/card-offices.mjs) and holds its draw here too.
// A pass rule can fail on a fresh draw from what was dealt, with nothing wrong in the page: play the
// printed number again, and read whether the page or the rule is at fault.
// officemania:selftest holds the play-through's scripts to this file (steadyFaults of officemania-facts.ts).

/**
 * Where the clock starts unless the run says otherwise, in milliseconds since 1970. The number is one of
 * eight fresh draws, kept because it deals the person of the practice game the most kinds of task of the
 * eight when it was chosen (game 0.28.0). Since the five kinds added in 0.33.0 it deals 15 of the 21, every
 * kind but `approve`, `cables`, `filing`, `polish_profile`, `printer` and `wires`, in a year the company
 * lasts, and the table's three phones a `same_answer` between two of them in the first quarter (before
 * 0.33.0 it was 13 of 16 and a `door_code`). It was kept: the play-through's pass rules hold on it, and the
 * kinds it never deals are met by the check of the cards. The run prints the
 * kinds dealt, so a new copy of the game that deals this draw otherwise shows in the first line that differs.
 */
export const FIXED = 1798243806412;

/** Where the clock starts for what the run asked: nothing (FIXED), `fresh` (the time of day) or a number. */
export function startOf(draw, wall = Date.now()) {
  if (draw === undefined || draw === '') return FIXED;
  if (draw === 'fresh') return wall;
  const at = Number(draw);
  if (!Number.isSafeInteger(at) || at < 0) throw new Error(`the draw is "fresh" or a whole number of milliseconds since 1970, and it was "${draw}"`);
  return at;
}

/** Runs in the page before any of its own code: its dice give the same numbers every time for one `seed`. */
function fixDice(seed) {
  let x = seed || 1;
  const next = () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return x >>> 0;
  };
  crypto.getRandomValues = (bytes) => {
    for (let i = 0; i < bytes.length; i++) bytes[i] = next();
    return bytes;
  };
  Math.random = () => next() / 2 ** 32;
}

/** Fixes the page's clock at `at` and its dice from it, before the page is opened, and prints the draw. */
export async function holdDraw(page, at) {
  await page.clock.install({ time: at });
  await page.clock.pauseAt(at);
  await page.addInitScript(fixDice, at % 2 ** 31);
  console.log(`the draw: the page's clock starts at ${at} and moves only when this script moves it. --draw=${at} plays this game again, --draw=fresh another.`);
}

/** Runs in the page: waits until it has drawn two more frames. The browser's own drawing tells it, since
 *  the page's timers stand still with its clock. */
async function twoFrames() {
  const frame = () =>
    new Promise((done) => {
      const seen = new IntersectionObserver(() => {
        seen.disconnect();
        done(undefined);
      });
      seen.observe(document.documentElement);
    });
  await frame();
  await frame();
}

/**
 * Opens an address and waits until the page has drawn `first`, a selector, its script has taken over the
 * screen the build drew (Astro takes `ssr` off an island once it answers presses), its fonts are in, and
 * two frames have been drawn since. The page arrives over the network in real time; the game's clock
 * stands still meanwhile, so however long the machine takes, the game has had no second yet. A press
 * before the script has the screen would land on a button that does nothing, so every script opens here.
 */
export async function open(page, url, first) {
  await page.goto(url);
  await page.locator(first).first().waitFor({ timeout: 30000 });
  await page.locator(`astro-island[ssr]:has(${first})`).first().waitFor({ state: 'detached', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.evaluate(twoFrames);
}
