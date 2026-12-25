// What officemania:check reads of words. Two rules, both exact and both small:
//   retyped     a sentence the game has in its words modules (the synced web/src/words/) is typed
//               into one of the site's screens instead of imported.
//   offGlossary a sentence of the site's own holds a word the game's glossary bans (the synced
//               config/glossary.json), outside the phrases it allows. The reading is the game's own
//               (its test/words.test.ts): a banned word is matched whole, in any case, with its plural.
//   labelled    a script that plays the page holds the words of one of the game's controls, headings
//               or field names (a BUTTON, HEAD or LABEL constant of the words modules) instead of
//               finding the thing by its hook (`data-om`, named in the game's web/src/hooks.ts).
// What they do not catch is said beside each.
import ts from 'typescript';

export interface Said {
  text: string;
  file: string;
  line: number;
  /** Inside a function: a piece of a sentence that takes a number or a name. */
  piece: boolean;
  /** One word set as a field's value (`{ a: 'jar' }`, `art: 'meter'`): a name the code passes on, not a sentence. */
  name: boolean;
}

const flat = (s: string): string => s.replace(/\s+/g, ' ').trim();
const words = (s: string): number => (s.match(/\p{L}+/gu) ?? []).length;

/** Every string a file types: quoted strings, the fixed parts of a template, and the text between
 *  tags. The path of an import is not one. */
export function typed(file: string, source: string): Said[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: Said[] = [];
  const visit = (node: ts.Node, piece: boolean): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    const text = ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || ts.isJsxText(node) ? flat(node.text) : '';
    const name = node.parent !== undefined && ts.isPropertyAssignment(node.parent) && words(text) === 1 && !/\s/.test(text);
    if (text) out.push({ text, file, line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, piece, name });
    const inside = piece || ts.isArrowFunction(node) || ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node);
    ts.forEachChild(node, (child) => visit(child, inside));
  };
  visit(tree, false);
  return out;
}

export interface GameWords {
  /** A word or sentence the game holds as a constant. Typing exactly it is retyping, however short. */
  whole: Set<string>;
  /** Anything of the game's with two words or more, a constant or a piece of a sentence that takes
   *  a value. Typing text that contains it is retyping. */
  long: string[];
}

/** The game's words, read from its words modules (path to source). A piece that is only a term of
 *  the glossary ("CEO meter") is a word, not a sentence, so the site may use it in a sentence of its own. */
export function gameWords(modules: ReadonlyMap<string, string>, terms: readonly string[]): GameWords {
  const whole = new Set<string>();
  const long = new Set<string>();
  const term = new Set(terms.map((t) => t.toLowerCase()));
  for (const [file, source] of modules)
    for (const said of typed(file, source)) {
      if (!/\p{L}/u.test(said.text)) continue;
      // The engine's name for a phase or a kind (`first_day`), compared in a words function: code, not a sentence.
      if (/^[a-z0-9]+(_[a-z0-9]+)+$/.test(said.text)) continue;
      if (!said.piece) whole.add(said.text);
      if (words(said.text) >= 2 && !term.has(said.text.toLowerCase())) long.add(said.text);
    }
  return { whole, long: [...long] };
}

/** Each place a screen types what the game already says.
 *  Not caught: one word set as a field's value in the screen's own code (`{ a: 'jar' }` is the engine's
 *  name for an action, and reads the same as the label "jar"), a one-word piece of a sentence that takes
 *  a value ("Quarter", "Desk", "left", "meter +"),
 *  a sentence retyped in other words or another case, text put together from smaller strings, and
 *  anything in an .astro file. */
export function retyped(screens: ReadonlyMap<string, string>, game: GameWords): string[] {
  const out: string[] = [];
  for (const [file, source] of screens)
    for (const said of typed(file, source)) {
      const hit = game.whole.has(said.text) && !said.name ? said.text : game.long.find((w) => said.text.includes(w));
      if (hit !== undefined) out.push(`${file}:${said.line} types "${hit}", which the game says in its words modules: import it from lib/games/officemania/web/src/words`);
    }
  return out;
}

interface Term {
  use: string;
  not: string[];
  allow: { text: string; whole: boolean }[];
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** The glossary's terms, or null when the file is not a glossary. */
export function glossaryTerms(raw: unknown): Term[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.terms) || raw.terms.length === 0) return null;
  const out: Term[] = [];
  for (const t of raw.terms) {
    if (!isRecord(t) || typeof t.use !== 'string' || !Array.isArray(t.not) || !Array.isArray(t.allow)) return null;
    const not = t.not.filter((w): w is string => typeof w === 'string');
    const allow = t.allow.flatMap((a) => (isRecord(a) && typeof a.text === 'string' ? [{ text: a.text, whole: a.whole === true }] : []));
    if (not.length !== t.not.length || allow.length !== t.allow.length) return null;
    out.push({ use: t.use, not, allow });
  }
  return out;
}

const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The banned words still in a text once its allowed phrases are taken out, each with the word to use. */
export function banned(text: string, terms: readonly Term[]): string[] {
  const found: string[] = [];
  for (const term of terms) {
    if (term.allow.some((a) => a.whole && a.text === text)) continue;
    let rest = text.replace(new RegExp(escaped(term.use), 'gi'), ' ');
    for (const a of term.allow) if (!a.whole) rest = rest.replace(new RegExp(escaped(a.text), 'gi'), ' ');
    for (const word of term.not) {
      const plural = word.endsWith('y') ? `${escaped(word.slice(0, -1))}(y|ies)` : `${escaped(word)}(s|es)?`;
      if (new RegExp(`(^|[^\\p{L}])${plural}($|[^\\p{L}])`, 'iu').test(rest)) found.push(`"${word}" (the word is "${term.use}")`);
    }
  }
  return found;
}

/** Each string of the site's own words that holds a banned word. The site sets a curled apostrophe
 *  where the game types a straight one, so the two are read as one.
 *  Not caught: one word set as a field's value (`art: 'meter'` names a drawing), a banned word in a comment, in an .astro file or in a file not handed in, a word put
 *  together from pieces, and a banned word that only appears once a value is filled in. */
export function offGlossary(own: ReadonlyMap<string, string>, terms: readonly Term[]): string[] {
  const out: string[] = [];
  for (const [file, source] of own)
    for (const said of typed(file, source).filter((x) => !x.name))
      for (const b of banned(said.text.replace(/\u2019/g, "'"), terms)) out.push(`${file}:${said.line} "${said.text.slice(0, 60)}" holds the banned word ${b}: reword it, or have the game add an allow entry to its glossary`);
  return out;
}

/** The groups of the words modules that name something on the screen: what is pressed, a heading, a field. */
const NAMING = ['BUTTON', 'HEAD', 'LABEL'];

/** Every word a BUTTON, HEAD or LABEL constant of the words modules holds, with where it is from ("phone.ts BUTTON.post"). */
export function labels(modules: ReadonlyMap<string, string>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [file, source] of modules) {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    for (const statement of tree.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const d of statement.declarationList.declarations) {
        if (!ts.isIdentifier(d.name) || !NAMING.includes(d.name.text) || !d.initializer) continue;
        const object = ts.isAsExpression(d.initializer) ? d.initializer.expression : d.initializer;
        if (!ts.isObjectLiteralExpression(object)) continue;
        for (const prop of object.properties)
          if (ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.initializer) && !out.has(flat(prop.initializer.text))) out.set(flat(prop.initializer.text), `${file.split('/').pop() ?? file} ${d.name.text}.${prop.name.getText(tree)}`);
      }
    }
  }
  return out;
}

/** Each place a script that plays the page holds a label of the game: a string that is one, or a string
 *  or a pattern that holds one of two words or more.
 *  Not caught: a one-word label inside a longer string or a pattern ("Sign" in a sentence), a label
 *  put together from pieces or written in another case, a label a function of the words modules
 *  makes ("Desk (2)"), and the words a script reads off the screen to play by (a card's own sentence,
 *  what a colleague said in chat): those are what a person reads, not what a script presses. */
export function labelled(scripts: ReadonlyMap<string, string>, names: ReadonlyMap<string, string>): string[] {
  const out: string[] = [];
  const long = [...names.keys()].filter((n) => words(n) >= 2);
  for (const [file, source] of scripts) {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const found: { text: string; line: number }[] = typed(file, source).map((said) => ({ text: said.text, line: said.line }));
    const visit = (node: ts.Node): void => {
      if (ts.isRegularExpressionLiteral(node)) found.push({ text: node.text, line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1 });
      ts.forEachChild(node, visit);
    };
    visit(tree);
    for (const { text, line } of found) {
      const hit = names.has(text) ? text : long.find((n) => text.includes(n));
      if (hit !== undefined) out.push(`${file}:${line} holds "${hit}", the game's ${names.get(hit) ?? ''}: find it by its hook instead (data-om, named in the game's web/src/hooks.ts)`);
    }
  }
  return out;
}
