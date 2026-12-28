import type { SeatTag } from '../../../lib/games/seat-tag';
import { teamName } from './describe';

interface Props {
  team: number;
  mine: boolean;
  tag: SeatTag;
  /** The team has nobody left, so its silo is shut. */
  out: boolean;
}

/** The tag on a team's health silo: a plus and whose it is. It closes the team's line. */
export default function HealthTag({ team, mine, tag, out }: Props) {
  return (
    <div
      className="pits-plate pits-health-tag"
      style={{ left: `${tag.at[0]}cqw`, top: `${tag.at[1]}cqw`, maxWidth: tag.room === undefined ? undefined : `${tag.room}cqw` }}
      data-alone=""
      data-side={tag.side}
      data-out={out || undefined}
    >
      <span className="pits-plate-line">
        <b aria-hidden="true">+</b>
        <span className="pits-plate-name">{mine ? 'Yours' : teamName(team)}</span>
      </span>
    </div>
  );
}
