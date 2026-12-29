import { useEffect, useRef, useState } from 'react';
import type { LogEntry } from '../../../lib/games/pits/types';

export interface Blast {
  n: number;
  pit: string;
  /** The word shown over the core as it goes, when this is the moment it goes. */
  word: 'MELTDOWN' | 'OVERLOAD' | null;
  /** Who the blast lands on, once it lands. A meltdown still in flight has nobody yet. */
  victim: string | null;
  /** A team's health silo filled for its own side: `victim` gains a life and nothing blows. */
  gain?: boolean;
}

const SHOWN_MS = 2300;

/** Watches the table's history for a core going. A meltdown powers the core up when it happens
 *  and blasts whoever it lands on when it lands, which may be a few seconds and a few players
 *  later. An overload does both at once. What happened before you sat down is not replayed. */
export function useBlast(log: readonly LogEntry[]): Blast | null {
  const seen = useRef<number | null>(null);
  const [blast, setBlast] = useState<Blast | null>(null);

  // Keyed on the newest entry, not on the list: the host's own list grows in place.
  const newest = log[log.length - 1]?.n ?? 0;
  useEffect(() => {
    const since = seen.current;
    seen.current = newest;
    if (since === null || newest < since) return;
    const fresh = log.filter((e) => e.n > since);
    const healed = fresh.filter((e) => e.kind === 'heal').pop();
    const landed = fresh.filter((e) => e.kind === 'hit').pop();
    const went = fresh.filter((e) => e.kind === 'twentyone').pop();
    const word = fresh.some((e) => e.kind === 'bust') ? 'OVERLOAD' : went ? 'MELTDOWN' : null;
    if (landed?.pit && landed.target) setBlast({ n: landed.n, pit: landed.pit, word, victim: landed.target });
    else if (healed?.pit && healed.target)
      setBlast({ n: healed.n, pit: healed.pit, word: null, victim: healed.target, gain: true });
    else if (went?.pit) setBlast({ n: went.n, pit: went.pit, word: 'MELTDOWN', victim: null });
  }, [log, newest]);

  useEffect(() => {
    if (!blast) return;
    const done = setTimeout(() => setBlast(null), SHOWN_MS);
    return () => clearTimeout(done);
  }, [blast]);

  return blast;
}
