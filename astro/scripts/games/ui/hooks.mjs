// How a script that plays Officemania's page finds a control and narrows it, as the game's own
// scripts/om.cjs does. A control or a region is found by its hook, `[data-om="<name>"]`, never by its
// words. The names are the game's own table (src/lib/games/officemania/web/src/hooks.ts, synced), with
// the few that exist only on the site beside it (src/components/games/officemania/hooks.ts). A name in
// neither stops the run: a hook that was renamed or removed is a fault of the script, said at once.
// A fact is read from the data a screen draws beside a hook (`data-*`), never out of a sentence:
// officemania:check holds officemania-page.mjs and office-table.mjs to that.
import { readFileSync } from 'node:fs';

const TABLES = ['../../../src/lib/games/officemania/web/src/hooks.ts', '../../../src/components/games/officemania/hooks.ts'];
const NAMES = new Set();
for (const table of TABLES) {
  const found = [...readFileSync(new URL(table, import.meta.url), 'utf8').matchAll(/^\s+\w+: ["']([a-z0-9-]+)["'],$/gm)];
  if (found.length === 0) throw new Error(`no hook could be read from ${table}`);
  for (const [, name] of found) NAMES.add(name);
}

/** The selector of the hook `name`, narrowed by `more` (attribute selectors such as `[data-seat="2"]`). */
export function om(name, more = '') {
  if (!NAMES.has(name)) throw new Error(`no hook is named "${name}" in the game's web/src/hooks.ts or the site's components/games/officemania/hooks.ts`);
  return `[data-om="${name}"]${more}`;
}

/** What narrows a hook to the one whose data says `value`: `om('post', attr('data-by', name))`. */
export function attr(name, value) {
  return `[${name}=${JSON.stringify(value)}]`;
}
