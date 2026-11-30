import { useEffect, useState } from 'react';
import { tableLayout } from '../../../figures/kit/cards/table';
import { cardValue } from '../../../lib/games/pits/deck';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import PlayingCard from '../cards/PlayingCard';
import { describe, namer } from './describe';
import Hand from './Hand';
import PitSlot from './PitSlot';
import Scoreboard from './Scoreboard';
import SeatPlate from './SeatPlate';
import Verdict from './Verdict';

interface Props {
  view: RoomView;
  table: TableView;
  session: Session;
  host: boolean;
  /** The last move the host refused, if any. */
  notice: string | null;
}

const LOG_SHOWN = 6;

/** The table: a polygon with a side for each player (you at the bottom), every pit, the draw
 *  pile in the middle, and your hand under it. */
export default function PitsTable({ view, table, session, host, notice }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [ace, setAce] = useState<1 | 11>(1);
  const players = view.seats.filter((s) => s.playing);
  const mine = Math.max(0, players.findIndex((s) => s.id === view.you));
  const around = [...players.slice(mine), ...players.slice(0, mine)];
  const layout = tableLayout(around.length);
  const { who, pit: pitName } = namer(view.seats, view.you);

  const myTurn = table.phase === 'play' && table.turn === view.you;
  const card = myTurn ? table.hand.find((c) => c.id === picked) : undefined;
  const isAce = card?.rank === 'A' && view.settings.aceHigh;
  const adds = card ? cardValue(card.rank, isAce ? ace : 1) : null;

  // A pick does not outlive the turn it was made in.
  useEffect(() => {
    if (!myTurn) setPicked(null);
  }, [myTurn]);

  const playOn = (pitId: string) => {
    if (!card) return;
    session.play(card.id, pitId, isAce ? ace : 1);
    setPicked(null);
    setAce(1);
  };

  const status =
    table.phase === 'over'
      ? 'The round is over.'
      : table.phase === 'choose'
        ? `${who(table.chooser ?? undefined)} hit 21 on a shared pit and ${table.chooser === view.you ? 'choose' : 'chooses'} who pays.`
        : myTurn
          ? card
            ? 'Now tap the pit to play it on.'
            : 'Your turn. Pick a card.'
          : `Waiting for ${who(table.turn ?? undefined)}.`;

  return (
    <div className="pits-game">
      <p className="pits-status pits-turn" role="status" data-mine={myTurn || undefined}>
        {status}
      </p>
      <div className="pits-stage" data-sides={layout.sides}>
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
              <SeatPlate seat={seat} at={spot.plate} you={seat.id === view.you} turn={table.turn === seat.id} lives={view.settings.lives} />
              {own && <PitSlot pit={own} name={pitName(own.id)} at={spot.pit} adds={adds} onPlay={() => playOn(own.id)} />}
            </div>
          );
        })}
        {table.pits
          .filter((p) => p.owner === null)
          .map((p, i) => (
            <PitSlot key={p.id} pit={p} name={pitName(p.id)} at={layout.middle[i === 0 ? 0 : 1]} adds={adds} onPlay={() => playOn(p.id)} />
          ))}
        <div className="pits-deck" style={{ left: `${layout.deck[0]}%`, top: `${layout.deck[1]}%` }}>
          <PlayingCard />
          <span className="pits-pit-total">{table.deckCount}</span>
        </div>
      </div>
      <p className="pits-note pits-shoe">
        {table.deckCount} to draw · {table.discardCount} cleared · {table.shoeSize} cards in the shoe
        {view.settings.shoe === 'cut' ? ' · reshuffles at the cut card' : ' · reshuffles when the pile runs out'}
      </p>

      <Verdict view={view} table={table} session={session} host={host} />
      {table.phase !== 'over' && (
        <Hand cards={table.hand} picked={card?.id ?? null} onPick={setPicked} ace={isAce ? ace : null} onAce={setAce} active={myTurn} />
      )}
      {notice && <p className="pits-status">{notice}</p>}

      <Scoreboard view={view} onKick={host ? (pid) => session.kick(pid) : undefined} />
      <ol className="pits-log" aria-label="What just happened">
        {table.log
          .slice(-LOG_SHOWN)
          .reverse()
          .map((e) => (
            <li key={e.n}>{describe(e, view.seats, view.you)}</li>
          ))}
      </ol>
    </div>
  );
}
