import { useEffect, useRef, useState } from 'react';
import type { CoreSpot } from '../../../figures/kit/cards/plantsheet';
import { powerSign } from '../../../figures/kit/cards/powerart';
import type { LogEntry } from '../../../lib/games/pits/types';

const SHOWN_MS = 1800;

/** A power card was played: its sign rises over the core it went to. What was played before you sat
 *  down is not shown again. */
export default function PowerPop({ log, spotOf }: { log: readonly LogEntry[]; spotOf: (pitId: string) => CoreSpot | undefined }) {
  const last = log.filter((e) => e.kind === 'play').pop();
  const seen = useRef(last?.n ?? 0);
  const [shown, setShown] = useState<LogEntry | null>(null);
  useEffect(() => {
    if (!last || last.n === seen.current) return;
    seen.current = last.n;
    setShown(last.power ? last : null);
    // The host's own log grows in place, so the newest play's number is what to watch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last?.n]);
  useEffect(() => {
    if (!shown) return;
    const done = setTimeout(() => setShown(null), SHOWN_MS);
    return () => clearTimeout(done);
  }, [shown]);
  const spot = shown?.pit ? spotOf(shown.pit) : undefined;
  if (!shown?.power || !spot) return null;
  return (
    <span key={shown.n} className="pits-power-pop" style={{ left: `${spot.top[0]}cqw`, top: `${spot.top[1]}cqw` }} aria-hidden="true">
      {powerSign(shown.power.kind, shown.power.n)}
    </span>
  );
}
