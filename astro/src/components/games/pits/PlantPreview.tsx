import type { Weight } from '../../../figures/kit/cards/plantsheet';
import type { RoomView } from '../../../lib/games/pits/protocol';
import { roomSeating } from '../../../lib/games/pits/seating';
import { teamSize } from '../../../lib/games/pits/teams';
import { teamName } from './describe';
import PlantLife from './PlantLife';
import { at } from './Stage';
import { stageTags } from './stage-tags';
import { usePlant } from './usePlant';

const WEIGHTS: readonly Weight[] = ['faint', 'soft', 'edge'];
const LETTERS = 'ABCD';
/** With no gauge over it, a front seat's tag stands nearer its floor than at the table. */
const FOOT_TAG = 0.9;

/** The plant the room will play on, at the top of the waiting room: drawn for the teams, the seats and
 *  the shared reactors the host has set, so it changes as they change them, in a frame of one fixed
 *  shape so nothing round it moves when it does. Each seat that is taken
 *  carries its player's name (you at the front left, as at the table), the rest read "open". */
export default function PlantPreview({ view }: { view: RoomView }) {
  const { maxPlayers, shared, teams } = view.settings;
  const seating = roomSeating(view.seats, view.you, view.settings);
  const sheet = usePlant(seating.sheet, true);
  const label = teams
    ? `The plant for ${teams} teams of ${teamSize(view.settings)}, each with a line of reactors and a health silo along one edge`
    : `The plant for ${maxPlayers} players and ${shared} shared ${shared === 1 ? 'reactor' : 'reactors'}`;
  // While the next plant comes the last one stays up; it is tagged only once its places are the room's.
  const fits = sheet?.seats.length === seating.places && sheet.health.length === seating.teams.length;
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
  const tags = fits ? stageTags(sheet, seating, FOOT_TAG) : { seats: [], health: [] };
  const mine = view.seats.find((s) => s.id === view.you)?.team;
  return (
    <div className="pits-preview-frame">
      <figure className="pits-stage pits-preview" style={{ aspectRatio: `100 / ${sheet.height}` }} data-lined={teams > 0 || undefined} aria-label={label}>
        <svg className="pits-plant" viewBox={`0 0 100 ${sheet.height}`} aria-hidden="true">
          {WEIGHTS.map((w) => (
            <path key={w} d={sheet.lines[w]} className={`pits-plant-${w}`} />
          ))}
        </svg>
        <PlantLife sheet={sheet} />
        {tags.seats.map((tag, i) => {
          const seat = seating.spots.find((s) => s.at === i)?.seat;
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
        {tags.health.map((tag, i) => {
          const team = seating.teams[i] ?? i;
          return (
            <span key={`health-${team}`} className="pits-preview-tag" style={at(tag.at)} data-side={tag.side} data-health="">
              + {team === mine ? 'yours' : teamName(team)}
            </span>
          );
        })}
        {seating.teams.length === 0 &&
          sheet.shared.map((spot, i) => (
            <span key={`shared-${i}`} className="pits-preview-tag" style={at(spot.tag)} data-shared="">
              shared {LETTERS[i]}
            </span>
          ))}
      </figure>
    </div>
  );
}
