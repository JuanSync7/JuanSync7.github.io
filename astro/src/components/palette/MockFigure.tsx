import FigureCanvas from '../ui/FigureCanvas';
import { figurePalette } from '../../lib/palette/paint';
import type { Token } from '../../lib/palette/shades';

export type DrawingId = 'swatch-room' | 'swatch-keyboard' | 'swatch-desk';

const SHARES = ['60 ground', '30 ink', '10 accent'];

interface Props {
  id: DrawingId;
  tokens: Token[];
  /** Where each share went in this drawing: ground, ink, accent. */
  notes: readonly [string, string, string];
}

/** One of the sample site's drawings in the reader's colours, framed, with numbered notes saying
 *  where each share of the 60/30/10 went. */
export default function MockFigure({ id, tokens, notes }: Props) {
  return (
    <figure className="mk-figure">
      <div className="mk-frame">
        <div className={`mk-stage mk-stage-${id}`}>
          <FigureCanvas id={id} data={{ palette: figurePalette(tokens) }} />
        </div>
      </div>
      <ol className="mk-notes">
        {notes.map((n, i) => (
          <li key={n}>
            <span className="mk-note-mark" data-share={i}>
              {SHARES[i]}
            </span>
            {n}
          </li>
        ))}
      </ol>
    </figure>
  );
}
