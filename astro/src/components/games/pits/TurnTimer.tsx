import { useEffect, useState } from 'react';

interface Props {
  /** Milliseconds left when the table's state last arrived. */
  ms: number;
  /** Names the moment being timed, so a new turn restarts the bar. */
  moment: string;
}

/** The time the player to act has left: a bar that runs down and the seconds beside it. The bar
 *  shrinks by transform alone; only the number re-renders. */
export default function TurnTimer({ ms, moment }: Props) {
  const [left, setLeft] = useState(ms);
  useEffect(() => {
    const end = performance.now() + ms;
    setLeft(ms);
    const tick = setInterval(() => setLeft(Math.max(0, end - performance.now())), 250);
    return () => clearInterval(tick);
  }, [ms, moment]);
  const seconds = Math.ceil(left / 1000);
  return (
    <div className="pits-timer" role="timer" aria-label={`${seconds} seconds left`} data-low={seconds <= 5 || undefined}>
      <span className="pits-timer-track">
        <span key={`${moment}:${ms}`} className="pits-timer-bar" style={{ animationDuration: `${ms}ms` }} />
      </span>
      <b>{seconds}s</b>
    </div>
  );
}
