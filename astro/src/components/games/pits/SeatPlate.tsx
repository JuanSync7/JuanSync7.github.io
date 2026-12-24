import type { SeatView } from '../../../lib/games/pits/protocol';
import type { Side } from '../../../lib/games/seat-tag';
import Lives from './Lives';

interface Props {
  seat: SeatView;
  /** Where the tag stands on the stage when it stands on its own; under a gauge it has none. */
  at?: readonly [number, number];
  /** The side of its seat it stands on, facing out of the table, and how wide it may be there
   *  (lib/games/seat-tag.ts). */
  side?: Side;
  room?: number;
  you: boolean;
  /** Set on the player the table is waiting on: what it is waiting on them for. */
  badge?: string;
  lives: number;
  /** Set while this player is taking a blast: the plate shakes and the lost life pops. */
  hit?: 'late' | 'now';
}

/** A player's name tag beside their reactor, on the side facing out of the table: their name and
 *  their lives, and "away" while they are gone. */
export default function SeatPlate({ seat, at, side, room, you, badge, lives, hit }: Props) {
  return (
    <div
      className="pits-plate"
      style={at && { left: `${at[0]}cqw`, top: `${at[1]}cqw`, maxWidth: room === undefined ? undefined : `${room}cqw` }}
      data-alone={at !== undefined || undefined}
      data-side={side}
      data-turn={badge !== undefined || undefined}
      data-you={you || undefined}
      data-hit={hit}
      data-out={seat.out || undefined}
      data-away={!seat.connected || undefined}
    >
      {badge && (
        <span className="pits-turn-badge">
          {badge}
          <i aria-hidden="true">▼</i>
        </span>
      )}
      <span className="pits-plate-line">
        <span className="pits-plate-name">{seat.name}</span>
        {seat.out ? (
          <span className="pits-tag">out</span>
        ) : (
          <Lives left={seat.lives} of={lives} lost={hit !== undefined} />
        )}
      </span>
      {!seat.out && !seat.connected && <span className="pits-tag">away</span>}
    </div>
  );
}
