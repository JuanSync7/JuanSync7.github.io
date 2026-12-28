import type { RoomView, Tally } from '../../../lib/games/pits/protocol';
import { byTeam } from './by-team';
import TeamChip from './TeamChip';

const COLUMNS: readonly { key: keyof Tally; head: string; most: string }[] = [
  { key: 'started', head: 'Started', most: 'Starts the most' },
  { key: 'passed', head: 'Passed on', most: 'Passes on the most' },
  { key: 'aimed', head: 'Targeted', most: 'Targeted the most' },
];

/** Who sets meltdowns off, who passes them on and who they are aimed at, since the room opened. The
 *  most in each column is marked, and named under the table. */
export default function MeltdownTally({ view }: { view: RoomView }) {
  const top = (key: keyof Tally): number => Math.max(0, ...view.seats.map((s) => s.tally[key]));
  const mine = view.seats.find((s) => s.id === view.you)?.team;
  const leaders = (key: keyof Tally): string =>
    view.seats
      .filter((s) => top(key) > 0 && s.tally[key] === top(key))
      .map((s) => (s.id === view.you ? 'you' : s.name))
      .join(', ') || 'nobody yet';
  return (
    <div className="pits-score-wrap">
      <table className="pits-score pits-tally">
        <caption>Meltdowns since the room opened</caption>
        <thead>
          <tr>
            <th scope="col">Player</th>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col">
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {byTeam(view.seats).map((s) => (
            <tr key={s.id}>
              <th scope="row">
                {s.team !== null && <TeamChip team={s.team} mine={s.team === mine} />}
                {s.name}
                {s.id === view.you ? ' (you)' : ''}
              </th>
              {COLUMNS.map((c) => (
                <td key={c.key} data-most={(s.tally[c.key] > 0 && s.tally[c.key] === top(c.key)) || undefined}>
                  {s.tally[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="pits-most">
        {COLUMNS.map((c) => (
          <li key={c.key}>
            {c.most}: <b>{leaders(c.key)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
