import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import { clock } from '../../../lib/games/officemania/web/src/read';
import Meter from './Meter';
import { PATTERN_WORDS } from './words';

/** The year in play on the office screen: the CEO meter, the quarters so far and the office news. */
export default function OfficeYear({ view }: { view: OfficeView }) {
  const last = view.reviews[view.reviews.length - 1];
  return (
    <div className="om-year">
      <section className="om-panel om-year-top">
        {view.meter && <Meter meter={view.meter} strikes={view.strikes} big />}
        {view.first_day && (
          <p>
            First day. Introductions still to make: <strong>{view.first_day.open}</strong> of {view.first_day.of}. The first quarter opens in {clock(view.first_day.ms_left)} at the latest.
          </p>
        )}
        {/* The pause between quarters: what the board made of the last one. A met target is good news, not a warning. */}
        {view.phase === 'review' && last && (
          <p className={last.met ? 'om-memo om-verdict' : 'om-note om-verdict'}>
            Quarterly review: target {last.met ? 'met' : 'missed'}. The next quarter opens {view.review_ms_left === null ? 'by itself' : `in ${clock(view.review_ms_left)}`}.
          </p>
        )}
      </section>
      <section className="om-panel">
        <h3 className="om-kicker">// quarters</h3>
        {view.reviews.length === 0 ? (
          <p className="om-about">None finished yet.</p>
        ) : (
          <ul className="om-quarters">
            {view.reviews.map((r) => (
              <li key={r.quarter}>
                Quarter {r.quarter + 1}: {Math.round(r.delivered)} of {Math.round(r.target)}, {r.met ? 'target met' : 'target missed'}
                <ul className="om-by-kind">
                  {Object.entries(r.by_pattern)
                    .filter(([, n]) => n > 0)
                    .sort((a, b) => b[1] - a[1])
                    .map(([p, n]) => (
                      <li key={p}>
                        {PATTERN_WORDS[p] ?? p}: {Math.round(n)}
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="om-panel">
        <h3 className="om-kicker">// office news</h3>
        <ul className="om-ticker" tabIndex={0} aria-label="Office news">
          {[...view.ticker].reverse().map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
