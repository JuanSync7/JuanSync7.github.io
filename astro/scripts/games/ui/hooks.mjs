// The names Officemania's screens answer to, read from the one module the screens import them from
// (src/components/games/officemania/hooks.ts), so a script finds a control by what it is for and never
// by its words. A name the module does not hold stops the run: a hook that was renamed or removed is
// a fault of the script, said at once.
import { readFileSync } from 'node:fs';

const FILE = new URL('../../../src/components/games/officemania/hooks.ts', import.meta.url);
const NAMES = new Map([...readFileSync(FILE, 'utf8').matchAll(/^\s+(\w+): '([a-z0-9-]+)',$/gm)].map((m) => [m[1], m[2]]));
if (NAMES.size === 0) throw new Error(`no hook could be read from ${FILE.pathname}`);

/** The selector of the hook `name`, narrowed by `more` (attribute selectors such as `[data-seat="2"]`). */
export function om(name, more = '') {
  const value = NAMES.get(name);
  if (value === undefined) throw new Error(`no hook is called ${name} in components/games/officemania/hooks.ts`);
  return `[data-om="${value}"]${more}`;
}
