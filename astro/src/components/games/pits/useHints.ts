import { useEffect, useRef, useState } from 'react';
import { freshMemory, pickHint, type HintMemory } from '../../../lib/games/pits/hints';
import type { TableView } from '../../../lib/games/pits/protocol';

const KEY = 'meltdown:hints';
/** How long a turn runs before a stuck player is given a hint. */
const SLOW_MS = 14_000;

/** Whether this player wants beginner hints: theirs alone, kept in this browser, on until turned off. */
export function useHintsOn(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const set = (next: boolean) => {
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      // A browser that keeps nothing still shows or hides the hints for this visit.
    }
  };
  return [on, set];
}

/** The hint showing now for this player, and a way to dismiss it. It watches what happens to them:
 *  cards coming into their hand on their turn, a meltdown aimed at them, a turn that runs long. */
export function useHints(table: TableView, you: string, on: boolean): [string | null, () => void] {
  const [hint, setHint] = useState<string | null>(null);
  const mem = useRef<HintMemory>(freshMemory());
  const hand = useRef<Set<string>>(new Set(table.hand.map((c) => c.id)));
  const myTurn = table.phase === 'play' && table.turn === you;
  const fire = table.phase === 'react' && table.react?.victim === you;

  const offer = (m: Parameters<typeof pickHint>[0]) => {
    const got = pickHint(m, mem.current, Math.random());
    mem.current = got.mem;
    if (got.text) setHint(got.text);
  };

  // A new turn of mine, with whatever came into my hand since my last one.
  useEffect(() => {
    if (!on || !myTurn) return;
    const drawn = table.hand.filter((c) => !hand.current.has(c.id));
    hand.current = new Set(table.hand.map((c) => c.id));
    offer({ drawn, turn: true, power: table.power !== null, fire: false, slow: false });
    const slow = setTimeout(() => offer({ drawn: [], turn: false, fire: false, slow: true }), SLOW_MS);
    return () => clearTimeout(slow);
    // Only the start of the turn counts: the hand changes inside it are the player's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, myTurn]);

  useEffect(() => {
    if (on && fire) offer({ drawn: [], turn: false, fire: true, slow: false });
  }, [on, fire]);

  // A hint belongs to its moment: it goes when the turn or the meltdown does.
  useEffect(() => {
    if (!myTurn && !fire) setHint(null);
  }, [myTurn, fire]);
  useEffect(() => {
    if (!on) setHint(null);
  }, [on]);

  return [hint, () => setHint(null)];
}
