// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { SYNONYMS } from './synonyms.ts';

/** How the library matches words: a search word against a part's labels, a signature's noun against the
 *  source and the part. Words are compared by their stems, so 'tests', 'testing' and 'test' are one word.
 *  The one place the library reads text for a fact; its cases are in the selftest. */

/** Endings taken off a word, longest first; one is taken, and only when three letters are left. */
const ENDINGS = ['ations', 'ation', 'ators', 'ator', 'ings', 'ing', 'ions', 'ion', 'ers', 'ors', 'ies', 'ied', 'ates', 'ate', 'ages', 'age', 'er', 'or', 'ed', 'es', 's', 'e']; // prettier-ignore

/** A word's stem: lower case, one ending off ('ies' and 'ied' become 'y'), a doubled last letter single. */
export function stem(word: string): string {
  const w = word.toLowerCase();
  if (w.endsWith('ss')) return w;
  for (const end of ENDINGS) {
    if (!w.endsWith(end) || w.length - end.length < 3) continue;
    const s = w.slice(0, -end.length) + (end === 'ies' || end === 'ied' ? 'y' : '');
    const n = s.length;
    return n > 3 && s[n - 1] === s[n - 2] ? s.slice(0, -1) : s;
  }
  return w;
}

/** The stems of the words of a text, in order. */
export const stemsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);

/** Does `text` hold every word of `phrase` (by stem)? An empty phrase is held by nothing. */
export function holds(text: string, phrase: string): boolean {
  const have = new Set(stemsOf(text));
  const want = stemsOf(phrase);
  return want.length > 0 && want.every((w) => have.has(w));
}

/** The other words a word stands for: every word of each synonym group that holds it. */
export function synonymsOf(word: string): string[] {
  return [...new Set(SYNONYMS.filter((g) => g.some((s) => holds(s, word) && holds(word, s))).flat())].filter(
    (s) => !(holds(s, word) && holds(word, s)),
  );
}
