import type { Token } from '../../lib/palette/shades';
import MockFigure from './MockFigure';
import MockFlow from './MockFlow';
import MockTable from './MockTable';
import './mock-showcase.css';

/** The middle of the sample page, one section after another: the process as a flowchart, a
 *  featured build with the keyboard, the table of every pair, and where it runs with the desk and
 *  rack. Each drawing sits in its own section, as a real page would spread them. */
export default function MockShowcase({ tokens }: { tokens: Token[] }) {
  return (
    <>
      <MockFlow />

      <section className="mk-section mk-split" id="mk-work" aria-labelledby="mk-featured">
        <div className="mk-split-copy">
          <span className="mk-kicker">{'// 0x04 · featured build'}</span>
          <h2 id="mk-featured">A keyboard in three colours.</h2>
          <p>
            Sixty keys of ground, a case in ink, and two keys in the accent: the one you press to go, and the one you
            press to stop.
          </p>
          <ul className="mk-ticks">
            <li>Gasket mount, aluminium case</li>
            <li>Escape and Enter in the accent</li>
            <li>Arrows in the second accent</li>
          </ul>
          <a href="#mk-notes">Read the build log</a>
        </div>
        <MockFigure
          id="swatch-keyboard"
          tokens={tokens}
          notes={[
            'Alpha keys and the desk mat',
            'Case and modifier keys',
            'Escape and Enter; the arrows in the second accent',
          ]}
        />
      </section>

      <MockTable tokens={tokens} />

      <section className="mk-section mk-split mk-split-flip" aria-labelledby="mk-runs">
        <MockFigure
          id="swatch-desk"
          tokens={tokens}
          notes={[
            'Plinth and paper faces',
            'Cases, legs and every edge',
            'Screen bar, replies, rack lights, the jumper',
          ]}
        />
        <div className="mk-split-copy">
          <span className="mk-kicker">{'// 0x06 · where it runs'}</span>
          <h2 id="mk-runs">One desk, one rack.</h2>
          <p>A workstation for drawing and a small rack for builds. The lights that matter are the only colour.</p>
          <dl className="mk-stats">
            <div>
              <dt>Uptime</dt>
              <dd>99.9%</dd>
            </div>
            <div>
              <dt>Builds</dt>
              <dd>1.2k</dd>
            </div>
            <div>
              <dt>Nodes</dt>
              <dd>4</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
