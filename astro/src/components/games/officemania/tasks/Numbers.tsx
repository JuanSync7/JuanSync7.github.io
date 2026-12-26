import { useState } from 'react';
import { less, more } from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import GameButton from '../../GameButton';

interface Props {
  labels: string[];
  most: number;
  start: number[];
  done: (n: number[]) => void;
  word: string;
  /** What the notes give each row, where the card has notes (a timesheet's hours), drawn as `data-noted`. */
  noted?: number[];
}

/** A column of counts, each stepped up and down, and the button that hands them in. */
export default function Numbers({ labels, most, start, done, word, noted }: Props) {
  const [n, setN] = useState(start);
  const change = (i: number, d: number): void => setN(n.map((x, at) => (at === i ? Math.max(0, Math.min(most, x + d)) : x)));
  return (
    <>
      {labels.map((label, i) => (
        <div className="om-row" key={label} data-om={H.row} data-item={label} data-noted={noted?.[i]}>
          <span data-om={H.row_label}>{label}</span>
          <span className="om-stepper">
            <button type="button" className="om-key" data-om={H.less} aria-label={less(label)} onClick={() => change(i, -1)}>
              -
            </button>
            <output>{n[i] ?? 0}</output>
            <button type="button" className="om-key" data-om={H.more} aria-label={more(label)} onClick={() => change(i, 1)}>
              +
            </button>
          </span>
        </div>
      ))}
      <GameButton hook={H.numbers_done} onClick={() => done(n)}>
        {word}
      </GameButton>
    </>
  );
}
