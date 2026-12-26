// Officemania's table of phones under one pair of hands: the door's second way in is opened, every
// phone is taken through its first day (each types the staff number shown on the colleague's phone),
// and then one task is finished from both of its ends, on two different phones. It follows the game's
// own scripts/table_browser.cjs, finding everything by its hook and reading every fact (a staff number,
// a door code, who a card is with, what the office news says happened) from the data beside one
// (ui/hooks.mjs), never out of a sentence. On a narrow screen one side shows at a time, so the side is
// chosen before a phone is touched.
import { attr, om } from './hooks.mjs';

const INTRO = om('task', attr('data-kind', 'introduce'));

/** Plays the table and returns what is wrong, with what was done. `t` is the page and the run's own tools. */
export async function playTable(t) {
  const { page, tick, measure, walk, firstDaySeconds } = t;
  const problems = [];
  const phones = page.locator(om('phone'));
  const office = page.locator(om('office'));
  /** Shows the office screen (0) or a phone (from 1) where the page holds one side at a time. */
  const show = async (n) => {
    const b = page.locator(n === 0 ? om('side-office') : om('side-phone', attr('data-seat', String(n))));
    if ((await b.count()) && (await b.isVisible())) await b.click();
  };
  const narrow = async () => (await page.locator(om('side-office')).count()) > 0 && (await page.locator(om('side-office')).isVisible());
  /** Reads every side as a person on this screen meets it: each phone alone where one shows at a time. */
  const read = async (where) => {
    const each = (await narrow()) ? await phones.count() : 1;
    for (let n = 1; n <= each; n++) {
      await show(n);
      await measure(each > 1 ? `${where}-phone-${n}` : where);
    }
  };

  await page.locator(om('open-table')).focus();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 40 && (await page.locator(om('phone-name')).count()) < 3; i++) await tick(200);
  const count = await phones.count();
  if (count < 3) return { problems: [`the table holds ${count} phone(s), and a table needs at least 3`], said: '' };
  await show(0);
  await measure('table-setup');
  await walk('the table, company setup');
  await page.locator(om('open-office')).click();
  await tick();

  // The first day. What each phone says of itself, as data: whose it is and its own staff number.
  const seats = [];
  for (let i = 0; i < count; i++) {
    const name = await phones.nth(i).locator(om('phone-name')).first().getAttribute('data-name');
    const own = phones.nth(i).locator(om('own-number'));
    seats.push({ name, number: (await own.count()) ? await own.first().getAttribute('data-number') : null, typed: 0 });
  }
  await read('table-first-day');
  await walk('the table, the first day');
  let spent = 1;
  for (let round = 0; round < count * 2; round++) {
    for (let i = 0; i < count; i++) {
      // Each open introduction says who it is with: that colleague's phone shows the number to type.
      const open = await phones.nth(i).locator(INTRO, { has: page.locator(om('typed')) }).evaluateAll((els) => els.map((e) => ({ id: e.dataset.task, partner: e.dataset.with ?? '' })));
      for (const { id, partner } of open) {
        const other = seats.find((s, j) => j !== i && s.name === partner);
        if (!other?.number) continue;
        await show(i + 1);
        const card = phones.nth(i).locator(om('task', `[data-task="${id}"]`));
        await card.locator(om('typed')).fill(other.number);
        await card.locator(om('typed-send')).click();
        seats[i].typed += 1;
        await tick(300);
        spent += 0.3;
      }
    }
  }
  for (let i = 0; i < 3; i++) await tick();
  spent += 3;
  for (let i = 0; i < count; i++) {
    const left = await phones.nth(i).locator(INTRO, { has: page.locator(om('typed')) }).count();
    if (!seats[i].number) problems.push(`phone ${i + 1} showed no staff number on its first day`);
    else if (seats[i].typed === 0 || left > 0) problems.push(`phone ${i + 1} did not get through its first day: ${seats[i].typed} number(s) typed, ${left} introduction(s) still open`);
  }
  // Each line of the office news says what it is, as data: its kind, the task and the people it names.
  const news = (kind) => office.locator(om('news-line', attr('data-kind', kind))).evaluateAll((els) => els.map((e) => ({ task: e.dataset.task ?? '', names: JSON.parse(e.dataset.names ?? '[]') })));
  const met = (await news('met')).filter((n) => n.names.length === 2 && n.names.every((name) => seats.some((s) => s.name === name))).length;
  const opened = (await office.locator(om('meter', attr('data-quarter', '1'))).count()) > 0;
  if (met === 0) problems.push('the office news told of no introduction between two phones of the table');
  if (!opened) problems.push('the first quarter did not open once every phone had met its colleagues');
  // The first day also ends by its clock. It must have ended by the phones' own work.
  else if (spent >= firstDaySeconds) problems.push(`the first day took ${Math.round(spent)} s, as long as its clock: the phones did not end it`);
  if (problems.length) return { problems, said: '' };

  // Then the point of the table: one task played from both of its ends, on two different phones.
  let closed = 0;
  let seen = 0;
  let played = 0;
  let told = 0;
  /** The kinds of task finished from both phones: what the draw dealt the table, for whoever reads the run. */
  const kinds = [];
  const done = new Set();
  /** Whether the office news tells of a task of this kind delivered by these two. The news keeps its newest lines only, so it is asked at once. */
  const delivered = async (task, a, b) => (await news('delivered')).some((n) => n.task === task && n.names.includes(a) && n.names.includes(b));
  for (let second = 0; second < 300 && played < 1; second += 2) {
    for (let i = 0; i < count && played < 1; i++) {
      // A card can close between being read and being pressed. That press is given up, not waited on.
      try {
        // The one who knows a door code has it on the card; the one who needs it has the keypad.
        const held = await phones.nth(i).locator(om('task')).evaluateAll((els, sel) => els.map((e) => ({ id: e.dataset.task, code: e.querySelector(sel)?.dataset.code ?? '' })).filter((c) => c.code), om('known-code'));
        for (const { id, code } of held) {
          for (let j = 0; j < count; j++) {
            const card = phones.nth(j).locator(om('task', `[data-task="${id}"]`));
            if (j === i || done.has(id) || !(await card.locator(om('typed')).count())) continue;
            seen += 1;
            done.add(id);
            await show(j + 1);
            await card.locator(om('typed')).fill(code);
            await card.locator(om('typed-send')).click();
            await tick(300);
            if (!(await card.count())) {
              played += 1;
              kinds.push('door_code');
              if (await delivered('door_code', seats[i].name, seats[j].name)) told += 1;
            }
          }
        }
        // Two colleagues must type the same answer: the same word goes in on both phones.
        const asked = await phones.nth(i).locator(om('task', attr('data-kind', 'same_answer')), { has: page.locator(om('typed')) }).evaluateAll((els) => els.map((e) => ({ id: e.dataset.task, partner: e.dataset.with ?? '' })));
        for (const { id, partner } of asked) {
          if (done.has(`${id}:${i}`) || played > 0) continue;
          done.add(`${id}:${i}`);
          await show(i + 1);
          const card = phones.nth(i).locator(om('task', `[data-task="${id}"]`));
          await card.locator(om('typed')).fill('tea');
          await card.locator(om('typed-send')).click();
          await tick(300);
          if (done.has(`${id}:other`)) {
            seen += 1;
            if (!(await page.locator(om('task', `[data-task="${id}"]`)).count())) {
              played += 1;
              kinds.push('same_answer');
              if (await delivered('same_answer', seats[i].name, partner)) told += 1;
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
  return { problems, said: `the table: ${count} phones, numbers typed ${seats.map((s) => s.typed).join(', ')}; introductions in the office news: ${met}; tasks with two ends tried: ${seen}; finished from both phones: ${played} (${kinds.join(', ')}); presses given up on a closed card: ${closed}` };
}
