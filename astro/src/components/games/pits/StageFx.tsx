import { useEffect, useRef } from 'react';
import { burstArt } from '../../../figures/kit/cards/burst';

export interface Fx {
  /** The log entry that set it off: a new one replays the animation. */
  n: number;
  /** Shown over the core while it powers up; null when the blast is only now landing. */
  word: string | null;
  /** The core that went, and the plate of the player the blast lands on (none while it is in
   *  flight), on the plant's sheet (hundredths of the stage's width). */
  from: readonly [number, number];
  to: readonly [number, number] | null;
  /** The control room, which a core that has gone is drained to. */
  control: readonly [number, number];
}

const TRAVEL = { delay: 650, duration: 420 } as const;
const BURST_AT = TRAVEL.delay + TRAVEL.duration;

/** A core goes. It powers up (rings swell out of it), the blast travels to the player who pays,
 *  and bursts on them. Everything moves by transform and opacity. With reduced motion only the
 *  word and the burst show, still. */
export default function StageFx({ fx }: { fx: Fx }) {
  const bolt = useRef<HTMLSpanElement | null>(null);
  const drain = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = bolt.current;
    const stage = el?.parentElement;
    if (!el || !stage || !fx.to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dx = ((fx.to[0] - fx.from[0]) / 100) * stage.offsetWidth;
    const dy = ((fx.to[1] - fx.from[1]) / 100) * stage.offsetWidth;
    const flight = el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.15 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.3)`, opacity: 1, offset: 0.9 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(2)`, opacity: 0 },
      ],
      { duration: TRAVEL.duration, delay: fx.word ? TRAVEL.delay : 0, easing: 'ease-in', fill: 'both' },
    );
    // As the blast leaves, the control room draws the core's fluid off down the pipe.
    const tx = ((fx.control[0] - fx.from[0]) / 100) * stage.offsetWidth;
    const ty = ((fx.control[1] - fx.from[1]) / 100) * stage.offsetWidth;
    const drawOff = drain.current?.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.5)`, opacity: 0.2 },
      ],
      { duration: 900, delay: fx.word ? TRAVEL.delay : 0, easing: 'ease-in-out', fill: 'both', iterations: 2 },
    );
    return () => {
      flight.cancel();
      drawOff?.cancel();
    };
  }, [fx]);

  const at = (p: readonly [number, number]) => ({ left: `${p[0]}cqw`, top: `${p[1]}cqw` });
  // With no power-up before it, the burst lands as soon as the bolt arrives.
  const burstAt = fx.word ? BURST_AT : TRAVEL.duration;
  return (
    <div className="pits-fx" aria-hidden="true">
      {fx.word && (
        <>
          <span className="pits-fx-ring" style={at(fx.from)} />
          <span className="pits-fx-ring pits-fx-ring-2" style={at(fx.from)} />
          <span className="pits-fx-word" style={at(fx.from)}>
            {fx.word}
          </span>
        </>
      )}
      {fx.to && (
        <>
          <span ref={bolt} className="pits-fx-bolt" style={at(fx.from)} />
          <span ref={drain} className="pits-fx-bolt pits-fx-drain" style={at(fx.from)} />
          <svg className="pits-fx-burst" viewBox="0 0 100 100" style={{ ...at(fx.to), animationDelay: `${burstAt}ms` }}>
            {burstArt().map((m, i) => (
              <path key={i} d={m.d} className={`pits-core-${m.role} pits-core-hot`} />
            ))}
          </svg>
        </>
      )}
    </div>
  );
}
