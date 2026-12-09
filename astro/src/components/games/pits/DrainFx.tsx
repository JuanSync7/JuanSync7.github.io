import { useEffect, useRef } from 'react';
import type { PlantSheet, Pt } from '../../../figures/kit/cards/plantsheet';
import Smoke from './Smoke';

interface Props {
  /** The way the waste takes along the pipes, from the reactor to the waste yard. */
  route: readonly Pt[];
  /** That way as a path, cut to the stretches of pipe that show. */
  seen: string;
  sheet: PlantSheet;
  /** When the drain opens, in milliseconds. */
  delay: number;
}

const RUN_MS = 1500;

/** A core that has gone is drained: every pipe on its way to the waste yard turns orange for its
 *  whole width, a slug of waste runs along them, out of the spout and straight down into the waste
 *  in the tank, where it splashes, and the cooling towers pour orange smoke. The stream from the
 *  spout to the waste is part of the orange way, so the flow is seen to reach the pool. The slug is
 *  moved by transform (one keyframe a bend); the pipes and the splash only fade. */
export default function DrainFx({ route, seen, sheet, delay }: Props) {
  const slug = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = slug.current;
    const stage = el?.parentElement?.parentElement;
    const [first] = route;
    if (!el || !stage || !first || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const unit = stage.offsetWidth / 100;
    const way = [...route, sheet.waste.pour];
    const lengths = way.map((p, i) =>
      i ? Math.hypot(p[0] - (way[i - 1]?.[0] ?? 0), p[1] - (way[i - 1]?.[1] ?? 0)) : 0,
    );
    const whole = lengths.reduce((a, b) => a + b, 0) || 1;
    let gone = 0;
    const frames = way.map((p, i) => {
      gone += lengths[i] ?? 0;
      return {
        transform: `translate(calc(-50% + ${(p[0] - first[0]) * unit}px), calc(-50% + ${(p[1] - first[1]) * unit}px))`,
        opacity: 1,
        offset: gone / whole,
      };
    });
    const last = frames[frames.length - 1];
    // The slug lands in the waste whole, then sinks into it as the splash rises.
    const sink = last
      ? [
          { ...last, offset: 0.94 },
          { ...last, transform: `${last.transform} scale(0.2)`, opacity: 0, offset: 1 },
        ]
      : [];
    const run = el.animate([...frames.slice(0, -1).map((f) => ({ ...f, offset: f.offset * 0.94 })), ...sink], {
      duration: RUN_MS,
      delay,
      easing: 'ease-in-out',
      fill: 'both',
    });
    return () => run.cancel();
  }, [route, sheet, delay]);

  const [first] = route;
  if (!first) return null;
  const { spout, pour, r } = sheet.waste;
  return (
    <>
      <svg className="pits-drain" viewBox={`0 0 100 ${sheet.height}`} style={{ animationDelay: `${delay}ms` }}>
        <path d={`${seen}M${spout[0]} ${spout[1]}L${pour[0]} ${pour[1]}`} strokeWidth={sheet.pipe} />
      </svg>
      <span
        ref={slug}
        className="pits-fx-bolt pits-drain-slug"
        style={{ left: `${first[0]}cqw`, top: `${first[1]}cqw` }}
      />
      <span
        className="pits-waste-splash"
        style={{
          left: `${pour[0]}cqw`,
          top: `${pour[1]}cqw`,
          width: `${r * 1.4}cqw`,
          height: `${r * 0.7}cqw`,
          animationDelay: `${delay + RUN_MS * 0.94}ms`,
        }}
      />
      {sheet.towers.map((mouth, i) => (
        <Smoke key={i} at={mouth} kind="plume" delay={delay + i * 120} />
      ))}
    </>
  );
}
