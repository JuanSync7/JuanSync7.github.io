import { useRef, useState, type PointerEvent } from 'react';

const START_PX = 8;

interface Options {
  enabled: boolean;
  /** A drag has begun: the card is now the picked one. */
  onStart: (cardId: string) => void;
  /** The card was let go over a pit. */
  onDrop: (cardId: string, pitId: string) => void;
  /** The card was let go anywhere else. */
  onCancel: () => void;
}

interface Drag {
  id: string;
  pointer: number;
  x: number;
  y: number;
  moving: boolean;
}

/** The pit under a point on the screen, if any. */
function pitAt(x: number, y: number): HTMLElement | null {
  const el = document.elementFromPoint(x, y);
  return el instanceof Element ? el.closest<HTMLElement>('[data-pit]') : null;
}

/** Drag a card from the hand to a pit. The card only lands when the pointer is released over a
 *  pit; let go anywhere else and it returns to the hand. The ghost that follows the pointer is
 *  moved by transform alone, written straight to the element, so a drag never re-renders the table. */
export function useCardDrag({ enabled, onStart, onDrop, onCancel }: Options) {
  const drag = useRef<Drag | null>(null);
  const ghost = useRef<HTMLDivElement | null>(null);
  const over = useRef<HTMLElement | null>(null);
  const dragged = useRef(false);
  const pos = useRef({ x: 0, y: 0, w: 0 });
  const [dragging, setDragging] = useState<string | null>(null);

  const hover = (el: HTMLElement | null) => {
    if (over.current === el) return;
    over.current?.removeAttribute('data-over');
    el?.setAttribute('data-over', '');
    over.current = el;
  };
  const place = (x: number, y: number) => {
    if (ghost.current) ghost.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -60%)`;
  };
  const finish = () => {
    hover(null);
    drag.current = null;
    setDragging(null);
  };

  const bind = (cardId: string) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (!enabled || e.button > 0) return;
      dragged.current = false;
      drag.current = { id: cardId, pointer: e.pointerId, x: e.clientX, y: e.clientY, moving: false };
      pos.current.w = e.currentTarget.getBoundingClientRect().width;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      if (!d || d.pointer !== e.pointerId) return;
      if (!d.moving) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < START_PX) return;
        d.moving = true;
        dragged.current = true;
        setDragging(cardId);
        onStart(cardId);
      }
      pos.current = { ...pos.current, x: e.clientX, y: e.clientY };
      place(e.clientX, e.clientY);
      hover(pitAt(e.clientX, e.clientY));
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      if (!d || d.pointer !== e.pointerId) return;
      const pit = d.moving ? pitAt(e.clientX, e.clientY)?.dataset.pit : undefined;
      const moved = d.moving;
      finish();
      if (!moved) return;
      if (pit) onDrop(cardId, pit);
      else onCancel();
    },
    onPointerCancel: () => {
      if (drag.current?.moving) onCancel();
      finish();
    },
  });

  /** True once, right after a drag: the click that follows a release must not also pick the card. */
  const swallowClick = (): boolean => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  };

  /** Put the ghost where the pointer is: called as it is first shown. */
  const settle = () => {
    // The copy is the size of the card that was picked up, whatever the screen.
    if (ghost.current) ghost.current.style.width = `${pos.current.w}px`;
    place(pos.current.x, pos.current.y);
  };

  return { bind, ghost, dragging, settle, swallowClick };
}
