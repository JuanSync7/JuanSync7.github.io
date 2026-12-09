import { useEffect, useState } from 'react';
import { cardValue } from '../../../lib/games/pits/deck';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { LIMITS, type Pit } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import AcePrompt from './AcePrompt';
import { describe, namer } from './describe';
import Hand from './Hand';
import Scoreboard from './Scoreboard';
import Stage, { type Plan } from './Stage';
import TurnBanner, { type TurnState } from './TurnBanner';
import TurnTimer from './TurnTimer';
import Verdict from './Verdict';
import type { Music } from './music';
import { useHints, useHintsOn } from './useHints';

interface Props {
  view: RoomView;
  table: TableView;
  session: Session;
  host: boolean;
  /** The last move the host refused, if any. */
  notice: string | null;
  /** The music, while it plays: the table sets its tension and rumbles it on a meltdown. */
  music: Music | null;
}

const LOG_SHOWN = 6;

/** The table and everything a player does at it: the plant, their hand, the clock, and what the
 *  table is waiting on. A card is played on your turn; while a meltdown is aimed at you, the only
 *  card you may play is one that passes it on. */
export default function PitsTable({ view, table, session, host, notice, music }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [ace, setAce] = useState<{ card: string; pit: string } | null>(null);
  const { who, pit: pitName } = namer(view.seats, view.you);
  const [hintsOn, setHintsOn] = useHintsOn();
  const [hint, dismissHint] = useHints(table, view.you, hintsOn);

  const myTurn = table.phase === 'play' && table.turn === view.you;
  const fire = table.phase === 'react' ? table.react : null;
  const underFire = fire?.victim === view.you;
  const canPlay = myTurn || (underFire && !fire?.yielded);
  const card = canPlay ? table.hand.find((c) => c.id === picked) : undefined;
  const acePit = myTurn && ace ? table.pits.find((p) => p.id === ace.pit) : undefined;

  /** What the picked card would do on a core, or null if it may not be played there. */
  const plan = (pit: Pit, cardId = card?.id): Plan | null => {
    const c = table.hand.find((x) => x.id === cardId);
    if (!c || !canPlay) return null;
    const flexible = c.rank === 'A' && view.settings.aceHigh;
    if (!underFire) return { after: pit.total + cardValue(c.rank), ace: 1, ask: flexible };
    if (pit.id === fire?.pit || pit.owner === view.you) return null;
    const need = LIMITS.target - pit.total;
    if (flexible && need === 11) return { after: LIMITS.target, ace: 11, ask: false };
    return cardValue(c.rank) === need ? { after: LIMITS.target, ace: 1, ask: false } : null;
  };

  // The music leans in as the reactors near 21, more while a meltdown is aimed at you, and a
  // meltdown or an overload rumbles through it.
  const hottest = Math.max(0, ...table.pits.map((p) => (p.total <= LIMITS.target ? p.total : 0)));
  const newest = table.log[table.log.length - 1];
  const loud = newest && (newest.kind === 'twentyone' || newest.kind === 'bust') ? newest.n : null;
  useEffect(() => music?.tension(Math.min(1, (hottest / LIMITS.target) ** 2 + (underFire ? 0.3 : 0))), [music, hottest, underFire]);
  useEffect(() => {
    if (loud !== null) music?.rumble();
  }, [music, loud]);

  // A pick does not outlive the moment it was made in.
  useEffect(() => {
    if (canPlay) return;
    setPicked(null);
    setAce(null);
  }, [canPlay]);

  /** A card lands on a core, by a tap or at the end of a drag. An ace that may count 11 asks first. */
  const playOn = (pitId: string, cardId = card?.id) => {
    const pit = table.pits.find((p) => p.id === pitId);
    const todo = pit && plan(pit, cardId);
    if (!cardId || !todo) return;
    setPicked(null);
    if (todo.ask) return setAce({ card: cardId, pit: pitId });
    session.play(cardId, pitId, todo.ace);
  };

  const naming = (id: string | null): string => who(id ?? undefined);
  const banner: { state: TurnState; head: string; line: string } =
    table.phase === 'over'
      ? { state: 'over', head: 'Round over', line: 'The round is over.' }
      : fire
        ? underFire
          ? fire.yielded
            ? { state: 'braced', head: 'Taking the blame', line: 'It lands when the clock runs out.' }
            : { state: 'alarm', head: 'Meltdown aimed at you', line: 'Pass the blame with a card that makes 21 on another core, or take it.' }
          : { state: 'theirs', head: `${naming(fire.victim)} is under fire`, line: 'They can pass the blame on.' }
        : table.phase === 'choose'
          ? table.chooser === view.you
            ? { state: 'mine', head: 'Your call', line: 'You melted down a shared core. Choose who is blamed.' }
            : { state: 'theirs', head: `${naming(table.chooser)} is choosing`, line: 'They melted down a shared core and choose who is blamed.' }
          : myTurn
            ? { state: 'mine', head: 'Your turn', line: card ? 'Drop it on a reactor, or tap the reactor.' : 'Play a card into any reactor.' }
            : { state: 'theirs', head: `${naming(table.turn)}'s turn`, line: 'Wait for their card.' };

  return (
    <div className="pits-game">
      <TurnBanner {...banner} />
      {table.timeLeft !== null && table.phase !== 'over' && (
        <TurnTimer ms={table.timeLeft} moment={`${view.round}:${table.log[table.log.length - 1]?.n ?? 0}:${table.phase}`} />
      )}
      {table.chain > 1 && (
        <p className="pits-chain" role="status">
          Chain reaction ×{table.chain}
        </p>
      )}
      <Stage view={view} table={table} alarm={banner.state === 'alarm'} plan={(pit) => plan(pit)} onPlay={(pitId) => playOn(pitId)} />
      <p className="pits-note pits-shoe">
        {table.deckCount} to draw · {table.discardCount} cleared · {table.shoeSize} cards in the shoe
        {view.settings.shoe === 'cut' ? ' · reshuffles at the cut card' : ' · reshuffles when the pile runs out'}
      </p>

      <Verdict view={view} table={table} session={session} host={host} />
      {ace && acePit && (
        <AcePrompt
          pit={pitName(acePit.id)}
          total={acePit.total}
          onCancel={() => setAce(null)}
          onPlay={(as) => {
            session.play(ace.card, ace.pit, as);
            setAce(null);
          }}
        />
      )}
      {hint && (
        <p className="pits-coach" role="status">
          <span className="pits-kicker">// hint</span> {hint}
          <button type="button" className="pits-remove" onClick={dismissHint} aria-label="Dismiss the hint">
            ×
          </button>
        </p>
      )}
      {table.phase !== 'over' && (
        <Hand cards={table.hand} picked={card?.id ?? null} onPick={setPicked} onDrop={(c, p) => playOn(p, c)} active={Boolean(canPlay) && !acePit} />
      )}
      {underFire && !fire?.yielded && (
        <div className="pits-actions">
          <GameButton variant="outline" onClick={() => session.yield()}>
            Take the hit
          </GameButton>
        </div>
      )}
      {notice && <p className="pits-status">{notice}</p>}

      <div className="pits-actions">
        <GameButton variant="outline" onClick={() => setHintsOn(!hintsOn)} pressed={hintsOn}>
          {hintsOn ? 'Beginner hints: on' : 'Beginner hints: off'}
        </GameButton>
      </div>
      <Scoreboard view={view} onKick={host ? (pid) => session.kick(pid) : undefined} />
      <ol className="pits-log" aria-label="What just happened">
        {table.log
          // Off, the play-by-play keeps the moments (meltdowns, blame, reshuffles), not each card.
          .filter((e) => view.settings.playByPlay || e.kind !== 'play')
          .slice(-LOG_SHOWN)
          .reverse()
          .map((e) => (
            <li key={e.n}>{describe(e, view.seats, view.you)}</li>
          ))}
      </ol>
    </div>
  );
}
