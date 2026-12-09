import { useEffect, useRef } from 'react';
import type { PlantSheet, Pt } from '../../../figures/kit/cards/plantsheet';
import Smoke from './Smoke';

/** The plant at work while nothing happens at the table: the trees sway, the vent stack and the
 *  cooling towers breathe, cars come and go on the road and people walk the site. All of it moves
 *  by transform and opacity alone, on paths the build worked out (the trees' own lines, the lanes,
 *  the stretches of walk a viewer sees), and none of it is drawn over a name tag or a core: it
 *  sits just over the plant's lines. With reduced motion everything stands still. */

const WEIGHTS = ['faint', 'soft', 'edge'] as const;
/** Walking pace and driving pace, in metres a second; how long a car's round takes. */
const PACE = { walk: 1.1, drive: 9 } as const;
const CAR_ROUND_MS = 11_000;

/** A small stable spread from an index, so the motion differs from tree to tree without a clock. */
const spread = (i: number, lo: number, hi: number): number => lo + (((i * 7919) % 97) / 96) * (hi - lo);

/** Keyframes that carry an element along points on the sheet, at an even pace. */
function along(points: readonly Pt[], extra = ''): { frames: Keyframe[]; length: number } {
  const [first] = points;
  if (!first) return { frames: [], length: 0 };
  const steps = points.map((p, i) =>
    i ? Math.hypot(p[0] - (points[i - 1]?.[0] ?? 0), p[1] - (points[i - 1]?.[1] ?? 0)) : 0,
  );
  const length = steps.reduce((a, b) => a + b, 0) || 1;
  let gone = 0;
  const frames = points.map((p, i) => {
    gone += steps[i] ?? 0;
    return {
      transform: `translate(calc(-50% + ${p[0] - first[0]}cqw), calc(-50% + ${p[1] - first[1]}cqw))${extra}`,
      offset: gone / length,
    };
  });
  return { frames, length };
}

const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A person: a dot walking a stretch of the site there and back. */
function Walker({ way, metre, i }: { way: readonly Pt[]; metre: number; i: number }) {
  const dot = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = dot.current;
    if (!el || still()) return;
    const { frames, length } = along(way);
    const walk = el.animate(frames, {
      duration: (length / metre / PACE.walk) * 1000,
      delay: -spread(i, 0, 20_000),
      iterations: Infinity,
      direction: 'alternate',
      easing: 'linear',
    });
    return () => walk.cancel();
  }, [way, metre, i]);
  const [start] = way;
  return start ? (
    <span ref={dot} className="pits-ambient-walker" style={{ left: `${start[0]}cqw`, top: `${start[1]}cqw` }} />
  ) : null;
}

/** A car driving a lane from end to end, then gone until its next round. */
function Car({ lane, metre, i }: { lane: readonly [Pt, Pt]; metre: number; i: number }) {
  const car = useRef<HTMLSpanElement | null>(null);
  const [a, b] = lane;
  const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  useEffect(() => {
    const el = car.current;
    if (!el || still()) return;
    const { frames, length } = along(lane, ` rotate(${turn}deg)`);
    const drive = Math.min(0.8, ((length / metre / PACE.drive) * 1000) / CAR_ROUND_MS);
    const [from, to] = frames;
    if (!from || !to) return;
    const round = el.animate(
      [
        { ...from, opacity: 0, offset: 0 },
        { ...from, opacity: 1, offset: 0.03 },
        { ...to, opacity: 1, offset: drive - 0.03 },
        { ...to, opacity: 0, offset: drive },
        { ...to, opacity: 0, offset: 1 },
      ],
      { duration: CAR_ROUND_MS, delay: -spread(i + 3, 0, CAR_ROUND_MS), iterations: Infinity, easing: 'linear' },
    );
    return () => round.cancel();
  }, [lane, metre, i, turn]);
  return (
    <span
      ref={car}
      className="pits-ambient-car"
      style={{
        left: `${a[0]}cqw`,
        top: `${a[1]}cqw`,
        width: `${metre * 1.9}cqw`,
        height: `${metre * 0.9}cqw`,
        transform: `translate(-50%, -50%) rotate(${turn}deg)`,
      }}
    />
  );
}

export default function PlantLife({ sheet }: { sheet: PlantSheet }) {
  return (
    <div className="pits-ambient" aria-hidden="true">
      {sheet.trees.map((t, i) => {
        const [x, y, w, h] = t.box;
        const origin = `${((t.foot[0] - x) / (w || 1)) * 100}% ${((t.foot[1] - y) / (h || 1)) * 100}%`;
        return (
          <svg
            key={i}
            className="pits-plant pits-ambient-tree"
            viewBox={`${x} ${y} ${w} ${h}`}
            style={{
              left: `${x}cqw`,
              top: `${y}cqw`,
              width: `${w}cqw`,
              height: `${h}cqw`,
              transformOrigin: origin,
              animationDuration: `${spread(i, 3.2, 5.4)}s`,
              animationDelay: `${-spread(i + 1, 0, 5)}s`,
            }}
          >
            {WEIGHTS.map((wt) => (
              <path key={wt} d={t.lines[wt]} className={`pits-plant-${wt}`} />
            ))}
          </svg>
        );
      })}
      <Smoke at={sheet.waste.stack} kind="steam" />
      {sheet.towers.map((mouth, i) => (
        <Smoke key={i} at={mouth} kind="steam" delay={600 + i * 700} />
      ))}
      {sheet.lanes.flatMap((lane, l) =>
        [0, 1].map((n) => <Car key={`${l}-${n}`} lane={lane} metre={sheet.metre} i={l * 2 + n} />),
      )}
      {sheet.walks.map((way, i) => (
        <Walker key={i} way={way} metre={sheet.metre} i={i} />
      ))}
    </div>
  );
}
