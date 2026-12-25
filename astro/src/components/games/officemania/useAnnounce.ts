import { useEffect, useRef, useState } from 'react';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { heardPhase, heardTray } from './words';

/** What a screen reader is told when this phone changes under its owner: a job that landed on the
 *  desk, and the year moving on (a review, a new quarter, the ending). It changes only on those
 *  events, never with a clock, so a reader is not talked over. How a job closed and what the office
 *  refused are said by the lines the phone already shows. */
export function useAnnounce(view: SeatView | null): string {
  const [line, setLine] = useState('');
  const was = useRef<{ phase: string; tray: Set<string | number> } | null>(null);
  const latest = useRef(view);
  latest.current = view;
  // Only a new phase or a new set of jobs is news; the view itself is new every second.
  const phase = view?.phase;
  const ids = view ? view.tray.map((t) => t.id).join(' ') : '';
  useEffect(() => {
    const now = latest.current;
    if (!now) return;
    const before = was.current;
    was.current = { phase: now.phase, tray: new Set(now.tray.map((t) => t.id)) };
    // The first view is the page as it opens, which is read anyway.
    if (!before) return;
    const landed = now.tray.filter((t) => !before.tray.has(t.id)).map((t) => t.title);
    const said = [before.phase === now.phase ? '' : heardPhase(now), landed.length ? heardTray(landed) : ''].filter(Boolean);
    if (said.length) setLine(said.join(' '));
  }, [phase, ids]);
  return line;
}
