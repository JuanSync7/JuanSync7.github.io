import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import GameButton from '../GameButton';
import { namer } from './describe';

interface Props {
  view: RoomView;
  table: TableView;
  session: Session;
  host: boolean;
}

/** What the table is waiting on that is not a card: who pays for a 21 on a shared pit, or what
 *  happens now that the round is over. */
export default function Verdict({ view, table, session, host }: Props) {
  const { who } = namer(view.seats, view.you);
  if (table.phase === 'choose') {
    if (table.chooser !== view.you) return null;
    return (
      <div className="pits-panel pits-verdict" role="dialog" aria-label="Choose who pays">
        <span className="pits-kicker">// meltdown on a shared core</span>
        <p>Your call. Who loses a life?</p>
        <div className="pits-actions">
          {view.seats
            .filter((s) => s.playing && !s.out)
            .map((s) => (
              <GameButton key={s.id} variant={s.id === view.you ? 'outline' : 'signal'} onClick={() => session.choose(s.id)}>
                {s.id === view.you ? 'Me' : s.name}
              </GameButton>
            ))}
        </div>
      </div>
    );
  }
  if (table.phase !== 'over') return null;
  const line = table.loser
    ? `${who(table.loser)} ${table.loser === view.you ? 'are' : 'is'} out of lives and ${table.loser === view.you ? 'lose' : 'loses'} the round. Everyone else survives.`
    : table.winner
      ? `${who(table.winner)} ${table.winner === view.you ? 'are' : 'is'} the last one standing.`
      : 'The round is over.';
  const here = view.seats.filter((s) => s.connected).length;
  return (
    <div className="pits-panel pits-verdict" role="status">
      <span className="pits-kicker">// round {view.round} over</span>
      <p>{line}</p>
      {host ? (
        <div className="pits-actions">
          <GameButton onClick={() => session.start()} disabled={here < 2}>
            Deal again
          </GameButton>
          <GameButton variant="outline" onClick={() => session.toLobby()}>
            Change the rules
          </GameButton>
        </div>
      ) : (
        <p className="pits-note">Waiting for the host to deal again.</p>
      )}
    </div>
  );
}
