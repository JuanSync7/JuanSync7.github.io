import type { SeatView } from '../../../lib/games/officemania/src/engine/views';

/** The year's end on a phone: how the company did, what this person won, and where to look next. */
export default function PhoneEnding({ view }: { view: SeatView }) {
  const mine = view.ending?.awards ?? [];
  const me = `${view.me.first} ${view.me.last}`;
  return (
    <section className="om-panel">
      <h3 className="om-outcome">{view.outcome === 'lasted' ? 'The company lasted the year' : 'The company folded'}</h3>
      {view.ending?.employee && <p className={view.ending.employee === me ? 'om-memo' : undefined}>{view.ending.employee === me ? 'You are the employee of the year.' : `Employee of the year: ${view.ending.employee}.`}</p>}
      {view.credit !== null && <p>Your credit: {Math.round(view.credit)}.</p>}
      {mine.length > 0 && (
        <>
          <h4 className="om-kicker">// your awards</h4>
          <ul className="om-memo om-plain">
            {mine.map((a) => (
              <li key={a.title}>
                <strong>{a.title}</strong> <span className="om-about">{a.why}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="om-about">Everyone&apos;s awards are on the office screen. The host can open another year with the same staff.</p>
    </section>
  );
}
