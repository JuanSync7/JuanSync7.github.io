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

/** A core that has gone is drained: every pipe on its way to the waste yard turns orange for its whole width, a slug of waste runs
 *  along them and drops from the spout into the tank, and the cooling towers pour orange smoke. The slug is moved
 *  by transform (one keyframe a bend); the pipes and the splash only fade. */
export default function DrainFx({ route, seen, sheet, delay }: Props) {
  const slug = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = slug.current;
    const stage = el?.parentElement?.parentElement;
    const [first] = route;
    if (!el || !stage || !first || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const unit = stage.offsetWidth / 100;
    const way = [...route, sheet.waste.tank];
    const lengths = way.map((p, i) => (i ? Math.hypot(p[0] - (way[i - 1]?.[0] ?? 0), p[1] - (way[i - 1]?.[1] ?? 0)) : 0));
    const whole = lengths.reduce((a, b) => a + b, 0) || 1;
    let gone = 0;
    const frames = way.map((p, i) => {
      gone += lengths[i] ?? 0;
      return { transform: `translate(calc(-50% + ${(p[0] - first[0]) * unit}px), calc(-50% + ${(p[1] - first[1]) * unit}px))`, opacity: 1, offset: gone / whole };
    });
    const run = el.animate([...frames.slice(0, -1), { ...frames[frames.length - 1], opacity: 0 }], { duration: RUN_MS, delay, easing: 'ease-in-out', fill: 'both' });
    return () => run.cancel();
  }, [route, sheet, delay]);

  const [first] = route;
  if (!first) return null;
  const { tank, r } = sheet.waste;
  return (
    <>
      <svg className="pits-drain" viewBox={`0 0 100 ${sheet.height}`} style={{ animationDelay: `${delay}ms` }}>
        <path d={seen} strokeWidth={sheet.pipe} />
      </svg>
      <span ref={slug} className="pits-fx-bolt pits-drain-slug" style={{ left: `${first[0]}cqw`, top: `${first[1]}cqw` }} />
      <span className="pits-waste-splash" style={{ left: `${tank[0]}cqw`, top: `${tank[1]}cqw`, width: `${r * 2}cqw`, height: `${r}cqw`, animationDelay: `${delay + RUN_MS}ms` }} />
      {sheet.towers.map((mouth, i) => (
        <Smoke key={i} at={mouth} kind="plume" delay={delay + i * 120} />
      ))}
    </>
  );
}
