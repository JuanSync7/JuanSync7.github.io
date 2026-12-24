import type { Weight } from '../../../figures/kit/cards/plantsheet';
import type { RoomView } from '../../../lib/games/pits/protocol';
import PlantLife from './PlantLife';
import { at } from './Stage';
import { usePlant } from './usePlant';
import { seatTags } from '../../../lib/games/seat-tag';

const WEIGHTS: readonly Weight[] = ['faint', 'soft', 'edge'];
const LETTERS = 'ABCD';
/** As at the table: a side tag this far out, a front one this far under the floor (foot half-widths). */
const SIDE_TAG = 1.35;
const FOOT_TAG = 0.9;

/** The plant the room will play on, at the top of the waiting room: drawn for the seats and the
 *  shared reactors the host has set, so it changes as they change them, in a frame of one fixed
 *  shape so nothing round it moves when it does. Each seat that is taken
 *  carries its player's name (you at the front left, as at the table), the rest read "open". */
export default function PlantPreview({ view }: { view: RoomView }) {
  const { maxPlayers, shared } = view.settings;
  const sheet = usePlant(maxPlayers, shared, true);
  const mine = Math.max(
    0,
    view.seats.findIndex((s) => s.id === view.you),
  );
  const around = [...view.seats.slice(mine), ...view.seats.slice(0, mine)];
  const label = `The plant for ${maxPlayers} players and ${shared} shared ${shared === 1 ? 'reactor' : 'reactors'}`;
  // The frame keeps one shape whatever plant is in it (the tallest plant's), so the panel under
  // it never moves while a plant is drawn or swapped.
  if (!sheet)
    return (
      <div className="pits-preview-frame">
        <p className="pits-stage-wait" aria-busy="true">
          Drawing the plant…
        </p>
      </div>
    );
  return (
    <div className="pits-preview-frame">
      <figure className="pits-stage pits-preview" style={{ aspectRatio: `100 / ${sheet.height}` }} aria-label={label}>
        <svg className="pits-plant" viewBox={`0 0 100 ${sheet.height}`} aria-hidden="true">
          {WEIGHTS.map((w) => (
            <path key={w} d={sheet.lines[w]} className={`pits-plant-${w}`} />
          ))}
        </svg>
        <PlantLife sheet={sheet} />
        {seatTags(sheet.seats, sheet.foot * SIDE_TAG, sheet.foot * FOOT_TAG).map((tag, i) => {
          const seat = around[i];
          return (
            <span
              key={`seat-${i}`}
              className="pits-preview-tag"
              style={at(tag.at)}
              data-side={tag.side}
              data-open={!seat || undefined}
              data-you={seat?.id === view.you || undefined}
            >
              {seat ? (seat.id === view.you ? 'you' : seat.name) : 'open'}
            </span>
          );
        })}
        {sheet.shared.map((spot, i) => (
          <span key={`shared-${i}`} className="pits-preview-tag" style={at(spot.tag)} data-shared="">
            shared {LETTERS[i]}
          </span>
        ))}
      </figure>
    </div>
  );
}
