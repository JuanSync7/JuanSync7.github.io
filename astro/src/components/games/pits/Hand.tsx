import type { Card } from '../../../lib/games/pits/types';
import PlayingCard from '../cards/PlayingCard';

interface Props {
  cards: readonly Card[];
  picked: string | null;
  onPick: (id: string | null) => void;
  /** Only shown while an ace is picked and the house plays aces as 1 or 11. */
  ace: 1 | 11 | null;
  onAce: (v: 1 | 11) => void;
  active: boolean;
}

/** Your four cards. Pick one, then tap the pit it goes on. */
export default function Hand({ cards, picked, onPick, ace, onAce, active }: Props) {
  return (
    <div className="pits-hand-area">
      <div className="pits-hand" data-active={active || undefined}>
        {cards.map((c) => (
          <button
            key={c.id}
            type="button"
            className="pits-hand-card"
            aria-pressed={c.id === picked}
            disabled={!active}
            onClick={() => onPick(c.id === picked ? null : c.id)}
          >
            <PlayingCard card={c} />
          </button>
        ))}
        {cards.length === 0 && <p className="pits-note">No cards in hand.</p>}
      </div>
      {ace !== null && (
        <div className="pits-pick pits-ace" role="group" aria-label="Play the ace as">
          <span>Ace counts as</span>
          <button type="button" aria-pressed={ace === 1} onClick={() => onAce(1)}>
            1
          </button>
          <button type="button" aria-pressed={ace === 11} onClick={() => onAce(11)}>
            11
          </button>
        </div>
      )}
    </div>
  );
}
