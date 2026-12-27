import { teamName } from './describe';

/** A team by its number, filled when it is this player's own: the number says which team, the fill
 *  only says whose side it is on, so nothing is told by colour alone. */
export default function TeamChip({ team, mine }: { team: number; mine: boolean }) {
  return (
    <span className="pits-team-chip" data-mine={mine || undefined}>
      <span aria-hidden="true">{team + 1}</span>
      <span className="pits-unseen">{`${teamName(team)}${mine ? ', yours' : ''}. `}</span>
    </span>
  );
}
