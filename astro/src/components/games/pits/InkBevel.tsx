import { useLayoutEffect, useRef, useState } from 'react';
import { inkBevel, type Bevel } from '../../../figures/kit/inkbevel';

/** The pen-and-ink bevel round the box it sits in: drawn to the box's size whenever it changes, raised
 *  (with the shadow it casts) or pressed in. Its sizes come from the box's CSS (`--ink-bevel`, `--ink-drop`),
 *  which takes them from the game tokens; its inks are the site's art inks. It hides from screen readers
 *  and never takes a click. */
export default function InkBevel({ sunk = false }: { sunk?: boolean }) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [art, setArt] = useState<{ w: number; h: number; bevel: Bevel } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const draw = () => {
      const css = getComputedStyle(el);
      const px = (name: string) => Number.parseFloat(css.getPropertyValue(name)) || 0;
      const { width: w, height: h } = el.getBoundingClientRect();
      if (w > 0 && h > 0) setArt({ w, h, bevel: inkBevel(w, h, px('--ink-bevel'), sunk, sunk ? 0 : px('--ink-drop')) });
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
          key={s.tone}
          d={s.d}
          className="ink-bevel-stroke"
          style={{ ['--ink-tone' as string]: `${Math.round(s.tone * 100)}%` }}
        />
      ))}
      {art && <path d={art.bevel.crease} className="ink-bevel-crease" />}
      {art && <path d={art.bevel.outline} className="ink-bevel-edge" />}
    </svg>
  );
}
