/** One run of a tracker answer: plain text, or text set bold. */
export interface RichSegment {
  text: string;
  bold: boolean;
}

/** The only markup a tracker snapshot may carry: `<b>` and `<strong>`, opened or closed. */
const BOLD_TAG = /<(\/?)(?:b|strong)>/g;

/** Splits an answer from a tracker snapshot into plain and bold runs, so the page builds elements from
 *  them and never injects the string as HTML. Any other `<` stays text (the data writes "<200MB").
 *  A tag closed before it is opened, opened twice or left open stops the build with the answer named. */
export function parseRich(source: string): RichSegment[] {
  const out: RichSegment[] = [];
  let bold = false;
  let from = 0;
  const push = (to: number): void => {
    if (to > from) out.push({ text: source.slice(from, to), bold });
  };
  for (const tag of source.matchAll(BOLD_TAG)) {
    const closing = tag[1] === '/';
    if (closing !== bold) throw new Error(`tracker answer has an unbalanced ${tag[0]} at ${tag.index}: ${source}`);
    push(tag.index);
    bold = !closing;
    from = tag.index + tag[0].length;
  }
  if (bold) throw new Error(`tracker answer leaves a bold tag open: ${source}`);
  push(source.length);
  return out;
}
