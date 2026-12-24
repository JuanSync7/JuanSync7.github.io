import { useLayoutEffect, useRef, useState } from 'react';
import { inkBevel, keyFor, type Bevel } from '../../../figures/kit/inkbevel';

/** The pen-and-ink bevel round the box it sits in: drawn to the box's size whenever it changes, raised
 *  (with the shadow it casts) or pressed in. It is lit by the key light of the scene it stands in, the
 *  nearest element marked `data-ink-scene` (or the box itself), so every bevel in one scene shades from
 *  the same light. Its sizes come from the box's CSS (`--ink-bevel`, `--ink-drop`), which takes them
 *  from the game tokens; its inks are the site's art inks. It hides from screen readers and never takes
 *  a click. */
export default function InkBevel({ sunk = false }: { sunk?: boolean }) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [art, setArt] = useState<{ w: number; h: number; bevel: Bevel } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const draw = () => {
      const css = getComputedStyle(el);
      const px = (name: string) => Number.parseFloat(css.getPropertyValue(name)) || 0;
      const box = el.getBoundingClientRect();
      const room = (el.parentElement?.closest('[data-ink-scene]') ?? el).getBoundingClientRect();
      const lit = {
        key: keyFor(room.width, room.height),
        at: [box.left - room.left, box.top - room.top] as const,
        size: [room.width, room.height] as const,
      };
      const { width: w, height: h } = box;
      if (w > 0 && h > 0)
        setArt({ w, h, bevel: inkBevel(w, h, px('--ink-bevel'), sunk, sunk ? 0 : px('--ink-drop'), lit) });
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => watch.disconnect();
  }, [sunk]);

  return (
    <svg ref={ref} className="ink-bevel" aria-hidden="true" viewBox={art ? `0 0 ${art.w} ${art.h}` : undefined}>
      {art?.bevel.strokes.map((s) => (
        <path
          key={`${s.tone}|${s.fade}`}
          d={s.d}
          className="ink-bevel-stroke"
          style={{
            ['--ink-tone' as string]: `${Math.round(s.tone * 100)}%`,
            ['--ink-fade' as string]: `${Math.round(s.fade * 100)}%`,
          }}
        />
      ))}
      {art && <path d={art.bevel.pool} className="ink-bevel-pool" />}
      {art && <path d={art.bevel.crease} className="ink-bevel-crease" />}
      {art && <path d={art.bevel.outline} className="ink-bevel-edge" />}
    </svg>
  );
}
