#!/usr/bin/env node
// The game page in a browser, held to the web and game design rules it was built to: rule drawings
// keep their lines off their words and inside their frames (art), a pop-up stays whole in the
// window (pops), the waiting room does not jump while it redraws or when a key is pressed, its keys
// keep their gap and their ink, and no control touches a rule line (lobby), and name tags stand on
// the drawing without overlapping (table). --selftest plants one breakage at a time (ui/parts.mjs)
// and proves the part that guards it finds it.
// Usage: node scripts/games/ui-check.mjs [--url=http://127.0.0.1:4321] [--only=art,pops,lobby,table] [--selftest]
// With no --url it serves the built site (npm run build first).
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { FAULTS, PARTS } from './ui/parts.mjs';
import { serve } from './ui/serve.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const only = arg('only')?.split(',');
const selftest = process.argv.includes('--selftest');
const site = fileURLToPath(new URL('../..', import.meta.url));
const server = await serve(site, arg('url'));
const browser = await chromium.launch(process.env.PITS_CHROME ? { executablePath: process.env.PITS_CHROME } : {});

/** A page opener: each page in its own context, with a fault planted from the first script on. */
function opener(fault, contexts) {
  return async (options) => {
    const ctx = await browser.newContext(options);
    contexts.push(ctx);
    if (fault)
      await ctx.addInitScript(({ css, js }) => {
        if (js) new Function(js)();
        if (css)
          document.addEventListener('DOMContentLoaded', () =>
            document.head.append(Object.assign(document.createElement('style'), { textContent: css })),
          );
      }, fault);
    return ctx.newPage();
  };
}

async function run(part, fault) {
  const contexts = [];
  try {
    return await PARTS[part](opener(fault, contexts), server.url);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
}

const problems = [];
try {
  if (selftest)
    for (const fault of FAULTS.filter((f) => !only || only.includes(f.part))) {
      const found = await run(fault.part, fault);
      for (const want of fault.finds)
        if (!found.some((p) => want.test(p)))
          problems.push(`selftest: the ${fault.part} part missed a planted fault (${want})`);
    }
  else
    for (const part of Object.keys(PARTS).filter((p) => !only || only.includes(p))) problems.push(...(await run(part)));
} finally {
  await browser.close();
  server.stop();
}
for (const p of problems) console.error(`games ui: ${p}`);
console.log(problems.length ? `games ui: ${problems.length} problem(s)` : `games ui${selftest ? ' selftest' : ''}: ok`);
process.exit(problems.length ? 1 : 0);
