import type { Token } from '../../lib/palette/shades';
import MockFigure from './MockFigure';

interface Props {
  tokens: Token[];
}

/** The first screen: a sticky nav, then the headline, lead and two actions on the left and the
 *  room drawing beside them. */
export default function MockHero({ tokens }: Props) {
  return (
    <>
      <nav className="mk-nav" aria-label="Sample site">
        <span className="mk-logo">northlight</span>
        <span className="mk-links">
          <a href="#mk-work">Work</a>
          <a href="#mk-notes">Notes</a>
          <a href="#mk-about">About</a>
        </span>
        <button type="button" className="mk-btn mk-btn-primary mk-btn-small">
          Subscribe
        </button>
      </nav>
      <header className="mk-hero">
        <div className="mk-hero-copy">
          <span className="mk-kicker">{'// 0x01 · a sample studio'}</span>
          <h1>Keep the page quiet. Let one thing speak.</h1>
          <p className="mk-lead">
            Most of the screen is ground, the words and lines are ink, and the accent marks the one thing to do next.
          </p>
          <span className="mk-actions">
            <button type="button" className="mk-btn mk-btn-primary">
              Start a project
            </button>
            <button type="button" className="mk-btn mk-btn-ghost">
              See the work
            </button>
          </span>
          <dl className="mk-stats">
            <div>
              <dt>Projects</dt>
              <dd>42</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>118</dd>
            </div>
            <div>
              <dt>Since</dt>
              <dd>2019</dd>
            </div>
          </dl>
        </div>
        <MockFigure
          id="swatch-room"
          tokens={tokens}
          notes={[
            'Walls, floor and paper faces',
            'Every edge, the chair and the screen',
            'Lamp, poster, one book and the cursor',
          ]}
        />
      </header>
    </>
  );
}
