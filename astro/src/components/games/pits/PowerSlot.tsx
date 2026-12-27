import { powerDoes, powerName } from '../../../data/power-words';
import type { TableView } from '../../../lib/games/pits/protocol';
import PowerCard from '../cards/PowerCard';
import GameButton from '../GameButton';

interface Props {
  table: TableView;
  /** It is this player's turn, so the card may be played or swapped. */
  active: boolean;
  /** It will be played with the next card. */
  armed: boolean;
  onArm: (on: boolean) => void;
  onSwap: () => void;
}

/** Your power card, under your hand: tap it to play it with your next card, or swap it for another. */
export default function PowerSlot({ table, active, armed, onArm, onSwap }: Props) {
  const { power, swapped } = table;
  if (!power) return null;
  const ready = active && !swapped;
  return (
    <section className="pits-power" aria-label="Your power card">
      <button
        type="button"
        className="pits-hand-card pits-power-card"
        aria-pressed={armed}
        disabled={!ready}
        onClick={() => onArm(!armed)}
      >
        <PowerCard kind={power.kind} n={power.n} name={powerName(power)} />
      </button>
      <div className="pits-power-text">
        <span className="pits-kicker">// power card</span>
        <strong>{powerName(power)}</strong>
        <p className="pits-note">{powerDoes(power)}</p>
        <p className="pits-note" role="status">
          {swapped ? 'New: ready on your next turn.' : armed ? 'Now play a card with it.' : active ? 'Tap it to play it with your next card.' : ''}
        </p>
        <GameButton variant="outline" onClick={onSwap} disabled={!ready}>
          Swap it
        </GameButton>
        <span className="pits-tag">{table.powerCount} left in the power deck</span>
      </div>
    </section>
  );
}
