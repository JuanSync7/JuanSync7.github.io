import type { SeatView } from '../../../lib/games/pits/protocol';
import type { SeatTag } from '../../../lib/games/seat-tag';
import Lives from './Lives';

interface Props {
  seat: SeatView;
  /** Where the tag stands on the stage when it stands on its own, the side of its seat it faces out
   *  on and how wide it may be there (lib/games/seat-tag.ts); under a gauge it has none. */
  tag?: SeatTag;
  you: boolean;
  /** Set on the player the table is waiting on: what it is waiting on them for. */
  badge?: string;
  /** The tag is one line, so it clears its neighbours in a team's line: the badge is not written on it
   *  (the ring round it, its reactor and the banner say whose turn it is). */
  brief?: boolean;
  lives: number;
  /** Set while this player is taking a blast: the plate shakes and the lost life pops. Or gaining a
   *  life: the heart pops alone. */
  hit?: 'late' | 'now' | 'gain';
}

/** A player's name tag beside their reactor, on the side facing out of the table: their name and
 *  their lives, and "away" while they are gone. */
export default function SeatPlate({ seat, tag, you, badge, brief = false, lives, hit }: Props) {
  return (
    <div
      className="pits-plate"
      style={
        tag && {
          left: `${tag.at[0]}cqw`,
          top: `${tag.at[1]}cqw`,
          maxWidth: tag.room === undefined ? undefined : `${tag.room}cqw`,
        }
      }
      data-alone={tag !== undefined || undefined}
      data-side={tag?.side}
      data-turn={badge !== undefined || undefined}
      data-you={you || undefined}
      data-hit={hit}
      data-out={seat.out || undefined}
      data-away={!seat.connected || undefined}
    >
      {badge && !brief && (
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
