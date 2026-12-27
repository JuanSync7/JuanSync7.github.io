import { LIMITS } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';

interface Props {
  /** The pit's name and its total before the ace. */
  pit: string;
  total: number;
  /** The player's own health silo: 21 gives a life. */
  healing: boolean;
  onPlay: (as: 1 | 11) => void;
  onCancel: () => void;
}

/** What a total means, to follow the words "makes 21". */
export const fateOf = (n: number, healing: boolean): string => (n === LIMITS.target ? (healing ? ', a life' : ', a meltdown') : n > LIMITS.target ? ', an overload' : '');

/** An ace was put on a pit: it counts 1 or 11, and the player says which before it lands. */
export default function AcePrompt({ pit, total, healing, onPlay, onCancel }: Props) {
  return (
    <div className="pits-panel pits-verdict" role="dialog" aria-label="Play the ace as 1 or 11">
      <span className="pits-kicker">// ace on {pit}</span>
      <p>What does the ace count for?</p>
      <div className="pits-actions">
        {([1, 11] as const).map((as) => (
          <GameButton key={as} variant={as === 1 ? 'outline' : 'signal'} onClick={() => onPlay(as)}>
            {as}: makes {total + as}
            {fateOf(total + as, healing)}
          </GameButton>
        ))}
        <button type="button" className="pits-remove" onClick={onCancel} aria-label="Take the ace back">
          ×
        </button>
      </div>
    </div>
  );
}
