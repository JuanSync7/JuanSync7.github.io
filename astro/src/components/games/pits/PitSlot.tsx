import type { ReactNode } from 'react';
import type { CoreSpot, PlantSheet } from '../../../figures/kit/cards/plantsheet';
import type { Pit } from '../../../lib/games/pits/types';
import { LIMITS } from '../../../lib/games/pits/types';
import { isShared } from '../../../lib/games/pits/teams';
import { sharedLetter } from './describe';

interface Props {
  pit: Pit;
  name: string;
  spot: CoreSpot;
  sheet: PlantSheet;
  /** The total the picked card would make here ('ask' while a blank's number is not said), or null if no card may be played here now. */
  after: number | 'ask' | null;
  onPlay: () => void;
  /** This player's own health silo: 21 here gives a life. */
  healing?: boolean;
  /** The owner's name tag, which stands under the gauge so a reactor's total and whose it is read together. */
  plate?: ReactNode;
}

const cqw = (n: number): string => `${n}cqw`;

/** The fluid in a vessel: it stands as high as the core's total is near 21, and sinks away when
 *  the control room drains the core. It is one block the shape of the whole vessel, slid down
 *  inside the vessel's outline, so it moves by transform alone. At 21 the vessel is full to the
 *  brim, its whole top filled, in solid orange. A health silo's
 *  is the site's blue: what it holds is lives, not waste. */
export function Fluid({ total, spot, r, health = false }: { total: number; spot: CoreSpot; r: number; health?: boolean }) {
  const tall = spot.floor[1] - spot.top[1];
  const whole = tall + r;
  const full = total >= LIMITS.target;
  const level = Math.max(0, Math.min(1, total / LIMITS.target));
  const drop = full ? 0 : ((r / 2 + (1 - level) * tall) / whole) * 100;
  return (
    <span
      className="pits-fluid"
      style={{
        left: cqw(spot.top[0] - r),
        top: cqw(spot.top[1] - r / 2),
        width: cqw(r * 2),
        height: cqw(whole),
        borderRadius: `50% / ${(r / 2 / whole) * 100}%`,
      }}
      data-health={health || undefined}
      data-empty={total === 0 || undefined}
      data-near={total >= LIMITS.target - 3 || undefined}
      data-full={full || undefined}
      aria-hidden="true"
    >
      <i
        style={{
          transform: `translateY(${drop}%)`,
          borderRadius: full ? 'inherit' : `50% / ${(r / 2 / whole) * 100}% ${(r / 2 / whole) * 100}% 0 0`,
        }}
      />
    </span>
  );
}

/** One core: a reactor. Cards go into the reactor itself, by a tap or a drop. On its foot the
 *  gauge reads the core's total (21 breaks it), and only the total: the cards played into it are
 *  in the log. Its owner's name tag stands under the gauge. With a card picked the gauge says what
 *  that card would make of the core. */
export default function PitSlot({ pit, name, spot, sheet, after, onPlay, healing = false, plate }: Props) {
  const fate = after === null || after === 'ask' ? undefined : after === LIMITS.target ? 'hit' : after > LIMITS.target ? 'bust' : 'safe';
  const label = `${name}: ${pit.total}${after === null ? '' : after === 'ask' ? '. Your blank makes what you choose' : `. Your card would make ${after}${fate === 'hit' ? (healing ? ', a life for your team' : ', a meltdown') : fate === 'bust' ? ', an overload' : ''}`}`;
  const [x, top, floor] = [spot.floor[0], spot.top[1], spot.floor[1]];
  return (
    <button
      type="button"
      className="pits-pit"
      style={{
        left: cqw(x - sheet.foot),
        top: cqw(top - sheet.vessel / 2),
        width: cqw(sheet.foot * 2),
        height: cqw(floor - top + sheet.vessel / 2 + sheet.foot / 2),
      }}
      data-pit={pit.id}
      data-fate={fate}
      data-shared={isShared(pit) || undefined}
      data-health={pit.team !== undefined || undefined}
      data-full={pit.total === LIMITS.target || undefined}
      disabled={after === null}
      onClick={onPlay}
      aria-label={label}
    >
      <span className="pits-pit-ring" style={{ height: cqw(sheet.foot) }} />
      <span className="pits-readout">
        <span className="pits-gauge">
          {after === null ? pit.total : <em>→ {after === 'ask' ? '?' : after}</em>}
          <small>{isShared(pit) ? ` shared ${sharedLetter(pit.id) ?? ''}` : pit.owner === null ? ' health' : `/${LIMITS.target}`}</small>
        </span>
        {plate}
      </span>
    </button>
  );
}
