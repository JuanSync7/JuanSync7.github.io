import { useEffect, useRef, useState } from 'react';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { heardPhase, heardTray } from '../../../lib/games/officemania/web/src/words/phone';

/** What the phone last told a screen reader, with the facts a check reads beside the line. */
export interface Heard {
  said: number;
  line: string;
  tasks: number[];
  phase: string;
}

/** Where the year is, with the quarter's number in a quarter: a new quarter is a move of the year. */
const phaseOf = (v: SeatView): string => (v.phase === 'quarter' && v.meter ? `${v.phase} ${v.meter.quarter}` : v.phase);

/** What a screen reader is told when this phone changes under its owner: a job that landed on the
 *  desk, and the year moving on (a review, a new quarter, the ending). It changes only on those
 *  events, never with a clock, so a reader is not talked over. The sentences are the game's. */
export function useAnnounce(view: SeatView | null): Heard {
  const [heard, setHeard] = useState<Heard>({ said: 0, line: '', tasks: [], phase: '' });
  const was = useRef<{ phase: string; tray: Set<number> } | null>(null);
  const latest = useRef(view);
  latest.current = view;
  // Only a new phase or a new set of jobs is news; the view itself is new every second.
  const phase = view ? phaseOf(view) : '';
  const ids = view ? view.tray.map((t) => t.id).join(' ') : '';
  useEffect(() => {
    const now = latest.current;
    if (!now) return;
    const before = was.current;
    was.current = { phase: phaseOf(now), tray: new Set(now.tray.map((t) => t.id)) };
    // The first view is the page as it opens, which is read anyway.
    if (!before) return;
    const moved = before.phase !== phaseOf(now);
    const landed = now.tray.filter((t) => !before.tray.has(t.id));
    if (!moved && landed.length === 0) return;
    const parts = [moved ? heardPhase(now.phase, now.meter?.quarter ?? null, now.outcome === 'lasted') : '', landed.length ? heardTray(landed.map((t) => t.title)) : ''];
    setHeard((h) => ({ said: h.said + 1, line: parts.filter(Boolean).join(' '), tasks: landed.map((t) => t.id), phase: moved ? phaseOf(now) : h.phase }));
  }, [phase, ids]);
  return heard;
}
