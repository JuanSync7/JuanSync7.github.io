import type { RoomView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import GameButton from '../GameButton';
import { namer } from './describe';
import { ruleChanges } from './rule-words';

interface Props {
  view: RoomView;
  session: Session;
  host: boolean;
}

/** The vote the table is taking: what is asked, how many have said yes, and this player's answer.
 *  With no vote open, any rules already agreed and waiting for the turn to come back round. */
export default function VoteCard({ view, session, host }: Props) {
  const { ballot, next } = view;
  if (!ballot)
    return next ? (
      <div className="pits-panel pits-vote" role="status">
        <span className="pits-kicker">// new rules agreed</span>
        <Changes of={ruleChanges(view.settings, next)} />
        <p className="pits-note">They start with the next full turn of the table.</p>
      </div>
    ) : null;
  const mine = ballot.by === view.you;
  const asker = namer(view.seats, view.you).who(ballot.by);
  return (
    <div className="pits-panel pits-vote" role="status" data-open={ballot.open || undefined}>
      <span className="pits-kicker">
        // vote · {ballot.yes} of {ballot.of} said yes
      </span>
      <p>
        {asker} {mine ? 'asked' : 'asks'} for {ballot.next ? 'new rules' : 'a reshuffle now'}.
      </p>
      {ballot.next && <Changes of={ruleChanges(next ?? view.settings, ballot.next)} />}
      <div className="pits-actions">
        {ballot.open && (
          <>
            <GameButton onClick={() => session.vote(ballot.n, true)}>Agree</GameButton>
            <GameButton variant="outline" onClick={() => session.vote(ballot.n, false)}>
              Disagree
            </GameButton>
          </>
        )}
        {(mine || (host && !ballot.open)) && (
          <GameButton variant="outline" onClick={() => session.withdraw()}>
            Cancel the vote
          </GameButton>
        )}
      </div>
      {!ballot.open && <p className="pits-note">Waiting for the others. Keep playing.</p>}
    </div>
  );
}

function Changes({ of }: { of: string[] }) {
  return (
    <ul className="pits-changes">
      {of.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}
