import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { placePop, type Placed } from '../../lib/ui/place-pop';
import './info-pop.css';

interface Props {
  /** What the button says to a screen reader, e.g. "What lives does". */
  label: string;
  children: ReactNode;
  /** Shown open where it stands, for the design system's specimen. */
  inline?: boolean;
}

const LEAVE_MS = 120;
// The layout effect places the bubble before it paints; on the server there is nothing to place.
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The drawn "i" beside a word, and the bubble it opens: hovered, focused or tapped. The bubble is
 *  laid on the page's top (a portal), placed by placePop so all of it is inside the window wherever
 *  the "i" is, and placed again as the page scrolls or the window changes. It is hidden until it is
 *  placed, so it never shows at a wrong place first. Escape or a tap elsewhere closes a tapped one. */
export default function InfoPop({ label, children, inline = false }: Props) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [place, setPlace] = useState<Placed | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const bubble = useRef<HTMLSpanElement | null>(null);
  const leave = useRef<number | undefined>(undefined);
  const id = useId();

  const measure = useCallback(() => {
    const a = button.current?.getBoundingClientRect();
    const b = bubble.current;
    if (!a || !b) return;
    const css = getComputedStyle(b);
    const px = (name: string) => Number.parseFloat(css.getPropertyValue(name)) || 0;
    const view = { w: document.documentElement.clientWidth, h: window.innerHeight };
    const size = { w: b.offsetWidth, h: b.scrollHeight };
    setPlace(
      placePop({ x: a.left, y: a.top, w: a.width, h: a.height }, size, view, px('--pp-pop-gap'), px('--pp-pop-edge')),
    );
  }, []);

  useBeforePaint(() => {
    if (!open || inline) return setPlace(null);
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, inline, measure]);

  useEffect(() => {
    if (!pinned) return;
    const away = (e: PointerEvent) => {
      const t = e.target;
      if (t instanceof Node && !button.current?.contains(t) && !bubble.current?.contains(t))
        [setPinned, setOpen].forEach((f) => f(false));
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && [setPinned, setOpen].forEach((f) => f(false));
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [pinned]);

  useEffect(() => () => window.clearTimeout(leave.current), []);
  const stay = () => {
    window.clearTimeout(leave.current);
    setOpen(true);
  };
  const go = () => {
    if (pinned) return;
    window.clearTimeout(leave.current);
    leave.current = window.setTimeout(() => setOpen(false), LEAVE_MS);
  };

  const body = (
    <span
      ref={bubble}
      className="info-pop-bubble"
      id={id}
      role="tooltip"
      data-side={place?.side}
      data-placed={inline || place ? '' : undefined}
      style={place ? { left: place.x, top: place.y, maxHeight: place.maxH } : undefined}
      onMouseEnter={inline ? undefined : stay}
      onMouseLeave={inline ? undefined : go}
    >
      {children}
    </span>
  );

  return (
    <span
      className="info-pop"
      data-inline={inline || undefined}
      onMouseEnter={inline ? undefined : stay}
      onMouseLeave={inline ? undefined : go}
    >
      <button
        ref={button}
        type="button"
        className="info-pop-i"
        aria-label={label}
        aria-expanded={inline || open}
        aria-controls={id}
        onClick={() => {
          setPinned(!pinned);
          setOpen(!pinned);
        }}
        onFocus={stay}
        onBlur={go}
      />
      {inline ? body : open && createPortal(body, document.body)}
    </span>
  );
}
