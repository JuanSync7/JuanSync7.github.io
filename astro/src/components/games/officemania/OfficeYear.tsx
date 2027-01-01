import { useState } from 'react';
import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import { clock } from '../../../lib/games/officemania/web/src/read';
import * as W from '../../../lib/games/officemania/web/src/words/office';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import Meter from './Meter';
import { OWN } from './hooks';
import NewsLine from './NewsLine';
import { earlierNews } from './words';

/** How many lines of the office news stand open: the rest are a press away. */
const NEWEST = 4;

/** The year in play on the office screen: the CEO meter, the office news and the quarters so far. */
export default function OfficeYear({ view }: { view: OfficeView }) {
  const [all, setAll] = useState(false);
  const last = view.reviews[view.reviews.length - 1];
  const news = [...view.news].reverse();
  return (
    <div className="om-year">
      <section className="om-panel om-year-top">
        {view.meter && <Meter meter={view.meter} strikes={view.strikes} big />}
        {view.first_day && (
          <p>
            {W.PART.first_day}
            <strong>{view.first_day.open}</strong>
            {W.firstDayRest(view.first_day.of, clock(view.first_day.ms_left))}
          </p>
        )}
        {/* The pause between quarters: what the board made of the last one. A met target is good news, not a warning. */}
        {view.phase === 'review' && last && (
          <p className={last.met ? 'om-memo om-verdict' : 'om-note om-verdict'}>
            {W.review(last.met, view.review_ms_left === null ? null : clock(view.review_ms_left))}
          </p>
        )}
      </section>
      {/* The newest of the news is the line to read; what came before it is one press away. */}
      <section className="om-panel om-news">
        <h3 className="om-kicker">{W.HEAD.news}</h3>
        <ul className="om-ticker" data-om={H.news} aria-label={W.HEAD.news}>
          {news.map((n, i) => (
            <NewsLine key={news.length - i} news={n} hidden={!all && i >= NEWEST} />
          ))}
        </ul>
        {!all && news.length > NEWEST && (
          <button type="button" className="om-link" data-om={OWN.news_earlier} onClick={() => setAll(true)}>
            {earlierNews(news.length - NEWEST)}
          </button>
        )}
      </section>
      <section className="om-panel om-past">
        <h3 className="om-kicker">{W.HEAD.quarters}</h3>
        {view.reviews.length === 0 ? (
          <p className="om-about">{W.SAY.none_finished}</p>
        ) : (
          <ul className="om-quarters">
            {view.reviews.map((r) => (
              <li key={r.quarter}>
                {W.quarterDone(r.quarter + 1, Math.round(r.delivered), Math.round(r.target), r.met)}
                <ul className="om-by-kind">
                  {Object.entries(r.by_pattern)
                    .filter(([, n]) => n > 0)
                    .sort((a, b) => b[1] - a[1])
                    .map(([p, n]) => (
                      <li key={p}>{W.counted(W.KIND[p] ?? p, Math.round(n))}</li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
