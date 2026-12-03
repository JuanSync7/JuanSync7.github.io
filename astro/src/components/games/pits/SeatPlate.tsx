import type { SeatView } from '../../../lib/games/pits/protocol';
import Lives from './Lives';

interface Props {
  seat: SeatView;
  at: readonly [number, number];
  you: boolean;
  /** Set on the player the table is waiting on: what it is waiting on them for. */
  badge?: string;
  lives: number;
  /** Set while this player is taking a blast: the plate shakes and the lost life pops. */
  hit?: 'late' | 'now';
}

/** A player's name tag over their reactor: name, lives, and cards in hand. */
export default function SeatPlate({ seat, at, you, badge, lives, hit }: Props) {
  return (
    <div
      className="pits-plate"
      style={{ left: `${at[0]}cqw`, top: `${at[1]}cqw` }}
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
      <span className="pits-plate-name">
        {seat.name}
      </span>
      {seat.out ? <span className="pits-tag">out</span> : <Lives left={seat.lives} of={lives} lost={hit !== undefined} />}
      {!seat.out && (
        <span className="pits-tag">
          {you ? 'you · ' : seat.bot ? 'bot · ' : ''}
          {seat.connected ? `${seat.handCount} in hand` : 'away'}
        </span>
      )}
    </div>
  );
}
