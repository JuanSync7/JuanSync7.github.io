import type { RoomView } from '../../../lib/games/pits/protocol';
import { byTeam } from './by-team';
import Lives from './Lives';
import TeamChip from './TeamChip';

interface Props {
  view: RoomView;
  /** Given to the host: remove a player from the room. */
  onKick?: (pid: string) => void;
}

/** The running score: lives this round, what each player has done in it, and rounds lost and won
 *  since the room opened. */
export default function Scoreboard({ view, onKick }: Props) {
  const turn = view.table?.turn;
  const teams = view.settings.teams > 0;
  const mine = view.seats.find((s) => s.id === view.you)?.team;
  return (
    <div className="pits-score-wrap">
      <table className="pits-score">
        <caption>Round {view.round}</caption>
        <thead>
          <tr>
            <th scope="col">Player</th>
            <th scope="col">Lives</th>
            <th scope="col" title="Meltdowns landed on someone else">
              21s
            </th>
            <th scope="col" title="Cores pushed past 21">
              Over
            </th>
            {teams && (
              <th scope="col" title="Lives given from the health silo">
                Healed
              </th>
            )}
            <th scope="col" title="Rounds lost since the room opened">
              Lost
            </th>
            <th scope="col" title="Rounds won since the room opened">
              Won
            </th>
            {onKick && <th scope="col" aria-label="Remove" />}
          </tr>
        </thead>
        <tbody>
          {byTeam(view.seats).map((s) => (
            <tr key={s.id} data-turn={s.id === turn || undefined} data-out={s.out || undefined}>
              <th scope="row">
                {s.team !== null && <TeamChip team={s.team} mine={s.team === mine} />}
                {s.name}
                {s.id === view.you ? ' (you)' : ''}
                {s.host ? ' · host' : ''}
                {!s.connected ? ' · away' : ''}
              </th>
              <td>{s.playing ? s.out ? 'out' : <Lives left={s.lives} of={view.settings.lives} /> : 'next round'}</td>
              <td>{s.stats.hits}</td>
              <td>{s.stats.busts}</td>
              {teams && <td>{s.stats.healed}</td>}
              <td>{s.lost}</td>
              <td>{s.won}</td>
              {onKick && (
                <td>
                  {!s.host && !s.out && (
                    <button type="button" className="pits-remove" onClick={() => onKick(s.id)} aria-label={`Remove ${s.name}`}>
                      ×
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
