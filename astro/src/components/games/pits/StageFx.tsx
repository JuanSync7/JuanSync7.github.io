import { useEffect, useRef } from 'react';
import { burstArt } from '../../../figures/kit/cards/burst';
import type { PlantSheet, Pt } from '../../../figures/kit/cards/plantsheet';
import DrainFx from './DrainFx';
import Smoke from './Smoke';

export interface Fx {
  /** The log entry that set it off: a new one replays the animation. */
  n: number;
  /** Shown over the core while it powers up; null when the blast is only now landing. */
  word: string | null;
  /** The core that went, and the plate of the player the blast lands on (none while it is in
   *  flight), on the plant's sheet (hundredths of the stage's width). */
  from: readonly [number, number];
  to: readonly [number, number] | null;
  /** The top of the core that went (the toxic cloud rises from it) and the way its waste drains. */
  top: Pt;
  route: readonly Pt[];
  seen: string;
  sheet: PlantSheet;
}

const TRAVEL = { delay: 650, duration: 420 } as const;
const BURST_AT = TRAVEL.delay + TRAVEL.duration;

/** A core goes. It powers up (rings swell out of it, a toxic cloud rises over it), the blast
 *  travels to the player who is blamed and bursts on them, and the core is drained to the waste yard. Everything moves by transform and opacity. With reduced motion only the
 *  word and the burst show, still. */
export default function StageFx({ fx }: { fx: Fx }) {
  const bolt = useRef<HTMLSpanElement | null>(null);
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
    return () => flight.cancel();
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
          <Smoke at={fx.top} kind="cloud" />
          <span className="pits-fx-word" style={at(fx.from)}>
            {fx.word}
          </span>
        </>
      )}
      {fx.to && (
        <>
          <span ref={bolt} className="pits-fx-bolt" style={at(fx.from)} />
          <DrainFx route={fx.route} seen={fx.seen} sheet={fx.sheet} delay={fx.word ? TRAVEL.delay : 0} />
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
