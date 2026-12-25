import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import * as C from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/office';
import GameButton from '../GameButton';
import Counted from './Counted';
import { HOOK } from './hooks';

interface Props {
  view: OfficeView;
  onNew: () => void;
  onAgain: () => void;
}

/** The year's end on the office screen: how the company did, the credit, the awards and the work finished. */
export default function OfficeEnding({ view, onNew, onAgain }: Props) {
  return (
    <section className="om-panel om-ending">
      <h3 className="om-outcome" data-om={HOOK.outcome}>{C.outcome(view.outcome === 'lasted')}</h3>
      {view.award && (
        <p>
          {W.PART.employee}
          <strong>{view.award}</strong>
        </p>
      )}
      {view.credit && (
        <ol className="om-credit">
          {view.credit.map((c) => (
            <Counted key={c.name} name={c.name} n={Math.round(c.credit)} />
          ))}
        </ol>
      )}
      {view.awards.length > 0 && (
        <>
          <h4 className="om-kicker">{W.HEAD.awards}</h4>
          <ul className="om-awards">
            {view.awards.map((a) => (
              <li key={a.title}>
                <strong>{a.title}</strong>: {W.awardNames(a.names)} <span className="om-about">({a.why})</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <h4 className="om-kicker">{W.HEAD.work}</h4>
      <ul className="om-work">
        {view.work.map((w) => (
          <Counted key={w.title} name={w.title} n={w.n} />
        ))}
      </ul>
      <div className="om-actions">
        <GameButton hook={HOOK.anotherYear} onClick={onAgain}>
          {W.BUTTON.again}
        </GameButton>
        <GameButton hook={HOOK.openNew} variant="outline" onClick={onNew}>
          {C.BUTTON.open_new}
        </GameButton>
      </div>
    </section>
  );
}
