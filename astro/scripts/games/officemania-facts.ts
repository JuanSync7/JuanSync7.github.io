// What officemania:check reads of hooks, of facts and of chance. Four rules, each exact about what it sees:
//   hookClashes  the site's own hook table (components/games/officemania/hooks.ts) holds a name the
//                game's table has (the synced web/src/hooks.ts), by its key or by its value, so there
//                would be two names for one thing.
//   hookUse      a screen sets `data-om` or a button's `hook` to a string typed there instead of a
//                name from a table, or a hook of the game's table is drawn by no screen of the site.
//   factReads    a script that plays the page recovers a fact from the page's words instead of
//                reading the data a screen draws beside a hook (`data-*`). The reading is the game's
//                own (pageWordFaults of its test/facts.test.ts).
//   steadyFaults a script of the play-through or of the check of the cards reads the time of day, throws
//                dice, waits in real time, sets the page's clock or opens a page itself, anywhere but in
//                ui/draw.mjs, the one place the draw is held; or one of the two opens its page before
//                the draw is held.
//   endFaults    the check of the cards counts another number of ends for a kind of task than the game
//                can deal, or opens no office for a kind the game lists.
// What each does not catch is said beside it.
import ts from 'typescript';

/** The names of a hook table: key to value, from every `export const X = { key: 'value' }` of a file. */
export function hookTable(file: string, source: string): Map<string, string> {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out = new Map<string, string>();
  for (const statement of tree.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const d of statement.declarationList.declarations) {
      const object = d.initializer && ts.isAsExpression(d.initializer) ? d.initializer.expression : d.initializer;
      if (!object || !ts.isObjectLiteralExpression(object)) continue;
      for (const prop of object.properties) if (ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.initializer)) out.set(prop.name.getText(tree), prop.initializer.text);
    }
  }
  return out;
}

/** Each name of the site's table that the game's table also holds.
 *  Not caught: a site name that means the same thing as a game hook under other letters (`office-screen`
 *  beside the game's `office`); that is read in review, with hookUse's "drawn by no screen" as its trace. */
export function hookClashes(game: ReadonlyMap<string, string>, site: ReadonlyMap<string, string>, siteFile: string): string[] {
  if (game.size === 0) return ['the synced web/src/hooks.ts holds no hook: run officemania:sync'];
  const out: string[] = [];
  const keyOf = new Map([...game].map(([key, value]) => [value, key]));
  for (const [key, value] of site) {
    const held = keyOf.get(value);
    if (held !== undefined) out.push(`${siteFile} holds "${value}", which the game's hook table already names (${held}): use the game's, from lib/games/officemania/web/src/hooks`);
    else if (game.has(key)) out.push(`${siteFile} names a hook ${key}, a name the game's hook table holds (as "${game.get(key) ?? ''}"): use the game's, or pick a name the game does not have`);
  }
  return out;
}

/** Each screen that types a hook's name, and each hook of the game no screen draws (`screens`: path to source).
 *  A hook is drawn when some screen reads its key from the table (`H.open_office`, whatever the table is
 *  called there). Not caught: a hook read from the table and then never put on an element; a hook drawn
 *  on a control other than the one the game means by it; a name built from pieces (`\`tab-${t}\``). */
export function hookUse(game: ReadonlyMap<string, string>, screens: ReadonlyMap<string, string>): string[] {
  const out: string[] = [];
  const read = new Set<string>();
  for (const [file, source] of screens) {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    // What this file calls the game's table: `import { HOOK as H } from '.../web/src/hooks'`.
    const tables = new Set<string>();
    for (const s of tree.statements)
      if (ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text.endsWith('lib/games/officemania/web/src/hooks') && s.importClause?.namedBindings && ts.isNamedImports(s.importClause.namedBindings))
        for (const e of s.importClause.namedBindings.elements) tables.add(e.name.text);
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && tables.has(node.expression.text)) read.add(node.name.text);
      if (ts.isJsxAttribute(node) && ['data-om', 'hook'].includes(node.name.getText(tree)) && node.initializer) {
        const typed = ts.isStringLiteral(node.initializer) ? node.initializer : ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isStringLiteralLike(node.initializer.expression) ? node.initializer.expression : null;
        if (typed) out.push(`${file}:${tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1} types the hook "${typed.text}": name it from the game's hook table (lib/games/officemania/web/src/hooks), or from the site's own where the game has none`);
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  for (const [key, value] of game) if (!read.has(key)) out.push(`no screen of the site draws the game's hook "${value}" (${key}): the control or region the game means by it carries it here too`);
  return out;
}

const PAGE_WORDS = ['innerText', 'allInnerTexts', 'textContent', 'allTextContents', 'innerHTML', 'outerHTML', 'outerText', 'nodeValue', 'wholeText', 'getByText', 'getByLabel', 'getByRole', 'getByPlaceholder', 'getByTitle', 'getByAltText', 'hasText', 'hasNotText'];
const WORD_SELECTORS = ['text=', ':has-text(', ':text(', ':text-is(', ':text-matches('];
/** Where words may be read because they can only be printed. */
const PRINTERS = ['console.log', 'console.error'];

export interface Allowed {
  file: string;
  what: string;
  times: number;
  why: string;
}

/** Where a script that plays the page reads the page's words, each with its line.
 *  Caught: a read of the page's words (`innerText`, `textContent`, `allTextContents` and the rest of
 *  PAGE_WORDS) and a thing found by its words (`getByText`, `getByRole`, `hasText`, a `text=`
 *  selector), unless it stands inside the brackets of `console.log(...)` or `console.error(...)`, where
 *  it can only be printed, or is one of `allowed`, each with its reason and how often it may appear;
 *  a regular expression, written out or made with `RegExp`; and `getAttribute` of anything but a
 *  `data-` attribute written out, so no label, title or placeholder is read.
 *  Not caught: a sentence a screen puts in a `data-` attribute and a script then cuts up with string
 *  methods (`split`, `indexOf`, `slice` are not flagged: the scripts cut their own arguments with them);
 *  words reached through a property that is not in PAGE_WORDS, or through `e[name]`; a control's
 *  `value`; words read inside a printer and kept by a side effect there; and the scripts not handed in
 *  (ui/access.mjs and ui/keys.mjs read words to name what they report, and play nothing by them). */
export function factReads(scripts: ReadonlyMap<string, string>, allowed: readonly Allowed[]): string[] {
  const found: string[] = [];
  for (const [file, source] of scripts) {
    const left = new Map(allowed.filter((a) => a.file === file).map((a) => [a.what, a.times]));
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const at = (n: ts.Node): string => `${file}:${tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1}`;
    const printed = (n: ts.Node): boolean => {
      for (let child = n, up = n.parent; up; child = up, up = up.parent) if (ts.isCallExpression(up) && up.arguments.some((a) => a === child) && PRINTERS.includes(up.expression.getText(tree))) return true;
      return false;
    };
    const letBe = (what: string): boolean => {
      const n = left.get(what) ?? 0;
      if (n > 0) left.set(what, n - 1);
      return n > 0;
    };
    const visit = (n: ts.Node): void => {
      const name = ts.isPropertyAccessExpression(n) ? n.name.text : ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n) ? n.name.getText(tree) : null;
      if (name !== null && PAGE_WORDS.includes(name) && !printed(n) && !letBe(name)) found.push(`${at(n)} reads the page's words with ${name}: read the data beside a hook (data-*), or read words only inside ${PRINTERS.join(' or ')}`);
      if (ts.isRegularExpressionLiteral(n) && !letBe(n.text)) found.push(`${at(n)} writes the regular expression ${n.text}: a fact is read from the data beside a hook, never cut out of a sentence`);
      if (ts.isIdentifier(n) && n.text === 'RegExp') found.push(`${at(n)} makes a regular expression: a fact is read from the data beside a hook, never cut out of a sentence`);
      if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n)) && WORD_SELECTORS.some((w) => n.text.includes(w))) found.push(`${at(n)} finds a thing by its words: ${n.text}`);
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'getAttribute') {
        const first = n.arguments[0];
        if ((!first || !ts.isStringLiteralLike(first) || !first.text.startsWith('data-')) && !letBe('getAttribute')) found.push(`${at(n)} reads an attribute that is not a data- attribute written out`);
      }
      ts.forEachChild(n, visit);
    };
    visit(tree);
    for (const [what, n] of left) if (n > 0) found.push(`${file} is allowed ${what} ${n} more time(s) than it uses it: take the entry down in officemania-check.ts`);
  }
  return found;
}

/** The page's clock set by hand. `runFor` and `fastForward` are not here: they give the game its seconds. */
const CLOCK_SETTERS = ['install', 'pauseAt', 'resume', 'setFixedTime', 'setSystemTime'];
const DICE = ['random', 'getRandomValues', 'randomUUID'];
const REAL_WAITS = ['setTimeout', 'setInterval', 'waitForTimeout'];

/** Where a script of the play-through lets the time of day, the machine's speed or the dice in, each with
 *  its line. `entries` are the scripts that open the page: each must hold the draw (`holdDraw(page, ...)`)
 *  and only then open the page (`open(page, ...)`).
 *  Caught, unless it is one of `allowed` (each with its reason and how often it may stand): any use of
 *  `Date`, and `performance.now`; `Math.random`, `getRandomValues` and `randomUUID`, read or replaced;
 *  `setTimeout`, `setInterval` and `waitForTimeout`; `<x>.clock.install`, `pauseAt`, `resume`,
 *  `setFixedTime` and `setSystemTime`; and `goto`. An allowance used less often than it says is a fault
 *  too, so the list cannot hold more than the scripts do.
 *  Not caught: a name reached through `e[name]` or under another name (`const d = Date` is caught at
 *  `Date`, a dice thrower handed in from another module is not); the real time Playwright itself waits
 *  for a press or a `waitFor` (a bound on giving up, which a stopped clock makes the same on any machine
 *  unless one press takes longer than the bound); time the page's own code reads, which is what the held
 *  clock is for; chance that is neither the clock nor the dice (the order two network answers arrive in);
 *  and the scripts not handed in. */
export function steadyFaults(scripts: ReadonlyMap<string, string>, allowed: readonly Allowed[], entries: readonly string[]): string[] {
  const found: string[] = [];
  for (const [file, source] of scripts) {
    const left = new Map(allowed.filter((a) => a.file === file).map((a) => [a.what, a.times]));
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const at = (n: ts.Node): string => `${file}:${tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1}`;
    const say = (n: ts.Node, what: string, why: string): void => {
      const times = left.get(what) ?? 0;
      if (times > 0) left.set(what, times - 1);
      else found.push(`${at(n)} ${why} (${what}): only ui/draw.mjs holds the draw`);
    };
    const held: number[] = [];
    const opened: number[] = [];
    const visit = (n: ts.Node): void => {
      if (ts.isIdentifier(n)) {
        const named = ts.isPropertyAccessExpression(n.parent) && n.parent.name === n;
        const on = named && ts.isPropertyAccessExpression(n.parent) ? n.parent.expression : null;
        if (n.text === 'Date' && !named) say(n, 'Date', 'reads the time of day');
        if (n.text === 'now' && on && ts.isIdentifier(on) && on.text === 'performance') say(n, 'performance.now', 'reads the time of day');
        if (DICE.includes(n.text) && (n.text !== 'random' || (on && ts.isIdentifier(on) && on.text === 'Math'))) say(n, n.text, 'throws dice of its own');
        if (REAL_WAITS.includes(n.text)) say(n, n.text, 'waits in real time');
        if (CLOCK_SETTERS.includes(n.text) && on && ts.isPropertyAccessExpression(on) && on.name.text === 'clock') say(n, n.text, "sets the page's clock itself");
        if (n.text === 'goto' && named) say(n, 'goto', 'opens a page without waiting for it to draw');
      }
      if (entries.includes(file) && ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.arguments[0]?.getText(tree) === 'page') {
        if (n.expression.text === 'holdDraw') held.push(n.getStart(tree));
        if (n.expression.text === 'open') opened.push(n.getStart(tree));
      }
      ts.forEachChild(n, visit);
    };
    visit(tree);
    for (const [what, n] of left) if (n > 0) found.push(`${file} is allowed ${what} ${n} more time(s) than it uses it: take the entry down in officemania-check.ts`);
    if (!entries.includes(file)) continue;
    const first = Math.min(...held);
    if (held.length === 0) found.push(`${file} never holds its draw: call holdDraw(page, ...) of ui/draw.mjs before the page is opened`);
    if (opened.length === 0) found.push(`${file} never opens its page with open(page, ...) of ui/draw.mjs`);
    for (const o of opened) if (o < first) found.push(`${file}:${tree.getLineAndCharacterOfPosition(o).line + 1} opens a page before its draw is held`);
  }
  for (const entry of entries) if (!scripts.has(entry)) found.push(`${entry} was not handed in: a script that opens the page must be read`);
  return found;
}

/** What the check of the cards says of the game: how many ends each kind has, and what each office wants. */
export interface CardPlan {
  ends: Readonly<Record<string, number>>;
  wants: readonly string[];
}

/** Where the check of the cards and the game disagree. `dealt` is the most people the game deals each
 *  kind to, over every tier and every size of office, from the game's own rules.
 *  Caught: a kind the game lists with no count of ends, a count that is not the game's, a kind no
 *  office is opened for, and a kind the game does not list.
 *  Not caught: an office whose settings cannot deal what it wants (too few staff for a fourth end, a
 *  kind of task left off): that shows when the check runs, as an end never met. */
export function endFaults(dealt: ReadonlyMap<string, number>, plan: CardPlan, file: string): string[] {
  const out: string[] = [];
  for (const [kind, most] of dealt) {
    const said = plan.ends[kind];
    if (said === undefined) out.push(`${file} counts no ends for "${kind}", which the game deals to ${most}`);
    else if (said !== most) out.push(`${file} counts ${said} end(s) for "${kind}", and the game deals it to ${most}`);
    if (!plan.wants.includes(kind)) out.push(`${file} opens no office for "${kind}"`);
  }
  for (const kind of [...Object.keys(plan.ends), ...plan.wants]) if (!dealt.has(kind)) out.push(`${file} names "${kind}", which is no kind of task of the game`);
  return [...new Set(out)];
}
