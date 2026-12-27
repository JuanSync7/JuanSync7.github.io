import type { RoomView } from '../../../lib/games/pits/protocol';
import PlayingCard from '../cards/PlayingCard';
import Lives from './Lives';

/** In a team battle: your teammates' cards, open to you and to nobody on another team. */
export default function MateHands({ view }: { view: RoomView }) {
  const mates = view.seats.filter((s) => s.id !== view.you && s.hand !== null);
  if (!mates.length) return null;
  return (
    <section className="pits-mates" aria-label="Your team's cards">
      <span className="pits-kicker">// your team’s cards</span>
      {mates.map((s) => (
        <div key={s.id} className="pits-mate" data-out={s.out || undefined}>
          <span className="pits-mate-name">
            {s.name} {s.out ? <span className="pits-tag">out</span> : <Lives left={s.lives} of={view.settings.lives} />}
          </span>
          {!s.out && (
            <span className="pits-mate-cards">
              {s.hand?.map((c) => (
                <PlayingCard key={c.id} card={c} compact />
              ))}
            </span>
          )}
        </div>
      ))}
    </section>
  );
}
