import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { outcome } from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK } from './hooks';

/** The year's end on a phone: how the company did, what this person won, and where to look next. */
export default function PhoneEnding({ view }: { view: SeatView }) {
  const mine = view.ending?.awards ?? [];
  const me = `${view.me.first} ${view.me.last}`;
  return (
    <section className="om-panel">
      <h3 className="om-outcome" data-om={HOOK.outcome}>{outcome(view.outcome === 'lasted')}</h3>
      {view.ending?.employee && <p className={view.ending.employee === me ? 'om-memo' : undefined}>{view.ending.employee === me ? W.SAY.you_are_employee : W.employeeOfYear(view.ending.employee)}</p>}
      {view.credit !== null && <p>{W.yourCredit(Math.round(view.credit))}</p>}
      {mine.length > 0 && (
        <>
          <h4 className="om-kicker">{W.HEAD.your_awards}</h4>
          <ul className="om-memo om-plain">
            {mine.map((a) => (
              <li key={a.title}>
                <strong>{a.title}</strong> <span className="om-about">{a.why}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="om-about">{W.SAY.awards_where}</p>
    </section>
  );
}
