import { useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Card } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';
import { useCardDrag } from './useCardDrag';

interface Props {
  cards: readonly Card[];
  picked: string | null;
  onPick: (id: string | null) => void;
  /** Play a card on a pit (a drag that ended over one). */
  onDrop: (cardId: string, pitId: string) => void;
  active: boolean;
}

/** Your four cards. Drag one onto a pit and let go, or tap a card and then tap the pit. */
export default function Hand({ cards, picked, onPick, onDrop, active }: Props) {
  const { bind, ghost, dragging, settle, swallowClick } = useCardDrag({
    enabled: active,
    onStart: onPick,
    onDrop,
    onCancel: () => onPick(null),
  });
  const held = cards.find((c) => c.id === dragging);

  // The ghost appears where the pointer already is, not at the corner of the screen.
  useLayoutEffect(() => {
    if (held) settle();
  });

  return (
    <div className="pits-hand-area">
      <div className="pits-hand" data-active={active || undefined}>
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            className="pits-hand-card"
            aria-pressed={c.id === picked}
            data-held={c.id === dragging || undefined}
            disabled={!active}
            onClick={() => {
              if (!swallowClick()) onPick(c.id === picked ? null : c.id);
            }}
            {...bind(c.id)}
          >
            <PlayingCard card={c} />
          </button>
        ))}
        {cards.length === 0 && <p className="pits-note">No cards in hand.</p>}
      </div>
      {active && <p className="pits-note pits-hint">Drag a card onto a core, or tap a card and then a core.</p>}
      {held &&
        // On the body, not in the page: the page column is a size container, and a fixed box
        // inside one is placed against the column instead of the screen.
        createPortal(
          <div ref={ghost} className="pits-ghost" aria-hidden="true">
            <PlayingCard card={held} />
          </div>,
          document.body,
        )}
    </div>
  );
}
