import { CORE_SIZE, fluidArt, fluidLevel, FLUID_FLOOR, reactorBack, reactorFront } from '../../../figures/kit/cards/reactor';
import type { Mark } from '../../../figures/kit/cards/geometry';
import type { Pit } from '../../../lib/games/pits/types';
import { LIMITS } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';

interface Props {
  pit: Pit;
  name: string;
  at: readonly [number, number];
  /** The total the picked card would make here, or null if no card may be played here now. */
  after: number | null;
  onPlay: () => void;
}

const draw = (marks: readonly Mark[]) => marks.map((m, i) => <path key={i} d={m.d} className={`pits-core-${m.role}${m.accent ? ' pits-core-hot' : ''}`} />);

/** One core: a reactor in its courtyard. The fluid in the vessel and the gauge on its foot both
 *  read the core's total, and the last card played lies in the courtyard. The whole plot takes a
 *  card, by a tap or a drop. With a card picked it says what that card would make of the core. */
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
          {draw(reactorBack())}
          <g className="pits-core-fluid" style={{ transform: `scaleY(${fluidLevel(pit.total)})`, transformOrigin: `${FLUID_FLOOR[0]}px ${FLUID_FLOOR[1]}px` }}>
            {draw(fluidArt())}
          </g>
          {draw(reactorFront(pit.total))}
        </svg>
        {last && (
          <span className="pits-yard-card">
            <PlayingCard compact card={last} />
          </span>
        )}
      </span>
      <span className="pits-pit-total">
        {after === null ? pit.total : <em>→ {after}</em>}
        {pit.owner === null && <small> shared</small>}
      </span>
    </button>
  );
}
