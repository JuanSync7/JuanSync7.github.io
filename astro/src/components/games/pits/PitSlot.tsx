import { CORE_SIZE, reactorArt } from '../../../figures/kit/cards/reactor';
import type { Pit } from '../../../lib/games/pits/types';
import { LIMITS } from '../../../lib/games/pits/types';
import { cardText } from './describe';

interface Props {
  pit: Pit;
  name: string;
  at: readonly [number, number];
  /** The total the picked card would make here, or null if no card may be played here now. */
  after: number | null;
  onPlay: () => void;
}

/** One core on the table: a reactor whose rods glow as its total climbs, the total itself, and
 *  the last card played on it. With a card picked it says what that card would make of it, and
 *  a tap (or a card dropped on it) plays the card there. */
export default function PitSlot({ pit, name, at, after, onPlay }: Props) {
  const fate = after === null ? undefined : after === LIMITS.target ? 'hit' : after > LIMITS.target ? 'bust' : 'safe';
  const label = `${name}: ${pit.total}${after === null ? '' : `. Your card would make ${after}${fate === 'hit' ? ', a meltdown' : fate === 'bust' ? ', an overload' : ''}`}`;
  const last = pit.cards[pit.cards.length - 1];
  return (
    <button
      type="button"
      className="pits-pit"
      style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
      data-pit={pit.id}
      data-fate={fate}
      data-shared={pit.owner === null || undefined}
      data-full={pit.total === LIMITS.target || undefined}
      disabled={after === null}
      onClick={onPlay}
      aria-label={label}
    >
      <span className="pits-pit-cards">
        <svg className="pits-core" viewBox={`0 0 ${CORE_SIZE} ${CORE_SIZE}`} aria-hidden="true">
          {reactorArt(pit.total).map((m, i) => (
            <path key={i} d={m.d} className={`pits-core-${m.role}${m.accent ? ' pits-core-hot' : ''}`} />
          ))}
        </svg>
      </span>
      <span className="pits-pit-total">{after === null ? pit.total : <em>→ {after}</em>}</span>
      <span className="pits-tag">{last ? cardText(last) : pit.owner === null ? 'shared' : ' '}</span>
    </button>
  );
}
