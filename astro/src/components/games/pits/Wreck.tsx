import type { CoreSpot, PlantSheet } from '../../../figures/kit/cards/plantsheet';
import Smoke from './Smoke';

/** The reactor of a player who is out: it still stands, veiled, smoking and marked wasted. */
export default function Wreck({ spot, sheet }: { spot: CoreSpot; sheet: PlantSheet }) {
  const tall = spot.floor[1] - spot.top[1] + sheet.vessel;
  return (
    <span
      className="pits-wreck"
      style={{
        left: `${spot.floor[0] - sheet.vessel}cqw`,
        top: `${spot.top[1] - sheet.vessel / 2}cqw`,
        width: `${sheet.vessel * 2}cqw`,
        height: `${tall}cqw`,
        borderRadius: `50% / ${(sheet.vessel / 2 / tall) * 100}%`,
      }}
    >
      <b>wasted</b>
      <Smoke at={[sheet.vessel, 0]} kind="wisp" />
    </span>
  );
}
