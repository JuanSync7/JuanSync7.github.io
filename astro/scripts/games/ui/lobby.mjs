/** R-WEB (steady, room, clear, ink inside): the waiting room never jumps while it redraws or when a
 *  key is pressed; its keys keep their gap; a rule line never touches a control; a key's hatching
 *  stays inside the key. */
const FRAMES_MS = 900;

/** Press, then follow boxes' tops and heights every frame: a steady box changes at most once. */
async function follow(page, press, selectors) {
  await page.evaluate(
    ([sels, ms]) => {
      const seen = sels.map(() => []);
      window.__steady = seen;
      const t0 = performance.now();
      const tick = () => {
        sels.forEach((sel, i) => {
          const r = document.querySelector(sel)?.getBoundingClientRect();
          seen[i].push(r ? `${Math.round(r.top + window.scrollY)}:${Math.round(r.height)}` : 'gone');
        });
        if (performance.now() - t0 < ms) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
    [selectors, FRAMES_MS],
  );
  await press();
  await page.waitForTimeout(FRAMES_MS + 150);
  const seen = await page.evaluate(() => window.__steady);
  return seen.map((v) => v.filter((x, i) => i === 0 || x !== v[i - 1]).length - 1);
}

const teams = (page, n) =>
  page.getByRole('group', { name: 'Teams' }).getByRole('button', { name: n, exact: true }).click();

/** The preview's tags for every number of teams: in the window, and none over another. */
async function previewProblems(page, name) {
  const out = [];
  for (const n of ['2', '3', '4']) {
    await teams(page, n);
    await page.waitForFunction((t) => document.querySelectorAll('.pits-preview-tag[data-health]').length === Number(t), n);
    const bad = await page.evaluate(() => {
      const tags = [...document.querySelectorAll('.pits-preview-tag')].map((el) => [el.textContent.trim(), el.getBoundingClientRect()]);
      const found = tags.filter(([, r]) => r.left < 0 || r.right > innerWidth).map(([t]) => `the preview tag "${t}" runs off the window`);
      tags.forEach(([t, a], i) =>
        tags.slice(i + 1).forEach(([u, b]) => {
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)
            found.push(`the preview tags "${t}" and "${u}" overlap`);
        }),
      );
      return found;
    });
    out.push(...bad.map((b) => `${name}, ${n} teams: ${b}`));
  }
  await teams(page, 'None');
  return out;
}

export async function lobbyProblems(page, name) {
  const out = [];
  const presses = [
    ['More players', () => page.getByRole('button', { name: 'More players' }).click()],
    ['More shared reactors', () => page.getByRole('button', { name: 'More shared reactors' }).click()],
    ['Fewer shared reactors', () => page.getByRole('button', { name: 'Fewer shared reactors' }).click()],
    ['Add a bot', () => page.getByRole('button', { name: 'Add a bot' }).click()],
    ['Hard', () => page.getByRole('button', { name: 'Hard', exact: true }).click()],
    ['4 teams', () => teams(page, '4')],
    ['no teams', () => teams(page, 'None')],
  ];
  for (const [what, press] of presses) {
    const [frame, rules] = await follow(page, press, ['.pits-preview-frame', '.pits-settings']);
    if (frame > 0) out.push(`${name}: pressing ${what} changed the plant's frame`);
    if (rules > 1) out.push(`${name}: pressing ${what} moved the house rules ${rules} times (it flickers)`);
  }
  out.push(
    ...(
      await page.evaluate(() => {
        const bad = [];
        const px = (el, n) => Number.parseFloat(getComputedStyle(el).getPropertyValue(n)) || 0;
        const lobby = document.querySelector('.pits-lobby');
        const gap = px(lobby, '--pp-game-key-gap');
        const clear = px(lobby, '--hf-space-2');
        // Keys: ink inside, gaps kept.
        for (const key of lobby.querySelectorAll('.pits-key')) {
          const svg = key.querySelector('svg.ink-bevel');
          const vb = svg?.viewBox.baseVal;
          if (!svg || !vb) continue;
          // Cut at the key's edge, or every stroke inside it.
          if (getComputedStyle(svg).overflow === 'hidden') continue;
          for (const p of svg.querySelectorAll('path')) {
            const b = p.getBBox();
            if (
              b.width &&
              (b.x < -0.5 || b.y < -0.5 || b.x + b.width > vb.width + 0.5 || b.y + b.height > vb.height + 0.5)
            ) {
              bad.push(
                `the key "${key.textContent.trim()}" has hatching outside it (${p.getAttribute('class')} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${(b.x + b.width).toFixed(1)}x${(b.y + b.height).toFixed(1)} in ${vb.width.toFixed(1)}x${vb.height.toFixed(1)})`,
              );
              break;
            }
          }
        }
        for (const group of lobby.querySelectorAll('.pits-pick, .pits-stepper')) {
          const keys = [...group.querySelectorAll('.pits-key')].map((k) => k.getBoundingClientRect());
          for (let i = 0; i < keys.length; i++)
            for (let j = i + 1; j < keys.length; j++) {
              const [a, b] = [keys[i], keys[j]];
              const across = Math.max(b.left - a.right, a.left - b.right);
              const down = Math.max(b.top - a.bottom, a.top - b.bottom);
              if (Math.max(across, down) < gap - 0.5)
                bad.push(
                  `two keys in ${group.getAttribute('aria-label') ?? 'a stepper'} are ${Math.round(Math.max(across, down))}px apart`,
                );
            }
        }
        // Rule lines: no control within the clearance of a line it does not sit in.
        const lines = [...lobby.querySelectorAll('*')].filter(
          (el) =>
            Number.parseFloat(getComputedStyle(el).borderBottomWidth) > 0 &&
            getComputedStyle(el).borderBottomStyle !== 'none' &&
            !el.matches('button, .pits-key, input'),
        );
        for (const c of lobby.querySelectorAll('button, .pixel-button')) {
          const r = c.getBoundingClientRect();
          if (!r.width) continue;
          for (const l of lines) {
            if (l.contains(c)) continue;
            const lr = l.getBoundingClientRect();
            if (lr.right <= r.left || lr.left >= r.right) continue;
            const y = lr.bottom;
            const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : -1;
            if (d < clear)
              bad.push(
                `"${c.textContent.trim() || c.getAttribute('aria-label')}" is ${Math.round(d)}px from a rule line`,
              );
          }
        }
        return [...new Set(bad)];
      })
    ).map((p) => `${name}: ${p}`),
  );
  out.push(...(await previewProblems(page, name)));
  return out;
}
