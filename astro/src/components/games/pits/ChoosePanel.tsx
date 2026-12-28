import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { heals, targets } from '../../../lib/games/pits/teams';
import { LIMITS } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import { teamName } from './describe';

/** You took a silo nobody runs to 21: say who it goes to. A shared one is aimed at anyone, a rival
 *  team's health silo at one of that team, and your own team's gives a life to one of yours. */
export default function ChoosePanel({ view, table, session }: { view: RoomView; table: TableView; session: Session }) {
  const pit = table.pits.find((p) => p.owner === null && p.total === LIMITS.target);
  const mine = view.seats.find((s) => s.id === view.you)?.team ?? undefined;
  if (!pit) return null;
  const giving = heals(pit, mine);
  const head = giving ? 'your health silo is full' : pit.team === undefined ? 'meltdown on a shared core' : `meltdown on ${teamName(pit.team).toLowerCase()}'s health silo`;
  const ask = giving
    ? 'Your call. Who gains a life?'
    : pit.team === undefined
      ? 'Your call. Who loses a life?'
      : `Your call. Who on ${teamName(pit.team).toLowerCase()} loses a life?`;
  return (
    <div className="pits-panel pits-verdict" role="dialog" aria-label={giving ? 'Choose who gains a life' : 'Choose who pays'}>
      <span className="pits-kicker">// {head}</span>
      <p>{ask}</p>
      <div className="pits-actions">
        {targets(view.seats.filter((s) => s.playing).map((s) => ({ ...s, team: s.team ?? undefined })), pit).map((s) => (
          <GameButton
            key={s.id}
            // A life for a teammate is the thing to press; a meltdown aimed at your own side is not.
            variant={!giving && (s.id === view.you || (mine !== undefined && s.team === mine)) ? 'outline' : 'signal'}
            onClick={() => session.choose(s.id)}
          >
            {s.id === view.you ? 'Me' : s.name}
            {mine === undefined ? '' : ` · ${s.lives} ♥`}
          </GameButton>
        ))}
      </div>
    </div>
  );
}
