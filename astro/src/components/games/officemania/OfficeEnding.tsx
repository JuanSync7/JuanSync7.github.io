import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import * as C from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/office';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import GameButton from '../GameButton';
import Counted from './Counted';

interface Props {
  view: OfficeView;
  onNew: () => void;
  onAgain: () => void;
}

/** The year's end on the office screen: how the company did, the credit, the awards and the work finished. */
export default function OfficeEnding({ view, onNew, onAgain }: Props) {
  return (
    <section className="om-panel om-ending" data-om={H.ending} data-outcome={view.outcome ?? undefined}>
      <h3 className="om-outcome">{C.outcome(view.outcome === 'lasted')}</h3>
      {view.award && (
        <p>
          {W.PART.employee}
          <strong>{view.award}</strong>
        </p>
      )}
      {/* What to do next stands with the result, in the first window; the tables under it are for reading. */}
      <div className="om-actions">
        <GameButton hook={H.again} onClick={onAgain}>
          {W.BUTTON.again}
        </GameButton>
        <GameButton hook={H.open_new} variant="outline" onClick={onNew}>
          {C.BUTTON.open_new}
        </GameButton>
      </div>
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
              <li key={a.title} data-om={H.award}>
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
    </section>
  );
}
