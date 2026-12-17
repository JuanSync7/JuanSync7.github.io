import { mockVars } from '../../lib/palette/paint';
import type { Token } from '../../lib/palette/shades';
import MockHero from './MockHero';
import MockSections from './MockSections';
import MockShowcase from './MockShowcase';
import './mock-site.css';
import './mock-sections.css';

interface Props {
  tokens: Token[];
  body: string;
  heading: string;
  /** Full screen: the page fills the viewport instead of a browser window on the studio. */
  full?: boolean;
}

/** A sample landing page painted only with the reader's tokens (`--mk-*`), in a browser window
 *  that scrolls like the real thing: a sticky nav, a hero with the room beside the headline,
 *  features, a flowchart, a featured build with the keyboard, a table, the desk and rack, the
 *  latest posts, an article, a sign-up and a footer. Nothing in it names a
 *  colour of its own. */
export default function MockSite({ tokens, body, heading, full = false }: Props) {
  return (
    <div className="mk-window" data-full={full || undefined} style={mockVars(tokens, body, heading)}>
      <div className="mk-chrome" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="mk-address">northlight.studio</span>
      </div>
      <div className="mk-scroll" tabIndex={0} aria-label="Sample landing page, scrollable">
        <div className="mk">
          <MockHero tokens={tokens} />
          <MockSections middle={<MockShowcase tokens={tokens} />} />
        </div>
      </div>
    </div>
  );
}
