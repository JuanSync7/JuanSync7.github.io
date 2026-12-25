// Officemania's table of phones under one pair of hands: the door's second way in is opened, every
// phone is taken through its first day (each types the staff number shown on the colleague's phone),
// and then one task is finished from both of its ends, on two different phones. It follows the game's
// own scripts/table_browser.cjs, finding everything by its hook (ui/hooks.mjs). On a narrow screen one
// side shows at a time, so the side is chosen before a phone is touched.
import { om } from './hooks.mjs';

const INTRO = `${om('task')}[data-kind="introduce"]`;

/** Plays the table and returns what is wrong, with what was done. `t` is the page and the run's own tools. */
export async function playTable(t) {
  const { page, tick, measure, walk, firstDaySeconds } = t;
  const problems = [];
  const phones = page.locator(om('phone'));
  const office = page.locator(om('office'));
  /** Shows the office screen (0) or a phone (from 1) where the page holds one side at a time. */
  const show = async (n) => {
    const b = page.locator(n === 0 ? om('sideOffice') : om('sidePhone', `[data-seat="${n}"]`));
    if ((await b.count()) && (await b.isVisible())) await b.click();
  };
  const narrow = async () => (await page.locator(om('sideOffice')).count()) > 0 && (await page.locator(om('sideOffice')).isVisible());
  /** Reads every side as a person on this screen meets it: each phone alone where one shows at a time. */
  const read = async (where) => {
    const each = (await narrow()) ? await phones.count() : 1;
    for (let n = 1; n <= each; n++) {
      await show(n);
      await measure(each > 1 ? `${where}-phone-${n}` : where);
    }
  };

  await page.locator(om('openTable')).focus();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 40 && (await page.locator(om('phoneName')).count()) < 3; i++) await tick(200);
  const count = await phones.count();
  if (count < 3) return { problems: [`the table holds ${count} phone(s), and a table needs at least 3`], said: '' };
  await show(0);
  await measure('table-setup');
  await walk('the table, company setup');
  await page.locator(om('openOffice')).click();
  await tick();

  // The first day. What each phone shows: its own staff number, and the cards it shares with a colleague.
  const seats = [];
  for (let i = 0; i < count; i++) {
    const cards = await phones.nth(i).locator(INTRO).evaluateAll((els, own) => els.map((e) => ({ id: e.dataset.task, number: e.querySelector(own)?.textContent?.trim() ?? '' })), om('ownNumber'));
    seats.push({ number: cards.find((c) => c.number)?.number ?? null, ids: cards.map((c) => c.id), typed: 0 });
  }
  await read('table-first-day');
  await walk('the table, the first day');
  let spent = 1;
  for (let round = 0; round < count * 2; round++) {
    for (let i = 0; i < count; i++) {
      const open = await phones.nth(i).locator(INTRO, { has: page.locator(om('entry')) }).evaluateAll((els) => els.map((e) => e.dataset.task));
      for (const id of open) {
        const other = seats.find((s, j) => j !== i && s.ids.includes(id));
        if (!other?.number) continue;
        await show(i + 1);
        const card = phones.nth(i).locator(om('task', `[data-task="${id}"]`));
        await card.locator(om('entry')).fill(other.number);
        await card.locator(om('enter')).click();
        seats[i].typed += 1;
        await tick(300);
        spent += 0.3;
      }
    }
  }
  for (let i = 0; i < 3; i++) await tick();
  spent += 3;
  for (let i = 0; i < count; i++) {
    const left = await phones.nth(i).locator(INTRO, { has: page.locator(om('entry')) }).count();
    if (!seats[i].number) problems.push(`phone ${i + 1} showed no staff number on its first day`);
    else if (seats[i].typed === 0 || left > 0) problems.push(`phone ${i + 1} did not get through its first day: ${seats[i].typed} number(s) typed, ${left} introduction(s) still open`);
  }
  const opened = (await office.locator(om('ceoMeter')).count()) > 0 && (await office.locator(om('toMeet')).count()) === 0;
  if (!opened) problems.push('the first quarter did not open once every phone had met its colleagues');
  // The first day also ends by its clock. It must have ended by the phones' own work.
  else if (spent >= firstDaySeconds) problems.push(`the first day took ${Math.round(spent)} s, as long as its clock: the phones did not end it`);
  if (problems.length) return { problems, said: '' };

  // Then the point of the table: one task played from both of its ends, on two different phones.
  let closed = 0;
  let seen = 0;
  let played = 0;
  let told = 0;
  const done = new Set();
  const newest = () => office.locator(`${om('news')} li`).first().textContent();
  for (let second = 0; second < 300 && played < 1; second += 2) {
    for (let i = 0; i < count && played < 1; i++) {
      // A card can close between being read and being pressed. That press is given up, not waited on.
      try {
        // The one who knows a door code has it on the card; the one who needs it has the keypad.
        const held = await phones.nth(i).locator(om('task')).evaluateAll((els, sel) => els.map((e) => ({ id: e.dataset.task, code: e.querySelector(sel)?.textContent?.trim() ?? '' })).filter((c) => c.code), om('heldCode'));
        for (const { id, code } of held) {
          for (let j = 0; j < count; j++) {
            const card = phones.nth(j).locator(om('task', `[data-task="${id}"]`));
            if (j === i || done.has(id) || !(await card.locator(om('entry')).count())) continue;
            seen += 1;
            done.add(id);
            const before = await newest();
            await show(j + 1);
            await card.locator(om('entry')).fill(code);
            await card.locator(om('enter')).click();
            await tick(300);
            if (!(await card.count())) {
              played += 1;
              if ((await newest()) !== before) told += 1;
            }
          }
        }
        // Two colleagues must type the same answer: the same word goes in on both phones.
        const asked = await phones.nth(i).locator(om('task', '[data-kind="same_answer"]'), { has: page.locator(om('entry')) }).evaluateAll((els) => els.map((e) => e.dataset.task));
        for (const id of asked) {
          if (done.has(`${id}:${i}`) || played > 0) continue;
          done.add(`${id}:${i}`);
          const before = await newest();
          await show(i + 1);
          const card = phones.nth(i).locator(om('task', `[data-task="${id}"]`));
          await card.locator(om('entry')).fill('tea');
          await card.locator(om('enter')).click();
          await tick(300);
          if (done.has(`${id}:other`)) {
            seen += 1;
            if (!(await page.locator(om('task', `[data-task="${id}"]`)).count())) {
              played += 1;
              if ((await newest()) !== before) told += 1;
            }
          }
          done.add(`${id}:other`);
        }
      } catch (e) {
        if (e.name !== 'TimeoutError') throw e;
        closed += 1;
      }
    }
    await tick(2000);
  }
  if (played < 1) problems.push(`no task was finished from both of its phones (${seen} with two ends on the table were tried)`);
  else if (told < played) problems.push('a task finished from both of its phones never reached the office news');
  await read('table-quarter');
  await show(0);
  await measure('table-office');
  return { problems, said: `the table: ${count} phones, numbers typed ${seats.map((s) => s.typed).join(', ')}; tasks with two ends tried: ${seen}; finished from both phones: ${played}; presses given up on a closed card: ${closed}` };
}
