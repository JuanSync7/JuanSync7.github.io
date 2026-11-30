import type { SeatView } from '../../../lib/games/pits/protocol';
import Lives from './Lives';

interface Props {
  seat: SeatView;
  at: readonly [number, number];
  you: boolean;
  turn: boolean;
  lives: number;
}

/** A player's name plate at their side of the table: name, lives, and cards in hand. */
export default function SeatPlate({ seat, at, you, turn, lives }: Props) {
  return (
    <div
      className="pits-plate"
      style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
      data-turn={turn || undefined}
      data-you={you || undefined}
      data-out={seat.out || undefined}
      data-away={!seat.connected || undefined}
    >
      {turn && <span className="pits-turn-badge">{you ? 'your turn' : 'to play'}</span>}
      <span className="pits-plate-name">
        {seat.name}
      </span>
      {seat.out ? <span className="pits-tag">out</span> : <Lives left={seat.lives} of={lives} />}
      {!seat.out && (
        <span className="pits-tag">
          {you ? 'you · ' : ''}
          {seat.connected ? `${seat.handCount} in hand` : 'away'}
        </span>
      )}
    </div>
  );
}
