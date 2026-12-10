import { useEffect, useState } from 'react';
import type { CoreSpot, Weight } from '../../../figures/kit/cards/plantsheet';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import { LIMITS, type Pit } from '../../../lib/games/pits/types';
import { seatTags, type SeatTag } from '../../../lib/games/seat-tag';
import PlayingCard from '../cards/PlayingCard';
import { namer } from './describe';
import PitSlot, { Fluid } from './PitSlot';
import PlantLife from './PlantLife';
import SeatPlate from './SeatPlate';
import Smoke from './Smoke';
import StageFx from './StageFx';
import { useBlast } from './useBlast';
import { usePlant } from './usePlant';

/** A card on a core: the total it makes, what an ace counts for, and whether to ask first. */
export interface Plan {
  after: number;
  ace: 1 | 11;
  ask: boolean;
}

interface Props {
  view: RoomView;
  table: TableView;
  /** A meltdown is aimed at this player and they have not answered it: the stage flashes. */
  alarm: boolean;
  /** What the picked card would do on a core, or null if it may not be played there. */
  plan: (pit: Pit) => Plan | null;
  onPlay: (pitId: string) => void;
}

const WEIGHTS: readonly Weight[] = ['faint', 'soft', 'edge'];
/** How long a core that goes stands full to the brim before it drains: its power-up. */
const BRIM_MS = 650;
/** Name tags face out of the table (lib/games/seat-tag.ts): a front seat's under its gauge, or this
 *  far under its floor with no gauge (in the foot's half-widths); a seat at either end's beside its
 *  vessel, this far out. */
const FOOT_TAG = 1.6;
const SIDE_TAG = 1.35;
/** A place on the sheet, which is a hundred units wide whatever its height. */
export const at = (p: readonly [number, number]) => ({ left: `${p[0]}cqw`, top: `${p[1]}cqw` });

/** The plant: a nuclear site in one isometric drawing, worked out at the build (usePlant). Each
 *  player has a reactor in the ring (you at the front left), the two shared reactors stand by the
 *  control room, and the fuel store in the middle holds the draw deck, lying in the cradle on its roof. The fluid in every vessel goes under the
 *  drawing's lines, everything a player touches goes over them. */
export default function Stage({ view, table, alarm, plan, onPlay }: Props) {
  const players = view.seats.filter((s) => s.playing);
  const mine = Math.max(
    0,
    players.findIndex((s) => s.id === view.you),
  );
  const around = [...players.slice(mine), ...players.slice(0, mine)];
  const sheet = usePlant(around.length, table.pits.filter((p) => p.owner === null).length || view.settings.shared);
  const { pit: pitName } = namer(view.seats, view.you);
  const blast = useBlast(table.log);
  // The core that has just gone stands full while it powers up, then drains. The rules have
  // already cleared it, so the table holds it at 21 for that moment.
  const [brim, setBrim] = useState<string | null>(null);
  const going = blast?.word ? blast.pit : null;
  useEffect(() => {
    if (!going) return;
    setBrim(going);
    const drain = setTimeout(() => setBrim(null), BRIM_MS);
    return () => clearTimeout(drain);
  }, [going, blast?.n]);
  if (!sheet) return <p className="pits-stage pits-stage-wait">Drawing the plant…</p>;

  // Whoever the table is waiting on: the player in a meltdown's path, the one choosing, or the one to play.
  const fire = table.phase === 'react' ? table.react : null;
  const acting = fire?.victim ?? (table.phase === 'choose' ? table.chooser : table.turn);
  const badge = fire ? 'under fire' : table.phase === 'choose' ? 'choosing' : 'to play';
  const seatOf = (id: string): CoreSpot | undefined => sheet.seats[around.findIndex((s) => s.id === id)];
  const spotOf = (pit: Pit): CoreSpot | undefined =>
    pit.owner === null ? sheet.shared[Number(pit.id.slice(4))] : seatOf(pit.owner);
  const cores = table.pits.flatMap((pit) => {
    const spot = spotOf(pit);
    return spot ? [{ pit, spot }] : [];
  });
  // A player who is out has no core any more, but their reactor still stands, wrecked.
  const gone = blast ? (cores.find((c) => c.pit.id === blast.pit)?.spot ?? seatOf(blast.pit)) : undefined;
  // Each seat's tag faces out of the table; the blast's bolt goes to it.
  const tags = seatTags(sheet.seats, sheet.foot * SIDE_TAG, sheet.foot * FOOT_TAG);
  const tagOf = (id: string) => tags[around.findIndex((s) => s.id === id)];
  const to = blast?.victim ? tagOf(blast.victim)?.at : undefined;
  // The waste tank fills as lives are lost round the table.
  const lost = around.reduce((n, seat) => n + (view.settings.lives - seat.lives), 0);
  const spilt = Math.min(1, lost / Math.max(1, around.length * view.settings.lives));
  const turnAt = acting ? seatOf(acting) : undefined;
  const plateOf = (seat: (typeof around)[number], tag?: SeatTag) => (
    <SeatPlate
      key={seat.id}
      seat={seat}
      at={tag?.at}
      side={tag?.side}
      room={tag?.room}
      you={seat.id === view.you}
      badge={acting === seat.id ? (seat.id === view.you && !fire ? 'your turn' : badge) : undefined}
      lives={view.settings.lives}
      hit={blast?.victim === seat.id ? (blast.word ? 'late' : 'now') : undefined}
    />
  );
  // A front seat's tag stands under its gauge, as one label; any other stands on its own.
  const under = (owner: string | null) => {
    const seat = around.find((s) => s.id === owner);
    return seat && tagOf(seat.id)?.side === 'bottom' ? plateOf(seat) : undefined;
  };

  return (
    <div
      className="pits-stage"
      style={{ aspectRatio: `100 / ${sheet.height}` }}
      data-alarm={blast ? '' : undefined}
      data-fire={alarm || undefined}
    >
      {cores.map(({ pit, spot }) => (
        <Fluid key={pit.id} total={brim === pit.id ? LIMITS.target : pit.total} spot={spot} r={sheet.vessel} />
      ))}
      <svg className="pits-plant" viewBox={`0 0 100 ${sheet.height}`} aria-hidden="true">
        {WEIGHTS.map((w) => (
          <path key={w} d={sheet.lines[w]} className={`pits-plant-${w}`} />
        ))}
      </svg>
      <PlantLife sheet={sheet} />
      <span className="pits-beacon" style={at(sheet.beacon)} aria-hidden="true" />
      {turnAt && (
        <span
          className="pits-turn-mark"
          style={{ ...at(turnAt.floor), width: `${sheet.foot * 2.5}cqw`, height: `${sheet.foot * 1.25}cqw` }}
          aria-hidden="true"
        />
      )}
      {cores.map(({ pit, spot }) => (
        <PitSlot
          key={pit.id}
          pit={pit}
          name={pitName(pit.id)}
          spot={spot}
          sheet={sheet}
          after={plan(pit)?.after ?? null}
          onPlay={() => onPlay(pit.id)}
          plate={under(pit.owner)}
        />
      ))}
      <span
        className="pits-waste"
        style={{
          ...at(sheet.waste.tank),
          width: `${sheet.waste.r * 2}cqw`,
          height: `${sheet.waste.r}cqw`,
          opacity: 0.25 + 0.75 * spilt,
        }}
        aria-hidden="true"
      />
      {around.map((seat, i) => {
        const spot = sheet.seats[i];
        return seat.out && spot ? (
          <span
            key={seat.id}
            className="pits-wreck"
            style={{
              left: `${spot.floor[0] - sheet.vessel}cqw`,
              top: `${spot.top[1] - sheet.vessel / 2}cqw`,
              width: `${sheet.vessel * 2}cqw`,
              height: `${spot.floor[1] - spot.top[1] + sheet.vessel}cqw`,
              borderRadius: `50% / ${(sheet.vessel / 2 / (spot.floor[1] - spot.top[1] + sheet.vessel)) * 100}%`,
            }}
          >
            <b>wasted</b>
            <Smoke at={[sheet.vessel, 0]} kind="wisp" />
          </span>
        ) : null;
      })}
      {/* Keyed on the reshuffles, so the deck riffles each time the shoe is shuffled again. */}
      <span
        key={table.shuffles}
        className="pits-deck"
        data-riffle={table.shuffles > 1 || undefined}
        style={{ ...at(sheet.store), width: `${sheet.deck[0]}cqw`, height: `${sheet.deck[1]}cqw` }}
        aria-hidden="true"
      >
        <PlayingCard />
      </span>
      <span className="pits-readout pits-deck-count" style={at(sheet.store)}>
        <span className="pits-gauge" aria-label={`${table.deckCount} cards to draw`}>
          {table.deckCount}
        </span>
      </span>
      {around.map((seat, i) => {
        const tag = tags[i];
        const gauged = tag?.side === 'bottom' && table.pits.some((p) => p.owner === seat.id);
        return tag && !gauged ? plateOf(seat, tag) : null;
      })}
      {blast && gone && (
        <StageFx
          key={blast.n}
          fx={{
            n: blast.n,
            word: blast.word,
            from: gone.top,
            to: to ?? null,
            top: gone.top,
            route: gone.drain,
            seen: gone.drained,
            sheet,
          }}
        />
      )}
    </div>
  );
}
