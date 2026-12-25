import { useEffect, useRef, useState } from 'react';
import type { TableView } from '../../../lib/games/pits/protocol';
import { Soundtrack, type Mood } from '../../../lib/games/pits/soundtrack';

const KEY = 'pits-sound';

function saved(): boolean {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

/** The music for what the table is doing. It is off until this browser turns it on, and stops while
 *  the page is out of sight. */
export function useSoundtrack(table: TableView | null): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(saved);
  const track = useRef<Soundtrack | null>(null);
  const mood: Mood = table?.phase === 'react' || table?.phase === 'choose' ? 'alert' : 'calm';
  // The last life lost: a meltdown that landed, or an overload.
  const landed = table?.log.findLast((e) => e.kind === 'hit' || e.kind === 'bust')?.n ?? 0;
  const seated = table !== null;
  // Null until there is a table: what happened before you sat down is not played.
  const heard = useRef<number | null>(null);

  useEffect(() => {
    if (!on) return;
    const sound = new Soundtrack();
    track.current = sound;
    const wake = () => sound.wake();
    const seen = () => (document.hidden ? sound.sleep() : sound.wake());
    wake();
    document.addEventListener('visibilitychange', seen);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      sound.close();
      track.current = null;
    };
  }, [on]);

  useEffect(() => {
    if (on) void track.current?.play(mood);
  }, [on, mood]);

  useEffect(() => {
    if (heard.current !== null && landed > heard.current) void track.current?.land();
    heard.current = seated ? landed : null;
  }, [landed, seated]);

  const set = (next: boolean) => {
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      // A browser that keeps nothing still plays for this visit.
    }
  };
  return [on, set];
}
