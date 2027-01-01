import { useEffect, useState } from 'react';
import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { heals } from '../../../lib/games/pits/teams';
import type { Pit } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import AcePrompt from './AcePrompt';
import BlankPrompt from './BlankPrompt';
import { describe, namer } from './describe';
import Hand from './Hand';
import MateHands from './MateHands';
import MeltdownTally from './MeltdownTally';
import { planPass, planTurn, type Plan } from './plan-card';
import PowerSlot from './PowerSlot';
import RulesAsk from './RulesAsk';
import Scoreboard from './Scoreboard';
import Stage from './Stage';
import { bannerFor } from './table-banner';
import TurnBanner from './TurnBanner';
import TurnTimer from './TurnTimer';
import Verdict from './Verdict';
import VoteCard from './VoteCard';
import { useHints, useHintsOn } from './useHints';

interface Props {
  view: RoomView;
  table: TableView;
  session: Session;
  host: boolean;
  /** The last move the host refused, if any. */
  notice: string | null;
}

const LOG_SHOWN = 6;

/** The table and everything a player does at it: the plant, their hand, the clock, and what the
 *  table is waiting on. On a wide screen the hand and the buttons stand in a panel beside the plant,
 *  so everything a move needs is in one place; on a phone they follow the plant. A card is played on your turn; while a meltdown is aimed at you, the only
 *  card you may play is one that passes it on. A power card is armed first, then goes with that card. */
export default function PitsTable({ view, table, session, host, notice }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [asked, setAsked] = useState<{ card: string; pit: string } | null>(null);
  const [armed, setArmed] = useState(false);
  const [asking, setAsking] = useState(false);
  const names = namer(view.seats, view.you);
  const [hintsOn, setHintsOn] = useHintsOn();
  const [hint, dismissHint] = useHints(table, view.you, hintsOn);

  const myTurn = table.phase === 'play' && table.turn === view.you;
  const fire = table.phase === 'react' ? table.react : null;
  const underFire = fire?.victim === view.you;
  const canPlay = myTurn || underFire;
  const card = canPlay ? table.hand.find((c) => c.id === picked) : undefined;
  const askPit = myTurn && asked ? table.pits.find((p) => p.id === asked.pit) : undefined;
  const power = armed && myTurn && !table.swapped ? (table.power ?? undefined) : undefined;

  /** What the picked card would do on a core, or null if it may not be played there. */
  const plan = (pit: Pit, cardId = card?.id): Plan | null => {
    const c = table.hand.find((x) => x.id === cardId);
    if (!c || !canPlay) return null;
    return fire ? planPass(pit, c, view, fire.pit) : planTurn(pit, c, view.settings.aceHigh, power);
  };

  // A pick does not outlive the moment it was made in.
  useEffect(() => {
    if (canPlay) return;
    setPicked(null);
    setAsked(null);
    setArmed(false);
  }, [canPlay]);

  /** The card goes, and the armed power card with it: `boost` is what a blank counts for. */
  const send = (cardId: string, pitId: string, as: 1 | 11, boost = 0) => {
    session.play(cardId, pitId, as, power ? boost : undefined);
    setAsked(null);
    setArmed(false);
  };

  /** A card lands on a core, by a tap or at the end of a drag. An ace that may count 11, or a blank, asks first. */
  const playOn = (pitId: string, cardId = card?.id) => {
    const pit = table.pits.find((p) => p.id === pitId);
    const todo = pit && plan(pit, cardId);
    if (!cardId || !todo) return;
    setPicked(null);
    if (todo.ask) return setAsked({ card: cardId, pit: pitId });
    send(cardId, pitId, todo.ace);
  };

  /** What an ace, or a blank, counts for. */
  const prompt = (cardId: string, pit: Pit) => {
    const words = { pit: names.pit(pit.id), healing: heals(pit, names.teamOf(view.you)), onCancel: () => setAsked(null) };
    if (power?.kind === 'blank') return <BlankPrompt {...words} total={pit.total} onPlay={(n) => send(cardId, pit.id, 1, n)} />;
    return <AcePrompt {...words} total={plan(pit, cardId)?.from ?? pit.total} onPlay={(as) => send(cardId, pit.id, as)} />;
  };

  // Cards in a reactor stay there until it goes, so a reshuffle brings back only the cleared ones.
  const inCores = table.pits.reduce((n, p) => n + p.cards.length, 0);
  const banner = bannerFor(table, view.you, Boolean(card), names);
  const rules = view.settings;
  const limit = (table.phase === 'react' ? rules.reactSeconds : rules.turnSeconds) * 1000;
  // With nobody else to ask, a vote is only this player's word.
  const people = view.seats.filter((s) => s.connected && !s.bot).length;

  return (
    <div className="pits-game">
      <TurnBanner {...banner} />
      {table.timeLeft !== null && table.phase !== 'over' && (
        <TurnTimer key={table.moment} ms={table.timeLeft} of={limit} />
      )}
      {table.chain > 1 && (
        <p className="pits-chain" role="status">
          Chain reaction ×{table.chain}
        </p>
      )}
      <div className="pits-board">
        <Stage
          view={view}
          table={table}
          alarm={banner.state === 'alarm'}
          plan={(pit) => plan(pit)}
          onPlay={(pitId) => playOn(pitId)}
        />
        <div className="pits-side">
          <Verdict view={view} table={table} session={session} host={host} />
          {table.phase !== 'over' && (
            <Hand
              cards={table.hand}
              picked={card?.id ?? null}
              onPick={setPicked}
              onDrop={(c, p) => playOn(p, c)}
              active={canPlay && !askPit}
            />
          )}
          {asked && askPit && prompt(asked.card, askPit)}
          {table.phase !== 'over' && (
            <PowerSlot table={table} active={myTurn && !askPit} armed={Boolean(power)} onArm={setArmed} onSwap={() => session.swapPower()} />
          )}
          {table.phase !== 'over' && <MateHands view={view} />}
          {notice && <p className="pits-status">{notice}</p>}
          <div className="pits-actions">
            {underFire && (
              <GameButton variant="outline" onClick={() => session.yield()}>
                Take the hit
              </GameButton>
            )}
            {rules.voteShuffle && table.phase !== 'over' && (
              <GameButton variant="outline" onClick={() => session.askShuffle()} disabled={!view.mayShuffle}>
                {people > 1 ? 'Vote to reshuffle' : 'Reshuffle now'}
              </GameButton>
            )}
            {host && table.phase !== 'over' && (
              <GameButton variant="outline" onClick={() => setAsking(!asking)} disabled={view.ballot !== null}>
                Change the rules
              </GameButton>
            )}
            <GameButton variant="outline" onClick={() => setHintsOn(!hintsOn)} pressed={hintsOn}>
              {hintsOn ? 'Beginner hints: on' : 'Beginner hints: off'}
            </GameButton>
          </div>
          <VoteCard view={view} session={session} host={host} />
          {hint && (
            <p className="pits-coach" role="status">
              <span className="pits-kicker">// hint</span> {hint}
              <button type="button" className="pits-remove" onClick={dismissHint} aria-label="Dismiss the hint">
                ×
              </button>
            </p>
          )}
          <p className="pits-note pits-shoe">
            {table.deckCount} to draw · {table.discardCount} cleared · {inCores} in the reactors · {table.shoeSize}{' '}
            cards in the shoe
            {view.settings.shoe === 'cut' ? ' · reshuffles at the cut card' : ' · reshuffles when the pile runs out'}
          </p>
        </div>
      </div>
      {asking && host && table.phase !== 'over' && !view.ballot && (
        <RulesAsk
          view={view}
          shared={people > 1}
          onClose={() => setAsking(false)}
          onAsk={(next) => {
            session.askRules(next);
            setAsking(false);
          }}
        />
      )}
      <Scoreboard view={view} onKick={host ? (pid) => session.kick(pid) : undefined} />
      <MeltdownTally view={view} />
      <ol className="pits-log" aria-label="What just happened">
        {table.log
          // Off, the play-by-play keeps the moments (meltdowns, blame, reshuffles), not each card or swap.
          .filter((e) => view.settings.playByPlay || (e.kind !== 'play' && e.kind !== 'swap'))
          .slice(-LOG_SHOWN)
          .reverse()
          .map((e) => (
            <li key={e.n}>{describe(e, view.seats, view.you)}</li>
          ))}
      </ol>
    </div>
  );
}
