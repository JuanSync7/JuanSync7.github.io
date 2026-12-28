import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { notEven } from '../../../lib/games/pits/teams';
import GameButton from '../GameButton';
import ChoosePanel from './ChoosePanel';
import { roundOver } from './round-over';

interface Props {
  view: RoomView;
  table: TableView;
  session: Session;
  host: boolean;
}

/** What the table is waiting on that is not a card: who a 21 on a silo nobody runs goes to, or what
 *  happens now that the round is over. */
export default function Verdict({ view, table, session, host }: Props) {
  if (table.phase === 'choose') {
    if (table.chooser !== view.you) return null;
    return <ChoosePanel view={view} table={table} session={session} />;
  }
  if (table.phase !== 'over') return null;
  const seated = view.seats.filter((s) => s.connected);
  const uneven = notEven(seated.map((s) => ({ team: s.team ?? undefined })), view.settings.teams);
  return (
    <div className="pits-panel pits-verdict" role="status">
      <span className="pits-kicker">// round {view.round} over</span>
      <p>{roundOver(view, table)}</p>
      {host && uneven && <p className="pits-note">{uneven} Change the teams, or add a bot, in the waiting room.</p>}
      {host ? (
        <div className="pits-actions">
          <GameButton onClick={() => session.start()} disabled={seated.length < 2 || uneven !== null}>
            Deal again
          </GameButton>
          <GameButton variant="outline" onClick={() => session.toLobby()}>
            {view.settings.teams ? 'Change the rules or teams' : 'Change the rules'}
          </GameButton>
        </div>
      ) : (
        <p className="pits-note">Waiting for the host to deal again.</p>
      )}
    </div>
  );
}
