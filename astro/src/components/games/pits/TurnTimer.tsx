import { useEffect, useState } from 'react';

interface Props {
  /** Milliseconds left when this moment began on this screen, and how long the whole clock is. Give
   *  the timer the moment as its key: a new one starts it afresh, and nothing else restarts it. */
  ms: number;
  of: number;
}

/** The time the player to act has left: a bar that runs down and the seconds beside it. The bar
 *  shrinks by transform alone; only the number re-renders. */
export default function TurnTimer({ ms, of }: Props) {
  const [start] = useState(ms);
  const [left, setLeft] = useState(ms);
  useEffect(() => {
    const end = performance.now() + start;
    const tick = setInterval(() => setLeft(Math.max(0, end - performance.now())), 250);
    return () => clearInterval(tick);
  }, [start]);
  const seconds = Math.ceil(left / 1000);
  return (
    <div className="pits-timer" role="timer" aria-label={`${seconds} seconds left`} data-low={seconds <= 5 || undefined}>
      <span className="pits-timer-track">
        <span
          className="pits-timer-bar"
          style={{ animationDuration: `${of}ms`, animationDelay: `${Math.min(0, start - of)}ms` }}
        />
      </span>
      <b>{seconds}s</b>
    </div>
  );
}
