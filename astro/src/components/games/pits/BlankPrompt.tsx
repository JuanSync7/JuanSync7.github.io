import { BLANK_RANGE } from '../../../lib/games/pits/power-cards';
import { fateOf } from './AcePrompt';

interface Props {
  /** The pit's name and its total before the card. */
  pit: string;
  total: number;
  /** The player's own health silo: 21 gives a life. */
  healing: boolean;
  onPlay: (as: number) => void;
  onCancel: () => void;
}

const [LOW, HIGH] = BLANK_RANGE;
const NUMBERS = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);

/** A blank was played on a pit: its player says what the card counts for, seeing what each number makes. */
export default function BlankPrompt({ pit, total, healing, onPlay, onCancel }: Props) {
  return (
    <div className="pits-panel pits-verdict" role="dialog" aria-label="Choose what your card counts for">
      <span className="pits-kicker">// blank on {pit}</span>
      <p>What does your card count for?</p>
      <div className="pits-blank">
        {NUMBERS.map((n) => (
          <button
            key={n}
            type="button"
            className="pits-blank-key"
            data-fate={fateOf(total + n, healing) ? '' : undefined}
            aria-label={`${n}: makes ${total + n}${fateOf(total + n, healing)}`}
            onClick={() => onPlay(n)}
          >
            <b>{n}</b>
            <small>→ {total + n}</small>
          </button>
        ))}
      </div>
      <button type="button" className="pits-remove" onClick={onCancel} aria-label="Take the card back">
        ×
      </button>
    </div>
  );
}
