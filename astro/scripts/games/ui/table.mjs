/** R-GAME (seat tags): at a dealt table of 4, 6 and 8, alone or in every shape of team battle, every name tag stands on the drawing, and no
 *  tag, gauge or tag under a gauge overlaps another. Which side each tag takes is the kernel's
 *  (lib/games/seat-tag.ts), proven by its own selftest. */
export const TABLES = [
  { seats: 4, more: 0, bots: 0 },
  { seats: 6, more: 0, bots: 2 },
  { seats: 8, more: 2, bots: 4 },
  { seats: 4, teams: 2, more: 0, bots: 0 },
  { seats: 6, teams: 2, more: 0, bots: 2 },
  { seats: 8, teams: 2, more: 1, bots: 4 },
  { seats: 6, teams: 3, more: 0, bots: 2 },
  { seats: 8, teams: 4, more: 0, bots: 4 },
];
export const nameOf = (t) => (t.teams ? `${t.teams} teams of ${t.seats / t.teams}` : `${t.seats} seats`);

export async function deal(page, { teams, more, bots }) {
  if (teams) await page.getByRole('group', { name: 'Teams' }).getByRole('button', { name: String(teams), exact: true }).click();
  for (let i = 0; i < more; i++) await page.getByRole('button', { name: teams ? 'More players a team' : 'More players' }).click();
  for (let i = 0; i < bots; i++) await page.getByRole('button', { name: 'Add a bot' }).click();
  await page.getByRole('button', { name: /^Deal for/ }).click();
  await page.waitForSelector('.pits-stage .pits-plate');
  await page.waitForTimeout(700);
}

export async function tableProblems(page, name) {
  const bad = await page.evaluate(() => {
    const out = [];
    const stage = document.querySelector('.pits-stage');
    const s = stage.getBoundingClientRect();
    const tags = [...stage.querySelectorAll('.pits-plate[data-side]')];
    for (const t of tags) {
      const r = t.getBoundingClientRect();
      if (r.left < s.left - 0.5 || r.right > s.right + 0.5 || r.top < s.top - 0.5 || r.bottom > s.bottom + 0.5)
        out.push(`the tag "${t.textContent.trim()}" (${t.dataset.side}) runs off the drawing`);
    }
    const boxes = [...tags, ...stage.querySelectorAll('.pits-pit .pits-readout, .pits-deck-count')].map((el) => ({
      el,
      r: el.getBoundingClientRect(),
    }));
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i].r, boxes[j].r];
        const over =
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        if (over) out.push(`"${boxes[i].el.textContent.trim()}" and "${boxes[j].el.textContent.trim()}" overlap`);
      }
    return out;
  });
  return bad.map((p) => `${name}: ${p}`);
}
