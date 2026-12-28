import type { RoomView, SeatView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { teamSize } from '../../../lib/games/pits/teams';
import { teamName } from './describe';
import RosterSeat from './RosterSeat';
import TeamChip from './TeamChip';

interface Props {
  view: RoomView;
  session: Session;
  host: boolean;
}

/** The seats of a team battle, by team, taken and open. A player may change their own team before the
 *  deal, and the host anyone's. */
export default function TeamRoster({ view, session, host }: Props) {
  const { teams } = view.settings;
  const size = teamSize(view.settings);
  const mine = view.seats.find((s) => s.id === view.you)?.team;
  const picker = (seat: SeatView) =>
    host || seat.id === view.you ? (
      <select
        className="pits-team-pick"
        value={seat.team ?? 0}
        aria-label={`${seat.id === view.you ? 'Your' : `${seat.name}’s`} team`}
        onChange={(e) => session.setTeam(Number(e.target.value), seat.id)}
      >
        {Array.from({ length: teams }, (_, t) => (
          <option key={t} value={t}>
            {teamName(t)}
          </option>
        ))}
      </select>
    ) : null;
  return (
    <>
      {Array.from({ length: teams }, (_, t) => {
        const seats = view.seats.filter((s) => s.team === t);
        return (
          <section key={t} className="pits-team" aria-label={teamName(t)}>
            <span className="pits-team-head">
              <TeamChip team={t} mine={t === mine} />
              <span aria-hidden="true">
                {t === mine ? 'Your team' : teamName(t)} · {seats.length} of {size}
              </span>
            </span>
            <ul className="pits-roster">
              {seats.map((s) => (
                <RosterSeat key={s.id} seat={s} you={view.you} onKick={host ? (id) => session.kick(id) : undefined}>
                  {picker(s)}
                </RosterSeat>
              ))}
              {Array.from({ length: Math.max(0, size - seats.length) }, (_, i) => (
                <li key={`open-${i}`} data-open="">
                  <span>Open seat</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
