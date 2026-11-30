import { tableLayout } from '../../../figures/kit/cards/table';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Pit } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';
import { namer } from './describe';
import PitSlot from './PitSlot';
import SeatPlate from './SeatPlate';
import StageFx from './StageFx';
import { useBlast } from './useBlast';

/** A card on a core: the total it makes, what an ace counts for, and whether to ask first. */
export interface Plan {
  after: number;
  ace: 1 | 11;
  ask: boolean;
}

interface Props {
  view: RoomView;
  table: TableView;
  /** What the picked card would do on a core, or null if it may not be played there. */
  plan: (pit: Pit) => Plan | null;
  onPlay: (pitId: string) => void;
}

/** The plant: a slab with a side for each player (you at the bottom), a reactor core at every
 *  seat piped into the control block in the middle, where the draw pile and the two shared cores
 *  stand. When a core goes, the blast is played over it. */
export default function Stage({ view, table, plan, onPlay }: Props) {
  const players = view.seats.filter((s) => s.playing);
  const mine = Math.max(0, players.findIndex((s) => s.id === view.you));
  const around = [...players.slice(mine), ...players.slice(0, mine)];
  const layout = tableLayout(around.length);
  const { pit: pitName } = namer(view.seats, view.you);
  const blast = useBlast(table.log);
  // Whoever the table is waiting on: the player in a meltdown's path, the one choosing, or the one to play.
  const fire = table.phase === 'react' ? table.react : null;
  const acting = fire?.victim ?? (table.phase === 'choose' ? table.chooser : table.turn);
  const badge = fire ? 'under fire' : table.phase === 'choose' ? 'choosing' : 'to play';

  const seatOf = (id: string) => layout.seats[around.findIndex((s) => s.id === id)];
  const coreAt = (pitId: string) => (pitId === 'mid-0' ? layout.middle[0] : pitId === 'mid-1' ? layout.middle[1] : seatOf(pitId)?.pit);
  const from = blast ? coreAt(blast.pit) : undefined;
  const to = blast?.victim ? seatOf(blast.victim)?.plate : undefined;

  return (
    <div className="pits-stage" data-sides={layout.sides} data-alarm={blast ? '' : undefined}>
      <svg className="pits-felt" viewBox="0 0 100 100" aria-hidden="true">
        {layout.marks.map((m, i) => (
          <path key={i} d={m.d} className={`pits-felt-${m.role}`} />
        ))}
      </svg>
      {around.map((seat, i) => {
        const spot = layout.seats[i];
        const own = table.pits.find((p) => p.owner === seat.id);
        if (!spot) return null;
        return (
          <div key={seat.id} className="pits-seat">
            {acting === seat.id && <span className="pits-turn-mark" style={{ left: `${spot.mark[0]}%`, top: `${spot.mark[1]}%` }} aria-hidden="true" />}
            <SeatPlate
              seat={seat}
              at={spot.plate}
              you={seat.id === view.you}
              badge={acting === seat.id ? (seat.id === view.you && !fire ? 'your turn' : badge) : undefined}
              lives={view.settings.lives}
              hit={blast?.victim === seat.id ? (blast.word ? 'late' : 'now') : undefined}
            />
            {own && <PitSlot pit={own} name={pitName(own.id)} at={spot.pit} after={plan(own)?.after ?? null} onPlay={() => onPlay(own.id)} />}
          </div>
        );
      })}
      {table.pits
        .filter((p) => p.owner === null)
        .map((p, i) => (
          <PitSlot key={p.id} pit={p} name={pitName(p.id)} at={layout.middle[i === 0 ? 0 : 1]} after={plan(p)?.after ?? null} onPlay={() => onPlay(p.id)} />
        ))}
      <div className="pits-deck" style={{ left: `${layout.deck[0]}%`, top: `${layout.deck[1]}%` }}>
        <PlayingCard />
        <span className="pits-pit-total">{table.deckCount}</span>
      </div>
      {blast && from && <StageFx key={blast.n} fx={{ n: blast.n, word: blast.word, from, to: to ?? null, control: layout.control }} />}
    </div>
  );
}
