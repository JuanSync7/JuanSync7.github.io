import type { Pit } from '../../../lib/games/pits/types';
import { LIMITS } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';

interface Props {
  pit: Pit;
  name: string;
  at: readonly [number, number];
  /** What the picked card would add, when a card is picked and it is your turn. */
  adds: number | null;
  onPlay: () => void;
}

const SHOWN = 3;

/** One pit on the table: the last cards played on it and its running total. With a card picked
 *  it says what that card would make of it, and a tap plays the card there. */
export default function PitSlot({ pit, name, at, adds, onPlay }: Props) {
  const after = adds === null ? null : pit.total + adds;
  const fate = after === null ? undefined : after === LIMITS.target ? 'hit' : after > LIMITS.target ? 'bust' : 'safe';
  const label = `${name}: ${pit.total}${after === null ? '' : `. Your card would make ${after}${fate === 'hit' ? ', a meltdown' : fate === 'bust' ? ', an overload' : ''}`}`;
  return (
    <button
      type="button"
      className="pits-pit"
      style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
      data-pit={pit.id}
      data-fate={fate}
      data-shared={pit.owner === null || undefined}
      data-full={pit.total === LIMITS.target || undefined}
      disabled={adds === null}
      onClick={onPlay}
      aria-label={label}
    >
      <span className="pits-pit-cards">
        {pit.cards.length === 0 && <span className="pits-pit-empty" />}
        {pit.cards.slice(-SHOWN).map((c) => (
          <span key={c.id} className="pits-pit-card">
            <PlayingCard compact card={c} />
          </span>
        ))}
      </span>
      <span className="pits-pit-total">
        {after === null ? pit.total : <em>→ {after}</em>}
      </span>
      {pit.owner === null && <span className="pits-tag">shared</span>}
    </button>
  );
}
