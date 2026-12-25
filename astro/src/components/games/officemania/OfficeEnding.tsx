import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import GameButton from '../GameButton';

interface Props {
  view: OfficeView;
  onNew: () => void;
  onAgain: () => void;
}

/** The year's end on the office screen: how the company did, the credit, the awards and the work finished. */
export default function OfficeEnding({ view, onNew, onAgain }: Props) {
  return (
    <section className="om-panel om-ending">
      <h3 className="om-outcome">{view.outcome === 'lasted' ? 'The company lasted the year' : 'The company folded'}</h3>
      {view.award && (
        <p>
          Employee of the year: <strong>{view.award}</strong>
        </p>
      )}
      {view.credit && (
        <ol className="om-credit">
          {view.credit.map((c) => (
            <li key={c.name}>
              <span>{c.name}</span>
              <span>{Math.round(c.credit)}</span>
            </li>
          ))}
        </ol>
      )}
      {view.awards.length > 0 && (
        <>
          <h4 className="om-kicker">// awards</h4>
          <ul className="om-awards">
            {view.awards.map((a) => (
              <li key={a.title}>
                <strong>{a.title}</strong>: {a.names.join(a.names.length === 2 ? ' and ' : ', ')} <span className="om-about">({a.why})</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <h4 className="om-kicker">// work finished</h4>
      <ul className="om-work">
        {view.work.map((w) => (
          <li key={w.title}>
            <span>{w.title}</span>
            <span>{w.n}</span>
          </li>
        ))}
      </ul>
      <div className="om-actions">
        <GameButton onClick={onAgain}>Another year with the same staff</GameButton>
        <GameButton variant="outline" onClick={onNew}>
          Open a new office
        </GameButton>
      </div>
    </section>
  );
}
