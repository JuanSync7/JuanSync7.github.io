import { useEffect, useState } from 'react';
import type { CoreSpot, Weight } from '../../../figures/kit/cards/plantsheet';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import { tableSeating } from '../../../lib/games/pits/seating';
import { heals } from '../../../lib/games/pits/teams';
import { LIMITS, type Pit } from '../../../lib/games/pits/types';
import type { SeatTag } from '../../../lib/games/seat-tag';
import Deck from './Deck';
import { namer } from './describe';
import HealthTag from './HealthTag';
import PitSlot, { Fluid } from './PitSlot';
import PlantLife from './PlantLife';
import SeatPlate from './SeatPlate';
import { stageTags } from './stage-tags';
import StageFx from './StageFx';
import { useBlast } from './useBlast';
import { usePlant } from './usePlant';
import Wreck from './Wreck';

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
const FOOT_TAG = 1.6;
/** A place on the sheet, which is a hundred units wide whatever its height. */
export const at = (p: readonly [number, number]) => ({ left: `${p[0]}cqw`, top: `${p[1]}cqw` });

/** The plant: a nuclear site in one isometric drawing, worked out at the build (usePlant). Each
 *  player has a reactor (you at the front left), the shared reactors stand round the middle, and the
 *  fuel store there holds the draw deck. In a team battle each team has an edge, its reactors in a line
 *  with its health silo. The fluid in every vessel goes under the drawing's lines, everything a player
 *  touches goes over them. */
export default function Stage({ view, table, alarm, plan, onPlay }: Props) {
  const seating = tableSeating(view.seats, view.you, view.settings, table.pits);
  const sheet = usePlant(seating.sheet);
  const { pit: pitName } = namer(view.seats, view.you);
  const blast = useBlast(table.log);
  // The core that has just gone stands full while it powers up, then drains. The rules have
  // already cleared it, so the table holds it at 21 for that moment.
  const [brim, setBrim] = useState<string | null>(null);
  const going = blast?.word || blast?.gain ? blast.pit : null;
  useEffect(() => {
    if (!going) return;
    setBrim(going);
    const drain = setTimeout(() => setBrim(null), BRIM_MS);
    return () => clearTimeout(drain);
  }, [going, blast?.n]);
  if (!sheet) return <p className="pits-stage pits-stage-wait">Drawing the plant…</p>;

  const lined = seating.teams.length > 0;
  const mine = view.seats.find((s) => s.id === view.you)?.team ?? undefined;
  // Whoever the table is waiting on: the player in a meltdown's path, the one choosing, or the one to play.
  const fire = table.phase === 'react' ? table.react : null;
  const acting = fire?.victim ?? (table.phase === 'choose' ? table.chooser : table.turn);
  const badge = fire ? 'under fire' : table.phase === 'choose' ? 'choosing' : 'to play';
  const placeOf = (id: string): number => seating.spots.find((s) => s.seat.id === id)?.at ?? -1;
  const seatOf = (id: string): CoreSpot | undefined => sheet.seats[placeOf(id)];
  const spotOf = (pit: Pit): CoreSpot | undefined => {
    if (pit.owner !== null) return seatOf(pit.owner);
    return pit.team === undefined ? sheet.shared[seating.sharedAt(Number(pit.id.slice(4)))] : sheet.health[seating.healthAt(pit.team)];
  };
  const cores = table.pits.flatMap((pit) => {
    const spot = spotOf(pit);
    return spot ? [{ pit, spot }] : [];
  });
  // A player who is out has no core any more, but their reactor still stands, wrecked.
  const gone = blast && !blast.gain ? (cores.find((c) => c.pit.id === blast.pit)?.spot ?? seatOf(blast.pit)) : undefined;
  // Each seat's tag faces out of the table; the blast's bolt goes to it.
  const tags = stageTags(sheet, seating, FOOT_TAG);
  const tagOf = (id: string): SeatTag | undefined => tags.seats[placeOf(id)];
  const to = blast?.victim ? tagOf(blast.victim)?.at : undefined;
  // The waste tank fills as lives are lost round the table (a life given back does not empty it).
  const lost = seating.spots.reduce((n, { seat }) => n + Math.max(0, view.settings.lives - seat.lives), 0);
  const spilt = Math.min(1, lost / Math.max(1, seating.spots.length * view.settings.lives));
  const turnAt = acting ? seatOf(acting) : undefined;
  const plateOf = (seat: (typeof view.seats)[number], tag?: SeatTag) => (
    <SeatPlate
      key={seat.id}
      seat={seat}
      tag={tag}
      you={seat.id === view.you}
      badge={acting === seat.id ? (seat.id === view.you && !fire ? 'your turn' : badge) : undefined}
      brief={lined}
      lives={view.settings.lives}
      hit={blast?.victim === seat.id ? (blast.gain ? 'gain' : blast.word ? 'late' : 'now') : undefined}
    />
  );
  // Round a table, a front seat's tag stands under its gauge, as one label; any other stands on its own.
  const under = (owner: string | null) => {
    const spot = seating.spots.find((s) => s.seat.id === owner);
    return spot && tags.seats[spot.at]?.side === 'bottom' ? plateOf(spot.seat) : undefined;
  };

  return (
    <div
      className="pits-stage"
      style={{ aspectRatio: `100 / ${sheet.height}` }}
      data-lined={lined || undefined}
      data-alarm={blast && !blast.gain ? '' : undefined}
      data-fire={alarm || undefined}
    >
      {cores.map(({ pit, spot }) => (
        <Fluid
          key={pit.id}
          total={brim === pit.id ? LIMITS.target : pit.total}
          spot={spot}
          r={sheet.vessel}
          health={pit.team !== undefined}
        />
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
          healing={heals(pit, mine)}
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
      {seating.spots.map(({ seat, at: place }) => {
        const spot = sheet.seats[place];
        return seat.out && spot ? <Wreck key={seat.id} spot={spot} sheet={sheet} /> : null;
      })}
      <Deck sheet={sheet} left={table.deckCount} shuffles={table.shuffles} />
      {seating.spots.map(({ seat, at: place }) => {
        const tag = tags.seats[place];
        const gauged = tag?.side === 'bottom' && table.pits.some((p) => p.owner === seat.id);
        return tag && !gauged ? plateOf(seat, tag) : null;
      })}
      {seating.teams.map((team, edge) => {
        const tag = tags.health[edge];
        const open = table.pits.some((p) => p.team === team);
        return tag ? <HealthTag key={team} team={team} mine={team === mine} tag={tag} out={!open} /> : null;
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
