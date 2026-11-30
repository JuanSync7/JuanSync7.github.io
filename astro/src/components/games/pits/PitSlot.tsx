import type { CoreSpot, PlantSheet } from '../../../figures/kit/cards/plantsheet';
import type { Pit } from '../../../lib/games/pits/types';
import { LIMITS } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';

interface Props {
  pit: Pit;
  name: string;
  spot: CoreSpot;
  sheet: PlantSheet;
  /** The total the picked card would make here, or null if no card may be played here now. */
  after: number | null;
  onPlay: () => void;
}

const cqw = (n: number): string => `${n}cqw`;

/** The fluid in a vessel: it stands as high as the core's total is near 21, and sinks away when
 *  the control room drains the core. It is one block the shape of the whole vessel, slid down
 *  inside the vessel's outline, so it moves by transform alone. */
export function Fluid({ total, spot, r }: { total: number; spot: CoreSpot; r: number }) {
  const tall = spot.floor[1] - spot.top[1];
  const whole = tall + r;
  const level = Math.max(0, Math.min(1, total / LIMITS.target));
  return (
    <span
      className="pits-fluid"
      style={{ left: cqw(spot.top[0] - r), top: cqw(spot.top[1] - r / 2), width: cqw(r * 2), height: cqw(whole), borderRadius: `50% / ${(r / 2 / whole) * 100}%` }}
      data-empty={total === 0 || undefined}
      data-near={total >= LIMITS.target - 3 || undefined}
      aria-hidden="true"
    >
      <i style={{ transform: `translateY(${((r / 2 + (1 - level) * tall) / whole) * 100}%)`, borderRadius: `50% / ${(r / 2 / whole) * 100}% ${(r / 2 / whole) * 100}% 0 0` }} />
    </span>
  );
}

/** One core: a reactor and its courtyard. The gauge on the reactor's foot reads the core's total
 *  (21 breaks it) and the last card played lies in the courtyard. Both the reactor and the
 *  courtyard take a card, by a tap or a drop. With a card picked the gauge says what that card
 *  would make of the core. */
export default function PitSlot({ pit, name, spot, sheet, after, onPlay }: Props) {
  const fate = after === null ? undefined : after === LIMITS.target ? 'hit' : after > LIMITS.target ? 'bust' : 'safe';
  const label = `${name}: ${pit.total}${after === null ? '' : `. Your card would make ${after}${fate === 'hit' ? ', a meltdown' : fate === 'bust' ? ', an overload' : ''}`}`;
  const last = pit.cards[pit.cards.length - 1];
  const shared = { 'data-pit': pit.id, 'data-fate': fate, disabled: after === null, onClick: onPlay } as const;
  const [x, top, floor] = [spot.floor[0], spot.top[1], spot.floor[1]];
  return (
    <>
      <button type="button" className="pits-yard" style={{ left: cqw(spot.yard[0]), top: cqw(spot.yard[1]), width: cqw(sheet.yard) }} tabIndex={-1} aria-hidden="true" {...shared} />
      {last && (
        <span className="pits-yard-card" style={{ left: cqw(spot.yard[0]), top: cqw(spot.yard[1]) }}>
          <PlayingCard compact card={last} />
        </span>
      )}
      <button
        type="button"
        className="pits-pit"
        style={{ left: cqw(x - sheet.foot), top: cqw(top - sheet.vessel / 2), width: cqw(sheet.foot * 2), height: cqw(floor - top + sheet.vessel / 2 + sheet.foot / 2) }}
        data-full={pit.total === LIMITS.target || undefined}
        aria-label={label}
        {...shared}
      >
        <span className="pits-pit-ring" style={{ height: cqw(sheet.foot) }} />
        <span className="pits-gauge">
          {after === null ? pit.total : <em>→ {after}</em>}
          <small>{pit.owner === null ? ' shared' : `/${LIMITS.target}`}</small>
        </span>
      </button>
    </>
  );
}
