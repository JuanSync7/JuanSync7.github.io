import { useEffect, useRef, useState } from 'react';
import { startMusic, type Music } from './music';

const KEY = 'meltdown:music';

/** The game's music, off until the player turns it on. Their choice is kept in this browser: a
 *  player who left it on hears it again from their first tap on a later visit (a browser plays no
 *  sound before one). Returns whether it is on, the switch, and the playing music, if any. */
export function useMusic(): { on: boolean; toggle: () => void; music: Music | null } {
  const [on, setOn] = useState(false);
  const [music, setMusic] = useState<Music | null>(null);
  const live = useRef<Music | null>(null);

  const play = () => {
    if (live.current) return;
    live.current = startMusic();
    setMusic(live.current);
    setOn(live.current !== null);
  };
  const halt = () => {
    live.current?.stop();
    live.current = null;
    setMusic(null);
    setOn(false);
  };
  const remember = (yes: boolean) => {
    try {
      localStorage.setItem(KEY, yes ? 'on' : 'off');
    } catch {
      // Without storage the choice lasts this visit.
    }
  };

  useEffect(() => {
    let wanted = false;
    try {
      wanted = localStorage.getItem(KEY) === 'on';
    } catch {
      wanted = false;
    }
    if (!wanted) return;
    const first = () => play();
    document.addEventListener('pointerdown', first, { once: true });
    return () => document.removeEventListener('pointerdown', first);
  }, []);
  useEffect(() => () => live.current?.stop(), []);

  return {
    on,
    music,
    toggle: () => {
      remember(!on);
      if (on) halt();
      else play();
    },
  };
}
